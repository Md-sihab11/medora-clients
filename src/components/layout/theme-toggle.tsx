"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  /** Visual treatment that matches its surroundings. */
  variant?: "header" | "ghost";
};

export function ThemeToggle({ variant = "header" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  const classes =
    variant === "header"
      ? "rounded-xl p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
      : "rounded-xl p-2 text-foreground transition hover:bg-muted";

  return (
    <button
      type="button"
      // Avoids a hydration mismatch: the icon only renders after mounting.
      aria-label={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={mounted && isDark}
      className={classes}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {mounted && isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
