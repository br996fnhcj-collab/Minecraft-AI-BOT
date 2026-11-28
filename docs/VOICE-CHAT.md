# Simple Voice Chat integration status

Not implemented in this starter.

Mineflayer handles Minecraft protocol actions and text chat; it does not provide a Simple Voice Chat microphone/speaker client. Supporting voice needs a separately maintained server-side mod/plugin or bridge that can:

1. Receive audio from an authorized voice client.
2. Convert speech to text using a speech recognition service.
3. Pass the text to the bot's conversation layer.
4. Convert the bot reply to speech.
5. Send audio back through a supported Simple Voice Chat integration.

This repository does not pretend that voice works yet. Do not expose voice/audio endpoints publicly without authentication, consent, and rate limits.
