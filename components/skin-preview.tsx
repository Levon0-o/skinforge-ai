"use client";

import { useEffect, useRef } from "react";
import type { SkinViewer as SkinViewerInstance } from "skinview3d";

type Props = {
  texture: string;
  armModel: "slim" | "classic";
};

export default function SkinPreview({ texture, armModel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewerRef = useRef<SkinViewerInstance | null>(null);

  useEffect(() => {
    let cancelled = false;
    let viewer: SkinViewerInstance | null = null;

    async function initialise() {
      const skinview3d = await import("skinview3d");
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;

      viewer = new skinview3d.SkinViewer({
        canvas,
        width: canvas.clientWidth || 320,
        height: canvas.clientHeight || 390,
        background: 0x171b17,
        renderPaused: false
      });
      viewer.autoRotate = true;
      viewer.zoom = 0.82;
      viewerRef.current = viewer;
      await viewer.loadSkin(texture, { model: armModel === "slim" ? "slim" : "default" });
    }

    void initialise();

    return () => {
      cancelled = true;
      viewer?.dispose();
      viewerRef.current = null;
    };
  // The viewer is recreated when the source texture or model changes so its
  // canvas and texture stay in sync with the editor.
  }, [texture, armModel]);

  return <canvas ref={canvasRef} className="skin-preview-canvas" aria-label="Interactive 3D Minecraft player preview" />;
}
