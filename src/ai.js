const OpenAI = require("openai");

let client;
function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

async function askVoiceIntent(message, player) {
  const ai = getClient();
  if (!ai) throw new Error("OPENAI_API_KEY is not configured");

  const response = await ai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    instructions: [
      "أنت عقل مساعد يتحكم في لاعب Minecraft Java.",
      "حوّل كلام اللاعب العربي أو الإنجليزي إلى قرار واحد فقط.",
      "follow: الحقني أو امشِ خلفي.",
      "come: تعال إلى مكاني الحالي.",
      "stop: وقف أو انتظر أو لا تتحرك.",
      "wander: استكشف أو تمشّ حولك.",
      "say: سؤال أو كلام يحتاج ردًا نصيًا داخل دردشة اللعبة.",
      "unknown: طلب غير واضح أو شيء لا تدعمه.",
      "لا تخترع إحداثيات ولا تدّع تنفيذ أفعال لم تحدث.",
      "لا تنفذ قتالًا أو تخريبًا أو أوامر إدارية أو أي شيء خارج الحركة البسيطة.",
      "اكتب reply بالعربية وباختصار. عند اختيار say اجعل reply هو الرد الموجه للاعب."
    ].join("\n"),
    input: "صاحب البوت " + player + " قال: " + message,
    text: {
      format: {
        type: "json_schema",
        name: "minecraft_voice_intent",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            action: {
              type: "string",
              enum: ["follow", "come", "stop", "wander", "say", "unknown"]
            },
            reply: { type: "string" }
          },
          required: ["action", "reply"]
        }
      }
    }
  });

  const raw = (response.output_text || "").trim();
  if (!raw) throw new Error("AI returned an empty intent");
  const intent = JSON.parse(raw);
  if (!["follow", "come", "stop", "wander", "say", "unknown"].includes(intent.action)) {
    throw new Error("AI returned an unsupported action");
  }
  return intent;
}

module.exports = { askVoiceIntent };
