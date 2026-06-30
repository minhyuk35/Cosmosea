"use client";

/** Title reveal. Fades and lifts away on the visitor's first scroll. */
export default function Intro({ hidden }: { hidden: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 grid place-items-center px-6 text-center transition-[opacity,transform,filter] duration-[1400ms] ease-out"
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(-26px)" : "translateY(0)",
        filter: hidden ? "blur(8px)" : "blur(0)",
      }}
      aria-hidden={hidden}
    >
      <div className="max-w-xl [animation:drift-fade-in_1.8s_ease-out_both]">
        <p className="font-body pl-[0.55em] text-[11px] uppercase tracking-[0.55em] text-white/45">
          A Digital Drift
        </p>
        <h1 className="font-display text-glow mt-6 text-7xl font-light tracking-[0.18em] text-white sm:text-8xl">
          DRIFT
        </h1>
        <div className="mx-auto mt-7 h-px w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <p className="font-display mt-6 text-lg font-light tracking-[0.3em] text-white/70">
          별이 흐르는 바다
        </p>
        <p className="font-body mx-auto mt-5 max-w-sm text-[13px] leading-relaxed text-white/45">
          고래는 별이 되어 헤엄치고, 나비는 빛이 되어 흩어진다.
        </p>
      </div>
    </div>
  );
}
