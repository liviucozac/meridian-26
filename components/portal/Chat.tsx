"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/Account";
import { AnswerCard } from "@/components/Answer";
import { ConsultantDialog } from "@/components/ConsultantDialog";
import { answer, SUGGESTIONS, type Answer } from "@/lib/assistant";
import { FIRMS } from "@/lib/data";

type Turn = { id: number; question: string; firms: string; reply: Answer | null };

export function Chat() {
  const { user, selected } = useAccount();
  const fromLink = useSearchParams().get("q");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [help, setHelp] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const done = useRef<string | null>(null);

  const ask = useCallback((question: string) => {
    const q = question.trim();
    if (!q || !user) return;
    const id = Date.now();
    const firms = FIRMS.filter((f) => selected.includes(f.id)).map((f) => f.name).join(", ");
    setText("");
    setTurns((all) => [...all, { id, question: q, firms, reply: null }]);
    setTimeout(() => setTurns((all) => all.map((t) => (t.id === id ? { ...t, reply: answer(q, selected, user.firms) } : t))), 650);
  }, [user, selected]);

  useEffect(() => { if (fromLink && done.current !== fromLink) { done.current = fromLink; ask(fromLink); } }, [fromLink, ask]);
  useEffect(() => { if (turns.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns]);

  const ideas = SUGGESTIONS.filter((s) => !turns.some((t) => t.question === s)).slice(0, turns.length ? 3 : SUGGESTIONS.length);
  return (
    <div className="chat">
      <h1>Asistent</h1>
      {!turns.length && <p className="lead">Răspunde doar din documentele și ședințele tale. Spune de unde știe și recunoaște când nu știe.</p>}
      <div className="turns" aria-live="polite">
        {turns.map((t) => (
          <article key={t.id}>
            <p className="asked">{t.question}</p><p className="about">Despre {t.firms}</p>
            {t.reply ? <AnswerCard answer={t.reply} onConsultant={() => setHelp(t.question)} /> : <p className="searching">Caut în documente și ședințe</p>}
          </article>
        ))}
      </div>
      <ul className="chips dark">{ideas.map((s) => <li key={s}><button onClick={() => ask(s)}>{s}</button></li>)}</ul>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <label className="sr" htmlFor="chat-ask">Întrebarea ta</label>
        <input id="chat-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrie o întrebare" autoComplete="off" />
        <button className="btn">Întreabă</button>
      </form>
      {turns.length > 0 && <button className="btn quiet" onClick={() => setHelp(turns[turns.length - 1].question)}>Vorbește cu un consultant</button>}
      <p className="small" ref={end}>Estimările sunt orientative și nu înlocuiesc sfatul consultantului. În acest demo răspunsurile sunt calculate din date inventate, fără un model AI.</p>
      <ConsultantDialog open={help !== null} onClose={() => setHelp(null)} question={help ?? ""} />
    </div>
  );
}
