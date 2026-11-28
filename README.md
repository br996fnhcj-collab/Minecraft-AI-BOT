# Minecraft AI Bot

A Minecraft Java companion bot built with Mineflayer. The current milestone adds an AI voice-intent engine and a protected HTTP endpoint that accepts speech-to-text transcripts and turns them into movement.

## Current capabilities

- Join a Minecraft Java server using the authentication mode permitted by that server.
- Follow the configured owner, walk to the owner's current location, stop, or wander nearby.
- Understand natural-language transcripts in Arabic or English using the OpenAI API.
- Receive transcripts through a protected `POST /voice-text` endpoint.
- No in-game text commands are required for movement.

## Important voice status

**The Simple Voice Chat microphone capture is not connected yet.** This repository currently contains the transcript-to-action half only:

1. A separate audio bridge must receive the player's outgoing Simple Voice Chat audio.
2. It must decode/process the audio and run speech-to-text.
3. It must send the resulting transcript to this bot's `/voice-text` endpoint with the configured bearer token.

Simple Voice Chat uses a separate voice connection and its API/addon integration is normally provided by the server-side mod/plugin. This bot cannot directly read that encrypted voice stream through Mineflayer. On a third-party server where you cannot install server plugins, a compatible client-side capture bridge is still required. Do not assume the voice feature is live until that bridge exists and is tested.

## Setup

1. Install Node.js 20 or newer.
2. Download/clone this repository and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MC_HOST`, `MC_PORT`, `MC_USERNAME`, and `BOT_OWNER`.
5. Set `AUTH_PASSWORD` to a private password used only for this bot on servers with an AuthMe-style `/register` and `/login` system. The bot tries `/register PASSWORD PASSWORD` on join; if the server says the account is already registered or asks it to log in, it sends `/login PASSWORD`. Keep this value only in your private `.env` or host secrets, never in GitHub.
6. Set `OPENAI_API_KEY` and a long private `VOICE_BRIDGE_TOKEN`.
7. Set `MC_AUTH=offline` only if the server explicitly allows offline-mode clients. Never use this to bypass online authentication.
8. Run `npm run check`, then `npm start`.

## Transcript endpoint

Send a JSON request to `POST http://HOST:8787/voice-text`:

```json
{ "text": "الحقني" }
```

Include this HTTP header:

```
Authorization: Bearer YOUR_VOICE_BRIDGE_TOKEN
Content-Type: application/json
```

The endpoint returns the recognized transcript, the AI-selected action, and whether the bot accepted it. Do not expose the endpoint publicly without HTTPS and a strong secret token.

## Supported voice intents

- "الحقني" / "امش خلفي" -> follow
- "تعال عندي" -> come
- "وقف" / "انتظر" -> stop
- "استكشف حولك" -> wander
- Questions or ordinary conversation -> short reply in Minecraft chat

Movement is restricted to the configured owner entity. The bot does not mine, build, fight, or execute administrative commands.

## Limitations

This is not yet a complete live voice assistant. The speech-to-text provider and Simple Voice Chat audio bridge are not included. A third-party server may also block bots or offline-mode clients. Only use servers where you are allowed to connect.
