"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";
import { FIRMS, type FirmId } from "@/lib/data";
import { CASH_DAYS, cashGap, cashLine, lateInvoices, sum } from "@/lib/finance";

/** Banii din conturi în următoarele săptămâni, cu întrebarea „și dacă plătesc întârziații?”. */
export function CashChart({ selected }: { selected: FirmId[] }) {
  const t = useT();
  const [paid, setPaid] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const line = cashLine(selected, paid);
  const both = [...line, ...cashLine(selected, !paid)].map((d) => d.balance);
  // Aceeași scară în ambele variante, ca diferența să se vadă.
  const high = Math.max(...both, 0) * 1.08;
  const low = Math.min(...both, 0) * 1.25;
  const y = (v: number) => ((high - v) / (high - low)) * 100;
  const x = (i: number) => (i / CASH_DAYS) * 100;
  const path = line.map((d, i) => (i ? `H${x(i)}V${y(d.balance)}` : `M0 ${y(d.balance)}`)).join("");
  const area = `${path}V${y(0)}H0Z`;
  const gaps = FIRMS.filter((f) => selected.includes(f.id)).map((f) => ({ f, gap: cashGap(f.id, paid) })).filter((g) => g.gap);
  const late = lateInvoices(selected);
  const lateTotal = sum(late.map((i) => i.amount));
  const point = hover === null ? null : line[hover];
  const marks = [0, 10, 20, 30, 40];

  return (
    <div className="cash">
      <div className="cash-head">
        <p className={gaps.length ? "verdict bad" : "verdict"} aria-live="polite">
          {gaps.length ? gaps.map(({ f, gap }) => t("{firm}: deficit de numerar din {day}", { firm: f.name, day: t.day(gap!.date, false) })).join(". ") : t("Fără deficit de numerar în perioada analizată")}
        </p>
        {late.length > 0 && (
          <label className="switch"><input type="checkbox" role="switch" checked={paid} onChange={() => setPaid(!paid)} /><i /><span>{t("Cu încasarea creanțelor restante")} <b>+{t.money(lateTotal)}</b></span></label>
        )}
      </div>
      <div className="cash-plot" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(CASH_DAYS, Math.floor(((e.clientX - b.left) / b.width) * CASH_DAYS)))); }} onPointerLeave={() => setHover(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={t("Disponibilități: {now} azi, {then} pe {day}", { now: t.money(line[0].balance), then: t.money(line[CASH_DAYS].balance), day: t.day(line[CASH_DAYS].date, false) })}>
          <defs>
            <clipPath id="above"><rect width="100" height={y(0)} /></clipPath>
            <clipPath id="below"><rect y={y(0)} width="100" height={Math.max(0, 100 - y(0))} /></clipPath>
          </defs>
          <g clipPath="url(#above)"><path className="fill" d={area} /><path className="line" d={path} /></g>
          <g clipPath="url(#below)"><path className="fill bad" d={area} /><path className="line bad" d={path} /></g>
          <line className="zero" x1="0" x2="100" y1={y(0)} y2={y(0)} />
          {hover !== null && <line className="cursor" x1={x(hover)} x2={x(hover)} y1="0" y2="100" />}
        </svg>
        {low < 0 && <span className="zero-label" style={{ top: `${y(0)}%` }}>{t.money(0)}</span>}
        <span className="end-label start" style={{ top: `${y(line[0].balance)}%` }}>{t("Sold curent")} {t.money(line[0].balance)}</span>
        <span className="end-label" style={{ top: `${y(Math.max(0, ...line.slice(-10).map((d) => d.balance)))}%` }}>{t.money(line[CASH_DAYS].balance)}</span>
        {marks.map((i) => <span key={i} className="cash-day" style={{ left: `${x(i)}%` }}>{t.day(line[i].date, false).replace("noiembrie", "nov").replace(/(\p{L}{3})\p{L}*/u, "$1")}</span>)}
        {point && hover !== null && (
          <div className="tip" style={hover > CASH_DAYS / 2 ? { right: `${100 - x(hover) + 1}%` } : { left: `${x(hover) + 1}%` }}>
            <b>{t.day(point.date, false)}</b>
            {point.events.map((e) => <span key={t(e.name) + e.amount}>{t(e.name)}<em>{e.amount > 0 ? "+" : "−"}{t.money(Math.abs(e.amount))}</em></span>)}
            <span className="sum">{t("Sold")}<em>{t.money(point.balance)}</em></span>
          </div>
        )}
      </div>
      <p className="small">{t("Estimare, fără garanție")}</p>
    </div>
  );
}
