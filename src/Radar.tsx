import { useEffect, useRef, useState } from "react";
import { createAircrafts } from "./radar/aircrafts";
import { initRadarGPU } from "./radar/webgpu";

export default function Radar() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(680);

  // Handle resize
  useEffect(() => {
    function updateSize() {
      if (containerRef.current) {
        const container = containerRef.current;
        const parent = container.parentElement;

        if (parent) {
          // Get available space (use smaller of width/height for square radar)
          const availableWidth = parent.clientWidth;
          const availableHeight = parent.clientHeight;
          const maxSize = Math.min(availableWidth, availableHeight) - 32; // 32px padding

          // Clamp between min and max sizes
          const newSize = Math.max(280, Math.min(800, maxSize));
          setSize(newSize);
        }
      }
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Initialize WebGPU
  useEffect(() => {
    let cleanup: (() => void) | undefined;

    (async () => {
      if (canvasRef.current) {
        cleanup = await initRadarGPU(canvasRef.current, createAircrafts(20));
      }
    })();

    return () => cleanup?.();
  }, [size]); // Re-initialize when size changes

  return (
    <div className="flex items-center justify-center h-screen w-full p-4">
      <div
        ref={containerRef}
        className="relative rounded-full bg-black/40 border border-emerald-400/30 shadow-[0_0_40px_rgba(16,185,129,0.25)]"
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-full"
        />
        <div className="absolute top-2 left-4 text-xs text-emerald-400/70">
          RADAR • LIVE
        </div>
        {/* Range indicator */}
        <div className="absolute bottom-2 right-4 text-xs text-emerald-400/50">
          {size < 400 ? "30nm" : "60nm"}
        </div>
      </div>
    </div>
  );
}
