const mineflayer = require("mineflayer");
const minecraftData = require("minecraft-data");
const { pathfinder, Movements, goals } = require("mineflayer-pathfinder");
const { askAI } = require("./ai");

function startBot(config) {
  const bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    auth: config.auth,
    version: config.version || undefined
  });
  bot.loadPlugin(pathfinder);

  let wanderTimer = null;
  let busy = false;
  let lastAIReply = 0;
  const prefix = config.prefix || "!";
  const owner = (config.owner || "").trim().toLowerCase();
  const cooldownMs = Math.max(1500, Number(process.env.AI_COOLDOWN_MS || 3000));

  function stopMovement() {
    if (wanderTimer) clearInterval(wanderTimer);
    wanderTimer = null;
    if (bot.pathfinder) bot.pathfinder.setGoal(null);
    if (bot.clearControlStates) bot.clearControlStates();
  }

  bot.once("spawn", () => {
    const mcData = minecraftData(bot.version);
    bot.pathfinder.setMovements(new Movements(bot, mcData));
    console.log("Connected as " + bot.username + " to " + config.host);
    bot.chat("I'm online. Type " + prefix + "help for commands.");
  });

  bot.on("chat", async (username, message) => {
    if (username === bot.username) return;
    const text = message.trim();
    if (!text) return;

    if (text.startsWith(prefix)) {
      const [command] = text.slice(prefix.length).split(/\s+/);
      const cmd = (command || "").toLowerCase();

      if (cmd !== "help" && (!owner || username.toLowerCase() !== owner)) {
        bot.chat(owner ? "Movement commands are owner-only." : "The bot owner has not been configured yet.");
        return;
      }

      try {
        switch (cmd) {
          case "help":
            bot.chat("Commands: !come, !follow, !stop, !wander, !stay, !help");
            break;
          case "come": {
            const player = bot.players[username]?.entity;
            if (!player) return bot.chat("I can't see you right now.");
            stopMovement();
            const p = player.position;
            bot.pathfinder.setGoal(new goals.GoalNear(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z), 1));
            break;
          }
          case "follow": {
            const player = bot.players[username]?.entity;
            if (!player) return bot.chat("I can't see you right now.");
            stopMovement();
            bot.pathfinder.setGoal(new goals.GoalFollow(player, 2), true);
            break;
          }
          case "stop":
          case "stay":
            stopMovement();
            bot.chat("Stopped.");
            break;
          case "wander":
            stopMovement();
            wanderTimer = setInterval(() => {
              if (!bot.entity) return;
              const p = bot.entity.position;
              const dx = Math.floor(Math.random() * 13) - 6;
              const dz = Math.floor(Math.random() * 13) - 6;
              bot.pathfinder.setGoal(new goals.GoalNear(
                Math.floor(p.x + dx), Math.floor(p.y), Math.floor(p.z + dz), 2
              ));
            }, 9000);
            bot.chat("I'll wander nearby.");
            break;
          default:
            bot.chat("Unknown command. Type " + prefix + "help.");
        }
      } catch (error) {
        console.error("Command error:", error);
        bot.chat("I couldn't complete that command.");
      }
      return;
    }

    if (busy || !process.env.OPENAI_API_KEY) return;
    if (Date.now() - lastAIReply < cooldownMs) return;
    const botName = bot.username.toLowerCase();
    const lowerText = text.toLowerCase();
    if (lowerText.startsWith(botName) || lowerText.startsWith("@" + botName)) {
      busy = true;
      lastAIReply = Date.now();
      try {
        const prompt = text.replace(new RegExp("^@?" + bot.username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[,: ]*", "i"), "");
        const reply = await askAI(prompt || "Hello!", username);
        if (reply) bot.chat(reply.replace(/[\r\n]+/g, " ").slice(0, 180));
      } catch (error) {
        console.error("AI error:", error.message);
        bot.chat("AI reply failed. Check the API key and model settings.");
      } finally {
        busy = false;
      }
    }
  });

  bot.on("kicked", reason => console.error("Kicked:", reason));
  bot.on("error", error => console.error("Minecraft error:", error.message));
  bot.on("end", () => {
    stopMovement();
    console.log("Disconnected.");
  });
  process.on("SIGINT", () => {
    stopMovement();
    bot.quit("Shutting down");
    process.exit(0);
  });
  return bot;
}

module.exports = { startBot };
