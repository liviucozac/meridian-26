import { LoanSimulator } from "@/components/LoanSimulator";
import { USERS } from "@/lib/data";

export function LoanDemo() { return <div className="panel"><LoanSimulator allowed={USERS[0].firms} /></div>; }
