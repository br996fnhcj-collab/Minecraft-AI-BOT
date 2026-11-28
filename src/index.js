require("dotenv").config();
const { startBot } = require("./bot");
const { startVoiceGateway } = require("./voice");

const host = process.env.MC_HOST;
const username = process.env.MC_USERNAME;
if (!host || !username) {
  console.error("Missing MC_HOST or MC_USERNAME. Configure the environment variables in your hosting panel.");
  process.exit(1);
}

const owner = process.env.BOT_OWNER || "";
const bot = startBot({
  host,
  port: Number(process.env.MC_PORT || 25565),
  username,
  auth: process.env.MC_AUTH || "offline",
  authPassword: process.env.AUTH_PASSWORD || "",
  version: process.env.MC_VERSION || false,
  owner
});

if (process.env.VOICE_GATEWAY_ENABLED !== "false") {
  startVoiceGateway({ bot, owner });
}
