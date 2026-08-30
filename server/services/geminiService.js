import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

const IMAGE_MODEL =
  process.env.GEMINI_IMAGE_MODEL ||
  "gemini-3.1-flash-image";

if (!apiKey) {
  console.warn(
    "WARNING: GEMINI_API_KEY is missing."
  );
}

const ai = new GoogleGenAI({
  apiKey
});


function getImageFromInteraction(interaction) {
  if (interaction?.output_image?.data) {
    return {
      imageData: interaction.output_image.data,
      mimeType:
        interaction.output_image.mime_type ||
        "image/png"
    };
  }

  for (const step of interaction?.steps || []) {
    if (step.type !== "model_output") continue;

    for (const content of step.content || []) {
      if (content.type === "image" && content.data) {
        return {
          imageData: content.data,
          mimeType:
            content.mime_type ||
            "image/png"
        };
      }
    }
  }

  return null;
}


/**
 * Generate a new image.
 */
export async function generateImage({
  prompt,
  aspectRatio = "1:1",
  imageSize = "1K"
}) {
  try {
    const interaction =
      await ai.interactions.create({
        model: IMAGE_MODEL,

        input: prompt,

        response_format: {
          type: "image",
          aspect_ratio: aspectRatio,
          image_size: imageSize
        }
      });

    const image =
      getImageFromInteraction(interaction);

    if (!image) {
      throw new Error(
        "Gemini completed the request but did not return an image."
      );
    }

    return {
      ...image,

      interactionId:
        interaction.id || null
    };

  } catch (error) {
    console.error(
      "Gemini generation error:",
      error
    );

    throw error;
  }
}


/**
 * Edit an existing image.
 */
export async function editImage({
  prompt,
  imageData,
  mimeType,
  previousInteractionId = null,
  aspectRatio = null,
  imageSize = "1K"
}) {
  try {

    const cleanBase64 =
      imageData.replace(
        /^data:image\/[^;]+;base64,/,
        ""
      );


    const input = [
      {
        type: "image",
        mime_type: mimeType,
        data: cleanBase64
      },

      {
        type: "text",
        text: prompt
      }
    ];


    const request = {
      model: IMAGE_MODEL,

      input,

      response_format: {
        type: "image",
        ...(aspectRatio
          ? {
              aspect_ratio: aspectRatio
            }
          : {}),
        image_size: imageSize
      }
    };


    if (previousInteractionId) {
      request.previous_interaction_id =
        previousInteractionId;
    }


    const interaction =
      await ai.interactions.create(
        request
      );


    const image =
      getImageFromInteraction(
        interaction
      );


    if (!image) {
      throw new Error(
        "Gemini completed the edit but did not return an image."
      );
    }


    return {
      ...image,

      interactionId:
        interaction.id || null
    };

  } catch (error) {

    console.error(
      "Gemini editing error:",
      error
    );

    throw error;
  }
}