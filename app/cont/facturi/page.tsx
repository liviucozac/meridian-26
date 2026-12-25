import type { Metadata } from "next";
import { Money } from "@/components/portal/Money";

export const metadata: Metadata = { title: "Trezorerie" };
export default function Page() { return <Money />; }
