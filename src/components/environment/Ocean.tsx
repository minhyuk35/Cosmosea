"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { simplex3D } from "../canvas/glsl/noise";

const vertexShader = /* glsl */ `
  ${simplex3D}
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vFogDepth;
  uniform float uTime;

  float wave(vec2 p) {
    return fbm(vec3(p * 0.06, uTime * 0.04));
  }

  void main() {
    vec3 pos = position;
    float e = wave(pos.xz) * 1.6;
    pos.z += e;

    vec3 worldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
    vWorldPos = worldPos;
    vElevation = e;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vFogDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vFogDepth;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uMoonDir;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;

  void main() {
    float radial = length(vWorldPos.xz) / 170.0;
    float edgeFade = 1.0 - smoothstep(0.55, 1.0, radial);

    vec3 normal = normalize(vec3(-dFdx(vElevation) * 4.0, 1.0, -dFdy(vElevation) * 4.0));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);
    float moonHighlight = pow(max(dot(reflect(-viewDir, normal), uMoonDir), 0.0), 28.0);

    vec3 base = mix(uDeep, uShallow, fresnel * 0.6 + vElevation * 0.05 + 0.15);
    base += moonHighlight * vec3(0.9, 0.95, 1.0) * 1.4;

    float fogFactor = clamp((vFogDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
    vec3 color = mix(base, uFogColor, fogFactor);

    float alpha = edgeFade * (1.0 - fogFactor * 0.3);
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function Ocean() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#020611") },
      uShallow: { value: new THREE.Color("#284a78") },
      uMoonDir: { value: new THREE.Vector3(0.3, 0.6, 0.4).normalize() },
      uFogColor: { value: new THREE.Color("#03040a") },
      uFogNear: { value: 60 },
      uFogFar: { value: 165 },
    }),
    []
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={[0, -26, 0]} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
      <planeGeometry args={[340, 340, 180, 180]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
