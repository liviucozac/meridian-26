"use client";

import { useEffect, useRef, useState } from "react";
import { CONSULTANTS } from "@/lib/data";

export function ConsultantDialog({ open, onClose, question = "" }: { open: boolean; onClose: () => void; question?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return ref.current?.close();
    setSent(false);
    setText(question ? `Am întrebat asistentul: „${question}” Mă poți ajuta?` : "");
    ref.current?.showModal();
  }, [open, question]);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="consultant-title">
      <div className="dialog-body">
        <h2 id="consultant-title">{sent ? "Mesaj trimis" : `Scrie-i Ioanei`}</h2>
        {sent ? (
          <>
            <p>{CONSULTANTS.ioana} îl vede în contul ei.</p>
            <button className="btn" onClick={onClose}>Închide</button>
          </>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label htmlFor="consultant-text">Mesajul tău</label>
            <textarea id="consultant-text" rows={4} required value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row"><button className="btn">Trimite</button><button type="button" className="btn quiet" onClick={onClose}>Renunță</button></div>
          </form>
        )}
      </div>
    </dialog>
  );
}
