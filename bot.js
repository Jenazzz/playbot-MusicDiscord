const { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource } = require('@discordjs/voice');
const ytdl = require('@distube/ytdl-core');
const config = require('./config.json');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const audioPlayers = new Map();
const voiceConnections = new Map();

const playCommand = new SlashCommandBuilder()
    .setName('play')
    .setDescription('Воспроизвести музыку по ссылке')
    .addStringOption(option =>
        option.setName('url')
            .setDescription('YouTube ссылка')
            .setRequired(true)
    );

async function playAudio(interaction, url) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) {
        return interaction.reply('Вы должны находиться в голосовом канале');
    }

    const permissions = voiceChannel.permissionsFor(interaction.client.user);
    if (!permissions.has('Connect') || !permissions.has('Speak')) {
        return interaction.reply('Нет прав для подключения');
    }

    if (!ytdl.validateURL(url)) {
        return interaction.reply('Некорректная ссылка');
    }

    await interaction.reply('Загружаю...');

    try {
        const info = await ytdl.getInfo(url);
        const title = info.videoDetails.title;

        const stream = ytdl(url, {
            filter: 'audioonly',
            quality: 'highestaudio',
            highWaterMark: 1 << 25
        });

        const connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator,
        });

        voiceConnections.set(interaction.guild.id, connection);

        const resource = createAudioResource(stream, {
            inputType: 'arbitrary'
        });

        const player = createAudioPlayer();
        audioPlayers.set(interaction.guild.id, player);

        connection.subscribe(player);
        player.play(resource);

        await interaction.editReply(`Играет: ${title}`);

    } catch (error) {
        console.error(error);
        try {
            await interaction.editReply('Ошибка воспроизведения');
        } catch (e) {
            console.error('Не удалось отправить сообщение об ошибке');
        }
    }
}

client.once('ready', async () => {
    console.log(`Бот ${client.user.tag} запущен`);

    const rest = new REST({ version: '10' }).setToken(config.token);

    try {
        await rest.put(
            Routes.applicationCommands(client.user.id),
            { body: [playCommand.toJSON()] }
        );
        console.log('Команды зарегистрированы');
    } catch (error) {
        console.error(error);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'play') {
        const url = interaction.options.getString('url');
        await playAudio(interaction, url);
    }
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!stop') {
        const guildId = message.guild.id;
        const player = audioPlayers.get(guildId);
        const connection = voiceConnections.get(guildId);

        if (player) {
            player.stop();
            audioPlayers.delete(guildId);
        }

        if (connection) {
            connection.destroy();
            voiceConnections.delete(guildId);
        }

        message.reply('Остановлено');
    }
});

client.on('error', console.error);

client.login(config.token);