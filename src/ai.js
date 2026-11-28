const OpenAI = require("openai");

let client;
function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

async function askAI(message, player) {
  const ai = getClient();
  if (!ai) return null;
  const response = await ai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    instructions: "You are a concise, friendly Minecraft Java server companion. Reply in the language used by the player. Keep replies suitable for public server chat and under 180 characters. Never claim to see or do something you cannot.",
    input: player + ": " + message
  });
  return (response.output_text || "").trim().slice(0, 180) || null;
}

module.exports = { askAI };
