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
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-bold">This page could not be loaded</h1>
      <p className="text-soft">It is usually a short connection problem. Your data is safe.</p>
      <button onClick={reset} className="btn-main mt-3">
        Try again
      </button>
    </div>
  );
}
