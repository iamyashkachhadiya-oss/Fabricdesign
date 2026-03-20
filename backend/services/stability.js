/**
 * Stability AI Image Generation Service
 * Uses the Stability AI Core API.
 *
 * When STABILITY_API_KEY is NOT set, falls back to Pollinations.ai (free, no key needed)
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
  if (!process.env.STABILITY_API_KEY) {
    console.log("[Stability] No API key — using Pollinations.ai (free AI generation)");
    return generateWithPollinations(prompt, "stability");
  }

  const apiKey = process.env.STABILITY_API_KEY;

  const response = await axios.post(
    "https://api.stability.ai/v2beta/stable-image/generate/core",
    {
      prompt: TEXTILE_PREFIX + prompt,
      output_format: "webp",
      width: 1024,
      height: 1024,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    }
  );

  const imageBase64 = response.data?.image;
  if (!imageBase64) {
    throw new Error("Stability AI returned no image data");
  }

  return {
    url: `data:image/webp;base64,${imageBase64}`,
    isMock: false,
  };
}

/**
 * Pollinations.ai — Free AI image generation (FLUX model), no API key required.
 * Uses a different seed per model so each model produces a distinct result.
 */
async function generateWithPollinations(prompt, model) {
  const enrichedPrompt = `${TEXTILE_PREFIX}${prompt}`;
  // Offset seed differently per model for visual variety
  const seed = hashString(`${model}:${prompt}`) + 2000;

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(enrichedPrompt)}?width=800&height=800&seed=${seed}&model=flux&nologo=true`;

  try {
    const response = await axios.get(url, { responseType: "arraybuffer", timeout: 60000 });
    const base64 = Buffer.from(response.data).toString("base64");
    const mimeType = response.headers["content-type"] || "image/jpeg";

    return {
      url: `data:${mimeType};base64,${base64}`,
      isMock: true,
    };
  } catch (err) {
    // When Pollinations is 500/offline, we return a clean placeholder explaining the outage.
    const textUrl = `https://placehold.co/800x800/1e1e2a/e8e8f0?text=Free+AI+Generator+Offline%0A(High+Traffic)%0A%0AWait+or+Add+API+Key`;
    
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
