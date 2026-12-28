"use client";

import { useAccount } from "@/components/Account";
import { CostBars } from "@/components/CostBars";
import { Overview } from "@/components/Overview";
import { DOCS, FIRMS, MEETINGS, firmById } from "@/lib/data";
import { Link, useT } from "@/components/Lang";
import { cashGap, daysLate, lateInvoices, sum, warnings } from "@/lib/finance";

export default function Page() {
  const t = useT();
  const { user, selected } = useAccount();
  if (!user) return null;
  const bad = FIRMS.filter((f) => selected.includes(f.id) && warnings(f, t).length);
  const meetings = MEETINGS.filter((m) => m.firms.every((f) => user.firms.includes(f)) && m.firms.some((f) => selected.includes(f)));
  const tasks = meetings.flatMap((m) => m.tasks).filter((x) => selected.includes(x.firm)).sort((a, b) => a.due.localeCompare(b.due));
  const late = [...lateInvoices(selected)].sort((a, b) => b.amount - a.amount);
  // Același document pentru mai multe firme apare o singură dată.
  const docs = DOCS.filter((d) => selected.includes(d.firm));
  const news = [
    ...meetings.map((m) => ({ date: m.date, title: t(m.title), note: t("Ședință, {n} min", { n: Math.round(m.length / 60) }), href: `/cont/sedinte?id=${m.id}` })),
    ...docs.filter((d, i) => docs.findIndex((x) => t(x.name) === t(d.name)) === i).map((d) => {
      const count = docs.filter((x) => t(x.name) === t(d.name)).length;
      return { date: d.date, title: t(d.name), note: count > 1 ? t("Document, {n} societăți", { n: count }) : t("Document, {firm}", { firm: firmById(d.firm).name }), href: count > 1 ? `/cont/documente?q=${encodeURIComponent(t(d.name))}` : `/cont/documente?doc=${d.id}` };
    }),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);

  return (
    <>
      <h1>{t("Bună, {name}", { name: user.name.split(" ")[0] })}</h1>
      {bad.map((f) => {
        const gap = cashGap(f.id);
        return <p key={f.id} className="alert"><b>{t("{firm}: indicatori sub prag.", { firm: f.name })}</b> {gap ? t("Deficit de numerar estimat din {day}, în lipsa încasării creanțelor restante.", { day: t.day(gap.date, false) }) : warnings(f, t)[0]} <Link href="/cont/facturi">{t("Vezi previziunea")}</Link></p>;
      })}
      <Overview selected={selected} />
      <div className="two">
        <div>
        <section className="card"><h2>{t("Structura cheltuielilor")}</h2><CostBars selected={selected} /></section>
        <section className="card">
          <h2>{t("Acțiuni în curs")}</h2>
          {tasks.length ? <ul className="money-list">{tasks.map((x) => <li key={x.text}><span>{t(x.text)}</span><time dateTime={x.due}>{t.day(x.due, false)}</time></li>)}</ul> : <p>{t("Nicio acțiune pentru societățile selectate.")}</p>}
        </section>
        </div>
        <div>
        <section className="card">
          <h2>{t("Creanțe restante")}</h2>
          {late.length ? (
            <>
              <p className="card-total">{t.money(sum(late.map((x) => x.amount)))}</p>
              <ul className="money-list">{late.slice(0, 5).map((x) => <li key={x.client + x.firm}><span><b>{x.client}</b><small><i className="dot" style={{ background: firmById(x.firm).color }} />{firmById(x.firm).name}</small></span><span className="right"><b>{t.money(x.amount)}</b><small className="bad">{t(daysLate(x.due) >= 20 ? "{n} de zile" : "{n} zile", { n: daysLate(x.due) })}</small></span></li>)}</ul>
              <Link className="btn quiet slim" href="/cont/facturi">{t("Toate creanțele")}</Link>
            </>
          ) : <p>{t("Nu există creanțe restante.")}</p>}
        </section>
        <section className="card">
          <h2>{t("Activitate recentă")}</h2>
          <ul className="money-list">{news.map((n) => <li key={n.href}><Link href={n.href}><b>{n.title}</b><small>{n.note}</small></Link><time dateTime={n.date}>{t.day(n.date, false)}</time></li>)}</ul>
        </section>
        </div>
      </div>
    </>
  );
}
