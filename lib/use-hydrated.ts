"use client";

import { useEffect, useState } from "react";

/** True only after client mount — guards persisted (localStorage) state from
 *  causing hydration mismatches. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
