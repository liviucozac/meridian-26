"use client";

import { useState } from "react";
import { USERS, type FirmId } from "@/lib/data";
import { FirmPicker } from "@/components/FirmPicker";
import { Overview } from "@/components/Overview";

export function FirmsDemo() {
  const { firms } = USERS[0];
  const [selected, setSelected] = useState<FirmId[]>(firms);
  return <div className="panel"><FirmPicker allowed={firms} selected={selected} onChange={setSelected} /><Overview selected={selected} /></div>;
}
