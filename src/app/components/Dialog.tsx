"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  /** A panel that slides up from the bottom on a phone. */
  sheet?: boolean;
}

// Open dialogs, newest last: Escape and Tab belong to the one on top.
const open: symbol[] = [];
const FOCUSABLE = "a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled)";

const Dialog = ({ title, onClose, children, sheet = false }: DialogProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const me = Symbol();
    const before = document.activeElement as HTMLElement | null;
    open.push(me);
    ref.current?.focus();
    document.documentElement.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (open[open.length - 1] !== me || !ref.current) return;
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return;
      const items = ref.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (event.shiftKey && (at === first || at === ref.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && at === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      open.splice(open.indexOf(me), 1);
      if (open.length === 0) document.documentElement.style.overflow = "";
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] flex justify-center ${
        sheet ? "items-end sm:items-center sm:p-4" : "items-center p-4"
      }`}
    >
      <div className="fade absolute inset-0 bg-[#0b0d24]/55" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`rise relative flex max-h-[92dvh] w-full flex-col overflow-hidden bg-panel text-ink shadow-2xl focus:outline-none ${
          sheet ? "rounded-t-[28px] sm:max-w-lg sm:rounded-[28px]" : "max-w-md rounded-[28px]"
        }`}
      >
        <div className="flex items-center justify-between gap-4 pl-6 pr-4 pt-4">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          <button onClick={onClose} className="icon-btn" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Dialog;
