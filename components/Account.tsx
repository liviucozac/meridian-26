"use client";

// Contul demo: cine este autentificat și ce firme a bifat. Se păstrează până se închide fila.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { USERS, type FirmId, type User } from "@/lib/data";

type Account = {
  /** false până se citește sesiunea din browser */
  ready: boolean;
  user: User | null;
  selected: FirmId[];
  signIn: (id: string) => void;
  signOut: () => void;
  select: (ids: FirmId[]) => void;
};

const Context = createContext<Account | null>(null);
const KEY = "meridian-cont";

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [selected, setSelected] = useState<FirmId[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      const user = USERS.find((u) => u.id === saved?.userId);
      if (user) {
        setUserId(user.id);
        const kept = user.firms.filter((f) => saved.selected?.includes(f));
        setSelected(kept.length ? kept : user.firms);
      }
    } catch { /* fără sesiune salvată */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ userId, selected })); } catch { /* browserul nu permite */ }
  }, [ready, userId, selected]);

  const value = useMemo<Account>(() => ({
    ready, selected,
    user: USERS.find((u) => u.id === userId) ?? null,
    signIn: (id) => { setUserId(id); setSelected(USERS.find((u) => u.id === id)!.firms); },
    signOut: () => { setUserId(null); setSelected([]); },
    select: setSelected,
  }), [ready, userId, selected]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAccount() {
  const account = useContext(Context);
  if (!account) throw new Error("useAccount trebuie folosit în AccountProvider");
  return account;
}
