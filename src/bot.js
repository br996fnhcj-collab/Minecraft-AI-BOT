const mineflayer = require("mineflayer");
const minecraftData = require("minecraft-data");
const { pathfinder, Movements, goals } = require("mineflayer-pathfinder");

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
  const owner = (config.owner || "").trim().toLowerCase();
  const authPassword = (config.authPassword || "").trim();

  function stopMovement() {
    if (wanderTimer) clearInterval(wanderTimer);
    wanderTimer = null;
    if (bot.pathfinder) bot.pathfinder.setGoal(null);
    if (bot.clearControlStates) bot.clearControlStates();
  }

  function ownerEntity() {
    if (!owner) return null;
    const player = Object.values(bot.players).find(
      entry => entry.username && entry.username.toLowerCase() === owner
    );
    return player?.entity || null;
  }

  function executeVoiceAction(intent) {
    if (!bot.entity || !bot.pathfinder) {
      return { ok: false, message: "البوت لم يدخل العالم بعد." };
    }

    const player = ownerEntity();
    switch (intent.action) {
      case "follow":
        if (!player) return { ok: false, message: "ما أقدر أشوف صاحب البوت حاليًا." };
        stopMovement();
        bot.pathfinder.setGoal(new goals.GoalFollow(player, 2), true);
        return { ok: true, message: "بدأت ألحقك." };

      case "come":
        if (!player) return { ok: false, message: "ما أقدر أشوفك حاليًا." };
        stopMovement();
        {
          const p = player.position;
          bot.pathfinder.setGoal(new goals.GoalNear(
            Math.floor(p.x), Math.floor(p.y), Math.floor(p.z), 1
          ));
        }
        return { ok: true, message: "جايك." };

      case "stop":
        stopMovement();
        return { ok: true, message: "وقفت." };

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
        return { ok: true, message: "بستكشف المنطقة القريبة." };

      case "say":
        if (intent.reply) bot.chat(intent.reply.replace(/[\\r\\n]+/g, " ").slice(0, 180));
        return { ok: true, message: intent.reply || "حاضر." };

      default:
        return { ok: false, message: intent.reply || "ما فهمت الطلب." };
    }
  }

  bot.on("spawn", () => {
    const mcData = minecraftData(bot.version);
    bot.pathfinder.setMovements(new Movements(bot, mcData));
    console.log("Connected as " + bot.username + " to " + config.host);
    if (authPassword) {
      setTimeout(() => {
        if (bot.entity) bot.chat("/register " + authPassword + " " + authPassword);
      }, 1500);
    } else {
      console.warn("AUTH_PASSWORD is not set; automatic server registration/login is disabled.");
    }
    bot.chat("أنا جاهز. التحكم الصوتي ينتظر ربط جسر الصوت.");
  });

  let authLoginSent = false;
  bot.on("message", jsonMsg => {
    if (!authPassword || authLoginSent) return;
    const text = String(jsonMsg?.toString?.() || "").toLowerCase();
    const alreadyRegistered =
      /already registered|already exists|already have an account|account already exists/.test(text) ||
      /مسجل مسبقا|مسجل مسبقاً|مسجل بالفعل|لديك حساب|الحساب موجود/.test(text);
    const loginPrompt =
      /please login|please log in|use \/login|you need to login/.test(text) ||
      /سجل الدخول|قم بتسجيل الدخول|اكتب \/login/.test(text);
    if (alreadyRegistered || loginPrompt) {
      authLoginSent = true;
      setTimeout(() => {
        if (bot.entity) bot.chat("/login " + authPassword);
      }, 500);
    }
  });

  bot.on("chat", (username, message) => {
    if (username === bot.username) return;
    // Deliberately no text movement commands: movement is controlled by the voice gateway.
    console.log("[Minecraft chat] " + username + ": " + message);
  });

  bot.on("kicked", reason => console.error("Kicked:", reason));
  bot.on("error", error => console.error("Minecraft error:", error.message));
  bot.on("end", () => {
    authLoginSent = false;
    stopMovement();
    console.log("Disconnected.");
  });
  process.on("SIGINT", () => {
    stopMovement();
    bot.quit("Shutting down");
    process.exit(0);
  });

  bot.executeVoiceAction = executeVoiceAction;
  return bot;
}

module.exports = { startBot };
