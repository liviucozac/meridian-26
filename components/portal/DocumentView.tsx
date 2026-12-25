"use client";

import { useEffect, useRef } from "react";
import { CONSULTANTS, LAST, MONTHS, PLAN_YEAR, YEARS, firmById, type Doc, type Firm } from "@/lib/data";
import { LIMITS, costBreakdown, coverage, day, daysLate, decimal, invoicesOf, lei, liquidity, money, sum, totals, warnings, yearToDate } from "@/lib/finance";

export function DocumentView({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const firm = firmById(doc.firm);
  useEffect(() => { ref.current?.showModal(); }, []);

  const download = () => {
    const rows = doc.kind === "facturi"
      ? [["Debitor", "Suma (lei)", "Scadența", "Zile restanță"], ...invoicesOf([firm.id]).map((x) => [x.client, x.amount * 1000, x.due, Math.max(0, daysLate(x.due))])]
      : [["Luna", "Venituri (lei)", "Cheltuieli (lei)", "EBITDA (lei)"], ...MONTHS.map((m, i) => [`${m} ${YEARS[i]}`, firm.revenue[i] * 1000, firm.costs[i] * 1000, (firm.revenue[i] - firm.costs[i]) * 1000])];
    // Semnul BOM face ca Excel să citească diacriticele corect.
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(";")).join("\r\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${firm.id}-${doc.kind === "facturi" ? "facturi" : "ultimele-12-luni"}.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <dialog ref={ref} className="dialog paper-dialog" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()} aria-labelledby="doc-title">
      <div className="paper-bar">
        <button className="btn" onClick={doc.format === "Excel" ? download : () => window.print()}>{doc.format === "Excel" ? "Descarcă pentru Excel" : "Salvează ca PDF"}</button>
        <button className="btn quiet" onClick={() => ref.current?.close()}>Închide</button>
      </div>
      <article className="paper">
        <header><span>Meridian 26</span><span>{day(doc.date)}</span></header>
        <h2 id="doc-title">{doc.name}</h2>
        <p className="paper-firm">{firm.name}, {firm.kind.charAt(0).toLowerCase() + firm.kind.slice(1)}</p>
        {doc.kind === "raport" && <Report firm={firm} month={doc.month} />}
        {doc.kind === "indicatori" && <Indicators firm={firm} />}
        {doc.kind === "trimestru" && <Quarter firm={firm} last={doc.month} />}
        {doc.kind === "costuri" && <Costs firm={firm} />}
        {doc.kind === "buget" && <Budget firm={firm} />}
        {doc.kind === "facturi" && <Invoices firm={firm} />}
        {doc.kind === "credite" && <Loans firm={firm} />}
        {doc.kind === "date" && <Monthly firm={firm} />}
        {doc.kind === "contract" && <Contract firm={firm} />}
        <footer>Meridian 26, document de concept</footer>
      </article>
    </dialog>
  );
}

function Report({ firm, month }: { firm: Firm; month: number }) {
  const { revenue, costs, profit } = yearToDate(firm, month);
  const now = firm.revenue[month] - firm.costs[month];
  const before = firm.revenue[(month + LAST) % 12] - firm.costs[(month + LAST) % 12];
  const parts = costBreakdown([firm], (f) => f.costs[month]);
  const list = month === LAST ? warnings(firm) : [];
  return (
    <>
      <p className="paper-lead">{MONTHS[month].charAt(0).toUpperCase() + MONTHS[month].slice(1)} s-a închis cu o EBITDA {now < 0 ? "negativă" : "pozitivă"} de {money(Math.abs(now))}, în {now >= before ? "creștere" : "scădere"} față de luna precedentă.{firm.harvestShare && now < 0 ? " Evoluție sezonieră, anterioară recoltei." : ""}</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">{MONTHS[month]}</th><th scope="col">Cumulat de la începutul anului</th></tr></thead>
        <tbody>
          <tr><th scope="row">Venituri</th><td>{lei(firm.revenue[month])}</td><td>{lei(revenue)}</td></tr>
          <tr><th scope="row">Cheltuieli</th><td>{lei(firm.costs[month])}</td><td>{lei(costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">EBITDA</th><td>{lei(now)}</td><td>{lei(profit)}</td></tr></tfoot>
      </table>
      <h3>Structura cheltuielilor</h3>
      <CostTable parts={parts} />
      {month === LAST && <><h3>Indicatori monitorizați</h3>{list.length ? <ul>{list.map((w) => <li key={w}>{w}</li>)}</ul> : <p>Toți indicatorii se încadrează în parametri. Serviciul datoriei și obligațiile curente sunt acoperite.</p>}</>}
      <p className="sign">{CONSULTANTS.ioana}, consultant senior</p>
    </>
  );
}

type Part = ReturnType<typeof costBreakdown>[number];
function CostTable({ parts }: { parts: Part[] }) {
  return <table className="figures"><tbody>{parts.map((p) => <tr key={p.name}><th scope="row">{p.name}</th><td>{lei(p.amount)}</td><td>{Math.round(p.share * 100)}%</td></tr>)}</tbody></table>;
}

function Quarter({ firm, last }: { firm: Firm; last: number }) {
  const months = [last - 2, last - 1, last];
  const profit = (m: number) => firm.revenue[m] - firm.costs[m];
  const best = [...months].sort((a, b) => profit(b) - profit(a))[0];
  const total = sum(months.map(profit));
  return (
    <>
      <p className="paper-lead">EBITDA trimestrială de {total < 0 ? "−" : ""}{money(Math.abs(total))}, cu nivelul maxim în {MONTHS[best]}.</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">Venituri</th><th scope="col">Cheltuieli</th><th scope="col">EBITDA</th></tr></thead>
        <tbody>{months.map((m) => <tr key={m}><th scope="row">{MONTHS[m]}</th><td>{lei(firm.revenue[m])}</td><td>{lei(firm.costs[m])}</td><td>{lei(profit(m))}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td>{lei(sum(months.map((m) => firm.revenue[m])))}</td><td>{lei(sum(months.map((m) => firm.costs[m])))}</td><td>{lei(total)}</td></tr></tfoot>
      </table>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Costs({ firm }: { firm: Firm }) {
  const parts = costBreakdown([firm]);
  return (
    <>
      <p className="paper-lead">{parts[0].name} și {parts[1].name.toLowerCase()} reprezintă {Math.round((parts[0].share + parts[1].share) * 100)}% din cheltuielile operaționale.</p>
      <CostTable parts={parts} />
      <p>Cheltuieli operaționale, ultimele 12 luni: <b>{money(totals(firm).costs)}</b>. Număr de angajați: <b>{firm.employees}</b>.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Budget({ firm }: { firm: Firm }) {
  const year = totals(firm);
  const plan = { revenue: year.revenue * (1 + firm.planGrowth), costs: year.costs * (1 + firm.planGrowth * 0.6) };
  return (
    <>
      <p className="paper-lead">Scenariu conservator, {firm.planGrowth ? `cu o creștere a veniturilor de ${firm.planGrowth * 100}%` : "cu venituri la nivelul perioadei de referință"}. Supus aprobării în ședința următoare.</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">Ultimele 12 luni</th><th scope="col">Buget {PLAN_YEAR}</th></tr></thead>
        <tbody>
          <tr><th scope="row">Venituri</th><td>{lei(year.revenue)}</td><td>{lei(plan.revenue)}</td></tr>
          <tr><th scope="row">Cheltuieli</th><td>{lei(year.costs)}</td><td>{lei(plan.costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">EBITDA</th><td>{lei(year.revenue - year.costs)}</td><td>{lei(plan.revenue - plan.costs)}</td></tr></tfoot>
      </table>
      <p>Estimare, fără garanție.</p>
      <p className="sign">{CONSULTANTS.ioana}, consultant senior</p>
    </>
  );
}

function Invoices({ firm }: { firm: Firm }) {
  const list = invoicesOf([firm.id]);
  return (
    <table className="figures">
      <thead><tr><th scope="col">Debitor</th><th scope="col">Scadența</th><th scope="col">Restanță</th><th scope="col">Lei</th></tr></thead>
      <tbody>{list.map((x) => <tr key={x.client + x.due}><th scope="row">{x.client}</th><td>{day(x.due, false)}</td><td>{daysLate(x.due) > 0 ? `${daysLate(x.due)} zile` : "la termen"}</td><td>{lei(x.amount)}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">Total</th><td /><td /><td>{lei(sum(list.map((x) => x.amount)))}</td></tr></tfoot>
    </table>
  );
}

function Loans({ firm }: { firm: Firm }) {
  return (
    <>
      <p className="paper-lead">Datorie financiară de {money(firm.loans)}. Serviciul datoriei în ultimele 12 luni: {money(firm.loanPayments)}.</p>
      <table className="figures">
        <thead><tr><th scope="col">Facilitate</th><th scope="col">Maturitate</th><th scope="col">Sold, lei</th></tr></thead>
        <tbody>{firm.loanList.map((l) => <tr key={l.name}><th scope="row">{l.name}</th><td>{l.until}</td><td>{lei(l.left)}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td /><td>{lei(firm.loans)}</td></tr></tfoot>
      </table>
      <p>DSCR: {decimal(coverage(firm))}. Prag bancar uzual: {decimal(LIMITS.coverage)}.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Indicators({ firm }: { firm: Firm }) {
  const rows = [
    { name: "Lichiditate curentă", value: liquidity(firm), limit: LIMITS.liquidity, note: "Active curente raportate la datorii curente" },
    { name: "DSCR", value: coverage(firm), limit: LIMITS.coverage, note: `EBITDA de ${money(totals(firm).profit)} raportată la un serviciu al datoriei de ${money(firm.loanPayments)}` },
  ];
  return (
    <>
      {rows.map((r) => (
        <section key={r.name} className="gauge">
          <h3>{r.name}<span className={r.value < r.limit ? "bad" : ""}>{decimal(r.value)}</span></h3>
          <div className="bar"><i className={r.value < r.limit ? "bad" : ""} style={{ width: `${Math.min(100, (r.value / 4) * 100)}%` }} /><b style={{ left: `${(r.limit / 4) * 100}%` }}><span>prag {decimal(r.limit)}</span></b></div>
          <p>{r.note}</p>
        </section>
      ))}
      <p>Sold credite: <b>{money(firm.loans)}</b>. Disponibilități: <b>{money(firm.cash)}</b>.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Monthly({ firm }: { firm: Firm }) {
  const { revenue, costs, profit } = totals(firm);
  return (
    <table className="figures">
      <thead><tr><th scope="col">Lei</th><th scope="col">Venituri</th><th scope="col">Cheltuieli</th><th scope="col">EBITDA</th></tr></thead>
      <tbody>{MONTHS.map((m, i) => <tr key={m}><th scope="row">{m} {YEARS[i]}</th><td>{lei(firm.revenue[i])}</td><td>{lei(firm.costs[i])}</td><td>{lei(firm.revenue[i] - firm.costs[i])}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">Total</th><td>{lei(revenue)}</td><td>{lei(costs)}</td><td>{lei(profit)}</td></tr></tfoot>
    </table>
  );
}

function Contract({ firm }: { firm: Firm }) {
  return (
    <>
      <p>Între Meridian 26 și {firm.name}.</p>
      <ol>
        <li>Meridian 26 furnizează lunar raportul de management și o ședință de analiză.</li>
        <li>{firm.name} transmite documentele contabile până la data de 5 a lunii următoare.</li>
        <li>Accesul la date este limitat la utilizatorii autorizați de client.</li>
        <li>Ședințele se înregistrează numai cu acordul tuturor participanților.</li>
        <li>Deciziile aparțin clientului. Estimările au caracter orientativ.</li>
      </ol>
      <p className="sign">Semnat de ambele părți</p>
    </>
  );
}
