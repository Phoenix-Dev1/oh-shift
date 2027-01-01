"use client";

import { Toaster } from "sonner";
import { useTheme } from "./ThemeContext";

/** A small piece of sky with the sun coming up over the horizon. */
const SunUp = () => (
  <svg viewBox="0 0 40 40" className="h-10 w-10 rounded-xl" aria-hidden="true">
    <rect width="40" height="40" fill="var(--sky-gold)" />
    <circle cx="20" cy="26" r="10" fill="#F2622E" className="sun-up" />
    <rect y="27" width="40" height="13" fill="#4A4FA3" />
  </svg>
);

const Problem = () => (
  <svg viewBox="0 0 40 40" className="h-10 w-10 rounded-xl" aria-hidden="true">
    <rect width="40" height="40" fill="#B42318" />
    <path d="M20 11v11M20 28.5v.01" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

const ToastProvider = () => {
  const { theme } = useTheme();

  return (
    <Toaster
      position="bottom-right"
      mobileOffset={{ bottom: 80 }}
      theme={theme || "light"}
      icons={{ success: <SunUp />, error: <Problem /> }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-2xl border border-line bg-panel p-2.5 pr-5 dark:border-white/20 dark:bg-pick font-sans text-ink shadow-[0_12px_32px_-8px_rgba(23,26,61,0.35)] sm:w-[--width]",
          icon: "shrink-0",
          title: "text-[15px] font-semibold leading-snug",
        },
      }}
    />
  );
};

export default ToastProvider;
