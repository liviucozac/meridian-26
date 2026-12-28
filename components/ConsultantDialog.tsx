"use client";

import { useT } from "@/components/Lang";
import { useEffect, useRef, useState } from "react";
import { CONSULTANTS } from "@/lib/data";

export function ConsultantDialog({ open, onClose, question = "" }: { open: boolean; onClose: () => void; question?: string }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return ref.current?.close();
    setSent(false);
    setText(question ? t("Solicit opinia unui consultant privind: „{question}”", { question }) : "");
    ref.current?.showModal();
  }, [open, question, t]);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="consultant-title">
      <div className="dialog-body">
        <h2 id="consultant-title">{sent ? t("Mesaj trimis") : t("Mesaj către Ioana Văleanu")}</h2>
        {sent ? (
          <>
            <p>{t("{name} a primit solicitarea.", { name: CONSULTANTS.ioana })}</p>
            <button className="btn" onClick={onClose}>{t("Închide")}</button>
          </>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label htmlFor="consultant-text">{t("Mesajul tău")}</label>
            <textarea id="consultant-text" rows={4} required value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row"><button className="btn">{t("Trimite")}</button><button type="button" className="btn quiet" onClick={onClose}>{t("Renunță")}</button></div>
          </form>
        )}
      </div>
    </dialog>
  );
}
