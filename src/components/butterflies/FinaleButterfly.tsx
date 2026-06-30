"use client";

import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { getZoom } from "@/lib/zoomStore";

const POINT_COUNT = 6000;
const SCALE = 22;
const POSITION = new THREE.Vector3(22, 1.5, -188);
const TRIGGER_CENTER = 0.92;
const TRIGGER_WIDTH = 0.09;

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const vertexShader = /* glsl */ `
  attribute float aRandom;
  uniform float uTime;
  varying float vRandom;
  varying float vTwinkle;

  void main() {
    vec3 pos = position;

    // Lift scales with distance from the body centerline (x=0), so the
    // body stays put and only the wing tips rise and fall — a real flap,
    // not the whole model rocking like a pendulum.
    float flap = sin(uTime * 2.4);
    float wingFactor = smoothstep(0.05, 0.85, abs(pos.x));
    pos.y += flap * wingFactor * 0.1;
    pos.z += flap * wingFactor * 0.03;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aRandom * 12.0);
    vTwinkle = twinkle;
    vRandom = aRandom;
    gl_PointSize = (0.45 + aRandom * 0.55) * twinkle * (170.0 / -mvPosition.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vRandom;
  varying float vTwinkle;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uVisibility;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    float glow = pow(smoothstep(1.0, 0.0, d), 2.0);
    float alpha = glow * vTwinkle * uVisibility;
    if (alpha < 0.04) discard;
    vec3 color = mix(uColorA, uColorB, vRandom * 0.5);
    gl_FragColor = vec4(color, alpha);
  }
`;

function extractGeometry(scene: THREE.Object3D): THREE.BufferGeometry {
  let geometry: THREE.BufferGeometry | null = null;
  scene.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh && !geometry) {
      geometry = mesh.geometry.clone().toNonIndexed();
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const center = new THREE.Vector3();
      box.getCenter(center);
      geometry.translate(-center.x, -center.y, -center.z);
    }
  });
  return geometry ?? new THREE.BufferGeometry();
}

function FinaleButterflyModel() {
  const gltf = useGLTF("/models/butterfly.gltf");
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  const geometry = useMemo(() => extractGeometry(gltf.scene), [gltf.scene]);

  const skin = useMemo(() => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    const sampler = new MeshSurfaceSampler(mesh).build();

    const positions = new Float32Array(POINT_COUNT * 3);
    const randoms = new Float32Array(POINT_COUNT);
    const p = new THREE.Vector3();

    for (let i = 0; i < POINT_COUNT; i++) {
      sampler.sample(p);
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      randoms[i] = Math.random();
    }

    return { positions, randoms };
  }, [geometry]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const z = getZoom();
    const visibility = smoothstep(TRIGGER_CENTER - TRIGGER_WIDTH, TRIGGER_CENTER, z);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uVisibility.value = visibility;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.07) * 0.35;
      groupRef.current.rotation.x = Math.sin(t * 0.05) * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={POSITION}>
      <points scale={SCALE} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[skin.positions, 3]} />
          <bufferAttribute attach="attributes-aRandom" args={[skin.randoms, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={matRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uVisibility: { value: 0 },
            uColorA: { value: new THREE.Color("#ffffff") },
            uColorB: { value: new THREE.Color("#dbe8ff") },
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function FinaleButterfly() {
  return (
    <Suspense fallback={null}>
      <FinaleButterflyModel />
    </Suspense>
  );
}

useGLTF.preload("/models/butterfly.gltf");
