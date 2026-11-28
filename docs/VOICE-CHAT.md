# Voice bridge integration status

The repository now includes the AI transcript-to-action path, but it does not capture Simple Voice Chat microphone audio yet.

## Implemented

- Authenticated `POST /voice-text` endpoint.
- Arabic/English natural-language intent classification.
- Owner-targeted follow, come, stop, and wander actions.
- A short response path for ordinary questions.

## Still required for live Simple Voice Chat

The live audio pipeline must be:

Simple Voice Chat client microphone -> compatible client-side capture hook -> speech-to-text -> authenticated `/voice-text` request -> AI intent -> Mineflayer.

Mineflayer does not expose the Minecraft client's microphone stream. Simple Voice Chat carries voice separately from ordinary Minecraft chat, and its documented integrations rely on its own client/server API. A server-side addon generally requires installation by the server operator. Since this bot is intended for a third-party server, the next research/build task is a client-side Simple Voice Chat integration compatible with the exact Minecraft version and launcher.

## Endpoint contract

- Method: `POST`
- Path: `/voice-text`
- Header: `Authorization: Bearer <VOICE_BRIDGE_TOKEN>`
- JSON body: `{ "text": "الحقني" }`
- Text length: 1-500 characters
- Rate limit: controlled by `VOICE_COOLDOWN_MS`

The endpoint accepts transcripts, not raw audio. Keep the bearer token private and use HTTPS when the endpoint is reachable over the internet.
