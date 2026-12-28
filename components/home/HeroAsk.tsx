"use client";

import { useT } from "@/components/Lang";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { answer, SUGGESTIONS, type Answer } from "@/lib/assistant";
import { USERS } from "@/lib/data";
import { AnswerCard } from "@/components/Answer";
import { ConsultantDialog } from "@/components/ConsultantDialog";

const { firms } = USERS[0];
const FIRST = SUGGESTIONS[1];

/** Asistentul adevărat din portal, direct pe prima pagină. */
export function HeroAsk({ children }: { children: React.ReactNode }) {
  const t = useT();
  const [asked, setAsked] = useState(() => t(FIRST));
  const [text, setText] = useState("");
  const [result, setResult] = useState<Answer | null>(() => answer(t(FIRST), firms, firms, t));
  const [dialog, setDialog] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sheet = useRef<HTMLDivElement>(null);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    clearTimeout(timer.current);
    setAsked(q); setResult(null); setText("");
    timer.current = setTimeout(() => setResult(answer(q, firms, firms, t)), 650);
    // Pe telefon răspunsul e sub întrebare, deci îl aducem în ecran.
    if (window.innerWidth < 900) sheet.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="hero-grid">
      <div>
        {children}
        <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <label className="sr" htmlFor="hero-ask">{t("Întrebarea ta")}</label>
          <input id="hero-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("EBITDA pe luna iulie")} autoComplete="off" />
          <button className="btn orange">{t("Întreabă")}</button>
        </form>
        <ul className="chips">{[4, 2, 7, 5].map((i) => <li key={i}><button onClick={() => ask(t(SUGGESTIONS[i]))}>{t(SUGGESTIONS[i])}</button></li>)}</ul>
      </div>
      <div className="sheet" ref={sheet} aria-live="polite">
        <p className="asked">{asked}</p>
        <AnimatePresence mode="wait" initial={false}>
          {result
            ? <motion.div key={asked} exit={{ opacity: 0 }}><AnswerCard answer={result} onConsultant={() => setDialog(true)} /></motion.div>
            : <motion.p key="wait" className="searching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{t("Caut în documente și ședințe")}</motion.p>}
        </AnimatePresence>
      </div>
      <ConsultantDialog open={dialog} onClose={() => setDialog(false)} question={asked} />
    </div>
  );
}
