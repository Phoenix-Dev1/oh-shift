"use client";

import { Calendar } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center">
      {/* Spinner */}
      <div className="relative">
        <div className="w-16 h-16 border-[3px] border-slate-200 dark:border-slate-800 border-t-indigo-600 rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Calendar className="w-6 h-6 text-indigo-600" />
        </div>
      </div>

      {/* Text */}
      <div className="mt-6 text-center">
        <p className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
          Loading
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Please wait...
        </p>
      </div>
    </div>
  );
}
