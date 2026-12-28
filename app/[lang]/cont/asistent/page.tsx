import { Suspense } from "react";
import { Chat } from "@/components/portal/Chat";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Asistent");
export default function Page() { return <Suspense><Chat /></Suspense>; }
