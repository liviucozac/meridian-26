"use client";

import { useT } from "@/components/Lang";
import { useState } from "react";
import { useAccount } from "@/components/Account";
import { CashChart } from "@/components/CashChart";
import { LoanSimulator } from "@/components/LoanSimulator";
import { TODAY, firmById } from "@/lib/data";
import { daysLate, invoicesOf, lateInvoices, paymentsOf, sum } from "@/lib/finance";

export function Money() {
  const t = useT();
  const { selected } = useAccount();
  const [reminded, setReminded] = useState<string[]>([]);
  const invoices = [...invoicesOf(selected)].sort((a, b) => a.due.localeCompare(b.due));
  const late = lateInvoices(selected);
  const payments = [...paymentsOf(selected)].sort((a, b) => a.due.localeCompare(b.due));
  const total = (list: { amount: number }[]) => t.money(sum(list.map((x) => x.amount)));
  return (
    <>
      <h1>{t("Trezorerie")}</h1>
      <p className="count">{t("Situație la {day}", { day: t.day(TODAY) })}</p>
      <section className="card"><h2>{t("Previziune de trezorerie la 40 de zile")}</h2><CashChart selected={selected} /></section>
      <section className="card" id="credit"><h2>{t("Capacitate de îndatorare")}</h2><LoanSimulator allowed={selected} /></section>
      <div className="two">
        <section className="card">
          <h2>{t("Creanțe")}</h2>
          <p className="card-total">{total(invoices)}{late.length > 0 && <span className="bad">{t("{amount} restante", { amount: total(late) })}</span>}</p>
          <ul className="money-list">
            {invoices.map((x) => {
              const days = daysLate(x.due);
              const key = x.client + x.due + x.firm;
              return (
                <li key={key}>
                  <span><b>{x.client}</b><small><i className="dot" style={{ background: firmById(x.firm).color }} />{firmById(x.firm).name}</small></span>
                  <span className="right"><b>{t.money(x.amount)}</b><small className={days > 0 ? "bad" : ""}>{days > 0 ? t(days >= 20 ? "{n} de zile restanță" : "{n} zile restanță", { n: days }) : t("scadent {day}", { day: t.day(x.due, false) })}</small></span>
                  {days > 0 && (reminded.includes(key) ? <span className="sent">✓ {t("Somație pregătită")}</span> : <button className="btn quiet slim" onClick={() => setReminded([...reminded, key])}>{t("Pregătește somația")}<span className="sr"> {t("pentru")} {x.client}</span></button>)}
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card">
          <h2>{t("Obligații scadente")}</h2>
          <p className="card-total">{total(payments)}</p>
          <ul className="money-list">
            {payments.map((x) => (
              <li key={t(x.name) + x.firm + x.due}>
                <span><b>{t(x.name)}</b><small><i className="dot" style={{ background: firmById(x.firm).color }} />{firmById(x.firm).name}</small></span>
                <span className="right"><b>{t.money(x.amount)}</b><small>{t.day(x.due, false)}</small></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
