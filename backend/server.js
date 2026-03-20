/**
 * FabricAI Studio — Backend Entry Point
 * Express server exposing POST /generate for multi-model AI fabric design generation.
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const generateRoute = require("./routes/generate");

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/generate", generateRoute);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ FabricAI Studio backend running on http://localhost:${PORT}`);
  console.log(`💡 API keys loaded: OpenAI=${!!process.env.OPENAI_API_KEY}, Gemini=${!!process.env.GEMINI_API_KEY}, Stability=${!!process.env.STABILITY_API_KEY}`);
});
