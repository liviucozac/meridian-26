"use client";

import { useEffect, useRef } from "react";
import { CONSULTANTS, MONTHS, firmById, type Doc, type Firm } from "@/lib/data";
import { LIMITS, coverage, day, decimal, lei, liquidity, money, totals, warnings } from "@/lib/finance";

export function DocumentView({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const firm = firmById(doc.firm);
  useEffect(() => { ref.current?.showModal(); }, []);

  const download = () => {
    const rows = [["Luna", "Venituri (lei)", "Cheltuieli (lei)", "Profit (lei)"], ...MONTHS.map((m, i) => [m, firm.revenue[i] * 1000, firm.costs[i] * 1000, (firm.revenue[i] - firm.costs[i]) * 1000])];
    // Semnul BOM face ca Excel să citească diacriticele corect.
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(";")).join("\r\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${firm.id}-2026.csv` });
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
        {doc.kind === "date" && <Monthly firm={firm} />}
        {doc.kind === "contract" && <Contract firm={firm} />}
        <footer>Document demonstrativ. Datele sunt inventate.</footer>
      </article>
    </dialog>
  );
}

function Report({ firm, month }: { firm: Firm; month: number }) {
  const { revenue, costs, profit } = totals(firm, month);
  const now = firm.revenue[month] - firm.costs[month];
  const before = firm.revenue[month - 1] - firm.costs[month - 1];
  const list = month === 10 ? warnings(firm) : [];
  return (
    <>
      <p className="paper-lead">{MONTHS[month].charAt(0).toUpperCase() + MONTHS[month].slice(1)} s-a închis cu {now < 0 ? "o pierdere" : "un profit"} de {money(Math.abs(now))}, {now >= before ? "mai bine" : "mai slab"} decât luna dinainte.</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">{MONTHS[month]}</th><th scope="col">De la începutul anului</th></tr></thead>
        <tbody>
          <tr><th scope="row">Venituri</th><td>{lei(firm.revenue[month])}</td><td>{lei(revenue)}</td></tr>
          <tr><th scope="row">Cheltuieli</th><td>{lei(firm.costs[month])}</td><td>{lei(costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Profit operațional</th><td>{lei(now)}</td><td>{lei(profit)}</td></tr></tfoot>
      </table>
      {month === 10 && <><h3>Ce urmărim</h3>{list.length ? <ul>{list.map((w) => <li key={w}>{w}</li>)}</ul> : <p>Niciun indicator sub prag. Firma își poate plăti ratele și facturile la timp.</p>}</>}
      <p className="sign">{CONSULTANTS.ioana}, consultant</p>
    </>
  );
}

function Indicators({ firm }: { firm: Firm }) {
  const rows = [
    { name: "Lichiditate", value: liquidity(firm), limit: LIMITS.liquidity, note: "Câți lei are firma pe termen scurt pentru fiecare leu de plătit." },
    { name: "Acoperirea ratelor (DSCR)", value: coverage(firm), limit: LIMITS.coverage, note: `Profitul de ${money(totals(firm).profit)} față de ratele de ${money(firm.loanPayments)} plătite în 2026.` },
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
      <p>Credite de plătit: <b>{money(firm.loans)}</b>. Bani în conturi: <b>{money(firm.cash)}</b>.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Monthly({ firm }: { firm: Firm }) {
  const { revenue, costs, profit } = totals(firm);
  return (
    <table className="figures">
      <thead><tr><th scope="col">Lei</th><th scope="col">Venituri</th><th scope="col">Cheltuieli</th><th scope="col">Profit</th></tr></thead>
      <tbody>{MONTHS.map((m, i) => <tr key={m}><th scope="row">{m}</th><td>{lei(firm.revenue[i])}</td><td>{lei(firm.costs[i])}</td><td>{lei(firm.revenue[i] - firm.costs[i])}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">Total</th><td>{lei(revenue)}</td><td>{lei(costs)}</td><td>{lei(profit)}</td></tr></tfoot>
    </table>
  );
}

function Contract({ firm }: { firm: Firm }) {
  return (
    <>
      <p>Între Meridian 26 și {firm.name}.</p>
      <ol>
        <li>Meridian 26 pregătește raportul lunar și o ședință în fiecare lună.</li>
        <li>{firm.name} trimite actele lunii până pe data de 5 a lunii următoare.</li>
        <li>Datele firmei se văd doar în conturile aprobate de client.</li>
        <li>Ședințele se înregistrează numai cu acordul tuturor celor prezenți.</li>
        <li>Hotărârile rămân ale clientului. Estimările sunt orientative.</li>
      </ol>
      <p className="sign">Semnat de ambele părți, exemplu demonstrativ</p>
    </>
  );
}
