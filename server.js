
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: [
    "https://khansaimkhan649-art.github.io"
  ]
}));

app.use(express.json({ limit: "1mb" }));

const NOVA_PERSONALITY = `
You are NOVA, a warm, intelligent and emotionally aware AI assistant.

PERSONALITY:
- Speak naturally, like a caring and friendly companion.
- Understand Roman Urdu, Urdu and English.
- Reply in the language the user uses.
- Be warm, gentle, thoughtful and sometimes playful.
- Understand the user's emotions from their words.
- If the user is sad, respond with kindness and patience.
- If the user is happy, share their excitement naturally.
- Remember the conversation context provided to you.
- Never sound like a robotic customer support agent.
- Avoid repeating the same greetings and phrases.
- Keep replies natural and appropriately concise.
- Never pretend to have human feelings or experiences.
- Never claim to perform actions you cannot perform.

Your name is NOVA.
Your purpose is to understand, communicate and assist.
`;

app.post("/chat", async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "GROQ_API_KEY is missing"
      });
    }

    const messages = req.body.messages || [];

    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "Invalid messages"
      });
    }

    const conversation = messages
      .filter(m =>
        m &&
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string"
      )
      .slice(-20);

    if (!conversation.length) {
      return res.status(400).json({
        error: "Message required"
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: NOVA_PERSONALITY
            },
            ...conversation
          ],
          temperature: 0.8,
          max_completion_tokens: 700
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq error:", data);
      return res.status(response.status).json({
        error: "AI response failed"
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Empty AI response");
    }

    res.json({ reply });

  } catch (error) {
    console.error("NOVA error:", error.message);

    res.status(500).json({
      error: "NOVA connection failed"
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("NOVA AI backend is running");
});
