"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type ThemeToggleProps = {
  /** Visual treatment that matches its surroundings. */
  variant?: "header" | "ghost";
};

/** Theme never changes during hydration, so no subscription is needed. */
const subscribeToTheme = () => () => {};

export function ThemeToggle({ variant = "header" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  // Server renders the "light" icon; the client flips to the real theme right
  // after hydration — the standard hydration-safe alternative to a mounted flag.
  const mounted = useSyncExternalStore(
    subscribeToTheme,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  const classes =
    variant === "header"
      ? "rounded-xl p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
      : "rounded-xl p-2 text-foreground transition hover:bg-muted";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className={classes}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
