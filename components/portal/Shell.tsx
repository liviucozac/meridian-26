"use client";

import { LangSwitch, Link, useGo, usePath, useT } from "@/components/Lang";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import { ConceptNote } from "@/components/ConceptNote";
import { ConsultantDialog } from "@/components/ConsultantDialog";
import { FirmPicker } from "@/components/FirmPicker";
import { Logo } from "@/components/Logo";
import { Lever } from "@/components/Lever";

const PAGES = [["/cont", "Sinteză"], ["/cont/asistent", "Asistent"], ["/cont/facturi", "Trezorerie"], ["/cont/sedinte", "Ședințe"], ["/cont/documente", "Documente"]];

export function Shell({ children }: { children: React.ReactNode }) {
  const t = useT();
  const { ready, user, selected, select, signOut } = useAccount();
  const path = usePath();
  const router = useGo();
  const [dialog, setDialog] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (ready && !user && !leaving) router.replace(`/login?next=${encodeURIComponent(path + window.location.search)}`);
  }, [ready, user, leaving, path, router]);

  if (!user) return <p className="loading">{t("Se deschide contul…")}</p>;
  return (
    <div className="shell">
      <aside className="side">
        <div className="side-top"><Link href="/" aria-label={t("Meridian 26, prima pagină")}><Logo /></Link><LangSwitch /></div>
        <nav aria-label={t("Contul tău")}>{PAGES.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{t(label)}</Link>)}</nav>
        <div className="side-end">
          <button className="btn light" onClick={() => setDialog(true)}>{t("Vorbește cu un consultant")}</button>
          <p><b>{user.name}</b><br />{t(user.role)}</p>
          <div className="side-row"><button className="link" onClick={() => { setLeaving(true); signOut(); router.push("/"); }}>{t("Ieși din cont")}</button><LangSwitch /><Lever /></div>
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
