"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductArt } from "./product-art";

const slides = [
  { category: "Electronics", title: "Sound, keys and time", text: "Headphones, keyboards and watches.", art: ["headphone", "keyboard", "watch"], bg: "bg-ink text-white" },
  { category: "Footwear", title: "Made for the daily run", text: "Light shoes with cushioned soles.", art: ["shoe"], bg: "bg-[#0b6b52] text-white" },
  { category: "Home", title: "Brighten your desk", text: "Lamps and bottles for home and work.", art: ["lamp", "bottle"], bg: "bg-sun text-ink" },
];

export function Banners() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n: number) => setAt((n + slides.length) % slides.length);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setAt((n) => (n + 1) % slides.length), 5000);
    return () => clearTimeout(timer);
  }, [at, paused]);

  const arrow = "absolute top-1/2 hidden h-20 w-10 -translate-y-1/2 place-items-center bg-white text-2xl text-ink shadow-lg sm:grid";
  return (
    <section aria-roledescription="carousel" aria-label="Featured" className="relative overflow-hidden rounded-md"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${at * 100}%)` }}>
        {slides.map((s, i) => (
          <div key={s.category} inert={i !== at} className={`flex w-full shrink-0 items-center gap-4 px-5 py-8 sm:px-16 ${s.bg}`}>
            <div className="mr-auto">
              <h2 className="text-2xl font-extrabold sm:text-4xl">{s.title}</h2>
              <p className="mt-2 opacity-80">{s.text}</p>
              <Link href={`/?${new URLSearchParams({ category: s.category })}`} className="mt-4 inline-flex min-h-10 items-center rounded-md bg-white px-5 text-sm font-bold text-ink">
                Shop {s.category.toLowerCase()}
              </Link>
            </div>
            {s.art.map((name, n) => (
              <span key={name} className={`w-24 overflow-hidden rounded-full sm:w-44 ${n > 0 ? "hidden md:block" : ""}`}><ProductArt name={name} category={s.category} /></span>
            ))}
          </div>
        ))}
      </div>
      <button className={`${arrow} left-0 rounded-r-md`} aria-label="Previous banner" onClick={() => go(at - 1)}>‹</button>
      <button className={`${arrow} right-0 rounded-l-md`} aria-label="Next banner" onClick={() => go(at + 1)}>›</button>
      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
        {slides.map((s, i) => (
          <button key={s.category} aria-label={`Show banner ${i + 1}`} aria-current={i === at} onClick={() => go(i)}
            className="h-2 w-2 rounded-full bg-white/60 ring-1 ring-ink/20 transition-all aria-[current=true]:w-6 aria-[current=true]:bg-white" />
        ))}
      </div>
    </section>
  );
}
