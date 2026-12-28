"use client";

import { useT } from "@/components/Lang";
import { useId, useState } from "react";
import { motion } from "motion/react";
import { FIRMS, type FirmId } from "@/lib/data";
import { INTEREST, LIMITS, newLoan } from "@/lib/finance";
import { Count } from "./Count";

/** Sumele de pe cursor: pași mici la început, mai mari spre capăt. */
const AMOUNTS = [100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000, 2250, 2500, 2750, 3000, 3500, 4000, 4500, 5000];

export function LoanSimulator({ allowed }: { allowed: FirmId[] }) {
  const t = useT();
  const id = useId();
  const [picked, setPicked] = useState<FirmId>("silozuri");
  const [amount, setAmount] = useState(1200);
  const [years, setYears] = useState(5);
  const firms = FIRMS.filter((f) => allowed.includes(f.id));
  const firm = firms.find((f) => f.id === picked) ?? firms[0];
  const term = t(years === 1 ? "{n} an" : "{n} ani", { n: years });
  const loan = newLoan(firm, amount, years);
  const step = Math.max(0, AMOUNTS.findLastIndex((a) => a <= amount));

  // Bara arată profitul lunar: ce ia banca azi, ce ar lua creditul nou și ce rămâne.
  const scale = Math.max(loan.profit, loan.current + loan.rate);
  const width = (n: number) => `${(Math.max(0, n) / scale) * 100}%`;
  const left = loan.profit - loan.current - loan.rate;
  const verdict = loan.verdict === "da" ? t("{firm}: finanțare sustenabilă", { firm: firm.name }) : loan.verdict === "limita" ? t("{firm}: DSCR sub pragul bancar", { firm: firm.name }) : t("{firm}: finanțare nesustenabilă", { firm: firm.name });

  return (
    <div className="loan">
      <div className="loan-controls">
        {firms.length > 1 && (
          <div className="picker" role="group" aria-label={t("Societatea finanțată")}>
            {firms.map((f) => <button key={f.id} className="pick" aria-pressed={f.id === firm.id} onClick={() => setPicked(f.id)}><i style={{ background: f.color }} />{f.name}</button>)}
          </div>
        )}
        <div className="slider">
          <label htmlFor={`${id}-amount`}>{t("Principal")}</label><output>{t.loanMoney(amount)}</output>
          <input id={`${id}-amount`} type="range" min={0} max={AMOUNTS.length - 1} value={step} onChange={(e) => setAmount(AMOUNTS[Number(e.target.value)])} aria-valuetext={t.loanMoney(amount)} style={{ "--done": `${(step / (AMOUNTS.length - 1)) * 100}%` } as React.CSSProperties} />
        </div>
        <div className="slider">
          <label htmlFor={`${id}-years`}>{t("Maturitate")}</label><output>{term}</output>
          <input id={`${id}-years`} type="range" min={1} max={15} value={years} onChange={(e) => setYears(Number(e.target.value))} aria-valuetext={term} style={{ "--done": `${((years - 1) / 14) * 100}%` } as React.CSSProperties} />
        </div>
        <p className="small">{t("Estimare, fără garanție. Dobândă anuală de {n}%, anuități constante.", { n: INTEREST * 100 })}</p>
      </div>

      <div className="loan-result">
        <p className={`verdict ${loan.verdict === "da" ? "" : "bad"}`} aria-live="polite">{verdict}</p>
        <dl>
          <div className="main"><dt>{t("Anuitate lunară")}</dt><dd><Count value={loan.rate} format={t.loanMoney} /></dd></div>
          <div><dt>{t("Cost total cu dobânda")}</dt><dd><Count value={loan.interest} format={t.loanMoney} /></dd></div>
          <div><dt>{t("DSCR post-finanțare")}</dt><dd><Count value={loan.cover} format={t.decimal} /><small>{t("prag")} {t.decimal(LIMITS.coverage)}</small></dd></div>
        </dl>
        <div className="profit-bar" role="img" aria-label={t("EBITDA lunară {profit}, serviciul datoriei actual {now}, anuitate nouă {next}", { profit: t.loanMoney(loan.profit), now: t.loanMoney(loan.current), next: t.loanMoney(loan.rate) })}>
          <motion.i className="now" initial={false} animate={{ width: width(loan.current) }} transition={{ duration: 0.35 }} />
          <motion.i className="new" initial={false} animate={{ width: width(loan.rate) }} transition={{ duration: 0.35 }} />
          <motion.b initial={false} animate={{ left: width(loan.profit) }} transition={{ duration: 0.35 }} />
        </div>
        <ul className="legend">
          <li><i className="now" />{t("Serviciul datoriei actual")} {t.loanMoney(loan.current)}</li>
          <li><i className="new" />{t("Anuitate nouă")} {t.loanMoney(loan.rate)}</li>
          <li className={left < 0 ? "bad" : ""}>{left < 0 ? t("Deficit de") : t("Excedent de")} <b>{t.loanMoney(Math.abs(left))}</b> {t("pe lună")}</li>
        </ul>
        {loan.most > 0
          ? <button className="btn quiet slim" onClick={() => setAmount(Math.min(loan.most, AMOUNTS.at(-1)!))} disabled={amount === Math.min(loan.most, AMOUNTS.at(-1)!)}>{t("Capacitate maximă la {term}: {amount}", { term, amount: t.loanMoney(loan.most) })}</button>
          : <p className="small">{t("EBITDA nu acoperă serviciul datoriei actual.")}</p>}
      </div>
    </div>
  );
}
