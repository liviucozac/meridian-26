"use client";

import { FIRMS, type FirmId } from "@/lib/data";

/** Una, două sau toate firmele. Cel puțin una rămâne mereu aleasă. */
export function FirmPicker({ allowed, selected, onChange }: { allowed: FirmId[]; selected: FirmId[]; onChange: (ids: FirmId[]) => void }) {
  const firms = FIRMS.filter((f) => allowed.includes(f.id));
  const toggle = (id: FirmId) => {
    const next = allowed.filter((x) => (x === id ? !selected.includes(x) : selected.includes(x)));
    if (next.length) onChange(next);
  };
  return (
    <div className="picker" role="group" aria-label="Alege societățile">
      {firms.length > 1 && <button className="pick" aria-pressed={selected.length === allowed.length} onClick={() => onChange(allowed)}>Toate</button>}
      {firms.map((f) => (
        <button key={f.id} className="pick" aria-pressed={selected.includes(f.id)} onClick={() => toggle(f.id)}>
          <i style={{ background: f.color }} />{f.name}
        </button>
      ))}
    </div>
  );
}
