import { NextResponse } from "next/server";
import sharp from "sharp";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_PROMPT_LENGTH = 500;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 4;
const requestWindows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  try {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const window = requestWindows.get(forwarded);
    if (window && window.resetAt > now && window.count >= MAX_REQUESTS_PER_WINDOW) {
      return NextResponse.json({ error: "Generation limit reached for this connection. Wait a few minutes and try again." }, { status: 429 });
    }
    if (!window || window.resetAt <= now) requestWindows.set(forwarded, { count: 1, resetAt: now + WINDOW_MS });
    else requestWindows.set(forwarded, { count: window.count + 1, resetAt: window.resetAt });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI generation is not configured yet. Add OPENAI_API_KEY to the Vercel project environment variables." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const armModel = body.armModel === "classic" ? "classic" : "slim";

    if (prompt.length < 4 || prompt.length > MAX_PROMPT_LENGTH) {
      return NextResponse.json({ error: "Enter a skin description between 4 and 500 characters." }, { status: 400 });
    }

    const imagePrompt = `Create a Minecraft Java Edition player skin texture atlas from this character brief: "${prompt}".

OUTPUT REQUIREMENTS:
- Output ONLY one square, flat, 2D Minecraft Java skin UV texture atlas. Never show a character preview, mannequin, scene, background, grid guide, labels, text, watermark, or perspective view.
- The complete image is a single 64 by 64 pixel skin atlas represented as a clean square image. Use the standard Minecraft Java 64x64 skin UV layout, with every UV island in its correct location.
- Use crisp pixel art with hard pixel edges, no anti-aliasing, no blur, no gradients, and no soft shadows.
- Fill the head, torso, both arms, and both legs with the requested design. Make the face readable at Minecraft scale. Hair, clothing, footwear and accessories must continue consistently across the corresponding UV faces.
- Respect the ${armModel === "slim" ? "Alex slim 3-pixel arm" : "Steve classic 4-pixel arm"} model.
- Base skin layer must be fully opaque. Outer-layer UV regions may contain matching hair, sleeves, jacket details, shoes, accessories, and other clothing overlays. Do not leave accidental blank or unrelated regions.
- Keep all details aligned to the standard UV islands. Do not draw outlines around UV islands and do not add separators.
- Design interpretation must prioritize the user's exact clothing, colours, hairstyle, accessories, and character details. Do not replace specific requested items with generic streetwear.

The final image itself is the texture atlas, not an illustration of the texture atlas.`;

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-sunburst",
        prompt: imagePrompt,
        size: "1024x1024",
        quality: "high",
        output_format: "png",
        n: 1
      }),
      signal: AbortSignal.timeout(110000)
    });

    const result = await response.json();
    if (!response.ok) {
      const message = result?.error?.message || "The image provider rejected the generation request.";
      return NextResponse.json({ error: message }, { status: response.status === 429 ? 429 : 502 });
    }

    const encoded = result?.data?.[0]?.b64_json;
    if (typeof encoded !== "string" || !encoded.length) {
      return NextResponse.json({ error: "The image provider returned no image. Please try again." }, { status: 502 });
    }

    const input = Buffer.from(encoded, "base64");
    const png = await sharp(input)
      .resize(64, 64, { fit: "fill", kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();

    return NextResponse.json({
      image: `data:image/png;base64,${png.toString("base64")}`,
      width: 64,
      height: 64,
      model: "gpt-image-2.5-sunburst"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected generation error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
