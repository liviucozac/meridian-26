import { Suspense } from "react";
import { LoginForm } from "@/components/portal/LoginForm";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Intră în cont");
export default function Page() { return <Suspense><LoginForm /></Suspense>; }
