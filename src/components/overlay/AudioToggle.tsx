"use client";

import { useEffect, useRef, useState } from "react";
import { createSoundscape, type Soundscape } from "@/lib/audio/soundscape";

/**
 * Ambient-sound toggle. The AudioContext is created and resumed on the first
 * click (browsers block autoplay), then muted/unmuted with a soft fade.
 */
export default function AudioToggle({ intensity }: { intensity: number }) {
  const ref = useRef<Soundscape | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    return () => {
      ref.current?.dispose();
      ref.current = null;
    };
  }, []);

  useEffect(() => {
    ref.current?.setIntensity(intensity);
  }, [intensity]);

  async function toggle() {
    if (!ref.current) ref.current = createSoundscape();
    const sound = ref.current;
    if (!sound) return;
    await sound.resume();
    const next = !on;
    sound.setIntensity(intensity);
    sound.setMuted(!next);
    setOn(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? "소리 끄기" : "소리 켜기"}
      aria-pressed={on}
      title={on ? "소리 끄기" : "소리 켜기 — 바다 속 앰비언스"}
      className="glass pointer-events-auto fixed bottom-7 right-7 z-20 grid h-11 w-11 place-items-center rounded-full text-white/70 transition-colors duration-300 hover:text-white"
    >
      {on ? <SpeakerOn /> : <SpeakerOff />}
    </button>
  );
}

function SpeakerOn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8 8 0 0 1 0 12" />
    </svg>
  );
}

function SpeakerOff() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M22 9l-6 6" />
      <path d="M16 9l6 6" />
    </svg>
  );
}
