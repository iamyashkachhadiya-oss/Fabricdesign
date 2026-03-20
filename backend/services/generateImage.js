/**
 * Unified generateImage abstraction.
 * Routes prompt+model to the correct provider service.
 *
 * @param {string} prompt - Fabric design description
 * @param {string} model  - "openai" | "gemini" | "stability"
 * @returns {Promise<{ url: string, isMock: boolean }>}
 */
const openaiService = require("./openai");
const geminiService = require("./gemini");
const stabilityService = require("./stability");

const MODEL_MAP = {
  openai: openaiService,
  gemini: geminiService,
  stability: stabilityService,
};

async function generateImage(prompt, model) {
  const service = MODEL_MAP[model];
  if (!service) {
    throw new Error(`Unknown model: "${model}". Valid options: ${Object.keys(MODEL_MAP).join(", ")}`);
  }
  return service.generate(prompt);
}

module.exports = generateImage;
