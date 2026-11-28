# Minecraft AI Bot

A Minecraft Java companion bot built with Mineflayer. It can join a server, walk to its configured owner, follow the owner, stop, wander nearby, and optionally answer chat when players mention its username.

## Requirements

- Node.js 20 or newer
- A Minecraft Java server you are allowed to access
- An OpenAI API key only if you want AI chat replies

## Setup

1. Clone or download this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MC_HOST`, `MC_PORT`, and `MC_USERNAME`.
5. Set `BOT_OWNER` to your exact in-game Minecraft username. Only this player can control movement.
6. Set `MC_AUTH=offline` only when the server owner has explicitly configured the server to accept offline-mode clients. For an online-mode server, use a legitimate Microsoft-authenticated account and the supported Mineflayer login flow; do not try to bypass authentication.
7. Optionally add `OPENAI_API_KEY` to enable AI chat. Keep it private in `.env`; never commit it.
8. Run:

```bash
npm install
npm run check
npm start
```

## In-game commands

- `!help` — list commands
- `!come` — walk near the configured owner
- `!follow` — follow the configured owner
- `!stop` / `!stay` — stop moving
- `!wander` — wander around nearby

Movement commands are restricted to `BOT_OWNER`. AI replies are triggered by mentioning the bot username, for example: `SHM_AI_Bot, what should we build?`.

## Configuration

See `.env.example` for all settings. Set `MC_VERSION` to the server's exact Minecraft Java version if automatic version detection does not work.

## Voice chat status

Simple Voice Chat is **not implemented** in this version. Mineflayer text chat does not provide microphone access. A separate compatible server-side bridge and audio pipeline are required; see [docs/voice-chat.md](docs/voice-chat.md).

## Limitations

This is a starter milestone, not a fully autonomous player. It does not yet mine, build, fight, use inventory intelligently, or retain long-term memory. Server plugins, anti-bot rules, version mismatches, and network settings may prevent connection. Use only servers where you have permission.

## Troubleshooting

- `ECONNREFUSED`: check host, port, and whether the server is online.
- Version error: set `MC_VERSION` to the server's exact version, or leave it blank for automatic detection.
- Authentication failure: check the server's authentication mode. Do not attempt to bypass online authentication.
- AI error: check that the API key is valid and that the selected model is available to your API project.
