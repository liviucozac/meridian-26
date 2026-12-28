"use client";

import { useState } from "react";
import { useT } from "@/components/Lang";
import { answer } from "@/lib/assistant";
import { USERS } from "@/lib/data";
import { AnswerCard } from "@/components/Answer";

const QUESTIONS = ["Situația financiară Câmpul Nou", "Expunerea totală la bănci", "Decizia privind finanțarea camioanelor"];

/** Aceeași întrebare, două conturi, două răspunsuri. */
export function AccessDemo() {
  const t = useT();
  const [q, setQ] = useState(QUESTIONS[0]);
  return (
    <>
      <ul className="chips dark">{QUESTIONS.map((x) => <li key={x}><button aria-pressed={x === q} onClick={() => setQ(x)}>{t(x)}</button></li>)}</ul>
      <div className="two-accounts">
        {USERS.map((u) => (
          <article key={u.id}>
            <h3>{u.name}</h3><p className="role">{t(u.role)}</p>
            <AnswerCard key={q} answer={answer(t(q), u.firms, u.firms, t)} />
          </article>
        ))}
      </div>
    </>
  );
}
