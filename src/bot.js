const mineflayer = require("mineflayer");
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
  const prefix = config.prefix;

  function stopMovement() {
    if (wanderTimer) clearInterval(wanderTimer);
    wanderTimer = null;
    bot.pathfinder.setGoal(null);
    bot.clearControlStates();
  }

  bot.once("spawn", () => {
    const movements = new Movements(bot);
    bot.pathfinder.setMovements(movements);
    console.log("Connected as " + bot.username + " to " + config.host);
    bot.chat("I'm online. Type " + prefix + "help for commands.");
  });

  bot.on("chat", async (username, message) => {
    if (username === bot.username) return;
    const text = message.trim();
    if (text.startsWith(prefix)) {
      const [command, ...args] = text.slice(prefix.length).split(/\s+/);
      const target = args.join(" ");
      try {
        switch ((command || "").toLowerCase()) {
          case "help":
            bot.chat("Commands: !come, !follow, !stop, !wander, !stay, !help");
            break;
          case "come": {
            const player = bot.players[username]?.entity;
            if (!player) return bot.chat("I can't see you right now.");
            stopMovement();
            bot.pathfinder.setGoal(new goals.GoalNear(player.position.x, player.position.y, player.position.z, 1));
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
              bot.pathfinder.setGoal(new goals.GoalNear(p.x + dx, p.y, p.z + dz, 2));
            }, 9000);
            bot.chat("I'll wander nearby.");
            break;
          default:
            bot.chat("Unknown command. Type !help.");
        }
      } catch (error) {
        console.error("Command error:", error);
        bot.chat("I couldn't complete that command.");
      }
      return;
    }

    if (busy || !process.env.OPENAI_API_KEY) return;
    if (text.startsWith(bot.username) || text.startsWith("@" + bot.username)) {
      busy = true;
      try {
        const prompt = text.replace(new RegExp("^@?" + bot.username + "[,: ]*", "i"), "");
        const reply = await askAI(prompt || "Hello!", username);
        if (reply) bot.chat(reply);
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
