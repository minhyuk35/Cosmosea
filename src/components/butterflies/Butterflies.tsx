"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildButterflyGeometry } from "./butterflyGeometry";
import { createGalaxyTexture } from "./galaxyTexture";
import { whalePositionAt } from "../whale/whalePath";

const COUNT = 150;
const FORWARD_AXIS = new THREE.Vector3(1, 0, 0);

const vertexShader = /* glsl */ `
  attribute float aPhase;
  attribute float aFlapSpeed;
  attribute float aColorSeed;
  attribute float aMorph;
  uniform float uTime;
  varying vec2 vUv;
  varying float vColorSeed;
  varying float vMorph;

  void main() {
    vec3 pos = position;

    float flap = sin(uTime * aFlapSpeed + aPhase * 6.2831) * 0.85;
    float y = pos.y * cos(flap) - pos.z * sin(flap);
    float z = pos.y * sin(flap) + pos.z * cos(flap);
    pos.y = y;
    pos.z = z;

    vec4 worldPosition = instanceMatrix * vec4(pos, 1.0);
    vec4 mvPosition = modelViewMatrix * worldPosition;
    gl_Position = projectionMatrix * mvPosition;

    vUv = uv;
    vColorSeed = aColorSeed;
    vMorph = aMorph;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying float vColorSeed;
  varying float vMorph;
  uniform sampler2D uGalaxyMap;

  void main() {
    vec4 tex = texture2D(uGalaxyMap, vUv);

    vec3 paletteA = vec3(0.92, 0.95, 1.0);
    vec3 paletteB = vec3(1.0, 1.0, 1.0);
    vec3 palette = mix(paletteA, paletteB, vColorSeed);

    vec3 wingColor = tex.rgb * palette * 1.6;

    vec2 c = vUv - 0.5;
    float starGlow = pow(smoothstep(0.85, 0.0, length(c) * 2.0), 2.0);
    vec3 starColor = vec3(1.0, 0.98, 0.92);

    vec3 color = mix(wingColor, starColor, vMorph);
    float alpha = mix(tex.a, starGlow, vMorph);
    if (alpha < 0.04) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

type InstanceParams = {
  home: THREE.Vector3;
  attraction: number;
  orbitRadius: number;
  orbitSpeed: number;
  phase: number;
  vertAmp: number;
  vertSpeed: number;
  vertPhase: number;
  baseScale: number;
  morphPeriod: number;
  morphSeed: number;
};

function sampleAt(p: InstanceParams, t: number, whale: THREE.Vector3, out: THREE.Vector3) {
  out.set(
    p.home.x + p.attraction * (whale.x - p.home.x) + p.orbitRadius * Math.cos(t * p.orbitSpeed + p.phase),
    p.home.y + p.attraction * (whale.y - p.home.y) + p.vertAmp * Math.sin(t * p.vertSpeed + p.vertPhase),
    p.home.z + p.attraction * (whale.z - p.home.z) + p.orbitRadius * Math.sin(t * p.orbitSpeed * 0.8 + p.phase * 1.3)
  );
  return out;
}

export default function Butterflies() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const params: InstanceParams[] = useMemo(() => {
    const arr: InstanceParams[] = [];
    for (let i = 0; i < COUNT; i++) {
      arr.push({
        home: new THREE.Vector3((Math.random() - 0.5) * 150, (Math.random() - 0.5) * 40, -Math.random() * 210 + 10),
        attraction: 0.05 + Math.random() * 0.25,
        orbitRadius: 3 + Math.random() * 8,
        orbitSpeed: 0.12 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        vertAmp: 1.2 + Math.random() * 2,
        vertSpeed: 0.15 + Math.random() * 0.3,
        vertPhase: Math.random() * Math.PI * 2,
        baseScale: 0.16 + Math.random() * 0.18,
        morphPeriod: 14 + Math.random() * 18,
        morphSeed: Math.random(),
      });
    }
    return arr;
  }, []);

  const geometry = useMemo(() => {
    const geo = buildButterflyGeometry();
    const phases = new Float32Array(COUNT);
    const flapSpeeds = new Float32Array(COUNT);
    const colorSeeds = new Float32Array(COUNT);
    const morphs = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      phases[i] = Math.random();
      flapSpeeds[i] = 6 + Math.random() * 5;
      colorSeeds[i] = Math.random();
      morphs[i] = 0;
    }

    geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute("aFlapSpeed", new THREE.InstancedBufferAttribute(flapSpeeds, 1));
    geo.setAttribute("aColorSeed", new THREE.InstancedBufferAttribute(colorSeeds, 1));
    geo.setAttribute("aMorph", new THREE.InstancedBufferAttribute(morphs, 1));
    return geo;
  }, []);

  const material = useMemo(() => {
    const texture = createGalaxyTexture();
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uGalaxyMap: { value: texture },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posTmp = useMemo(() => new THREE.Vector3(), []);
  const posNext = useMemo(() => new THREE.Vector3(), []);
  const whaleTmp = useMemo(() => new THREE.Vector3(), []);
  const dirTmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mesh = meshRef.current;
    if (!mesh) return;

    whalePositionAt(t, whaleTmp);
    const morphAttr = geometry.attributes.aMorph as THREE.InstancedBufferAttribute;

    for (let i = 0; i < COUNT; i++) {
      const p = params[i];
      sampleAt(p, t, whaleTmp, posTmp);
      sampleAt(p, t + 0.08, whaleTmp, posNext);
      dirTmp.copy(posNext).sub(posTmp);
      const lenSq = dirTmp.lengthSq();
      dummy.position.copy(posTmp);
      if (lenSq > 1e-6) {
        dirTmp.normalize();
        dummy.quaternion.setFromUnitVectors(FORWARD_AXIS, dirTmp);
      }

      const cyclePos = (((t / p.morphPeriod + p.morphSeed) % 1) + 1) % 1;
      const d = Math.min(cyclePos, 1 - cyclePos);
      const collapse = Math.exp(-(d * d) / (2 * 0.045 * 0.045));
      const scaleFactor = THREE.MathUtils.lerp(1, 0.06, collapse);

      dummy.scale.setScalar(p.baseScale * scaleFactor);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      morphAttr.setX(i, collapse);
    }

    mesh.instanceMatrix.needsUpdate = true;
    morphAttr.needsUpdate = true;
    (mesh.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, COUNT]} frustumCulled={false} />;
}
