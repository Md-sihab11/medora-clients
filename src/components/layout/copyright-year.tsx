"use client";

import { useEffect, useState } from "react";

const INITIAL_YEAR = 2026;

export function CopyrightYear() {
  const [year, setYear] = useState(INITIAL_YEAR);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <>{year}</>;
}
