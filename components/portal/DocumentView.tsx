"use client";

import { useEffect, useRef } from "react";
import { CONSULTANTS, MONTHS, firmById, type Doc, type Firm } from "@/lib/data";
import { LIMITS, costBreakdown, coverage, day, daysLate, decimal, invoicesOf, lei, liquidity, money, sum, totals, warnings } from "@/lib/finance";

export function DocumentView({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const firm = firmById(doc.firm);
  useEffect(() => { ref.current?.showModal(); }, []);

  const download = () => {
    const rows = doc.kind === "facturi"
      ? [["Client", "Suma (lei)", "Scadența", "Zile întârziere"], ...invoicesOf([firm.id]).map((x) => [x.client, x.amount * 1000, x.due, Math.max(0, daysLate(x.due))])]
      : [["Luna", "Venituri (lei)", "Cheltuieli (lei)", "Profit (lei)"], ...MONTHS.map((m, i) => [m, firm.revenue[i] * 1000, firm.costs[i] * 1000, (firm.revenue[i] - firm.costs[i]) * 1000])];
    // Semnul BOM face ca Excel să citească diacriticele corect.
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.join(";")).join("\r\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${firm.id}-${doc.kind === "facturi" ? "facturi" : "2026"}.csv` });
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
        <footer>Document demonstrativ. Datele sunt inventate.</footer>
      </article>
    </dialog>
  );
}

function Report({ firm, month }: { firm: Firm; month: number }) {
  const { revenue, costs, profit } = totals(firm, month);
  const now = firm.revenue[month] - firm.costs[month];
  const before = month ? firm.revenue[month - 1] - firm.costs[month - 1] : null;
  const parts = costBreakdown([firm], (f) => f.costs[month]);
  const list = month === 10 ? warnings(firm) : [];
  return (
    <>
      <p className="paper-lead">{MONTHS[month].charAt(0).toUpperCase() + MONTHS[month].slice(1)} s-a închis cu {now < 0 ? "o pierdere" : "un profit"} de {money(Math.abs(now))}{before === null ? "." : `, ${now >= before ? "mai bine" : "mai slab"} decât luna dinainte.`}{firm.harvestShare && now < 0 ? " Pentru sezon e normal: ferma plătește acum recolta din vară." : ""}</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">{MONTHS[month]}</th><th scope="col">De la începutul anului</th></tr></thead>
        <tbody>
          <tr><th scope="row">Venituri</th><td>{lei(firm.revenue[month])}</td><td>{lei(revenue)}</td></tr>
          <tr><th scope="row">Cheltuieli</th><td>{lei(firm.costs[month])}</td><td>{lei(costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Profit operațional</th><td>{lei(now)}</td><td>{lei(profit)}</td></tr></tfoot>
      </table>
      <h3>Pe ce s-au dus banii</h3>
      <CostTable parts={parts} />
      {month === 10 && <><h3>Ce urmărim</h3>{list.length ? <ul>{list.map((w) => <li key={w}>{w}</li>)}</ul> : <p>Niciun indicator sub prag. Firma își poate plăti ratele și facturile la timp.</p>}</>}
      <p className="sign">{CONSULTANTS.ioana}, consultant</p>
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
      <p className="paper-lead">Trei luni cu {total < 0 ? "o pierdere" : "un profit"} de {money(Math.abs(total))}. Cea mai bună lună a fost {MONTHS[best]}.</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">Venituri</th><th scope="col">Cheltuieli</th><th scope="col">Profit</th></tr></thead>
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
      <p className="paper-lead">Din fiecare 100 de lei cheltuiți, {Math.round(parts[0].share * 100)} merg pe {parts[0].name.toLowerCase()} și {Math.round(parts[1].share * 100)} pe {parts[1].name.toLowerCase()}.</p>
      <CostTable parts={parts} />
      <p>Total ianuarie - noiembrie: <b>{money(totals(firm).costs)}</b>. Angajați: <b>{firm.employees}</b>.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
    </>
  );
}

function Budget({ firm }: { firm: Firm }) {
  // Pornim de la media lunară din 2026, dusă la 12 luni.
  const now = totals(firm);
  const year = { revenue: (now.revenue / 11) * 12, costs: (now.costs / 11) * 12 };
  const plan = { revenue: year.revenue * (1 + firm.plan2027), costs: year.costs * (1 + firm.plan2027 * 0.6) };
  return (
    <>
      <p className="paper-lead">Un scenariu prudent: {firm.plan2027 ? `venituri cu ${firm.plan2027 * 100}% mai mari` : "venituri la nivelul din 2026"}. Îl discutăm împreună în ianuarie.</p>
      <table className="figures">
        <thead><tr><th scope="col">Lei</th><th scope="col">2026, estimat</th><th scope="col">2027, plan</th></tr></thead>
        <tbody>
          <tr><th scope="row">Venituri</th><td>{lei(year.revenue)}</td><td>{lei(plan.revenue)}</td></tr>
          <tr><th scope="row">Cheltuieli</th><td>{lei(year.costs)}</td><td>{lei(plan.costs)}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Profit operațional</th><td>{lei(year.revenue - year.costs)}</td><td>{lei(plan.revenue - plan.costs)}</td></tr></tfoot>
      </table>
      <p>Estimare, nu garanție.</p>
      <p className="sign">{CONSULTANTS.ioana}, consultant</p>
    </>
  );
}

function Invoices({ firm }: { firm: Firm }) {
  const list = invoicesOf([firm.id]);
  return (
    <table className="figures">
      <thead><tr><th scope="col">Client</th><th scope="col">Scadența</th><th scope="col">Întârziere</th><th scope="col">Lei</th></tr></thead>
      <tbody>{list.map((x) => <tr key={x.client + x.due}><th scope="row">{x.client}</th><td>{day(x.due, false)}</td><td>{daysLate(x.due) > 0 ? `${daysLate(x.due)} zile` : "la termen"}</td><td>{lei(x.amount)}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">Total</th><td /><td /><td>{lei(sum(list.map((x) => x.amount)))}</td></tr></tfoot>
    </table>
  );
}

function Loans({ firm }: { firm: Firm }) {
  return (
    <>
      <p className="paper-lead">{firm.name} are de dat înapoi {money(firm.loans)}. În 2026 a plătit {money(firm.loanPayments)}.</p>
      <table className="figures">
        <thead><tr><th scope="col">Credit</th><th scope="col">Se termină în</th><th scope="col">Rămas, lei</th></tr></thead>
        <tbody>{firm.loanList.map((l) => <tr key={l.name}><th scope="row">{l.name}</th><td>{l.until}</td><td>{lei(l.left)}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td /><td>{lei(firm.loans)}</td></tr></tfoot>
      </table>
      <p>Profitul acoperă ratele de {decimal(coverage(firm))} ori. Băncile cer de obicei peste {decimal(LIMITS.coverage)}.</p>
      <p className="sign">{CONSULTANTS.matei}, analist financiar</p>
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
