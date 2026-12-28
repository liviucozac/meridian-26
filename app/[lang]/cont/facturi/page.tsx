import { Money } from "@/components/portal/Money";
import { title } from "@/lib/i18n";

export const generateMetadata = title("Trezorerie");
export default function Page() { return <Money />; }
