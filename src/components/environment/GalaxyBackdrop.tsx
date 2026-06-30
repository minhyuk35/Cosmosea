"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getZoom } from "@/lib/zoomStore";
import { simplex3D } from "../canvas/glsl/noise";

/**
 * High-quality 2D finale backdrop: a purple-blue nebula veil with a grand
 * edge-on ("horizontal") galaxy across it and light radiating from the core.
 *
 * It's a single large camera-facing plane driven by a fragment shader, so it
 * composites with the scene's bloom and reveals with the scroll. Rendered far
 * behind everything to act as the deep-space background that the void had left
 * empty once the camera flew past the nebula clouds.
 */

const CENTER: [number, number, number] = [22, 2, -800];
const PLANE_W = 1300;
const PLANE_H = 760;
const REVEAL_START = 0.92;
const REVEAL_END = 1.0;

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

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
  uniform float uReveal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 c = vUv - 0.5;

    // ---- Soft purple-blue nebula smoke (the hero — like the opening screen) ----
    vec3 np = vec3(c * vec2(1.6, 2.4), uTime * 0.009);
    float base = fbm(np) * 0.5 + 0.5;
    float detail = fbm(np * 2.7 + 11.0) * 0.5 + 0.5;
    float wisp = fbm(np * 5.3 + 23.0) * 0.5 + 0.5;
    float density = base * 0.55 + detail * 0.32 + wisp * 0.18;
    density = smoothstep(0.40, 1.0, density);
    density *= smoothstep(0.5, 0.1, abs(c.y)); // fade so the plane edge never shows

    // Purple to the left, blue to the right, with billowing variation.
    float hue = smoothstep(-0.35, 0.35, c.x + (detail - 0.5) * 0.6);
    vec3 purple = vec3(0.34, 0.13, 0.48);
    vec3 blue = vec3(0.08, 0.18, 0.46);
    vec3 nebColor = mix(purple, blue, hue);
    vec3 neb = nebColor * density * 1.1;

    // ---- A small, soft, distant edge-on galaxy nestled in the smoke ----
    float along = exp(-pow(c.x / 0.16, 2.0));               // short, contained
    float band = exp(-pow(c.y / 0.032, 2.0));               // thin disk
    float halo = exp(-pow(c.y / 0.085, 2.0)) * along;       // soft vertical glow
    float bulge = exp(-(pow(c.x / 0.05, 2.0) + pow(c.y / 0.05, 2.0))); // small core
    float dust = exp(-pow((c.y + 0.003) / 0.009, 2.0)) * along;        // dark lane
    float mott = fbm(vec3(c * vec2(9.0, 44.0), uTime * 0.02)) * 0.5 + 0.5;

    float disk = band * along * (0.5 + 0.5 * mott) + halo * 0.3;
    disk = max(0.0, disk - dust * 0.6);

    // Soft, warm — never a blown-out white blade.
    vec3 coreCol = vec3(0.95, 0.82, 0.6);
    vec3 diskCol = vec3(0.55, 0.66, 0.95);
    vec3 galColor = mix(diskCol, coreCol, clamp(bulge, 0.0, 1.0));
    float galLum = disk * 0.5 + bulge * 0.85;
    vec3 gal = galColor * galLum;

    // ---- Gentle light radiating from the core ----
    float rad = length(c * vec2(1.0, 2.1));
    float glow = exp(-rad * 5.0) * 0.45;
    vec3 lightCol = vec3(0.9, 0.82, 0.68) * glow;

    // ---- Stars: tiny, jittered (no grid look), each twinkling at its own rate ----
    vec2 sgrid = vUv * vec2(320.0, 180.0);
    vec2 cell = floor(sgrid);
    float sh = hash21(cell);
    float star = 0.0;
    if (sh > 0.985) {
      vec2 jitter = vec2(hash21(cell + 5.1), hash21(cell + 9.3)) - 0.5;
      vec2 f = fract(sgrid) - 0.5 - jitter * 0.7;
      float speed = 0.4 + hash21(cell + 31.4) * 2.8; // random blink rate
      float phase = sh * 6.2831;                      // random phase
      float tw = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTime * speed + phase), 2.0);
      star = smoothstep(0.05, 0.0, length(f)) * tw;   // very small point
    }
    vec3 starCol = vec3(0.9, 0.93, 1.0) * star;

    vec3 color = neb + gal + lightCol + starCol;
    // A tiny extra-bright nucleus for the bloom to catch — kept small.
    color += coreCol * pow(bulge, 1.6) * 0.5;

    float alpha = clamp(max(density * 0.85, galLum + glow + star), 0.0, 1.0) * uReveal;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function GalaxyBackdrop() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { camera } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    const reveal = smoothstep(REVEAL_START, REVEAL_END, getZoom());

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      matRef.current.uniforms.uReveal.value = reveal;
    }
    if (meshRef.current) meshRef.current.visible = reveal > 0.002;
    // Keep the backdrop square to the camera so it always fills the view.
    if (groupRef.current) groupRef.current.quaternion.copy(camera.quaternion);
  });

  return (
    <group ref={groupRef} position={CENTER}>
      <mesh ref={meshRef} visible={false}>
        <planeGeometry args={[PLANE_W, PLANE_H]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
