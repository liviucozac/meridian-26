"use client";

import Link from "next/link";
import { useAccount } from "@/components/Account";
import { CostBars } from "@/components/CostBars";
import { Overview } from "@/components/Overview";
import { DOCS, FIRMS, MEETINGS, firmById } from "@/lib/data";
import { cashGap, day, daysLate, lateInvoices, money, sum, warnings } from "@/lib/finance";

export default function Page() {
  const { user, selected } = useAccount();
  if (!user) return null;
  const bad = FIRMS.filter((f) => selected.includes(f.id) && warnings(f).length);
  const meetings = MEETINGS.filter((m) => m.firms.every((f) => user.firms.includes(f)) && m.firms.some((f) => selected.includes(f)));
  const tasks = meetings.flatMap((m) => m.tasks).filter((t) => selected.includes(t.firm)).sort((a, b) => a.due.localeCompare(b.due));
  const late = [...lateInvoices(selected)].sort((a, b) => b.amount - a.amount);
  // Același document pentru mai multe firme apare o singură dată.
  const docs = DOCS.filter((d) => selected.includes(d.firm));
  const news = [
    ...meetings.map((m) => ({ date: m.date, title: m.title, note: `Ședință, ${Math.round(m.length / 60)} min`, href: `/cont/sedinte?id=${m.id}` })),
    ...docs.filter((d, i) => docs.findIndex((x) => x.name === d.name) === i).map((d) => {
      const count = docs.filter((x) => x.name === d.name).length;
      return { date: d.date, title: d.name, note: count > 1 ? `Document, ${count} societăți` : `Document, ${firmById(d.firm).name}`, href: count > 1 ? `/cont/documente?q=${encodeURIComponent(d.name)}` : `/cont/documente?doc=${d.id}` };
    }),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);

  return (
    <>
      <h1>Bună, {user.name.split(" ")[0]}</h1>
      {bad.map((f) => {
        const gap = cashGap(f.id);
        return <p key={f.id} className="alert"><b>{f.name}: indicatori sub prag.</b> {gap ? `Deficit de numerar estimat din ${day(gap.date, false)}, în lipsa încasării creanțelor restante.` : warnings(f)[0]} <Link href="/cont/facturi">Vezi previziunea</Link></p>;
      })}
      <Overview selected={selected} />
      <div className="two">
        <div>
        <section className="card"><h2>Structura cheltuielilor</h2><CostBars selected={selected} /></section>
        <section className="card">
          <h2>Acțiuni în curs</h2>
          {tasks.length ? <ul className="money-list">{tasks.map((t) => <li key={t.text}><span>{t.text}</span><time dateTime={t.due}>{day(t.due, false)}</time></li>)}</ul> : <p>Nicio acțiune pentru societățile selectate.</p>}
        </section>
        </div>
        <div>
        <section className="card">
          <h2>Creanțe restante</h2>
          {late.length ? (
            <>
              <p className="card-total">{money(sum(late.map((x) => x.amount)))}</p>
              <ul className="money-list">{late.slice(0, 5).map((x) => <li key={x.client + x.firm}><span><b>{x.client}</b><small><i className="dot" style={{ background: firmById(x.firm).color }} />{firmById(x.firm).name}</small></span><span className="right"><b>{money(x.amount)}</b><small className="bad">{daysLate(x.due)} {daysLate(x.due) >= 20 ? "de zile" : "zile"}</small></span></li>)}</ul>
              <Link className="btn quiet slim" href="/cont/facturi">Toate creanțele</Link>
            </>
          ) : <p>Nu există creanțe restante.</p>}
        </section>
        <section className="card">
          <h2>Activitate recentă</h2>
          <ul className="money-list">{news.map((n) => <li key={n.href}><Link href={n.href}><b>{n.title}</b><small>{n.note}</small></Link><time dateTime={n.date}>{day(n.date, false)}</time></li>)}</ul>
        </section>
        </div>
      </div>
    </>
  );
}
