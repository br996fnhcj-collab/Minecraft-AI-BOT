const express = require("express");
const crypto = require("crypto");
const { askVoiceIntent } = require("./ai");

function safeTokenEqual(a, b) {
  if (!a || !b) return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function startVoiceGateway({ bot, owner }) {
  const token = process.env.VOICE_BRIDGE_TOKEN || "";
  const port = Number(process.env.VOICE_HTTP_PORT || 8787);
  const app = express();
  app.use(express.json({ limit: "16kb" }));

  let lastRequestAt = 0;
  const minInterval = Math.max(1000, Number(process.env.VOICE_COOLDOWN_MS || 1800));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "minecraft-voice-text-gateway" });
  });

  app.post("/voice-text", async (req, res) => {
    if (!token) return res.status(503).json({ error: "VOICE_BRIDGE_TOKEN is not configured" });

    const supplied = (req.get("authorization") || "").replace(/^Bearer\\s+/i, "");
    if (!safeTokenEqual(supplied, token)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 500) {
      return res.status(400).json({ error: "text must contain 1 to 500 characters" });
    }
    if (Date.now() - lastRequestAt < minInterval) {
      return res.status(429).json({ error: "Please wait before sending another voice transcript" });
    }
    if (!owner) return res.status(503).json({ error: "BOT_OWNER is not configured" });
    lastRequestAt = Date.now();

    try {
      const intent = await askVoiceIntent(text, owner);
      const result = bot.executeVoiceAction(intent);
      if (!result.ok && intent.action !== "unknown") {
        return res.status(409).json({ transcript: text, intent, result });
      }
      return res.json({ transcript: text, intent, result });
    } catch (error) {
      console.error("Voice gateway error:", error.message);
      return res.status(500).json({ error: "Could not process the voice request" });
    }
  });

  const server = app.listen(port, "0.0.0.0", () => {
    console.log("Voice text gateway listening on port " + port);
  });
  return server;
}

module.exports = { startVoiceGateway };
