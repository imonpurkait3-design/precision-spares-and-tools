export interface AiImageGenerationInput {
  productName: string;
  productDescription: string;
  category: string;
  material: string;
  customPrompt: string;
}

export interface AiImageProviderStatus {
  configured: boolean;
  provider: string | null;
  message: string;
}

export function getAiImageProviderStatus(): AiImageProviderStatus {
  const provider = (process.env.AI_IMAGE_PROVIDER || "").trim().toLowerCase();
  const apiKey = (process.env.AI_IMAGE_API_KEY || "").trim();

  if (!provider || !apiKey) {
    return {
      configured: false,
      provider: null,
      message:
        "AI image generation provider is not configured. Set AI_IMAGE_PROVIDER and AI_IMAGE_API_KEY in server environment variables to enable AI generation. Manual image upload remains fully available."
    };
  }

  return {
    configured: true,
    provider,
    message: `Connected to ${provider.toUpperCase()} server-side image generation API.`
  };
}

export function buildIndustrialStudioPrompt(input: AiImageGenerationInput): string {
  return [
    "Professional commercial studio photography of an industrial engineering component.",
    `Subject: ${input.productName} (${input.category}).`,
    input.material ? `Primary material & finish: ${input.material}.` : "",
    input.productDescription ? `Context: ${input.productDescription}.` : "",
    input.customPrompt ? `Specific visual direction: ${input.customPrompt}.` : "",
    "Style: realistic metallic surfaces, sharp technical precision, clean dark graphite studio backdrop, subtle industrial rim lighting, realistic contact shadows, ultra-high resolution, no text, no watermarks, no fabricated brand logos."
  ]
    .filter(Boolean)
    .join(" ");
}

export async function generateIndustrialProductImage(
  input: AiImageGenerationInput
): Promise<{ buffer: Buffer; mimeType: string; finalPrompt: string }> {
  const status = getAiImageProviderStatus();
  if (!status.configured) {
    throw new Error(status.message);
  }

  const finalPrompt = buildIndustrialStudioPrompt(input);
  const apiKey = process.env.AI_IMAGE_API_KEY!;

  if (status.provider === "openai") {
    const model = process.env.AI_IMAGE_MODEL || "gpt-image-1";
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        prompt: finalPrompt,
        size: "1024x1024",
        response_format: "b64_json"
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI image generation failed (${res.status}): ${errText}`);
    }

    const data = (await res.json()) as { data?: Array<{ b64_json?: string }> };
    const b64 = data.data?.[0]?.b64_json;
    if (!b64) throw new Error("OpenAI returned an empty image payload.");
    return {
      buffer: Buffer.from(b64, "base64"),
      mimeType: "image/png",
      finalPrompt
    };
  }

  if (status.provider === "gemini") {
    const model = process.env.AI_IMAGE_MODEL || "imagen-3.0-generate-002";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instances: [{ prompt: finalPrompt }],
        parameters: { sampleCount: 1, aspectRatio: "4:3" }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini Imagen generation failed (${res.status}): ${errText}`);
    }

    const data = (await res.json()) as {
      predictions?: Array<{ bytesBase64Encoded?: string; mimeType?: string }>;
    };
    const pred = data.predictions?.[0];
    if (!pred?.bytesBase64Encoded) {
      throw new Error("Gemini Imagen returned an empty image payload.");
    }
    return {
      buffer: Buffer.from(pred.bytesBase64Encoded, "base64"),
      mimeType: pred.mimeType || "image/png",
      finalPrompt
    };
  }

  throw new Error(
    `Unsupported AI_IMAGE_PROVIDER "${status.provider}". Supported providers: openai, gemini.`
  );
}
