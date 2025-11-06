# PlayBot

Discord музыкальный бот для воспроизведения треков с YouTube в голосовых каналах.

## Описание

PlayBot позволяет воспроизводить аудио из YouTube видео прямо в голосовых каналах Discord сервера. Бот использует slash команды для удобного управления воспроизведением.

## Основные возможности

- Воспроизведение аудио с YouTube по ссылке
- Автоматическое подключение к голосовому каналу
- Высокое качество звука
- Простое управление воспроизведением
- Поддержка slash команд Discord

## Команды

- `/play <url>` - воспроизвести трек по YouTube ссылке
- `!stop` - остановить воспроизведение и отключить бота

## Стек технологий

- Node.js
- discord.js v14 - библиотека для Discord API
- @discordjs/voice - голосовые возможности Discord
- @distube/ytdl-core - загрузка аудио с YouTube
- ffmpeg-static - обработка аудиопотока

## Установка

```bash
npm install
```

## Настройка

Отредактируйте `config.json` и добавьте токен бота:

```json
{
  "token": "your_discord_bot_token"
}
```

Получить токен можно в Discord Developer Portal: https://discord.com/developers/applications

## Запуск

```bash
npm start
```

Для разработки с автоперезагрузкой:

```bash
npm run dev
```

## Требования

- Node.js 16.9.0 или выше
- Discord Bot Token
- FFmpeg установленный в системе или через ffmpeg-static
- Права бота: Connect и Speak в голосовых каналах

## Права бота

При добавлении бота на сервер необходимо выдать следующие permissions:
- View Channels
- Connect
- Speak
- Use Slash Commands

## Структура проекта

```
playbot/
├── bot.js              # Основная логика бота
├── config.json         # Конфигурация
├── package.json        # Зависимости и скрипты
└── node_modules/       # Установленные пакеты
```

## Лицензия

MIT

