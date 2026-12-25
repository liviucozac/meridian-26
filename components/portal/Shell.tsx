"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { ConceptNote } from "@/components/ConceptNote";
import { ConsultantDialog } from "@/components/ConsultantDialog";
import { FirmPicker } from "@/components/FirmPicker";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const PAGES = [["/cont", "Sinteză"], ["/cont/asistent", "Asistent"], ["/cont/facturi", "Trezorerie"], ["/cont/sedinte", "Ședințe"], ["/cont/documente", "Documente"]];

export function Shell({ children }: { children: React.ReactNode }) {
  const { ready, user, selected, select, signOut } = useAccount();
  const path = usePathname();
  const router = useRouter();
  const [dialog, setDialog] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (ready && !user && !leaving) router.replace(`/login?next=${encodeURIComponent(path + window.location.search)}`);
  }, [ready, user, leaving, path, router]);

  if (!user) return <p className="loading">Se deschide contul…</p>;
  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" aria-label="Meridian 26, prima pagină"><Logo /></Link>
        <nav aria-label="Contul tău">{PAGES.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}</nav>
        <div className="side-end">
          <button className="btn light" onClick={() => setDialog(true)}>Vorbește cu un consultant</button>
          <p><b>{user.name}</b><br />{user.role}</p>
          <div className="side-row"><button className="link" onClick={() => { setLeaving(true); signOut(); router.push("/"); }}>Ieși din cont</button><ThemeToggle /></div>
        </div>
      </aside>
      <div className="content">
        <div className="top"><FirmPicker allowed={user.firms} selected={selected} onChange={select} /></div>
        <main>{children}</main>
        <ConceptNote />
      </div>
      <ConsultantDialog open={dialog} onClose={() => setDialog(false)} />
    </div>
  );
}
