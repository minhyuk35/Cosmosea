"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getZoom } from "@/lib/zoomStore";

const DEPTH_RANGE = 160;
const PAN_RANGE = 22;
// Extra forward surge in the final stretch so the camera flies *through* the
// finale butterfly and on toward the distant galaxy.
const END_PUSH = 115;

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export default function CameraRig() {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, -10));
  const lookTarget = useRef(new THREE.Vector3(0, 0, -10));

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const scroll = getZoom();
    const damp = 1 - Math.exp(-delta * 2.2);

    // No idle horizontal sway: a side-to-side drift would slide the fixed
    // world-space poems across the screen. X follows scroll only; the camera's
    // "life" comes from the gentle vertical breathing and pointer parallax.
    const endPush = smoothstep(0.9, 1.0, scroll) * END_PUSH;
    const baseX = scroll * PAN_RANGE;
    const baseY = Math.cos(t * 0.035) * 2.2 + 2.5;
    const baseZ = Math.sin(t * 0.03) * 3 - scroll * DEPTH_RANGE - endPush;

    camera.position.x += (baseX - camera.position.x) * damp;
    camera.position.y += (baseY + state.pointer.y * 1.1 - camera.position.y) * damp;
    camera.position.z += (baseZ - camera.position.z) * damp;

    target.current.set(
      baseX + state.pointer.x * 6,
      baseY - 1 + state.pointer.y * 2.5,
      baseZ - 30
    );
    lookTarget.current.lerp(target.current, damp);
    camera.lookAt(lookTarget.current);
  });

  return null;
}
