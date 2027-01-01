"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">
        This page could not be loaded
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        It is usually a short connection problem. Your data is safe.
      </p>
      <button
        onClick={reset}
        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold"
      >
        Try again
      </button>
    </div>
  );
}
