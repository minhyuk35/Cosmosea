"use client";

import Section from "./Section";

export default function ContactSection() {
  return (
    <Section id="contact" className="text-center">
      <h2 className="font-display mb-6 text-3xl font-light text-white sm:text-4xl">Contact</h2>
      <p className="mx-auto mb-10 max-w-md text-sm leading-relaxed text-white/55">
        함께 떠올린 풍경이 있다면, 닿을 수 있는 방법을 남겨두었습니다.
      </p>

      <a
        href="minhyuk6512@gmail.com"
        className="glass inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm text-white/80 transition-colors hover:text-white"
      >
        minhyuk6512@gmail.com
      </a>

      <div className="mt-8 flex justify-center gap-6 text-xs uppercase tracking-[0.25em] text-white/40">
        <a href="#" className="transition-colors hover:text-white">Instagram</a>
        <a href="#" className="transition-colors hover:text-white">Behance</a>
      </div>

      <p className="mt-20 text-[11px] tracking-wide text-white/30">
        © {new Date().getFullYear()} DRIFT. all things drift back to light.
      </p>
    </Section>
  );
}
