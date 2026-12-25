import type { Metadata } from "next";
import { Suspense } from "react";
import { Chat } from "@/components/portal/Chat";

export const metadata: Metadata = { title: "Asistent" };
export default function Page() { return <Suspense><Chat /></Suspense>; }
