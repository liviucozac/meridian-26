"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

/** O cifră care se mișcă de la valoarea veche la cea nouă. */
export function Count({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const calm = useReducedMotion();
  useEffect(() => {
    if (calm) { from.current = value; setShown(value); return; }
    const run = animate(from.current, value, { duration: 0.6, ease: "easeOut", onUpdate: (n) => { from.current = n; setShown(n); } });
    return () => run.stop();
  }, [value, calm]);
  return <>{format(shown)}</>;
}
