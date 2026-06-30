"use client";

import { useLayoutEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getZoom } from "@/lib/zoomStore";
import StarField from "../environment/StarField";
import Nebula from "../environment/Nebula";
import Ocean from "../environment/Ocean";
import DriftParticles from "../environment/DriftParticles";
import CosmicWhale from "../whale/CosmicWhale";
import Butterflies from "../butterflies/Butterflies";
import FinaleButterfly from "../butterflies/FinaleButterfly";
import GalaxyBackdrop from "../environment/GalaxyBackdrop";
import CameraRig from "./CameraRig";
import Effects from "./Effects";
import ScrollText3D from "../ui/ScrollText3D";

/**
 * Shifts the void colour across the three acts so each chapter has its own
 * undertone: indigo (숨) → teal (빛) → violet (같은 하늘).
 */
function MoodGrade() {
  const { scene } = useThree();
  const current = useMemo(() => new THREE.Color("#02040a"), []);
  const indigo = useMemo(() => new THREE.Color("#02040a"), []);
  const teal = useMemo(() => new THREE.Color("#03100f"), []);
  const violet = useMemo(() => new THREE.Color("#0a0612"), []);

  useLayoutEffect(() => {
    scene.background = current;
  }, [scene, current]);

  useFrame(() => {
    const p = getZoom();
    if (p < 0.5) current.copy(indigo).lerp(teal, p / 0.5);
    else current.copy(teal).lerp(violet, (p - 0.5) / 0.5);
  });

  return null;
}

export default function Scene() {
  return (
    <>
      <MoodGrade />
      <CameraRig />
      <StarField count={9000} radius={210} />
      <GalaxyBackdrop />
      <Nebula />
      <DriftParticles />
      <Ocean />
      <CosmicWhale offsetX={-18} />
      <CosmicWhale offsetX={30} offsetZ={-100} offsetY={3} phase={37} pathScale={0.35} />
      <Butterflies />
      <FinaleButterfly />

      <ScrollText3D
        position={[14, 3.5, -60]}
        center={0.22}
        lines={["가장 가까운 어둠 속에서,", "고래가 천천히 숨을 쉰다"]}
      />
      <ScrollText3D
        position={[2, 3, -115]}
        center={0.55}
        lines={["저 멀리, 또 하나의 빛이", "헤엄쳐 오고 있다"]}
      />
      <ScrollText3D
        position={[8, 3, -145]}
        center={0.75}
        lines={["마침내 두 고래가,", "같은 하늘 아래 머문다"]}
      />

      <Effects />
    </>
  );
}
