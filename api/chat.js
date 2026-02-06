import fetch from "node-fetch";

let chatHistory = [
  {
    role: "system",
    content:
      "Always format answers clearly. Use line breaks and proper code blocks when giving code.",
  },
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body;

    if (!message) {
      return res.json({ reply: "❌ Message empty hai" });
    }

    chatHistory.push({ role: "user", content: message });

    if (chatHistory.length > 20) {
      chatHistory = [
        chatHistory[0],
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
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: chatHistory,
        }),
      }
    );

    const data = await response.json();

    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      "❌ AI ne response nahi diya";

    chatHistory.push({ role: "assistant", content: reply });

    res.status(200).json({ reply });

  } catch (err) {
    console.error("❌ Server error:", err);
    res.status(500).json({ reply: "❌ Server error aaya" });
  }
}