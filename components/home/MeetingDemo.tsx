"use client";

import { Link, useT } from "@/components/Lang";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MEETINGS } from "@/lib/data";
import { clock } from "@/lib/finance";

const meeting = MEETINGS[0];

/** O ședință ca o linie de timp: fiecare punct e o frază care contează. */
export function MeetingDemo() {
  const t = useT();
  const [index, setIndex] = useState(5);
  const line = meeting.lines[index];
  return (
    <div className="timeline">
      <p className="timeline-title">{t(meeting.title)}, {t.day(meeting.date)}</p>
      <div className="track">
        {meeting.lines.map((l, i) => (
          <button key={l.at} style={{ left: `${(l.at / meeting.length) * 100}%` }} aria-pressed={i === index} onClick={() => setIndex(i)} onPointerEnter={() => setIndex(i)} aria-label={t("Minutul {time}, {who}", { time: clock(l.at), who: l.who })} />
        ))}
        <motion.span className="needle" animate={{ left: `${(line.at / meeting.length) * 100}%` }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>{clock(line.at)}</motion.span>
      </div>
      <div className="said">
        <AnimatePresence mode="wait" initial={false}>
          <motion.blockquote key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <p>{t("„{text}”", { text: t(line.text) })}</p><footer>{line.who}</footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>
      <Link className="btn light" href={`/cont/sedinte?id=${meeting.id}&t=${line.at}`}>{t("Deschide ședința la {time}", { time: clock(line.at) })}</Link>
    </div>
  );
}
