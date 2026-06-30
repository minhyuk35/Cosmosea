"use client";

import { useScroll } from "@/lib/zoomStore";
import Loader from "./Loader";
import Intro from "./Intro";
import ScrollHint from "./ScrollHint";
import ProgressRail from "./ProgressRail";
import AudioToggle from "./AudioToggle";
import Credit from "./Credit";
import MobileNotice from "./MobileNotice";

/**
 * The whole 2D presentation layer. It subscribes to the scroll store once and
 * passes coarse, quantized state down — so it only re-renders when something
 * visible actually changes, never per animation frame.
 */
export default function Overlay() {
  const { progress, chapter, interacted, ended } = useScroll();

  return (
    <>
      <Loader />
      <Intro hidden={interacted} />
      <ScrollHint hidden={interacted} />
      <ProgressRail progress={progress} chapter={chapter} visible={interacted && !ended} />
      <AudioToggle intensity={(chapter + 1) / 3} />
      <Credit />
      <MobileNotice />
    </>
  );
}
