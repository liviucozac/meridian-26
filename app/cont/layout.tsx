import type { Metadata } from "next";
import { Shell } from "@/components/portal/Shell";

export const metadata: Metadata = { title: "Contul tău" };
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
