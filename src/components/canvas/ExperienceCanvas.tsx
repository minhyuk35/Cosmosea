"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import Scene from "./Scene";

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function ExperienceCanvas() {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(webglAvailable());
  }, []);

  if (!supported) {
    return (
      <div className="fixed inset-0 z-0 grid place-items-center px-8 text-center">
        <div className="glass max-w-sm rounded-2xl px-8 py-10">
          <p className="font-display text-glow text-3xl tracking-[0.16em] text-white">
            DRIFT
          </p>
          <p className="font-body mt-5 text-sm leading-relaxed text-white/55">
            이 경험은 WebGL을 지원하는
            <br />
            브라우저가 필요합니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 2, 12], fov: 50, near: 0.1, far: 1000 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
