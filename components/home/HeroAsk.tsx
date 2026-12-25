"use client";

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
  const [asked, setAsked] = useState(FIRST);
  const [text, setText] = useState("");
  const [result, setResult] = useState<Answer | null>(() => answer(FIRST, firms, firms));
  const [dialog, setDialog] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sheet = useRef<HTMLDivElement>(null);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    clearTimeout(timer.current);
    setAsked(q); setResult(null); setText("");
    timer.current = setTimeout(() => setResult(answer(q, firms, firms)), 650);
    // Pe telefon răspunsul e sub întrebare, deci îl aducem în ecran.
    if (window.innerWidth < 900) sheet.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="hero-grid">
      <div>
        {children}
        <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <label className="sr" htmlFor="hero-ask">Întrebarea ta</label>
          <input id="hero-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="Cât profit am făcut în iulie?" autoComplete="off" />
          <button className="btn orange">Întreabă</button>
        </form>
        <p className="ask-hint">Încearcă datele lui Andrei, un client inventat cu trei firme:</p>
        <ul className="chips">{[0, 2, 3, 4].map((i) => <li key={i}><button onClick={() => ask(SUGGESTIONS[i])}>{SUGGESTIONS[i]}</button></li>)}</ul>
      </div>
      <div className="sheet" ref={sheet} aria-live="polite">
        <p className="asked">{asked}</p>
        <AnimatePresence mode="wait" initial={false}>
          {result
            ? <motion.div key={asked} exit={{ opacity: 0 }}><AnswerCard answer={result} onConsultant={() => setDialog(true)} /></motion.div>
            : <motion.p key="wait" className="searching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Caut în documente și ședințe</motion.p>}
        </AnimatePresence>
      </div>
      <ConsultantDialog open={dialog} onClose={() => setDialog(false)} question={asked} />
    </div>
  );
}
