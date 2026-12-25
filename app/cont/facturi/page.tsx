import type { Metadata } from "next";
import { Money } from "@/components/portal/Money";

export const metadata: Metadata = { title: "Facturi" };
export default function Page() { return <Money />; }
