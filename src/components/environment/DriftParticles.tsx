"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float t = mod(pos.y + uTime * aSpeed, 70.0) - 35.0;
    pos.y = t;
    pos.x += sin(uTime * 0.15 + aPhase * 6.2831) * 2.5 + uPointer.x * 1.6;
    pos.z += cos(uTime * 0.12 + aPhase * 6.2831) * 2.5 + uPointer.y * 1.6;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float fade = smoothstep(35.0, 25.0, abs(t));
    vAlpha = fade;
    gl_PointSize = aSize * (140.0 / -mvPosition.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  uniform vec3 uColor;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    float glow = pow(smoothstep(1.0, 0.0, d), 2.0);
    float alpha = glow * vAlpha * 0.85;
    if (alpha < 0.015) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export default function DriftParticles({ count = 900 }: { count?: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, sizes, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
      sizes[i] = Math.random() * 1.2 + 0.3;
      speeds[i] = Math.random() * 0.6 + 0.15;
      phases[i] = Math.random();
    }

    return { positions, sizes, speeds, phases };
  }, [count]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uPointer.value.set(state.pointer.x, state.pointer.y);
    }
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uColor: { value: new THREE.Color("#7fe7d8") },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
