/**
 * OpenAI Image Generation Service
 * Uses gpt-image-1 model via the OpenAI SDK.
 *
 * When OPENAI_API_KEY is NOT set, falls back to Pollinations.ai (free, no key needed)
 * which generates REAL AI images from the prompt using FLUX AI.
 */
const OpenAI = require("openai");
const axios = require("axios");

// Textile-specific prefix that guides the AI toward fabric pattern outputs
const TEXTILE_PREFIX =
  "textile fabric pattern design swatch, professional photography, studio lighting, high resolution: ";

/**
 * @param {string} prompt
 * @returns {Promise<{ url: string, isMock: boolean }>}
 */
async function generate(prompt) {
  if (!process.env.OPENAI_API_KEY) {
    console.log("[OpenAI] No API key — using Pollinations.ai (free AI generation)");
    return generateWithPollinations(prompt, "openai");
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await client.images.generate({
    model: "gpt-image-1",
    prompt: TEXTILE_PREFIX + prompt,
    n: 1,
    size: "1024x1024",
  });

  const imageData = response.data[0];
  // gpt-image-1 returns base64 by default; convert to data URL
  if (imageData.b64_json) {
    return {
      url: `data:image/png;base64,${imageData.b64_json}`,
      isMock: false,
    };
  }

  return { url: imageData.url, isMock: false };
}

/**
 * Pollinations.ai — Free AI image generation (FLUX model), no API key required.
 * Returns the image as a base64 data URL so it can be downloaded by the user.
 */
async function generateWithPollinations(prompt, model) {
  const enrichedPrompt = `${TEXTILE_PREFIX}${prompt}`;
  const seed = hashString(`${model}:${prompt}`);

  // Pollinations.ai image URL — FLUX AI generates a real image from the prompt
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(enrichedPrompt)}?width=800&height=800&seed=${seed}&model=flux&nologo=true`;

  try {
    // Fetch the image and convert to base64 so it can be downloaded
    const response = await axios.get(url, { responseType: "arraybuffer", timeout: 60000 });
    const base64 = Buffer.from(response.data).toString("base64");
    const mimeType = response.headers["content-type"] || "image/jpeg";

    return {
      url: `data:${mimeType};base64,${base64}`,
      isMock: true, // still flagged as "mock" since no real OpenAI key was used
    };
  } catch (err) {
    // When Pollinations is 500/offline, we return a clean placeholder explaining the outage.
    const textUrl = `https://placehold.co/800x800/2a2a35/e8e8f0?text=Free+AI+Generator+Offline%0A(High+Traffic)%0A%0AWait+or+Add+API+Key`;
    return {
      url: textUrl,
      isMock: true,
      error: "Pollinations.ai is currently overloaded."
    };
  }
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
