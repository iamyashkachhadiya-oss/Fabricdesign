/**
 * Google Gemini Image Generation Service
 * Uses Imagen 3.0 via the Gemini REST API.
 *
 * When GEMINI_API_KEY is NOT set, falls back to Pollinations.ai (free, no key needed)
 * which generates REAL AI images from the prompt using FLUX AI.
 */
const axios = require("axios");

const TEXTILE_PREFIX =
  "textile fabric pattern design swatch, professional photography, studio lighting, high resolution: ";

/**
 * @param {string} prompt
 * @returns {Promise<{ url: string, isMock: boolean }>}
 */
async function generate(prompt) {
  if (!process.env.GEMINI_API_KEY) {
    console.log("[Gemini] No API key — using Pollinations.ai (free AI generation)");
    return generateWithPollinations(prompt, "gemini");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`;

  const body = {
    instances: [{ prompt: TEXTILE_PREFIX + prompt }],
    parameters: {
      sampleCount: 1,
      aspectRatio: "1:1",
    },
  };

  const response = await axios.post(endpoint, body);
  const prediction = response.data?.predictions?.[0];

  if (!prediction?.bytesBase64Encoded) {
    throw new Error("Gemini API returned no image data");
  }

  return {
    url: `data:image/png;base64,${prediction.bytesBase64Encoded}`,
    isMock: false,
  };
}

/**
 * Pollinations.ai — Free AI image generation (FLUX model), no API key required.
 * Uses a different seed per model so each model produces a distinct result.
 */
async function generateWithPollinations(prompt, model) {
  const enrichedPrompt = `${TEXTILE_PREFIX}${prompt}`;
  // Offset seed so gemini result differs from openai
  const seed = hashString(`${model}:${prompt}`) + 1000;

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(enrichedPrompt)}?width=800&height=800&seed=${seed}&model=flux&nologo=true`;

  const response = await axios.get(url, { responseType: "arraybuffer", timeout: 60000 });
  const base64 = Buffer.from(response.data).toString("base64");
  const mimeType = response.headers["content-type"] || "image/jpeg";

  return {
    url: `data:${mimeType};base64,${base64}`,
    isMock: true,
  };
}

function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

module.exports = { generate };
