"use client";

import { useT } from "@/components/Lang";
import { useEffect, useRef, useState } from "react";
import { HINT_KEY, light } from "@/lib/light";

const NAMES: [number, string][] = [[0.85, "zi"], [0.6, "după-amiază"], [0.36, "apus"], [0.12, "seară"], [-1, "noapte"]];
const Sun = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></svg>;
const Moon = () => <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg>;

/** Maneta de lumină. La stânga e noapte, la dreapta e zi. Pe telefon se deschide dintr-un buton. */
export function Lever() {
  const t = useT();
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), anim = useRef(0), [level, setLevel] = useState(1), [hint, setHint] = useState(false), [open, setOpen] = useState(false), [stuck, setStuck] = useState(false);
  useEffect(() => {
    setLevel(light().get());
    const on = (e: Event) => setLevel((e as CustomEvent<number>).detail);
    addEventListener("light", on);
    return () => { removeEventListener("light", on); cancelAnimationFrame(anim.current); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", out); addEventListener("keydown", out);
    return () => { removeEventListener("pointerdown", out); removeEventListener("keydown", out); };
  }, [open]);

  // Când locul ei iese din ecran, maneta rămâne prinsă sus, în dreapta.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  // La prima vizită, o indicație scurtă. Dispare când maneta e folosită sau după 9 secunde.
  const seen = () => setHint(false);
  useEffect(() => {
    try { if (localStorage.getItem(HINT_KEY)) return; } catch { return; }
    const show = setTimeout(() => { setHint(true); try { localStorage.setItem(HINT_KEY, "1"); } catch { /* browserul nu permite */ } }, 1200), hide = setTimeout(seen, 10200);
    const used = () => { clearTimeout(show); clearTimeout(hide); seen(); removeEventListener("light", used); };
    addEventListener("light", used);
    return () => { clearTimeout(show); clearTimeout(hide); removeEventListener("light", used); };
  }, []);

  const set = (v: number, save = true) => { cancelAnimationFrame(anim.current); light().set(v, save); };
  const glide = (to: number) => {
    cancelAnimationFrame(anim.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to);
    const from = light().get(), t0 = performance.now(), ms = 200 + Math.abs(to - from) * 600;
    const go = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); light().set(from + (to - from) * e, k === 1); if (k < 1) anim.current = requestAnimationFrame(go); };
    anim.current = requestAnimationFrame(go);
  };
  const at = (x: number) => { const r = track.current!.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)); };
  const drag = useRef(false), moved = useRef(false);

  return (
    <div className="lever" ref={box}><div className="lever-in" data-stuck={stuck || undefined}>
      <button type="button" className="lever-open" aria-label={t("Reglează lumina")} aria-expanded={open} onClick={() => { setOpen(!open); if (hint) seen(); }}>{level >= 0.5 ? <Sun /> : <Moon />}</button>
      <div className="lever-plate" data-open={open || undefined}>
        <button type="button" aria-label={t("Lumină de noapte")} onClick={() => glide(0)}><Moon /></button>
        <div className="lever-hit" role="slider" tabIndex={0} aria-label={t("Lumina")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} aria-valuetext={`${Math.round(level * 100)}%, ${t(NAMES.find(([n]) => level >= n)![1])}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = true; moved.current = Math.abs(at(e.clientX) - level) < 0.16; cancelAnimationFrame(anim.current); if (!moved.current) glide(at(e.clientX)); }}
          onPointerMove={(e) => { if (drag.current && (moved.current || Math.abs(e.movementX) > 0)) { moved.current = true; set(at(e.clientX), false); } }}
          onPointerUp={() => { if (moved.current) set(light().get()); drag.current = false; }} onPointerCancel={() => { drag.current = false; }}
          onKeyDown={(e) => {
            const step = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key];
            if (step) { e.preventDefault(); set(level + step); } else if (e.key === "Home") { e.preventDefault(); glide(0); } else if (e.key === "End") { e.preventDefault(); glide(1); }
          }}>
          <div className="lever-track" ref={track}><i /></div>
        </div>
        <button type="button" aria-label={t("Lumină de zi")} onClick={() => glide(1)}><Sun /></button>
      </div>
      {hint && <p className="lever-hint" role="status">{t("De aici reglezi lumina")}</p>}
    </div></div>
  );
}
