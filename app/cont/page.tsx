"use client";

import Link from "next/link";
import { useAccount } from "@/components/Account";
import { Overview } from "@/components/Overview";
import { FIRMS, MEETINGS } from "@/lib/data";
import { day, warnings } from "@/lib/finance";

export default function Page() {
  const { user, selected } = useAccount();
  if (!user) return null;
  const bad = FIRMS.filter((f) => selected.includes(f.id) && warnings(f).length);
  const tasks = MEETINGS.filter((m) => m.firms.every((f) => user.firms.includes(f))).flatMap((m) => m.tasks).filter((t) => selected.includes(t.firm)).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <h1>Bună, {user.name.split(" ")[0]}</h1>
      {bad.map((f) => (
        <p key={f.id} className="alert"><b>{f.name} are nevoie de atenție.</b> {warnings(f)[0]} <Link href={`/cont/asistent?q=${encodeURIComponent(`Ce probleme are ${f.name}?`)}`}>Vezi de ce</Link></p>
      ))}
      <Overview selected={selected} />
      {tasks.length > 0 && (
        <section className="todo"><h2>De făcut</h2><ul>{tasks.map((t) => <li key={t.text}><span>{t.text}</span><time dateTime={t.due}>{day(t.due, false)}</time></li>)}</ul></section>
      )}
    </>
  );
}
