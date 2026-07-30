"use client";

import { useEffect, useState } from "react";

/** Guards against hydration mismatch for persisted (localStorage) state. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
