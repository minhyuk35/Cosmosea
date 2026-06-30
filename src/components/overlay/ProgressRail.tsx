"use client";

const CHAPTERS = [
  { label: "I", name: "숨" },
  { label: "II", name: "빛" },
  { label: "III", name: "같은 하늘" },
];

type Props = { progress: number; chapter: number; visible: boolean };

/** Slim vertical journey rail on the right with the three act markers. */
export default function ProgressRail({ progress, chapter, visible }: Props) {
  return (
    <div
      className="pointer-events-none fixed right-9 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-4 transition-opacity duration-700"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden={!visible}
    >
      <span className="font-body text-[10px] tracking-[0.25em] text-white/40">
        {String(Math.round(progress * 100)).padStart(2, "0")}
      </span>

      <div className="relative h-[42vh] w-px bg-white/15">
        <div
          className="absolute left-0 top-0 w-px bg-gradient-to-b from-white/85 to-[var(--accent)] transition-[height] duration-200 ease-out"
          style={{ height: `${progress * 100}%` }}
        />
        {CHAPTERS.map((c, i) => {
          const at = i / (CHAPTERS.length - 1);
          const active = chapter === i;
          return (
            <span
              key={c.label}
              className="absolute -left-[3.5px] h-[8px] w-[8px] -translate-y-1/2 rounded-full border transition-all duration-500"
              style={{
                top: `${at * 100}%`,
                background: active ? "var(--accent)" : "rgba(2,4,10,0.6)",
                borderColor: active ? "var(--accent)" : "rgba(255,255,255,0.3)",
                boxShadow: active ? "0 0 12px var(--accent)" : "none",
              }}
            />
          );
        })}
      </div>

      <div className="h-9 text-center">
        <span className="font-display block text-sm tracking-[0.2em] text-white/80">
          {CHAPTERS[chapter].label}
        </span>
        <span className="font-body mt-1 block text-[10px] tracking-[0.2em] text-white/45">
          {CHAPTERS[chapter].name}
        </span>
      </div>
    </div>
  );
}
