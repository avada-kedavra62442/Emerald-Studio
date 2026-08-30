import express from "express";

import {
  generateImage,
  editImage
} from "../services/geminiService.js";

const router = express.Router();

/*
 * POST /api/ai/generate
 *
 * Generates a brand-new image from a text prompt.
 */
router.post("/generate", async (req, res) => {
  try {
    const {
      prompt,
      aspectRatio = "1:1",
      imageSize = "1K"
    } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid image generation prompt."
      });
    }

    const cleanedPrompt = prompt.trim();

    if (cleanedPrompt.length < 3) {
      return res.status(400).json({
        success: false,
        error: "Your prompt is too short."
      });
    }

    const image = await generateImage({
      prompt: cleanedPrompt,
      aspectRatio,
      imageSize
    });

    return res.json({
      success: true,
      image: {
        data: image.imageData,
        mimeType: image.mimeType,
        url: `data:${image.mimeType};base64,${image.imageData}`
      }
    });

  } catch (error) {
    console.error("Generate route error:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Image generation failed."
    });
  }
});


/*
 * POST /api/ai/edit
 *
 * Edits an existing image using a natural-language prompt.
 */
router.post("/edit", async (req, res) => {
  try {
    const {
      prompt,
      imageData,
      mimeType
    } = req.body;

    if (!prompt || !imageData || !mimeType) {
      return res.status(400).json({
        success: false,
        error: "Prompt, image data, and MIME type are required."
      });
    }

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (!allowedTypes.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        error:
          "Unsupported image type. Please use PNG, JPEG, or WebP."
      });
    }

    const cleanedPrompt = prompt.trim();

    if (cleanedPrompt.length < 3) {
      return res.status(400).json({
        success: false,
        error: "Your editing prompt is too short."
      });
    }

    const image = await editImage({
      prompt: cleanedPrompt,
      imageData,
      mimeType
    });

    return res.json({
      success: true,
      image: {
        data: image.imageData,
        mimeType: image.mimeType,
        url: `data:${image.mimeType};base64,${image.imageData}`
      }
    });

  } catch (error) {
    console.error("Edit route error:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Image editing failed."
    });
  }
});


export default router;