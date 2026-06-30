"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getZoom } from "@/lib/zoomStore";
import { createTextTexture } from "./scrollTextTexture";

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

type Props = {
  lines: string[];
  position: [number, number, number];
  center: number;
  width?: number;
  fontSizePx?: number;
};

export default function ScrollText3D({
  lines,
  position,
  center,
  width = 0.1,
  fontSizePx = 64,
}: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const { camera } = useThree();

  // Re-render the poem once the web font has loaded so it isn't baked with a
  // fallback face on first paint.
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let alive = true;
    document.fonts
      .load('500 64px "Noto Serif KR"')
      .then(() => {
        if (alive) setFontTick((n) => n + 1);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const { texture, width: planeWidth, height: planeHeight } = useMemo(
    () => createTextTexture(lines, fontSizePx),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lines.join("|"), fontSizePx, fontTick]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame(() => {
    const z = getZoom();
    const appear = smoothstep(center - width, center, z);
    const fade = 1 - smoothstep(center + width * 0.4, center + width * 1.0, z);
    const visibility = Math.min(appear, fade);

    const group = groupRef.current;
    if (group) {
      // Billboard toward the camera while staying at its fixed world position.
      group.quaternion.copy(camera.quaternion);
      group.visible = visibility > 0.01;
    }
    if (matRef.current) matRef.current.opacity = visibility;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial
          ref={matRef}
          map={texture}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
