/**
 * POST /generate
 * Accepts { prompt: string, models: string[] }
 * Returns { images: [{ model: string, url: string, error?: string }] }
 *
 * Fans out requests to all selected model services in parallel.
 */
const express = require("express");
const router = express.Router();
const generateImage = require("../services/generateImage");

router.post("/", async (req, res) => {
  const { prompt, models } = req.body;

  // Validate input
  if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
    return res.status(400).json({ error: "A non-empty prompt is required." });
  }
  if (!Array.isArray(models) || models.length === 0) {
    return res.status(400).json({ error: "At least one model must be selected." });
  }

  const validModels = ["stability"];
  const requested = models.filter((m) => validModels.includes(m));
  if (requested.length === 0) {
    return res.status(400).json({ error: `Models must be one of: ${validModels.join(", ")}` });
  }

  try {
    // Generate 4 variants for the single selected model (stability)
    const promises = [];
    for (let i = 0; i < 4; i++) {
        // We pass the index appended to the prompt to force the free generator to use a unique seed
        // (Since the free Pollinations generator is completely deterministic based on exact prompt text)
        const variationPrompt = `${prompt.trim()} --variant ${i + 1}`;
        promises.push(generateImage(variationPrompt, requested[0]));
    }

    const results = await Promise.allSettled(promises);

    const images = results.map((result, index) => {
      if (result.status === "fulfilled") {
        return { id: `var-${index}`, model: requested[0], ...result.value };
      } else {
        console.error(`[${requested[0]}] Error for variant ${index}:`, result.reason?.message);
        return {
          id: `var-${index}`,
          model: requested[0],
          url: null,
          error: result.reason?.message || "Generation failed",
        };
      }
    });

    res.json({ images });
  } catch (err) {
    console.error("Unexpected error in /generate:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
