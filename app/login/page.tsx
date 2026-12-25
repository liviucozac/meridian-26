import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/portal/LoginForm";

export const metadata: Metadata = { title: "Intră în cont" };
export default function Page() { return <Suspense><LoginForm /></Suspense>; }
