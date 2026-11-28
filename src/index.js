require("dotenv").config();
const { startBot } = require("./bot");

const host = process.env.MC_HOST;
const username = process.env.MC_USERNAME;
if (!host || !username) {
  console.error("Missing MC_HOST or MC_USERNAME. Copy .env.example to .env and edit it.");
  process.exit(1);
}

startBot({
  host,
  port: Number(process.env.MC_PORT || 25565),
  username,
  auth: process.env.MC_AUTH || "offline",
  version: process.env.MC_VERSION || false,
  owner: process.env.BOT_OWNER || "",
  prefix: process.env.CHAT_PREFIX || "!"
});
