"use client";

import { LangSwitch, Link, useGo, useT } from "@/components/Lang";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAccount } from "@/components/Account";
import { ConceptNote } from "@/components/ConceptNote";
import { Logo } from "@/components/Logo";
import { Lever } from "@/components/Lever";
import { USERS } from "@/lib/data";

const CODE = "482913";

export function LoginForm() {
  const t = useT();
  const router = useGo();
  const next = useSearchParams().get("next");
  const { signIn } = useAccount();
  const [userId, setUserId] = useState(USERS[0].id);
  const [step, setStep] = useState<"user" | "code">("user");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const user = USERS.find((u) => u.id === userId)!;

  useEffect(() => { if (step === "code") field.current?.focus({ preventScroll: true }); }, [step]);

  const enter = (value: string) => {
    if (value !== CODE) return setError(t("Cod greșit. Încearcă din nou."));
    signIn(userId);
    // Doar pagini din cont, niciodată o adresă din afară.
    router.push(next?.startsWith("/cont") ? next : "/cont");
  };

  return (
    <div className="login">
      <header className="wrap"><Link href="/" aria-label={t("Meridian 26, prima pagină")}><Logo /></Link><div className="nav-end"><LangSwitch /><Lever /></div></header>
      <main>
        <div className="login-card">
          {step === "user" ? (
            <form onSubmit={(e) => { e.preventDefault(); setStep("code"); }}>
              <h1>{t("Intră în cont")}</h1>
              <p>{t("Alege contul")}</p>
              <fieldset>
                <legend className="sr">{t("Contul")}</legend>
                {USERS.map((u) => (
                  <label key={u.id} className="who">
                    <input type="radio" name="user" checked={userId === u.id} onChange={() => setUserId(u.id)} />
                    <span className="avatar">{initials(u.name)}</span><span><b>{u.name}</b><br />{t(u.role)}</span>
                  </label>
                ))}
              </fieldset>
              <button className="btn wide">{t("Continuă")}</button>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); enter(code); }}>
              <h1>{t("Codul de pe telefon")}</h1>
              <p>{t("Trimis la numărul care se termină în 26")}</p>
              <label htmlFor="code">{t("Codul din 6 cifre")}</label>
              <input id="code" ref={field} className="code" inputMode="numeric" autoComplete="off" maxLength={6} value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }} aria-describedby="code-error" />
              <p id="code-error" className="error" role="alert">{error}</p>
              <button className="btn wide">{t("Intră în cont")}</button>
              <button type="button" className="btn quiet wide" onClick={() => { setStep("user"); setCode(""); setError(""); }}>{t("Înapoi")}</button>
            </form>
          )}
        </div>
        <AnimatePresence>
          {step === "code" && (
            <motion.button className="phone-message" onClick={() => { setCode(CODE); setTimeout(() => enter(CODE), 450); }} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.7, type: "spring", stiffness: 240, damping: 22 }}>
              <b>{t("Meridian 26, acum")}</b><span>{t("Codul tău de acces este 482 913")}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </main>
      <ConceptNote />
    </div>
  );
}

const initials = (name: string) => name.split(" ").map((x) => x[0]).join("");
