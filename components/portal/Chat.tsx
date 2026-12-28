"use client";

import { useT } from "@/components/Lang";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/Account";
import { AnswerCard } from "@/components/Answer";
import { ConsultantDialog } from "@/components/ConsultantDialog";
import { answer, SUGGESTIONS, type Answer } from "@/lib/assistant";
import { FIRMS } from "@/lib/data";

type Turn = { id: number; question: string; firms: string; reply: Answer | null };

export function Chat() {
  const t = useT();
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
    setTimeout(() => setTurns((all) => all.map((x) => (x.id === id ? { ...x, reply: answer(q, selected, user.firms, t) } : x))), 650);
  }, [user, selected, t]);

  useEffect(() => { if (fromLink && done.current !== fromLink) { done.current = fromLink; ask(fromLink); } }, [fromLink, ask]);
  useEffect(() => { if (turns.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns]);

  const ideas = SUGGESTIONS.map((s) => t(s)).filter((s) => !turns.some((x) => x.question === s)).slice(0, turns.length ? 3 : SUGGESTIONS.length);
  return (
    <div className="chat">
      <h1>{t("Asistent")}</h1>
      {!turns.length && <p className="lead">{t("Răspunsuri din rapoartele și procesele-verbale ale grupului")}</p>}
      <div className="turns" aria-live="polite">
        {turns.map((x) => (
          <article key={x.id}>
            <p className="asked">{x.question}</p><p className="about">{t("Despre {firms}", { firms: x.firms })}</p>
            {x.reply ? <AnswerCard answer={x.reply} onConsultant={() => setHelp(x.question)} /> : <p className="searching">{t("Caut în documente și ședințe")}</p>}
          </article>
        ))}
      </div>
      <ul className="chips dark">{ideas.map((s) => <li key={s}><button onClick={() => ask(s)}>{s}</button></li>)}</ul>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <label className="sr" htmlFor="chat-ask">{t("Întrebarea ta")}</label>
        <input id="chat-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Introdu o solicitare")} autoComplete="off" />
        <button className="btn">{t("Întreabă")}</button>
      </form>
      {turns.length > 0 && <button className="btn quiet" onClick={() => setHelp(turns[turns.length - 1].question)}>{t("Vorbește cu un consultant")}</button>}
      <p className="small" ref={end}>{t("Estimările nu substituie opinia consultantului.")}</p>
      <ConsultantDialog open={help !== null} onClose={() => setHelp(null)} question={help ?? ""} />
    </div>
  );
}
