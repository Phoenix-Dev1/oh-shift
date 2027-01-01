"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { addDays, format, isSameMonth, startOfWeek } from "date-fns";
import { ViewMode } from "../../hooks/useShiftBoard";

interface ShiftBoardHeaderProps {
  summary: string;
  onAddShift: () => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentDate: Date;
  onToday: () => void;
  onPrevious: () => void;
  onNext: () => void;
  isReadOnly?: boolean;
  isMobile?: boolean;
}

const MODES: { id: ViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
];

const titleFor = (viewMode: ViewMode, date: Date) => {
  if (viewMode === "day") return format(date, "EEEE, MMM d");
  if (viewMode === "month") return format(date, "MMMM yyyy");
  const start = startOfWeek(date, { weekStartsOn: 0 });
  const end = addDays(start, 6);
  return `${format(start, "MMM d")} to ${format(end, isSameMonth(start, end) ? "d" : "MMM d")}`;
};

const ShiftBoardHeader: React.FC<ShiftBoardHeaderProps> = ({
  summary,
  onAddShift,
  viewMode,
  setViewMode,
  currentDate,
  onToday,
  onPrevious,
  onNext,
  isReadOnly = false,
  isMobile = false,
}) => (
  <header className="mb-4 flex flex-wrap items-end gap-x-6 gap-y-4">
    <div className="grow">
      <h1 className="text-[32px] font-bold leading-tight tracking-tight sm:text-[42px]">
        {titleFor(viewMode, currentDate)}
      </h1>
      <p className="mt-1 text-soft sm:text-[17px]">{summary}</p>
    </div>

    <div className="flex items-center gap-1">
      <button onClick={onPrevious} className="icon-btn" aria-label={`Previous ${viewMode}`}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button onClick={onToday} className="min-h-11 rounded-full px-3 font-medium hover:bg-pick">
        Today
      </button>
      <button onClick={onNext} className="icon-btn" aria-label={`Next ${viewMode}`}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>

    {!isMobile && (
      <div className="segments" role="group" aria-label="View">
        {MODES.map(({ id, label }) => (
          <button key={id} onClick={() => setViewMode(id)} aria-pressed={viewMode === id} className="segment">
            {label}
          </button>
        ))}
      </div>
    )}

    {!isReadOnly && (
      <button onClick={onAddShift} className="btn-main grow sm:grow-0">
        <Plus className="h-5 w-5" aria-hidden="true" />
        Add a shift
      </button>
    )}
  </header>
);

export default ShiftBoardHeader;
