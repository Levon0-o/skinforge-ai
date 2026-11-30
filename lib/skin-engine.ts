export type ArmModel = "slim" | "classic";

type Palette = {
  skin: string;
  skinShade: string;
  hair: string;
  hairLight: string;
  shirt: string;
  shirtShade: string;
  pants: string;
  pantsShade: string;
  accent: string;
  shoe: string;
};

const accents: Record<string, string> = {
  red: "#a8323e", blue: "#477db8", green: "#4c8b68",
  purple: "#8060b0", orange: "#c4773e", white: "#d9dce2",
  yellow: "#c4a84d", pink: "#bd7296", cyan: "#4cabb0"
};

function paletteFromPrompt(prompt: string): Palette {
  const p = prompt.toLowerCase();
  const accentName = Object.keys(accents).find((name) => p.includes(name)) ?? "red";
  const hair = p.includes("blond") || p.includes("blonde") ? "#c6a45e"
    : p.includes("ginger") || p.includes("red hair") ? "#a95d36"
    : p.includes("black hair") ? "#242329"
    : p.includes("white hair") ? "#d5d4ce"
    : p.includes("blue hair") ? "#365c91" : "#493329";
  const shirt = p.includes("white hoodie") ? "#c8cbd0"
    : p.includes("grey hoodie") || p.includes("gray hoodie") ? "#686d76"
    : p.includes("red hoodie") ? "#8f3038"
    : p.includes("blue hoodie") ? "#315b91"
    : p.includes("jacket") ? "#414957" : "#303640";
  const pants = p.includes("jeans") ? "#344a69"
    : p.includes("white pants") ? "#c4c6c9"
    : p.includes("cargo") ? "#343b36" : "#292d36";
  return {
    skin: "#c98f70", skinShade: "#a96f58", hair, hairLight: "#624638",
    shirt, shirtShade: "#202630", pants, pantsShade: "#1d222b",
    accent: accents[accentName], shoe: p.includes("white shoes") ? "#d5d8dc" : "#171a20"
  };
}

function fill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function face(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, shade: string) {
  fill(ctx, x, y, w, h, color);
  if (w >= 4) {
    fill(ctx, x, y, 1, h, shade);
    fill(ctx, x + w - 1, y, 1, h, shade);
  }
  if (h >= 4) fill(ctx, x, y + h - 1, w, 1, shade);
}

function paintBoxFaces(ctx: CanvasRenderingContext2D, box: {
  x: number; y: number; width: number; depth: number; height: number;
}, color: string, shade: string) {
  const { x, y, width: w, depth: d, height: h } = box;
  // Standard Java skin UV net: top, bottom, right, front, left, back.
  face(ctx, x + d, y, w, d, color, shade);
  face(ctx, x + d + w, y, w, d, shade, color);
  face(ctx, x, y + d, d, h, shade, color);
  face(ctx, x + d, y + d, w, h, color, shade);
  face(ctx, x + d + w, y + d, d, h, shade, color);
  face(ctx, x + d + w + d, y + d, w, h, color, shade);
}

function paintHead(ctx: CanvasRenderingContext2D, c: Palette) {
  // Skin base
  paintBoxFaces(ctx, { x: 0, y: 0, width: 8, depth: 8, height: 8 }, c.skin, c.skinShade);

  // Hair cap and side/back hair on the outer head layer.
  paintBoxFaces(ctx, { x: 32, y: 0, width: 8, depth: 8, height: 8 }, c.hair, c.hairLight);
  fill(ctx, 40, 8, 8, 8, c.hair);
  fill(ctx, 48, 8, 8, 8, c.hair);
  fill(ctx, 56, 8, 8, 8, c.hair);

  // Hairline on front face, with a centre-part suggestion when requested.
  fill(ctx, 8, 8, 8, 2, c.hair);
  fill(ctx, 8, 8, 3, 3, c.hair);
  fill(ctx, 13, 8, 3, 3, c.hair);
  fill(ctx, 9, 10, 2, 1, c.hairLight);
  fill(ctx, 13, 10, 2, 1, c.hairLight);

  // Eyes, brows and mouth are kept deliberately minimal at 8x8 scale.
  fill(ctx, 9, 11, 2, 1, "#29252a");
  fill(ctx, 13, 11, 2, 1, "#29252a");
  fill(ctx, 11, 14, 2, 1, c.skinShade);

  // Outer-layer fringe and side locks.
  fill(ctx, 40, 8, 8, 2, c.hair);
  fill(ctx, 40, 10, 2, 3, c.hair);
  fill(ctx, 46, 10, 2, 3, c.hair);
}

function paintTorso(ctx: CanvasRenderingContext2D, c: Palette, prompt: string) {
  paintBoxFaces(ctx, { x: 16, y: 16, width: 8, depth: 4, height: 12 }, c.shirt, c.shirtShade);
  // Hoodie details on the front face.
  fill(ctx, 23, 21, 2, 7, c.accent);
  fill(ctx, 21, 22, 1, 4, "#aeb4bd");
  fill(ctx, 25, 22, 1, 4, "#aeb4bd");
  if (prompt.toLowerCase().includes("zip")) fill(ctx, 23, 20, 1, 12, "#c8cbd0");
  // Neck opening and cuffs.
  fill(ctx, 22, 20, 4, 1, c.skinShade);
  fill(ctx, 20, 30, 8, 2, c.shirtShade);
  // Outer torso layer: hood, shoulder seams and pocket.
  fill(ctx, 20, 32, 8, 3, c.shirtShade);
  fill(ctx, 20, 35, 2, 5, c.shirt);
  fill(ctx, 26, 35, 2, 5, c.shirt);
  fill(ctx, 22, 39, 4, 2, c.accent);
}

function paintLeg(ctx: CanvasRenderingContext2D, x: number, y: number, c: Palette, prompt: string) {
  paintBoxFaces(ctx, { x, y, width: 4, depth: 4, height: 12 }, c.pants, c.pantsShade);
  // Front-facing knee seam and footwear accents.
  fill(ctx, x + 4, y + 20, 4, 1, c.pantsShade);
  fill(ctx, x + 4, y + 29, 4, 2, c.shoe);
  if (prompt.toLowerCase().includes("cargo")) {
    fill(ctx, x + 4, y + 22, 1, 4, c.accent);
    fill(ctx, x + 7, y + 22, 1, 4, c.pantsShade);
  }
}

function paintArm(ctx: CanvasRenderingContext2D, x: number, y: number, c: Palette, prompt: string, armWidth: 3 | 4) {
  // Slim (Alex) arms use a 3-pixel front face; classic (Steve) arms use 4.
  paintBoxFaces(ctx, { x, y, width: armWidth, depth: 4, height: 12 }, c.shirt, c.shirtShade);
  fill(ctx, x + 4, y + 29, armWidth, 3, c.skin);
  fill(ctx, x + 4, y + 20, armWidth, 2, c.accent);
  if (prompt.toLowerCase().includes("gloves")) fill(ctx, x + 4, y + 29, armWidth, 3, c.shoe);
}

export function createSkinTexture(prompt: string, armModel: ArmModel = "classic"): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 64);

  const c = paletteFromPrompt(prompt);
  paintHead(ctx, c);
  paintTorso(ctx, c, prompt);
  paintLeg(ctx, 0, 16, c, prompt);
  paintLeg(ctx, 16, 48, c, prompt);
  const armWidth = armModel === "slim" ? 3 : 4;
  paintArm(ctx, 40, 16, c, prompt, armWidth);
  paintArm(ctx, 32, 48, c, prompt, armWidth);

  // Transparent overlay regions are intentional where no outer garment is needed.
  // Add sleeve cuffs and a few shoulder pixels without obscuring the base texture.
  fill(ctx, 40, 32, 4, 2, c.shirtShade);
  fill(ctx, 44, 32, 4, 2, c.shirt);
  fill(ctx, 48, 32, 4, 2, c.shirtShade);
  fill(ctx, 52, 32, 4, 2, c.shirt);

  return canvas;
}

export function downloadSkin(canvas: HTMLCanvasElement, filename = "skinforge-skin.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
