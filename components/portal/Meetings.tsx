"use client";

import { Link, useT } from "@/components/Lang";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/Account";
import { PlayIcon } from "@/components/Answer";
import { FIRMS, MEETINGS, type Meeting } from "@/lib/data";
import { clock } from "@/lib/finance";

export function Meetings() {
  const t = useT();
  const { user, selected } = useAccount();
  const params = useSearchParams();
  if (!user) return null;
  // Se văd doar ședințele despre firme la care utilizatorul are acces.
  const list = MEETINGS.filter((m) => m.firms.every((f) => user.firms.includes(f)) && m.firms.some((f) => selected.includes(f)));
  const wanted = params.get("id");
  const meeting = list.find((m) => m.id === wanted) ?? list[0];
  if (!meeting) return <><h1>{t("Ședințe")}</h1><p className="empty">{t("Nicio ședință pentru societățile selectate.")}</p></>;
  const at = Math.min(meeting.length, Math.max(0, Number(params.get("t")) || 0));
  return (
    <>
      <h1>{t("Ședințe")}</h1>
      <div className="meetings">
        <nav aria-label={t("Lista ședințelor")}>
          {list.map((m) => (
            <Link key={m.id} href={`/cont/sedinte?id=${m.id}`} aria-current={m === meeting ? "true" : undefined}>
              <b>{t(m.title)}</b><span>{t.day(m.date)}, {Math.round(m.length / 60)} min</span>
              <span>{m.firms.map((f) => FIRMS.find((x) => x.id === f)!.name).join(", ")}</span>
            </Link>
          ))}
        </nav>
        <Detail key={`${meeting.id}-${at}`} meeting={meeting} start={at} />
      </div>
    </>
  );
}

function Detail({ meeting: m, start }: { meeting: Meeting; start: number }) {
  const t = useT();
  const [time, setTime] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [done, setDone] = useState<string[]>([]);
  const now = useRef<HTMLButtonElement>(null);
  const current = m.lines.findLastIndex((l) => l.at <= time);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setTime((s) => Math.min(m.length, s + speed / 4)), 250);
    return () => clearInterval(id);
  }, [playing, speed, m.length]);
  useEffect(() => { if (time >= m.length) setPlaying(false); }, [time, m.length]);
  useEffect(() => { if (start) now.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [start]);

  return (
    <article className="meeting">
      <h2>{t(m.title)}</h2>
      <p>{t(m.summary)}</p>
      <h3>{t("Hotărâri")}</h3>
      <ul className="decisions">{m.decisions.map((d) => <li key={d}>{t(d)}</li>)}</ul>
      {m.tasks.length > 0 && (
        <><h3>{t("Acțiuni")}</h3>
          <ul className="tasks">{m.tasks.map(({ text, due }) => <li key={text}><label><input type="checkbox" checked={done.includes(text)} onChange={() => setDone((d) => (d.includes(text) ? d.filter((x) => x !== text) : [...d, text]))} /><span>{t(text)}</span><time dateTime={due}>{t.day(due, false)}</time></label></li>)}</ul></>
      )}
      <h3>{t("Transcriere")}</h3>
      <div className="player">
        <button className="btn" onClick={() => { if (time >= m.length) setTime(0); setPlaying(!playing); }}><PlayIcon paused={!playing} />{playing ? t("Pauză") : t("Derulează")}</button>
        <input type="range" min={0} max={m.length} step={1} value={time} onChange={(e) => setTime(Number(e.target.value))} aria-label={t("Momentul din ședință")} aria-valuetext={clock(time)} style={{ "--done": `${(time / m.length) * 100}%` } as React.CSSProperties} />
        <span className="time">{clock(time)} / {clock(m.length)}</span>
        <button className="btn quiet" onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 10 : 1)} aria-label={t("Viteza: {n}. Schimbă viteza", { n: speed })}>{speed}×</button>
      </div>
      <div className="transcript">
        {m.lines.map((l, i) => (
          <button key={l.at} ref={i === current ? now : undefined} aria-current={i === current ? "true" : undefined} onClick={() => setTime(l.at)}>
            <span className="time">{clock(l.at)}</span><span><b>{l.who}</b><br />{t(l.text)}</span>
          </button>
        ))}
      </div>
    </article>
  );
}
