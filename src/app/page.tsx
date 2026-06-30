"use client";

import dynamic from "next/dynamic";
import Overlay from "@/components/overlay/Overlay";

const ExperienceCanvas = dynamic(() => import("@/components/canvas/ExperienceCanvas"), {
  ssr: false,
});

export default function Home() {
  return (
    <>
      <ExperienceCanvas />
      <Overlay />
    </>
  );
}
