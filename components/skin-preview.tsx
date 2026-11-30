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
    let resizeObserver: ResizeObserver | null = null;

    async function initialise() {
      const skinview3d = await import("skinview3d");
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;

      const bounds = canvas.getBoundingClientRect();
      viewer = new skinview3d.SkinViewer({
        canvas,
        width: Math.max(1, Math.round(bounds.width || 320)),
        height: Math.max(1, Math.round(bounds.height || 390)),
        background: 0x171b17,
        renderPaused: false
      });
      viewer.autoRotate = true;
      viewer.zoom = 0.82;
      viewerRef.current = viewer;

      const container = canvas.parentElement;
      if (container) {
        resizeObserver = new ResizeObserver(([entry]) => {
          if (!viewer || !entry) return;
          viewer.width = Math.max(1, Math.round(entry.contentRect.width));
          viewer.height = Math.max(1, Math.round(entry.contentRect.height));
        });
        resizeObserver.observe(container);
      }

      await viewer.loadSkin(texture, { model: armModel === "slim" ? "slim" : "default" });
    }

    void initialise();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      viewer?.dispose();
      viewerRef.current = null;
    };
  // Recreate the viewer when the texture or arm model changes so the 3D model
  // always reflects the latest edited pixels and the selected player type.
  }, [texture, armModel]);

  return <canvas ref={canvasRef} className="skin-preview-canvas" aria-label="Interactive 3D Minecraft player preview" />;
}
