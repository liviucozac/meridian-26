"use client";

import { Link, useT } from "@/components/Lang";
import { motion } from "motion/react";
import type { Answer } from "@/lib/assistant";

/** Un răspuns al asistentului: text, tabel sau citat, apoi sursele. */
export function AnswerCard({ answer: a, onConsultant }: { answer: Answer; onConsultant?: () => void }) {
  const t = useT();
  const show = (order: number) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: order * 0.14, duration: 0.3 } });
  return (
    <div className="answer">
      {a.estimate && <motion.p className="tag-estimate" {...show(0)}>{t("Estimare, fără garanție")}</motion.p>}
      <motion.p className="answer-text" {...show(0)}>{a.text}</motion.p>

      {a.quote && (
        <motion.blockquote className="quote" {...show(1)}>
          <p>{t("„{text}”", { text: a.quote.text })}</p>
          <footer>
            <span><b>{a.quote.who}</b><br />{a.quote.meeting}</span>
            <Link className="jump" href={a.quote.href}><PlayIcon /> {a.quote.at}<span className="sr"> {t("Deschide ședința la acest minut")}</span></Link>
          </footer>
        </motion.blockquote>
      )}

      {a.list && <motion.ul className="answer-list" {...show(1)}>{a.list.map((x) => <li key={x}>{x}</li>)}</motion.ul>}

      {a.table && (
        <motion.div className="scroll" tabIndex={0} role="region" aria-label={t("Cifrele din răspuns")} {...show(1)}>
          <table className="figures">
            <thead><tr>{a.table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
            <tbody>{a.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
            {a.table.total && <tfoot><tr>{a.table.total.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr></tfoot>}
          </table>
        </motion.div>
      )}

      {a.sources.length > 0 && (
        <motion.p className="sources" {...show(2)}>
          <span>{a.sources.length === 1 ? t("Sursa:") : t("Surse:")}</span>
          {a.sources.map((s) => <Link key={s.href} href={s.href}>{s.label}</Link>)}
        </motion.p>
      )}
      {a.unknown && onConsultant && <motion.button className="btn quiet" onClick={onConsultant} {...show(1)}>{t("Vorbește cu un consultant")}</motion.button>}
    </div>
  );
}

export function PlayIcon({ paused = true }: { paused?: boolean }) {
  return <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path fill="currentColor" d={paused ? "M2 1l9 5-9 5z" : "M2 1h3v10H2zM7 1h3v10H7z"} /></svg>;
}
