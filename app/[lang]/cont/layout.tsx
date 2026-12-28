import { Shell } from "@/components/portal/Shell";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Contul tău");
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
