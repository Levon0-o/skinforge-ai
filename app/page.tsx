"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import { createSkinTexture, downloadSkin } from "@/lib/skin-engine";
import SkinPreview from "@/components/skin-preview";

const presets = [
  { label: "Street", prompt: "Black oversized hoodie, red accents, dark cargo pants, middle-part brown hair" },
  { label: "Cyber", prompt: "Dark cyber streetwear, purple details, black hair, futuristic jacket" },
  { label: "Samurai", prompt: "Modern samurai outfit, black and red armour, dark hair" },
  { label: "Classic", prompt: "Grey hoodie, blue jeans, brown middle-part hair" }
];

const palette = ["#20242c", "#e7e1d4", "#a8323e", "#477db8", "#4c8b68", "#8060b0", "#c4773e", "#c98f70", "#493329", "#d5d8dc"];

export default function Home() {
  const [prompt, setPrompt] = useState(presets[0].prompt);
  const [armModel, setArmModel] = useState<"slim" | "classic">("slim");
  const [generated, setGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [previewData, setPreviewData] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(palette[2]);
  const [notice, setNotice] = useState("AI generation is ready to connect. Add the private provider key in Vercel.");
  const sourceCanvas = useRef<HTMLCanvasElement | null>(null);
  const previewCanvas = useRef<HTMLCanvasElement | null>(null);

  function showTexture(texture: HTMLCanvasElement) {
    sourceCanvas.current = texture;
    const target = previewCanvas.current;
    const ctx = target?.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 64, 64);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(texture, 0, 0, 64, 64);
    }
    setPreviewData(texture.toDataURL("image/png"));
    setGenerated(true);
  }

  function buildDraft(nextArm = armModel) {
    try {
      showTexture(createSkinTexture(prompt, nextArm));
      setNotice("Local draft built. Click any pixel in the atlas to paint with the selected colour.");
    } catch {
      setNotice("Could not build the texture in this browser.");
    }
  }

  async function generateWithAI() {
    if (prompt.trim().length < 4) {
      setNotice("Write a more detailed character description first.");
      return;
    }
    setGenerating(true);
    setNotice("AI is designing your skin texture. This can take up to two minutes.");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), armModel })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Generation failed.");
      const image = new Image();
      image.src = result.image;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("Could not load the generated texture."));
      });
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable in this browser.");
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, 64, 64);
      showTexture(canvas);
      setNotice("AI texture generated. Inspect the 3D preview, edit pixels, then export the PNG.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "AI generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function chooseArm(next: "slim" | "classic") {
    setArmModel(next);
    if (generated) buildDraft(next);
  }

  function paintPixel(event: PointerEvent<HTMLCanvasElement>) {
    if (!generated) return;
    const canvas = previewCanvas.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * 64);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * 64);
    if (x < 0 || x > 63 || y < 0 || y > 63) return;
    ctx.fillStyle = selectedColor;
    ctx.fillRect(x, y, 1, 1);
    sourceCanvas.current = canvas;
  }

  function startPainting(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    paintPixel(event);
  }

  function continuePainting(event: PointerEvent<HTMLCanvasElement>) {
    if (event.buttons === 1) paintPixel(event);
  }

  function finishPainting() {
    if (previewCanvas.current && generated) setPreviewData(previewCanvas.current.toDataURL("image/png"));
  }

  function exportSkin() {
    if (sourceCanvas.current) downloadSkin(sourceCanvas.current);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#" aria-label="Skinforge home"><span className="mark">S</span><span>SKINFORGE<small>PIXEL WORKSHOP</small></span></a>
        <div className="top-meta"><span className="connection"><i /> SERVER-SIDE AI / PIXEL EDITOR</span><span className="version">0.2 / ALPHA</span></div>
      </header>

      <section className="intro">
        <div><p className="eyebrow">MINECRAFT JAVA · SKIN EDITOR</p><h1>Make it <em>yours.</em></h1><p className="intro-copy">Build a starting texture, edit individual pixels, export the PNG.</p></div>
        <div className="document-tag"><span>UNTITLED SKIN</span><b>64 × 64 PX</b></div>
      </section>

      <div className="workbench">
        <aside className="rail">
          <div className="rail-heading"><span>01</span> DESIGN BRIEF</div>
          <label htmlFor="prompt">DESCRIBE THE CHARACTER</label>
          <textarea id="prompt" value={prompt} maxLength={500} onChange={(e) => setPrompt(e.target.value)} placeholder="Clothes, hair, colours..." />
          <div className="counter">{prompt.length} / 500</div>
          <div className="rail-heading preset-heading"><span>02</span> STARTING POINT</div>
          <div className="preset-stack">{presets.map((preset) => <button key={preset.label} className={prompt === preset.prompt ? "preset active" : "preset"} onClick={() => setPrompt(preset.prompt)}><span className="preset-chip">{preset.label.slice(0, 1)}</span>{preset.label}<span className="preset-arrow">↗</span></button>)}</div>
          <div className="rail-heading model-heading"><span>03</span> PLAYER MODEL</div>
          <div className="model-switch">
            <button className={armModel === "slim" ? "chosen" : ""} onClick={() => chooseArm("slim")}>ALEX <small>3 PX</small></button>
            <button className={armModel === "classic" ? "chosen" : ""} onClick={() => chooseArm("classic")}>STEVE <small>4 PX</small></button>
          </div>
          <button className="build-button ai-build-button" onClick={generateWithAI} disabled={generating}><span>{generating ? "GENERATING YOUR SKIN..." : "GENERATE WITH AI"}</span><b>{generating ? "…" : "↗"}</b></button>
          <button className="local-draft-button" onClick={() => buildDraft()} disabled={generating}>MAKE A QUICK LOCAL TEST DRAFT</button>
          <p className="local-note">AI generation creates a texture from your description. Local test mode is only a basic fallback.</p>
        </aside>

        <section className="editor">
          <div className="editor-bar"><div><span className="editor-dot" /> TEXTURE / BASE LAYER</div><div className="editor-tools"><span>ZOOM 8×</span><span>NEAREST</span></div></div>
          <div className="editor-stage">
            <section className="texture-stage">
              <div className="stage-heading"><span>TEXTURE ATLAS</span><span>64 × 64</span></div>
              <div className="canvas-area">
                <div className="canvas-ruler top-ruler"><span>0</span><span>16</span><span>32</span><span>48</span><span>64</span></div>
                <div className="canvas-wrap">
                  <canvas ref={previewCanvas} width={64} height={64} className={generated ? "skin-canvas" : "skin-canvas canvas-hidden"} onPointerDown={startPainting} onPointerMove={continuePainting} onPointerUp={finishPainting} onPointerCancel={finishPainting} aria-label="Editable 64 by 64 skin texture atlas" />{!generated && <div className="canvas-empty"><div className="empty-swatch">64<small>PX</small></div><strong>YOUR TEXTURE GOES HERE</strong><span>Choose a starting point and build a local draft.</span></div>}
                </div>
                <div className="canvas-ruler bottom-ruler"><span>JAVA UV ATLAS</span><span>64 × 64</span></div>
              </div>
            </section>
            <section className="preview-stage">
              <div className="stage-heading"><span>PLAYER PREVIEW</span><span>3D / INTERACTIVE</span></div>
              <div className="player-viewer">
                {previewData ? <SkinPreview texture={previewData} armModel={armModel} /> : <div className="viewer-empty"><div className="viewer-placeholder">?</div><b>NO SKIN LOADED</b><span>Build a draft to preview your player.</span></div>}
              </div>
              <div className="viewer-caption"><span>DRAG TO ROTATE</span><span>SCROLL TO ZOOM</span></div>
            </section>
          </div>
          <div className="editor-footer"><div><b>{generated ? "UNSAVED CHANGES" : "NO DOCUMENT"}</b><span>{generated ? "Click pixels to edit · export when ready" : "Waiting for a local draft"}</span></div><button className="export-button" onClick={exportSkin} disabled={!generated}>EXPORT PNG <b>↓</b></button></div>
        </section>

        <aside className="inspector">
          <div className="rail-heading"><span>04</span> PIXEL TOOLS</div>
          <div className="tool-card"><div className="tool-title"><span className="tool-icon">✎</span><div><b>Pencil</b><small>Single pixel brush</small></div><kbd>P</kbd></div><p>Click a pixel in the texture to replace it with the active colour.</p></div>
          <div className="rail-heading palette-heading"><span>05</span> COLOUR SWATCHES</div>
          <div className="active-colour"><span style={{ backgroundColor: selectedColor }} /><div><small>ACTIVE COLOUR</small><b>{selectedColor.toUpperCase()}</b></div></div>
          <div className="swatch-grid">{palette.map((color) => <button key={color} className={selectedColor === color ? "swatch selected" : "swatch"} style={{ backgroundColor: color }} onClick={() => setSelectedColor(color)} aria-label={"Select colour " + color} title={color} />)}</div>
          <div className="inspector-tip"><b>QUICK TIP</b><p>Use the swatches to add small details after building the base texture. Export saves the edited 64 × 64 PNG.</p></div>
        </aside>
      </div>

      <footer className="app-footer"><span>SKINFORGE / PIXEL WORKSHOP</span><span>{notice}</span><span>NOT AN OFFICIAL MINECRAFT PRODUCT</span></footer>
    </main>
  );
}
