import { useSyncExternalStore } from "react";

/**
 * Scroll-driven journey store.
 *
 * Two interfaces over a single source of truth:
 *  - `getZoom()` — imperative, full-precision, read every frame inside the r3f
 *    render loop (no React re-renders).
 *  - `useScroll()` — a React subscription (via useSyncExternalStore) that the DOM
 *    overlay reads. It is fed a *quantized* snapshot so the overlay only
 *    re-renders when something visible actually changes, not 60×/second.
 *
 * Input is desktop-only by design: mouse wheel + keyboard.
 */

export type ScrollSnapshot = {
  /** Quantized 0..1 progress for DOM consumers. */
  progress: number;
  /** Active act: 0 (숨) · 1 (빛) · 2 (같은 하늘). */
  chapter: number;
  /** True once the visitor has given any scroll/keyboard input. */
  interacted: boolean;
  /** True near the very end of the journey. */
  ended: boolean;
};

const INITIAL: ScrollSnapshot = {
  progress: 0,
  chapter: 0,
  interacted: false,
  ended: false,
};

const CHAPTER_BOUNDS = [0.36, 0.66];
const END_THRESHOLD = 0.985;

let target = 0;
let smoothed = 0;
let interacted = false;
let started = false;
let lastTime = 0;

let snapshot: ScrollSnapshot = INITIAL;
const listeners = new Set<() => void>();

function chapterFor(p: number): number {
  if (p < CHAPTER_BOUNDS[0]) return 0;
  if (p < CHAPTER_BOUNDS[1]) return 1;
  return 2;
}

function buildSnapshot(): ScrollSnapshot {
  return {
    progress: Math.round(smoothed * 200) / 200,
    chapter: chapterFor(smoothed),
    interacted,
    ended: smoothed > END_THRESHOLD,
  };
}

function maybeNotify() {
  const next = buildSnapshot();
  if (
    next.progress !== snapshot.progress ||
    next.chapter !== snapshot.chapter ||
    next.interacted !== snapshot.interacted ||
    next.ended !== snapshot.ended
  ) {
    snapshot = next;
    for (const listener of listeners) listener();
  }
}

function setTarget(value: number, fromUser: boolean) {
  target = Math.min(1, Math.max(0, value));
  if (fromUser && !interacted) interacted = true;
}

function onWheel(event: WheelEvent) {
  event.preventDefault();
  setTarget(target - event.deltaY * 0.00035, true);
}

function onKey(event: KeyboardEvent) {
  const step = 0.06;
  switch (event.key) {
    case "ArrowDown":
    case "PageDown":
    case " ":
      event.preventDefault();
      setTarget(target + step, true);
      break;
    case "ArrowUp":
    case "PageUp":
      event.preventDefault();
      setTarget(target - step, true);
      break;
    case "Home":
      event.preventDefault();
      setTarget(0, true);
      break;
    case "End":
      event.preventDefault();
      setTarget(1, true);
      break;
    default:
      break;
  }
}

function loop() {
  const now = performance.now();
  if (!lastTime) lastTime = now;
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  const damp = 1 - Math.exp(-dt * 4.5);
  smoothed += (target - smoothed) * damp;

  maybeNotify();
  requestAnimationFrame(loop);
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

/** Smoothed (eased) progress 0..1 — read once per frame by r3f consumers. */
export function getZoom(): number {
  start();
  return smoothed;
}

/** Glide back to the beginning (used by the "다시 표류하기" button). */
export function resetScroll() {
  setTarget(0, false);
}

function subscribe(callback: () => void): () => void {
  start();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): ScrollSnapshot {
  return snapshot;
}

function getServerSnapshot(): ScrollSnapshot {
  return INITIAL;
}

/** React hook for the DOM overlay. Re-renders only on quantized changes. */
export function useScroll(): ScrollSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
