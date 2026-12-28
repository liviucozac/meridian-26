"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";
import { FIRMS, MONTHS, SHORT_MONTHS, YEARS, type FirmId } from "@/lib/data";
import { coverage, liquidity, sum, totals, warnings } from "@/lib/finance";
import { Count } from "./Count";

const METRICS = { profit: "EBITDA", revenue: "Venituri", costs: "Cheltuieli" } as const;
type Metric = keyof typeof METRICS;

/** Cifrele firmelor alese: totaluri, graficul pe luni și starea fiecărei firme. */
export function Overview({ selected }: { selected: FirmId[] }) {
  const t = useT();
  const firms = FIRMS.filter((f) => selected.includes(f.id));
  const all = firms.map((f) => totals(f));
  const revenue = sum(all.map((x) => x.revenue));
  const profit = sum(all.map((x) => x.profit));
  const lastRevenue = sum(firms.map((f) => f.lastYear.revenue));
  const lastProfit = sum(firms.map((f) => f.lastYear.profit));
  return (
    <div className="overview">
      <dl className="totals">
        <div className="main"><dt>{t("EBITDA, ultimele 12 luni")}</dt><dd><Count value={profit} format={t.money} /></dd><Change now={profit} before={lastProfit} /></div>
        <div><dt>{t("Venituri operaționale")}</dt><dd><Count value={revenue} format={t.money} /></dd><Change now={revenue} before={lastRevenue} /></div>
        <div><dt>{t("Disponibilități")}</dt><dd><Count value={sum(firms.map((f) => f.cash))} format={t.money} /></dd></div>
        <div><dt>{t("Sold credite")}</dt><dd><Count value={sum(firms.map((f) => f.loans))} format={t.money} /></dd></div>
      </dl>
      <MonthChart selected={selected} />
      <div className="scroll" tabIndex={0} role="region" aria-label={t("Societățile din grup")}>
        <table className="figures firms">
          <thead><tr><th scope="col">{t("Societate")}</th><th scope="col">EBITDA</th><th scope="col">{t("Pondere")}</th><th scope="col">{t("Lichiditate curentă")}</th><th scope="col">DSCR</th><th scope="col">{t("Status")}</th></tr></thead>
          <tbody>
            {firms.map((f) => {
              const bad = warnings(f, t).length > 0;
              return (
                <tr key={f.id}>
                  <th scope="row"><i className="dot" style={{ background: f.color }} />{f.name}<small>{t(f.kind)}</small></th>
                  <td>{t.money(totals(f).profit)}</td>
                  <td>{Math.round((totals(f).profit / profit) * 100)}%</td>
                  <td>{t.decimal(liquidity(f))}</td>
                  <td>{t.decimal(coverage(f))}</td>
                  <td><span className={bad ? "state bad" : "state"}>{bad ? t("! Sub prag") : t("✓ În parametri")}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Change({ now, before }: { now: number; before: number }) {
  const t = useT();
  const change = now / before - 1;
  return <p className={change < 0 ? "change down" : "change"}>{t.percent(change)} {t("an la an")}</p>;
}

/** Coloane pe luni, împărțite pe firme. Pierderile coboară sub linia de zero. */
function MonthChart({ selected }: { selected: FirmId[] }) {
  const t = useT();
  const [metric, setMetric] = useState<Metric>("profit");
  const [month, setMonth] = useState<number | null>(null);
  const value = (id: FirmId, m: number) => {
    const f = FIRMS.find((x) => x.id === id)!;
    if (!selected.includes(id)) return 0;
    return metric === "profit" ? f.revenue[m] - f.costs[m] : f[metric][m];
  };
  const months = SHORT_MONTHS.map((_, m) => {
    const values = FIRMS.map((f) => value(f.id, m));
    return { up: sum(values.filter((v) => v > 0)), down: -sum(values.filter((v) => v < 0)), total: sum(values) };
  });
  const step = niceStep(Math.max(...months.map((m) => m.up)));
  const top = Math.ceil(Math.max(...months.map((m) => m.up)) / step) * step;
  const bottom = Math.ceil(Math.max(...months.map((m) => m.down)) / step) * step;
  const range = top + bottom;
  const ticks = Array.from({ length: Math.round(range / step) + 1 }, (_, i) => top - i * step);
  const firms = FIRMS.filter((f) => selected.includes(f.id));

  return (
    <section className="chart" aria-label={t("{metric} pe luni", { metric: METRICS[metric] })}>
      <header>
        <div className="segments" role="group" aria-label={t("Ce arată graficul")}>
          {(Object.keys(METRICS) as Metric[]).map((k) => <button key={k} aria-pressed={metric === k} onClick={() => setMetric(k)}>{t(METRICS[k])}</button>)}
        </div>
        {firms.length > 1 && <ul className="legend">{firms.map((f) => <li key={f.id}><i style={{ background: f.color }} />{f.name}</li>)}</ul>}
      </header>
      <div className="plot" onPointerLeave={() => setMonth(null)}>
        {ticks.map((v) => <div key={v} className={v === 0 ? "grid zero" : "grid"} style={{ top: `${((top - v) / range) * 100}%` }}><span>{t.axis(v)}</span></div>)}
        <div className="columns">
          {months.map((m, i) => (
            <button key={i} className={month === i ? "column on" : "column"} onPointerEnter={() => setMonth(i)} onFocus={() => setMonth(i)} onBlur={() => setMonth(null)} onClick={() => setMonth(i)} aria-label={`${t(MONTHS[i])}: ${t.money(m.total)}`}>
              <span className="stack up" style={{ height: `${(top / range) * 100}%` }}>
                {FIRMS.map((f) => <i key={f.id} style={{ height: `${top ? (Math.max(0, value(f.id, i)) / top) * 100 : 0}%`, background: f.color }} />)}
              </span>
              <span className="stack down" style={{ height: `${(bottom / range) * 100}%` }}>
                {FIRMS.map((f) => <i key={f.id} style={{ height: `${bottom ? (Math.max(0, -value(f.id, i)) / bottom) * 100 : 0}%`, background: f.color }} />)}
              </span>
              <span className="month">{t(SHORT_MONTHS[i])}</span>
            </button>
          ))}
        </div>
        {month !== null && (
          <div className={month > 5 ? "tip right" : "tip left"} style={month > 5 ? { right: `${((12 - month) / 12) * 100 + 0.5}%` } : { left: `${((month + 1) / 12) * 100 + 0.5}%` }}>
            <b>{t(MONTHS[month])} {YEARS[month]}</b>
            {firms.map((f) => <span key={f.id}><i style={{ background: f.color }} />{f.name}<em>{t.money(value(f.id, month))}</em></span>)}
            {firms.length > 1 && <span className="sum">{t("Total")}<em>{t.money(months[month].total)}</em></span>}
          </div>
        )}
      </div>
    </section>
  );
}

function niceStep(max: number) {
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough)!;
}
