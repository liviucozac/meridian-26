import { Suspense } from "react";
import { Meetings } from "@/components/portal/Meetings";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Ședințe");
export default function Page() { return <Suspense><Meetings /></Suspense>; }
