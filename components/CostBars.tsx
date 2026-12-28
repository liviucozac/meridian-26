"use client";

import { useT } from "@/components/Lang";
import { motion } from "motion/react";
import { FIRMS, type FirmId } from "@/lib/data";
import { costBreakdown } from "@/lib/finance";

export function CostBars({ selected }: { selected: FirmId[] }) {
  const t = useT();
  const parts = costBreakdown(FIRMS.filter((f) => selected.includes(f.id)));
  return (
    <ul className="cost-bars">
      {parts.map((p) => (
        <motion.li key={p.name} layout transition={{ duration: 0.35 }}>
          <span>{t(p.name)}</span><span className="num">{t.money(p.amount)}, {Math.round(p.share * 100)}%</span>
          <i><motion.b initial={false} animate={{ width: `${(p.share / parts[0].share) * 100}%` }} transition={{ duration: 0.5 }} /></i>
        </motion.li>
      ))}
    </ul>
  );
}
