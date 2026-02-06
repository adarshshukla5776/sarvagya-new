import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch"; // ✅ REQUIRED for OpenRouter..

dotenv.config();

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ===============================
// 🧠 CHAT MEMORY (NEW – IMPORTANT)
// ===============================
let chatHistory = [
  {
    role: "system",
    content:
      "Always format answers clearly. Use line breaks and proper code blocks when giving code.",
  },
];

// ===============================
// ✅ CHAT API
// ===============================
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.json({ reply: "❌ Message empty hai" });
    }

    // ➕ user message memory me add
    chatHistory.push({ role: "user", content: userMessage });

    // 🔒 memory limit (last 10 messages)
    if (chatHistory.length > 20) {
      chatHistory = [
        chatHistory[0], // system message safe
        ...chatHistory.slice(-19),
      ];
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "Sarvagya AI",
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: chatHistory, // ✅ MEMORY USED HERE
        }),
      }
    );

    const data = await response.json();

    console.log(
      "🧠 OpenRouter RAW RESPONSE:\n",
      JSON.stringify(data, null, 2)
    );

    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      "❌ AI ne response nahi diya";

    // ➕ AI reply memory me add
    chatHistory.push({ role: "assistant", content: reply });

    res.json({ reply });

  } catch (err) {
    console.error("❌ OpenRouter Error:", err);
    res.status(500).json({
      reply: "❌ Server error aaya (API call fail)",
    });
  }
});

// ===============================
// 🧹 CLEAR MEMORY (OPTIONAL – future use)
// ===============================
app.post("/clear-memory", (req, res) => {
  chatHistory = [chatHistory[0]];
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
