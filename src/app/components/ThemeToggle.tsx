"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

// Both labels are in the page and CSS shows one, so it is right before the script runs.
const ThemeToggle = () => {
  const { toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 font-medium transition-colors hover:bg-pick"
    >
      <span className="contents dark:hidden">
        <Moon className="h-4 w-4" aria-hidden="true" /> Dark
      </span>
      <span className="hidden dark:contents">
        <Sun className="h-4 w-4" aria-hidden="true" /> Light
      </span>
      <span className="sr-only">mode</span>
    </button>
  );
};

export default ThemeToggle;
