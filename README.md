# Minecraft AI Bot

A starter Minecraft **Java Edition** bot built with Mineflayer. It can join a server, walk to a player, follow a player, stop, wander nearby, and optionally answer when a player mentions its username using the OpenAI API.

## Requirements

- Node.js 20 or newer
- A Minecraft Java server you are allowed to access
- An OpenAI API key only if you want AI chat replies

## Setup

1. Download or clone this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MC_HOST`, `MC_PORT`, and `MC_USERNAME`.
5. Set `MC_AUTH` to `offline` only when the server owner has explicitly configured the server to accept offline-mode accounts. For an online-mode server, use a legitimate Microsoft-authenticated account and the supported Mineflayer Microsoft login flow; do not try to bypass authentication.
6. Optionally add `OPENAI_API_KEY`.
7. Run `npm start`.

Keep `.env` private. Never commit API keys or account credentials.

## In-game commands

- `!help` — list commands
- `!come` — walk near the player who sent the command
- `!follow` — follow that player
- `!stop` / `!stay` — stop moving
- `!wander` — wander around nearby

To get an AI reply, mention the bot username in chat, for example: `BotName, what should we build?`. AI chat is disabled when `OPENAI_API_KEY` is empty.

## Important limitations

- This is a first working milestone, not a human-like autonomous player. It does not yet mine, build, fight, use inventory intelligently, or retain long-term memory.
- The bot uses Minecraft text chat. **Simple Voice Chat is not implemented.** Voice requires a separate server-side integration/bridge and audio input/output; installing Mineflayer alone cannot join a Simple Voice Chat channel.
- Server plugins, anti-bot rules, version mismatches, and network settings may prevent connection. Only use servers where you have permission.

## Troubleshooting

- `ECONNREFUSED`: check host, port, and whether the server is online.
- Version error: set `MC_VERSION` to the server's exact Minecraft version, or leave it blank to let Mineflayer detect.
- Authentication failure: check the server's authentication mode. Do not attempt to bypass online authentication.
- AI error: check that the API key is valid and that the selected model is available to your API project.
