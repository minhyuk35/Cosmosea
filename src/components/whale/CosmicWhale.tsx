"use client";

import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { buildWhaleGeometry } from "./whaleGeometry";
import { whaleHeadingAt, whalePositionAt } from "./whalePath";

const SCALE = 0.72;
const SKIN_COUNT = 7000;
const HEAD_AXIS = new THREE.Vector3(0, 0, 1);

const skinVertex = /* glsl */ `
  attribute float aAlong;
  attribute float aRandom;
  uniform float uTime;
  uniform float uWaveAmp;
  varying float vRandom;
  varying float vTwinkle;

  void main() {
    vec3 pos = position;
    float tailFactor = smoothstep(0.32, 1.0, aAlong);
    float wave = sin(uTime * 1.15 - aAlong * 5.2) * tailFactor * uWaveAmp;
    pos.x += wave;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aRandom * 12.0);
    vTwinkle = twinkle;
    vRandom = aRandom;
    gl_PointSize = (0.35 + aRandom * 0.45) * twinkle * (170.0 / -mvPosition.z);
  }
`;

const skinFragment = /* glsl */ `
  varying float vRandom;
  varying float vTwinkle;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    float glow = pow(smoothstep(1.0, 0.0, d), 2.0);
    if (glow < 0.04) discard;
    vec3 color = mix(uColorA, uColorB, vRandom * 0.5);
    gl_FragColor = vec4(color, glow * vTwinkle);
  }
`;

type WhaleProps = {
  offsetX?: number;
  offsetY?: number;
  offsetZ?: number;
  phase?: number;
  scale?: number;
  pathScale?: number;
};

function WhaleModel({
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
  phase = 0,
  scale = SCALE,
  pathScale = 1,
}: WhaleProps) {
  const gltf = useGLTF("/models/whale.gltf");

  const groupRef = useRef<THREE.Group>(null);
  const skinMatRef = useRef<THREE.ShaderMaterial>(null);

  const posTmp = useRef(new THREE.Vector3());
  const headingTmp = useRef(new THREE.Vector3());
  const quatTmp = useRef(new THREE.Quaternion());

  const built = useMemo(() => buildWhaleGeometry(gltf.scene), [gltf.scene]);

  const skin = useMemo(() => {
    const mesh = new THREE.Mesh(built.geometry, new THREE.MeshBasicMaterial());
    const sampler = new MeshSurfaceSampler(mesh).build();

    const positions = new Float32Array(SKIN_COUNT * 3);
    const alongs = new Float32Array(SKIN_COUNT);
    const randoms = new Float32Array(SKIN_COUNT);
    const p = new THREE.Vector3();
    const halfLength = built.length / 2;

    for (let i = 0; i < SKIN_COUNT; i++) {
      sampler.sample(p);
      const offset = 1 + Math.random() * 0.03;
      positions[i * 3] = p.x * offset;
      positions[i * 3 + 1] = p.y * offset;
      positions[i * 3 + 2] = p.z * offset;
      alongs[i] = THREE.MathUtils.clamp((halfLength - p.z) / built.length, 0, 1);
      randoms[i] = Math.random();
    }

    return { positions, alongs, randoms };
  }, [built]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    whalePositionAt(t, posTmp.current, offsetX, offsetY, offsetZ, phase, pathScale);
    whaleHeadingAt(t, headingTmp.current, offsetX, offsetY, offsetZ, phase, pathScale);
    quatTmp.current.setFromUnitVectors(HEAD_AXIS, headingTmp.current);

    const group = groupRef.current;
    if (group) {
      group.position.copy(posTmp.current);
      const damp = 1 - Math.exp(-delta * 1.8);
      group.quaternion.slerp(quatTmp.current, damp);
    }

    if (skinMatRef.current) skinMatRef.current.uniforms.uTime.value = t;
  });

  return (
    <group ref={groupRef} scale={scale}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[skin.positions, 3]} />
          <bufferAttribute attach="attributes-aAlong" args={[skin.alongs, 1]} />
          <bufferAttribute attach="attributes-aRandom" args={[skin.randoms, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={skinMatRef}
          vertexShader={skinVertex}
          fragmentShader={skinFragment}
          uniforms={{
            uTime: { value: 0 },
            uWaveAmp: { value: 1.6 },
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

export default function CosmicWhale(props: WhaleProps) {
  return (
    <Suspense fallback={null}>
      <WhaleModel {...props} />
    </Suspense>
  );
}

useGLTF.preload("/models/whale.gltf");
