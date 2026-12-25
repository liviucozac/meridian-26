"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/Account";
import { CATEGORIES, DOCS, firmById } from "@/lib/data";
import { day } from "@/lib/finance";
import { DocumentView } from "./DocumentView";

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Documents() {
  const { user, selected } = useAccount();
  const router = useRouter();
  const params = useSearchParams();
  const openId = params.get("doc");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [shown, setShown] = useState(12);
  if (!user) return null;

  const mine = DOCS.filter((d) => selected.includes(d.firm));
  const months = [...new Set(mine.map((d) => d.date.slice(0, 7)))];
  const words = plain(search).split(/\s+/);
  const list = mine.filter((d) => (!category || d.category === category) && (!month || d.date.startsWith(month)) && words.every((w) => plain(`${d.name} ${firmById(d.firm).name} ${d.category}`).includes(w)));
  const open = DOCS.find((d) => d.id === openId && user.firms.includes(d.firm));

  return (
    <>
      <h1>Documente</h1>
      <p className="count">{list.length} {list.length === 1 ? "document" : list.length >= 20 ? "de documente" : "documente"}</p>
      <div className="filters">
        <label className="search"><span className="sr">Caută</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Caută un document" /></label>
        <label><span className="sr">Categoria</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Toate categoriile</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className="sr">Luna</span><select value={month} onChange={(e) => setMonth(e.target.value)}><option value="">Toate lunile</option>{months.map((m) => <option key={m} value={m}>{new Date(`${m}-15`).toLocaleDateString("ro-RO", { month: "long", year: "numeric" })}</option>)}</select></label>
      </div>
      {list.length ? (
        <ul className="docs">
          {list.slice(0, shown).map((d) => (
            <li key={d.id}><button onClick={() => router.push(`/cont/documente?doc=${d.id}`, { scroll: false })}>
              <span className={`format ${d.format.toLowerCase()}`}>{d.format}</span>
              <span className="doc-name"><b>{d.name}</b><br /><i className="dot" style={{ background: firmById(d.firm).color }} />{firmById(d.firm).name}, {d.category.toLowerCase()}</span>
              <time dateTime={d.date}>{day(d.date)}</time>
            </button></li>
          ))}
        </ul>
      ) : (
        <p className="empty">Niciun document nu se potrivește. <button className="link" onClick={() => { setSearch(""); setCategory(""); setMonth(""); }}>Șterge filtrele</button></p>
      )}
      {list.length > shown && <button className="btn quiet more" onClick={() => setShown(shown + 20)}>Arată mai multe, încă {list.length - shown}</button>}
      {open && <DocumentView key={open.id} doc={open} onClose={() => router.push("/cont/documente", { scroll: false })} />}
    </>
  );
}
