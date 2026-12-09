"use client";

import { useEffect, useState } from "react";

/**
 * "2026" in the launch year, then "2026–2027", "2026–2028", and so on. The site is a static
 * export, so the build-time year is rendered first and corrected to the visitor's current year
 * right after hydration (no mismatch, and the range stays right between rebuilds).
 */
export function CopyrightYears({ startYear }: { readonly startYear: number }) {
  const [year, setYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year > startYear ? `${startYear}–${year}` : String(startYear)}</>;
}
