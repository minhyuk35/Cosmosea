"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

/**
 * Full-screen preloader shown while the GLTF whale/butterfly models stream in.
 * Reads drei's global loading progress (fed by THREE.DefaultLoadingManager),
 * so it works from the DOM, outside the Canvas.
 */
export default function Loader() {
  const { progress } = useProgress();
  const [done, setDone] = useState(false);
  const [removed, setRemoved] = useState(false);

  // Safety net: never trap the visitor behind the loader.
  useEffect(() => {
    const t = window.setTimeout(() => setDone(true), 9000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const t = window.setTimeout(() => setDone(true), 500);
      return () => window.clearTimeout(t);
    }
  }, [progress]);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setRemoved(true), 1100);
    return () => window.clearTimeout(t);
  }, [done]);

  if (removed) return null;

  const shown = Math.min(100, Math.round(progress));

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-[var(--background)] transition-opacity duration-1000"
      style={{ opacity: done ? 0 : 1 }}
    >
      <div className="text-center">
        <p className="font-display text-glow text-5xl font-light tracking-[0.22em] text-white">
          DRIFT
        </p>
        <div className="mx-auto mt-8 h-px w-44 overflow-hidden bg-white/10">
          <div
            className="h-px bg-white/70 transition-[width] duration-300 ease-out"
            style={{ width: `${shown}%` }}
          />
        </div>
        <p className="font-body mt-4 text-[11px] tracking-[0.3em] text-white/40">
          {String(shown).padStart(2, "0")} · 표류 준비 중
        </p>
      </div>
    </div>
  );
}
