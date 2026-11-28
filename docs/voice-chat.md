# Simple Voice Chat integration status

Voice input and output are not implemented in this starter version.

Mineflayer handles Minecraft protocol gameplay and text chat. It does not automatically provide a microphone stream or join a Simple Voice Chat group as a speaking/listening client. A real voice feature needs a separate integration compatible with the exact Simple Voice Chat server version.

Planned architecture:

1. Keep Mineflayer responsible for movement and text chat.
2. Add a server-side bridge/plugin that explicitly supports the installed Simple Voice Chat version.
3. Connect speech-to-text and text-to-speech as optional services.
4. Keep service keys in environment variables and require clear consent before processing player audio.

Do not assume installing Simple Voice Chat on the Minecraft server gives this bot microphone access. No voice capability is claimed until the bridge is implemented and tested.
