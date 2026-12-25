import type { Metadata } from "next";
import { Suspense } from "react";
import { Meetings } from "@/components/portal/Meetings";

export const metadata: Metadata = { title: "Ședințe" };
export default function Page() { return <Suspense><Meetings /></Suspense>; }
