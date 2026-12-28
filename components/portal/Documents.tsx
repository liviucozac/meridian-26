"use client";

import { useGo, useT } from "@/components/Lang";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/Account";
import { CATEGORIES, DOCS, firmById } from "@/lib/data";

import { DocumentView } from "./DocumentView";

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Documents() {
  const t = useT();
  const { user, selected } = useAccount();
  const router = useGo();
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
  const list = mine.filter((d) => (!category || d.category === category) && (!month || d.date.startsWith(month)) && words.every((w) => plain(`${t(d.name)} ${firmById(d.firm).name} ${t(d.category)}`).includes(w)));
  const open = DOCS.find((d) => d.id === openId && user.firms.includes(d.firm));

  return (
    <>
      <h1>{t("Documente")}</h1>
      <p className="count">{t(list.length === 1 ? "{n} document" : list.length >= 20 ? "{n} de documente" : "{n} documente", { n: list.length })}</p>
      <div className="filters">
        <label className="search"><span className="sr">{t("Caută")}</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Caută un document")} /></label>
        <label><span className="sr">{t("Categoria")}</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">{t("Toate categoriile")}</option>{CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></label>
        <label><span className="sr">{t("Luna")}</span><select value={month} onChange={(e) => setMonth(e.target.value)}><option value="">{t("Toate lunile")}</option>{months.map((m) => <option key={m} value={m}>{t.month(m)}</option>)}</select></label>
      </div>
      {list.length ? (
        <ul className="docs">
          {list.slice(0, shown).map((d) => (
            <li key={d.id}><button onClick={() => router.push(`/cont/documente?doc=${d.id}`, { scroll: false })}>
              <span className={`format ${d.format.toLowerCase()}`}>{d.format}</span>
              <span className="doc-name"><b>{t(d.name)}</b><br /><i className="dot" style={{ background: firmById(d.firm).color }} />{firmById(d.firm).name}, {t(d.category).toLowerCase()}</span>
              <time dateTime={d.date}>{t.day(d.date)}</time>
            </button></li>
          ))}
        </ul>
      ) : (
        <p className="empty">{t("Niciun document nu se potrivește.")} <button className="link" onClick={() => { setSearch(""); setCategory(""); setMonth(""); }}>{t("Șterge filtrele")}</button></p>
      )}
      {list.length > shown && <button className="btn quiet more" onClick={() => setShown(shown + 20)}>{t("Arată mai multe, încă {n}", { n: list.length - shown })}</button>}
      {open && <DocumentView key={open.id} doc={open} onClose={() => router.push("/cont/documente", { scroll: false })} />}
    </>
  );
}
