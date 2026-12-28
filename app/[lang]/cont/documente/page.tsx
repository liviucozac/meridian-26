import { Suspense } from "react";
import { Documents } from "@/components/portal/Documents";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Documente");
export default function Page() { return <Suspense><Documents /></Suspense>; }
