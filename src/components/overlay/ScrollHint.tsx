"use client";

/** "Scroll to drift" cue at the bottom. Disappears once the visitor scrolls. */
export default function ScrollHint({ hidden }: { hidden: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-10 z-20 flex flex-col items-center gap-4 transition-opacity duration-1000"
      style={{ opacity: hidden ? 0 : 1 }}
      aria-hidden={hidden}
    >
      <span className="font-body text-[11px] uppercase tracking-[0.35em] text-white/45">
        스크롤하여 표류하세요
      </span>
      <span className="relative block h-10 w-px overflow-hidden bg-white/15">
        <span className="absolute left-0 top-0 block h-4 w-px bg-gradient-to-b from-white/80 to-transparent [animation:scroll-cue_2.4s_ease-in-out_infinite]" />
      </span>
    </div>
  );
}
