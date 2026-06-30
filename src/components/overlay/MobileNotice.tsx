"use client";

import { useEffect, useState } from "react";

/**
 * This piece is desktop-only (it drifts on the mouse wheel). Rather than serve
 * a broken experience to touch devices, show a graceful notice instead.
 */
export default function MobileNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () =>
      setShow(
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 760
      );
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--background)] px-8 text-center">
      <div>
        <h1 className="font-display text-glow text-5xl font-light tracking-[0.18em] text-white">
          DRIFT
        </h1>
        <p className="font-body mt-6 text-sm leading-relaxed text-white/55">
          이 작품은 마우스 휠로 표류하는
          <br />
          데스크톱 경험입니다.
        </p>
        <p className="font-body mt-3 text-[12px] tracking-[0.2em] text-white/35">
          넓은 화면에서 감상해 주세요
        </p>
      </div>
    </div>
  );
}
