"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/components/Account";
import { PlayIcon } from "@/components/Answer";
import { FIRMS, MEETINGS, type Meeting } from "@/lib/data";
import { clock, day } from "@/lib/finance";

export function Meetings() {
  const { user, selected } = useAccount();
  const params = useSearchParams();
  if (!user) return null;
  // Se văd doar ședințele despre firme la care utilizatorul are acces.
  const list = MEETINGS.filter((m) => m.firms.every((f) => user.firms.includes(f)) && m.firms.some((f) => selected.includes(f)));
  const wanted = params.get("id");
  const meeting = list.find((m) => m.id === wanted) ?? list[0];
  if (!meeting) return <><h1>Ședințe</h1><p className="empty">Nicio ședință pentru firmele alese. Ședințele despre mai multe firme le vede doar cine are acces la toate.</p></>;
  const at = Math.min(meeting.length, Math.max(0, Number(params.get("t")) || 0));
  return (
    <>
      <h1>Ședințe</h1>
      <div className="meetings">
        <nav aria-label="Lista ședințelor">
          {list.map((m) => (
            <Link key={m.id} href={`/cont/sedinte?id=${m.id}`} aria-current={m === meeting ? "true" : undefined}>
              <b>{m.title}</b><span>{day(m.date)}, {Math.round(m.length / 60)} min</span>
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
  const [time, setTime] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [done, setDone] = useState<string[]>([]);
  const now = useRef<HTMLButtonElement>(null);
  const current = m.lines.findLastIndex((l) => l.at <= time);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setTime((t) => Math.min(m.length, t + speed / 4)), 250);
    return () => clearInterval(id);
  }, [playing, speed, m.length]);
  useEffect(() => { if (time >= m.length) setPlaying(false); }, [time, m.length]);
  useEffect(() => { if (start) now.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [start]);

  return (
    <article className="meeting">
      <h2>{m.title}</h2>
      <p>{m.summary}</p>
      <h3>Ce s-a hotărât</h3>
      <ul className="decisions">{m.decisions.map((d) => <li key={d}>{d}</li>)}</ul>
      {m.tasks.length > 0 && (
        <><h3>De făcut</h3>
          <ul className="tasks">{m.tasks.map((t) => <li key={t.text}><label><input type="checkbox" checked={done.includes(t.text)} onChange={() => setDone((d) => (d.includes(t.text) ? d.filter((x) => x !== t.text) : [...d, t.text]))} /><span>{t.text}</span><time dateTime={t.due}>{day(t.due, false)}</time></label></li>)}</ul></>
      )}
      <h3>Discuția</h3>
      <div className="player">
        <button className="btn" onClick={() => { if (time >= m.length) setTime(0); setPlaying(!playing); }}><PlayIcon paused={!playing} />{playing ? "Pauză" : "Redă"}</button>
        <input type="range" min={0} max={m.length} step={1} value={time} onChange={(e) => setTime(Number(e.target.value))} aria-label="Momentul din ședință" aria-valuetext={clock(time)} style={{ "--done": `${(time / m.length) * 100}%` } as React.CSSProperties} />
        <span className="time">{clock(time)} / {clock(m.length)}</span>
        <button className="btn quiet" onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 10 : 1)} aria-label={`Viteza: ${speed}. Schimbă viteza`}>{speed}×</button>
      </div>
      <p className="small">În demo, redarea nu are sunet. Apasă pe o frază ca să sari la ea.</p>
      <div className="transcript">
        {m.lines.map((l, i) => (
          <button key={l.at} ref={i === current ? now : undefined} aria-current={i === current ? "true" : undefined} onClick={() => setTime(l.at)}>
            <span className="time">{clock(l.at)}</span><span><b>{l.who}</b><br />{l.text}</span>
          </button>
        ))}
      </div>
    </article>
  );
}
