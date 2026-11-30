export type SkinPalette = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  accent: string;
};

const palettes: Record<string, string> = {
  red: "#a8323e",
  blue: "#315b91",
  green: "#426d55",
  purple: "#694d88",
  white: "#d9dce2",
  black: "#252832"
};

function choosePalette(prompt: string): SkinPalette {
  const p = prompt.toLowerCase();
  const accent = Object.keys(palettes).find((name) => p.includes(name)) ?? "red";
  const shirt = p.includes("hoodie") ? "#333740" : p.includes("jacket") ? "#414957" : "#343943";
  const hair = p.includes("blond") || p.includes("blonde") ? "#c6a45e" : p.includes("black hair") ? "#242329" : "#493329";
  return {
    skin: "#c98f70",
    hair,
    shirt,
    pants: p.includes("jeans") ? "#344a69" : "#292d36",
    accent: palettes[accent]
  };
}

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/**
 * Creates a standards-sized 64x64 Java skin texture.
 * This is a local placeholder texture builder, not the AI renderer.
 * The layout uses the standard Minecraft skin UV coordinates.
 */
export function createSkinTexture(prompt: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");

  const c = choosePalette(prompt);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 64);

  // Head base layer: top, bottom, right, front, left, back.
  rect(ctx, 8, 0, 8, 8, c.hair);
  rect(ctx, 16, 0, 8, 8, c.skin);
  rect(ctx, 0, 8, 8, 8, c.skin);
  rect(ctx, 8, 8, 8, 8, c.skin);
  rect(ctx, 16, 8, 8, 8, c.skin);
  rect(ctx, 24, 8, 8, 8, c.skin);
  rect(ctx, 8, 8, 8, 2, c.hair);
  rect(ctx, 9, 12, 1, 1, "#29252a");
  rect(ctx, 14, 12, 1, 1, "#29252a");
  rect(ctx, 11, 14, 2, 1, "#8c514b");

  // Torso base layer.
  rect(ctx, 20, 16, 8, 4, c.shirt);
  rect(ctx, 28, 16, 8, 4, c.shirt);
  rect(ctx, 16, 20, 4, 12, c.shirt);
  rect(ctx, 20, 20, 8, 12, c.shirt);
  rect(ctx, 28, 20, 4, 12, c.shirt);
  rect(ctx, 32, 20, 8, 12, c.shirt);
  rect(ctx, 23, 21, 2, 7, c.accent);

  // Right leg base layer.
  rect(ctx, 4, 16, 4, 4, c.pants);
  rect(ctx, 8, 16, 4, 4, c.pants);
  rect(ctx, 0, 20, 4, 12, c.pants);
  rect(ctx, 4, 20, 4, 12, c.pants);
  rect(ctx, 8, 20, 4, 12, c.pants);
  rect(ctx, 12, 20, 4, 12, c.pants);

  // Left leg base layer.
  rect(ctx, 20, 48, 4, 4, c.pants);
  rect(ctx, 24, 48, 4, 4, c.pants);
  rect(ctx, 16, 52, 4, 12, c.pants);
  rect(ctx, 20, 52, 4, 12, c.pants);
  rect(ctx, 24, 52, 4, 12, c.pants);
  rect(ctx, 28, 52, 4, 12, c.pants);

  // Right arm base layer.
  rect(ctx, 44, 16, 4, 4, c.skin);
  rect(ctx, 48, 16, 4, 4, c.skin);
  rect(ctx, 40, 20, 4, 12, c.skin);
  rect(ctx, 44, 20, 4, 12, c.shirt);
  rect(ctx, 48, 20, 4, 12, c.shirt);
  rect(ctx, 52, 20, 4, 12, c.skin);

  // Left arm base layer.
  rect(ctx, 36, 48, 4, 4, c.skin);
  rect(ctx, 40, 48, 4, 4, c.skin);
  rect(ctx, 32, 52, 4, 12, c.skin);
  rect(ctx, 36, 52, 4, 12, c.shirt);
  rect(ctx, 40, 52, 4, 12, c.shirt);
  rect(ctx, 44, 52, 4, 12, c.skin);

  // Outer head layer: simple hair cap and fringe.
  rect(ctx, 40, 0, 8, 8, c.hair);
  rect(ctx, 48, 0, 8, 8, c.hair);
  rect(ctx, 32, 8, 8, 8, c.hair);
  rect(ctx, 40, 8, 8, 8, c.hair);
  rect(ctx, 48, 8, 8, 8, c.hair);
  rect(ctx, 56, 8, 8, 8, c.hair);
  rect(ctx, 40, 8, 8, 2, c.hair);

  return canvas;
}

export function downloadSkin(canvas: HTMLCanvasElement, filename = "skinforge-skin.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
