import express from "express";
import cors from "cors";
import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const app = express();
app.use(cors());
app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_KEY,
});

app.post("/api/ai", async (req, res) => {
  try {
    const { prompt } = req.body;

    const msg = await anthropic.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    });

    const text = msg?.content?.[0]?.text ?? "";
    res.json({ text });
  } catch (error) {
    console.error("Anthropic error:", error);
    res.status(500).json({ error: "AI request failed" });
  }
});

const port = process.env.PORT || 8787;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
