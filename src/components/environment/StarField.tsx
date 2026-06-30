"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aTint;
  uniform float uTime;
  varying float vTwinkle;
  varying float vTint;

  void main() {
    vec3 pos = position;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.55 + 0.45 * sin(uTime * 0.6 + aPhase * 6.2831);
    vTwinkle = twinkle;
    vTint = aTint;

    gl_PointSize = aSize * twinkle * (220.0 / -mvPosition.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vTwinkle;
  varying float vTint;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    float core = smoothstep(1.0, 0.0, d);
    float glow = pow(core, 2.2);

    vec3 cool = vec3(0.62, 0.74, 1.0);
    vec3 warm = vec3(1.0, 0.86, 0.74);
    vec3 color = mix(cool, warm, vTint);

    float alpha = glow * vTwinkle;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function StarField({
  count = 7000,
  radius = 140,
  innerRadius = 40,
}: {
  count?: number;
  radius?: number;
  innerRadius?: number;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, sizes, phases, tints } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const tints = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = innerRadius + Math.pow(Math.random(), 0.5) * (radius - innerRadius);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.cos(phi) * 0.6;
      const z = r * Math.sin(phi) * Math.sin(theta);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sizes[i] = Math.random() * 1.6 + 0.4;
      phases[i] = Math.random();
      tints[i] = Math.random();
    }

    return { positions, sizes, phases, tints };
  }, [count, radius, innerRadius]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aTint" args={[tints, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
