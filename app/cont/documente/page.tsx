import type { Metadata } from "next";
import { Suspense } from "react";
import { Documents } from "@/components/portal/Documents";

export const metadata: Metadata = { title: "Documente" };
export default function Page() { return <Suspense><Documents /></Suspense>; }
