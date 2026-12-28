"use client";

import { useT } from "@/components/Lang";
import { useEffect, useRef } from "react";
import { CONSULTANTS, LAST, MONTHS, PLAN_YEAR, YEARS, firmById, type Doc, type Firm } from "@/lib/data";
import { LIMITS, costBreakdown, coverage, daysLate, invoicesOf, liquidity, sum, totals, warnings, yearToDate } from "@/lib/finance";

export function DocumentView({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const firm = firmById(doc.firm);
  useEffect(() => { ref.current?.showModal(); }, []);

  const download = () => {
    const rows = doc.kind === "facturi"
      ? [["Debitor", "Suma (lei)", "Scadența", "Zile restanță"].map((x) => t(x)), ...invoicesOf([firm.id]).map((x) => [x.client, x.amount * 1000, x.due, Math.max(0, daysLate(x.due))])]
      : [["Luna", "Venituri (lei)", "Cheltuieli (lei)", "EBITDA (lei)"].map((x) => t(x)), ...MONTHS.map((m, i) => [`${t(m)} ${YEARS[i]}`, firm.revenue[i] * 1000, firm.costs[i] * 1000, (firm.revenue[i] - firm.costs[i]) * 1000])];
    // Semnul BOM face ca Excel să citească diacriticele corect. Excel în engleză desparte coloanele cu virgulă, cel în română cu punct și virgulă.
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(t.lang === "en" ? "," : ";")).join("\r\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${firm.id}-${t(doc.kind === "facturi" ? "facturi" : "ultimele-12-luni")}.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <dialog ref={ref} className="dialog paper-dialog" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()} aria-labelledby="doc-title">
      <div className="paper-bar">
        <button className="btn" onClick={doc.format === "Excel" ? download : () => window.print()}>{doc.format === "Excel" ? t("Descarcă pentru Excel") : t("Salvează ca PDF")}</button>
        <button className="btn quiet" onClick={() => ref.current?.close()}>{t("Închide")}</button>
      </div>
      <article className="paper">
        <header><span>Meridian 26</span><span>{t.day(doc.date)}</span></header>
        <h2 id="doc-title">{t(doc.name)}</h2>
        <p className="paper-firm">{firm.name}, {t(firm.kind).charAt(0).toLowerCase() + t(firm.kind).slice(1)}</p>
        {doc.kind === "raport" && <Report firm={firm} month={doc.month} />}
        {doc.kind === "indicatori" && <Indicators firm={firm} />}
        {doc.kind === "trimestru" && <Quarter firm={firm} last={doc.month} />}
        {doc.kind === "costuri" && <Costs firm={firm} />}
        {doc.kind === "buget" && <Budget firm={firm} />}
        {doc.kind === "facturi" && <Invoices firm={firm} />}
        {doc.kind === "credite" && <Loans firm={firm} />}
        {doc.kind === "date" && <Monthly firm={firm} />}
        {doc.kind === "contract" && <Contract firm={firm} />}
        <footer>{t("Meridian 26, document de concept")}</footer>
      </article>
    </dialog>
  );
}

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Report({ firm, month }: { firm: Firm; month: number }) {
  const t = useT();
  const { revenue, costs, profit } = yearToDate(firm, month);
  const now = firm.revenue[month] - firm.costs[month];
  const before = firm.revenue[(month + LAST) % 12] - firm.costs[(month + LAST) % 12];
  const parts = costBreakdown([firm], (f) => f.costs[month]);
  const list = month === LAST ? warnings(firm, t) : [];
  return (
    <>
      <p className="paper-lead">{upper(t("{month} s-a închis cu o EBITDA {sign} de {amount}, în {trend} față de luna precedentă.", { month: MONTHS[month], sign: now < 0 ? "negativă" : "pozitivă", amount: t.money(Math.abs(now)), trend: now >= before ? "creștere" : "scădere" }))}{firm.harvestShare && now < 0 ? ` ${t("Evoluție sezonieră, anterioară recoltei.")}` : ""}</p>
      <table className="figures">
        <thead><tr><th scope="col">{t("Lei")}</th><th scope="col">{t(MONTHS[month])}</th><th scope="col">{t("Cumulat de la începutul anului")}</th></tr></thead>
        <tbody>
          <tr><th scope="row">{t("Venituri")}</th><td>{t.lei(firm.revenue[month])}</td><td>{t.lei(revenue)}</td></tr>
          <tr><th scope="row">{t("Cheltuieli")}</th><td>{t.lei(firm.costs[month])}</td><td>{t.lei(costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">EBITDA</th><td>{t.lei(now)}</td><td>{t.lei(profit)}</td></tr></tfoot>
      </table>
      <h3>{t("Structura cheltuielilor")}</h3>
      <CostTable parts={parts} />
      {month === LAST && <><h3>{t("Indicatori monitorizați")}</h3>{list.length ? <ul>{list.map((w) => <li key={w}>{w}</li>)}</ul> : <p>{t("Toți indicatorii se încadrează în parametri. Serviciul datoriei și obligațiile curente sunt acoperite.")}</p>}</>}
      <p className="sign">{t("{name}, consultant senior", { name: CONSULTANTS.ioana })}</p>
    </>
  );
}

type Part = ReturnType<typeof costBreakdown>[number];
function CostTable({ parts }: { parts: Part[] }) {
  const t = useT();
  return <table className="figures"><tbody>{parts.map((p) => <tr key={p.name}><th scope="row">{t(p.name)}</th><td>{t.lei(p.amount)}</td><td>{Math.round(p.share * 100)}%</td></tr>)}</tbody></table>;
}

function Quarter({ firm, last }: { firm: Firm; last: number }) {
  const t = useT();
  const months = [last - 2, last - 1, last];
  const profit = (m: number) => firm.revenue[m] - firm.costs[m];
  const best = [...months].sort((a, b) => profit(b) - profit(a))[0];
  const total = sum(months.map(profit));
  return (
    <>
      <p className="paper-lead">{t("EBITDA trimestrială de {amount}, cu nivelul maxim în {month}.", { amount: `${total < 0 ? "−" : ""}${t.money(Math.abs(total))}`, month: MONTHS[best] })}</p>
      <table className="figures">
        <thead><tr><th scope="col">{t("Lei")}</th><th scope="col">{t("Venituri")}</th><th scope="col">{t("Cheltuieli")}</th><th scope="col">EBITDA</th></tr></thead>
        <tbody>{months.map((m) => <tr key={m}><th scope="row">{t(MONTHS[m])}</th><td>{t.lei(firm.revenue[m])}</td><td>{t.lei(firm.costs[m])}</td><td>{t.lei(profit(m))}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">{t("Total")}</th><td>{t.lei(sum(months.map((m) => firm.revenue[m])))}</td><td>{t.lei(sum(months.map((m) => firm.costs[m])))}</td><td>{t.lei(total)}</td></tr></tfoot>
      </table>
      <p className="sign">{t("{name}, analist financiar", { name: CONSULTANTS.matei })}</p>
    </>
  );
}

function Costs({ firm }: { firm: Firm }) {
  const t = useT();
  const parts = costBreakdown([firm]);
  return (
    <>
      <p className="paper-lead">{t("{first} și {second} reprezintă {n}% din cheltuielile operaționale.", { first: t(parts[0].name), second: t(parts[1].name).toLowerCase(), n: Math.round((parts[0].share + parts[1].share) * 100) })}</p>
      <CostTable parts={parts} />
      <p>{t("Cheltuieli operaționale, ultimele 12 luni:")} <b>{t.money(totals(firm).costs)}</b>. {t("Număr de angajați:")} <b>{firm.employees}</b>.</p>
      <p className="sign">{t("{name}, analist financiar", { name: CONSULTANTS.matei })}</p>
    </>
  );
}

function Budget({ firm }: { firm: Firm }) {
  const t = useT();
  const year = totals(firm);
  const plan = { revenue: year.revenue * (1 + firm.planGrowth), costs: year.costs * (1 + firm.planGrowth * 0.6) };
  return (
    <>
      <p className="paper-lead">{firm.planGrowth ? t("Scenariu conservator, cu o creștere a veniturilor de {n}%.", { n: firm.planGrowth * 100 }) : t("Scenariu conservator, cu venituri la nivelul perioadei de referință.")} {t("Supus aprobării în ședința următoare.")}</p>
      <table className="figures">
        <thead><tr><th scope="col">{t("Lei")}</th><th scope="col">{t("Ultimele 12 luni")}</th><th scope="col">{t("Buget {year}", { year: PLAN_YEAR })}</th></tr></thead>
        <tbody>
          <tr><th scope="row">{t("Venituri")}</th><td>{t.lei(year.revenue)}</td><td>{t.lei(plan.revenue)}</td></tr>
          <tr><th scope="row">{t("Cheltuieli")}</th><td>{t.lei(year.costs)}</td><td>{t.lei(plan.costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">EBITDA</th><td>{t.lei(year.revenue - year.costs)}</td><td>{t.lei(plan.revenue - plan.costs)}</td></tr></tfoot>
      </table>
      <p>{t("Estimare, fără garanție.")}</p>
      <p className="sign">{t("{name}, consultant senior", { name: CONSULTANTS.ioana })}</p>
    </>
  );
}

function Invoices({ firm }: { firm: Firm }) {
  const t = useT();
  const list = invoicesOf([firm.id]);
  return (
    <table className="figures">
      <thead><tr><th scope="col">{t("Debitor")}</th><th scope="col">{t("Scadența")}</th><th scope="col">{t("Restanță")}</th><th scope="col">{t("Lei")}</th></tr></thead>
      <tbody>{list.map((x) => <tr key={x.client + x.due}><th scope="row">{x.client}</th><td>{t.day(x.due, false)}</td><td>{daysLate(x.due) > 0 ? t("{n} zile", { n: daysLate(x.due) }) : t("la termen")}</td><td>{t.lei(x.amount)}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">{t("Total")}</th><td /><td /><td>{t.lei(sum(list.map((x) => x.amount)))}</td></tr></tfoot>
    </table>
  );
}

function Loans({ firm }: { firm: Firm }) {
  const t = useT();
  return (
    <>
      <p className="paper-lead">{t("Datorie financiară de {amount}. Serviciul datoriei în ultimele 12 luni: {paid}.", { amount: t.money(firm.loans), paid: t.money(firm.loanPayments) })}</p>
      <table className="figures">
        <thead><tr><th scope="col">{t("Facilitate")}</th><th scope="col">{t("Maturitate")}</th><th scope="col">{t("Sold, lei")}</th></tr></thead>
        <tbody>{firm.loanList.map((l) => <tr key={l.name}><th scope="row">{t(l.name)}</th><td>{l.until}</td><td>{t.lei(l.left)}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">{t("Total")}</th><td /><td>{t.lei(firm.loans)}</td></tr></tfoot>
      </table>
      <p>{t("DSCR: {n}. Prag bancar uzual: {limit}.", { n: t.decimal(coverage(firm)), limit: t.decimal(LIMITS.coverage) })}</p>
      <p className="sign">{t("{name}, analist financiar", { name: CONSULTANTS.matei })}</p>
    </>
  );
}

function Indicators({ firm }: { firm: Firm }) {
  const t = useT();
  const rows = [
    { name: t("Lichiditate curentă"), value: liquidity(firm), limit: LIMITS.liquidity, note: t("Active curente raportate la datorii curente") },
    { name: "DSCR", value: coverage(firm), limit: LIMITS.coverage, note: t("EBITDA de {profit} raportată la un serviciu al datoriei de {paid}", { profit: t.money(totals(firm).profit), paid: t.money(firm.loanPayments) }) },
  ];
  return (
    <>
      {rows.map((r) => (
        <section key={r.name} className="gauge">
          <h3>{r.name}<span className={r.value < r.limit ? "bad" : ""}>{t.decimal(r.value)}</span></h3>
          <div className="bar"><i className={r.value < r.limit ? "bad" : ""} style={{ width: `${Math.min(100, (r.value / 4) * 100)}%` }} /><b style={{ left: `${(r.limit / 4) * 100}%` }}><span>{t("prag")} {t.decimal(r.limit)}</span></b></div>
          <p>{r.note}</p>
        </section>
      ))}
      <p>{t("Sold credite:")} <b>{t.money(firm.loans)}</b>. {t("Disponibilități:")} <b>{t.money(firm.cash)}</b>.</p>
      <p className="sign">{t("{name}, analist financiar", { name: CONSULTANTS.matei })}</p>
    </>
  );
}

function Monthly({ firm }: { firm: Firm }) {
  const t = useT();
  const { revenue, costs, profit } = totals(firm);
  return (
    <table className="figures">
      <thead><tr><th scope="col">{t("Lei")}</th><th scope="col">{t("Venituri")}</th><th scope="col">{t("Cheltuieli")}</th><th scope="col">EBITDA</th></tr></thead>
      <tbody>{MONTHS.map((m, i) => <tr key={m}><th scope="row">{t(m)} {YEARS[i]}</th><td>{t.lei(firm.revenue[i])}</td><td>{t.lei(firm.costs[i])}</td><td>{t.lei(firm.revenue[i] - firm.costs[i])}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">{t("Total")}</th><td>{t.lei(revenue)}</td><td>{t.lei(costs)}</td><td>{t.lei(profit)}</td></tr></tfoot>
    </table>
  );
}

function Contract({ firm }: { firm: Firm }) {
  const t = useT();
  return (
    <>
      <p>{t("Între Meridian 26 și {firm}.", { firm: firm.name })}</p>
      <ol>
        <li>{t("Meridian 26 furnizează lunar raportul de management și o ședință de analiză.")}</li>
        <li>{t("{firm} transmite documentele contabile până la data de 5 a lunii următoare.", { firm: firm.name })}</li>
        <li>{t("Accesul la date este limitat la utilizatorii autorizați de client.")}</li>
        <li>{t("Ședințele se înregistrează numai cu acordul tuturor participanților.")}</li>
        <li>{t("Deciziile aparțin clientului. Estimările au caracter orientativ.")}</li>
      </ol>
      <p className="sign">{t("Semnat de ambele părți")}</p>
    </>
  );
}
