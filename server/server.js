import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});


// ✅ 1. API ROUTE (MUST BE FIRST)
app.post("/generate", async (req, res) => {
  try {
    const { text } = req.body;

    const prompt = `
You are an AI that helps users think quickly.

Convert the following content into:
1. 3 short key insights
2. 2 thought-provoking questions
3. 3 short "thought starter" sentences users can click

Keep everything very short (max 10 words each).

Content:
${text}

Respond ONLY in JSON:
{
  "insights": [],
  "questions": [],
  "starters": []
}
`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }]
    });

    let output = response.choices[0].message.content;

    // 🔥 Clean output (important)
    output = output.replace(/```json|```/g, "").trim();

    let parsed;

    try {
      parsed = JSON.parse(output);
    } catch (e) {
      console.log("RAW OUTPUT:", output);

      // fallback if JSON breaks
      parsed = {
        insights: ["Could not parse insights"],
        questions: ["Could not parse questions"],
        starters: ["Try again"]
      };
    }

    res.json(parsed);

  } catch (err) {
    console.error("API ERROR:", err);
    res.status(500).json({ error: "Failed to generate" });
  }
});


// ✅ 2. Serve frontend
app.use(express.static(path.join(__dirname, "../client")));


// ✅ 3. Fallback (MUST BE LAST)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});