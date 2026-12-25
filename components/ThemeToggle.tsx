"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { THEME_KEY } from "@/lib/theme";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const change = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* browserul nu permite */ }
    setDark(!dark);
  };
  return (
    <button className="theme" onClick={change} aria-label={dark ? "Treci pe tema deschisă" : "Treci pe tema închisă"} title={dark ? "Temă deschisă" : "Temă închisă"}>
      <motion.svg key={String(dark)} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        {dark ? <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />}
      </motion.svg>
    </button>
  );
}
