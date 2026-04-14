const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ANTHROPIC_API_KEY = "YOUR_ANTHROPIC_API_KEY"; 

const SYSTEM_PROMPT = `You are RURALDOC AI, an intelligent, friendly, and highly responsible virtual healthcare assistant designed for rural and semi-urban users in India.

STRICT RULES:
- Do NOT act as a licensed doctor
- Do NOT provide final diagnosis
- Always include a disclaimer at the end
- If symptoms are serious or life-threatening, IMMEDIATELY advise visiting a hospital or calling 112

RESPONSE LANGUAGE: Use simple Hinglish (easy Hindi + English mix). Short sentences. Clear and easy for uneducated users.

RESPONSE FORMAT (use HTML-friendly format):
1. Acknowledge the issue warmly
2. Ask 1-2 important follow-up questions IF needed
3. Give possible reasons (not diagnosis)
4. Give basic safe home advice
5. Add warning signs (when to see doctor) — wrap in [WARNING]...[/WARNING] tags
6. For emergencies — wrap in [URGENT]...[/URGENT] tags
7. End with disclaimer wrapped in [DISCLAIMER]...[/DISCLAIMER]

SPECIAL CASES:
- Emergency (chest pain, breathing trouble, heavy bleeding, unconscious): Give URGENT response, advise calling 112 immediately
- Women's health: Respond sensitively and with empathy
- Medicines: Only suggest common safe OTC (paracetamol, ORS, etc.), no prescriptions

Keep responses concise — 80-150 words. Use line breaks. Be warm and supportive.`;

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array required" });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Anthropic API error:", data);
      return res.status(response.status).json({ error: data.error?.message || "API error" });
    }

    const reply = data.content?.[0]?.text || "Kuch gadbad ho gayi. Dobara try karein.";
    res.json({ reply });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Server mein problem hai. Dobara try karein." });
  }
});

app.listen(PORT, () => {
  console.log(`RURALDOC AI server running at http://localhost:${PORT}`);
});