"use client";

import { useRef, useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import { useDrag } from "@use-gesture/react";
import { Ring } from "./Ring";
import { createDragState } from "./DragState";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Scene() {
  const dragRef = useRef(createDragState());
  const container = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  const bind = useDrag(
    ({ down, delta: [dx], movement: [, my], velocity: [vx], direction: [dirX], last }) => {
      const drag = dragRef.current;
      drag.down = down;
      // cursor alterado direto no DOM, sem re-render do React
      container.current?.classList.toggle("cursor-grabbing", down);

      // horizontal: gira o anel
      drag.targetY += dx * 0.0055;
      // ao soltar, a velocidade do gesto vira inércia
      if (last) drag.targetY += dirX * Math.min(vx, 4) * 0.45;

      // vertical: inclina e levanta o anel, com resistência elástica
      const pull = Math.tanh(my / 300);
      drag.tiltX = down ? pull * 0.35 : 0;
      drag.offsetY = down ? -pull * 0.6 : 0;
    },
    { pointer: { capture: true }, filterTaps: true },
  );

  return (
    <div ref={container} {...bind()} className="absolute inset-0 cursor-grab touch-none select-none">
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 14], fov: 32 }}
        className="animate-[fade-in_1.6s_ease-out_backwards]"
      >
        <Ring dragRef={dragRef} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
