"use client";

import { useRef, useState } from "react";
import { createSkinTexture, downloadSkin } from "@/lib/skin-engine";

const presets = [
  { label: "Streetwear", prompt: "Black oversized hoodie, red accents, dark cargo pants, middle-part brown hair" },
  { label: "Cyber", prompt: "Dark cyber streetwear, purple details, black hair, futuristic jacket" },
  { label: "Samurai", prompt: "Modern samurai outfit, black and red armour, dark hair" },
  { label: "Classic", prompt: "Grey hoodie, blue jeans, brown middle-part hair" }
];

export default function Home() {
  const [prompt, setPrompt] = useState(presets[0].prompt);
  const [armModel, setArmModel] = useState<"slim" | "classic">("slim");
  const [generated, setGenerated] = useState(false);
  const [textureUrl, setTextureUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState("Local texture preview is ready. AI generation is not connected yet.");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);


  function changeArmModel(next: "slim" | "classic") {
    setArmModel(next);
    if (generated) {
      const texture = createSkinTexture(prompt, next);
      canvasRef.current = texture;
      setTextureUrl(texture.toDataURL("image/png"));
    }
  }

  function createDraft() {
    try {
      const texture = createSkinTexture(prompt, armModel);
      canvasRef.current = texture;
      setTextureUrl(texture.toDataURL("image/png"));
      setGenerated(true);
      setNotice("Texture draft created locally. This is a starter texture, not the final AI-generated skin.");
    } catch {
      setNotice("Could not create the texture in this browser.");
    }
  }

  function exportSkin() {
    if (!canvasRef.current) createDraft();
    if (canvasRef.current) downloadSkin(canvasRef.current);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">S</span><span>SKIN<span className="brand-muted">FORGE</span><small> MINECRAFT SKIN STUDIO</small></span></a>
        <div className="side-label">WORKSPACE</div>
        <a className="nav-item active" href="#"><span>◈</span> Skin creator <kbd>01</kbd></a>
        <a className="nav-item disabled" href="#"><span>▦</span> My collection <em>SOON</em></a>
        <a className="nav-item disabled" href="#"><span>⌘</span> Templates <em>SOON</em></a>
        <div className="sidebar-bottom"><div className="status-dot" /> GENERATION ENGINE <b>LOCAL</b><p>AI connection pending</p></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div><span className="crumb">WORKSPACE</span><span className="crumb-sep">/</span><strong>SKIN CREATOR</strong></div><div className="top-right"><span className="build-tag">ALPHA BUILD 0.1</span><span className="avatar">S</span></div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow">MINECRAFT CHARACTER WORKSHOP</div><h1>Build your <span>next skin.</span></h1><p>Describe the look. Shape the details. Export a Minecraft-ready texture.</p></div><div className="step-count"><span>01</span> / 03 <small>CREATE · PREVIEW · EXPORT</small></div></div>

          <div className="studio-grid">
            <section className="panel prompt-panel">
              <div className="panel-head"><div><span className="section-index">01</span><h2>Character brief</h2></div><span className="tiny-status">PROMPT INPUT</span></div>
              <label className="field-label" htmlFor="prompt">DESCRIBE YOUR SKIN</label>
              <textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={500} placeholder="Example: black oversized hoodie, red cargo pants, middle-part brown hair..." />
              <div className="field-meta"><span>Be specific about hair, clothing and colours.</span><span>{prompt.length}/500</span></div>
              <div className="field-label preset-label">QUICK STARTS</div>
              <div className="preset-list">{presets.map((preset) => <button className="preset" key={preset.label} onClick={() => setPrompt(preset.prompt)}>{preset.label}<span>↗</span></button>)}</div>
              <div className="divider" />
              <div className="field-label">ARM MODEL</div>
              <div className="segmented"><button className={armModel === "slim" ? "selected" : ""} onClick={() => changeArmModel("slim")}>SLIM <small>3 PIXELS</small></button><button className={armModel === "classic" ? "selected" : ""} onClick={() => changeArmModel("classic")}>CLASSIC <small>4 PIXELS</small></button></div>
              <button className="primary-button" onClick={createDraft}><span>✦</span> CREATE TEXTURE DRAFT <b>→</b></button>
              <p className="engine-note">AI rendering will be added after the texture pipeline and model API are configured.</p>
            </section>

            <section className="panel preview-panel">
              <div className="panel-head"><div><span className="section-index">02</span><h2>Texture preview</h2></div><span className="tiny-status live"><i /> 64 × 64 CANVAS</span></div>
              <div className="preview-stage">
                <div className="stage-grid" />
                {textureUrl ? <img className="texture-atlas" src={textureUrl} alt="Generated 64 by 64 Minecraft skin texture atlas" /> : <div className="empty-preview"><span>64×64</span><strong>NO TEXTURE YET</strong><small>CREATE A DRAFT TO VIEW THE UV ATLAS</small></div>}
                <span className="stage-caption">JAVA SKIN UV ATLAS · NEAREST-NEIGHBOUR VIEW</span>
              </div>
              <div className="preview-footer"><div><span className="file-icon">▧</span><div><strong>{generated ? "skinforge-skin.png" : "No texture exported"}</strong><small>{generated ? "64 × 64 · PNG · local draft" : "Create a texture draft to begin"}</small></div></div><button className="export-button" onClick={exportSkin} disabled={!generated}>↓ EXPORT PNG</button></div>
              <div className="notice">{notice}</div>
            </section>
          </div>

          <section className="pipeline"><div><span className="section-index">03</span><h2>Creation pipeline</h2></div><div className="pipeline-steps"><div className="pipeline-step active"><span>01</span><b>Prompt</b><small>Character brief</small></div><div className="pipeline-line"/><div className="pipeline-step"><span>02</span><b>AI texture</b><small>Model integration</small></div><div className="pipeline-line"/><div className="pipeline-step"><span>03</span><b>3D preview</b><small>Skin validation</small></div><div className="pipeline-line"/><div className="pipeline-step"><span>04</span><b>Export</b><small>Minecraft PNG</small></div></div></section>
          <footer>SKINFORGE <span>·</span> BUILT FOR PIXEL-PERFECT CHARACTERS <span className="footer-right">NOT AN OFFICIAL MINECRAFT PRODUCT</span></footer>
        </div>
      </section>
    </main>
  );
}
