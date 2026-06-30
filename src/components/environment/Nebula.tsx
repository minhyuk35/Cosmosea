"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { simplex3D } from "../canvas/glsl/noise";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  ${simplex3D}
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uSeed;

  void main() {
    vec2 c = vUv - 0.5;
    float radial = 1.0 - smoothstep(0.0, 0.5, length(c));

    vec3 p = vec3(c * 3.2, uSeed);
    float n = fbm(p + uTime * 0.015);
    n = n * 0.5 + 0.5;

    float density = radial * smoothstep(0.35, 0.92, n);
    vec3 color = mix(uColorA, uColorB, n);

    float alpha = density * 0.22;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

type CloudConfig = {
  position: [number, number, number];
  scale: number;
  colorA: string;
  colorB: string;
  seed: number;
};

const clouds: CloudConfig[] = [
  { position: [-40, 18, -70], scale: 95, colorA: "#2c1d5c", colorB: "#6f4fb8", seed: 0.1 },
  { position: [55, -8, -90], scale: 120, colorA: "#0f2a52", colorB: "#3f7fc1", seed: 1.7 },
  { position: [-10, 30, -110], scale: 140, colorA: "#371a4a", colorB: "#a85fb0", seed: 3.3 },
  { position: [70, 25, -50], scale: 80, colorA: "#142848", colorB: "#5b9bd9", seed: 5.1 },
  { position: [-65, -15, -60], scale: 90, colorA: "#1c1640", colorB: "#7c5fd6", seed: 7.4 },
  { position: [80, 10, -140], scale: 130, colorA: "#1c2b52", colorB: "#5b8fd9", seed: 9.2 },
  { position: [30, -20, -175], scale: 110, colorA: "#321a4d", colorB: "#9a5fc9", seed: 11.6 },
  { position: [100, 20, -190], scale: 100, colorA: "#16223f", colorB: "#4f7fc0", seed: 13.8 },
];

function Cloud({ position, scale, colorA, colorB, seed }: CloudConfig) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uSeed: { value: seed },
    }),
    [colorA, colorB, seed]
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <Billboard position={position}>
      <mesh scale={scale}>
        <planeGeometry args={[1, 1, 1, 1]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </Billboard>
  );
}

export default function Nebula() {
  return (
    <group>
      {clouds.map((c, i) => (
        <Cloud key={i} {...c} />
      ))}
    </group>
  );
}
