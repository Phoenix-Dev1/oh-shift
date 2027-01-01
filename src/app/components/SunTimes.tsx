"use client";

import { format, startOfDay } from "date-fns";
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { usePlace } from "../context/PlaceContext";
import { sunEvents } from "../libs/sun";

/** When the sun rises and sets on a day. */
const SunTimes = ({ day, className = "" }: { day: Date; className?: string }) => {
  const place = usePlace();

  return (
    <span className={`flex flex-wrap gap-x-2.5 text-[13px] tabular-nums text-soft ${className}`}>
      {sunEvents(startOfDay(day), place).map(({ rises, minute, at }) => {
        const Icon = rises ? ArrowUpFromLine : ArrowDownToLine;
        return (
          <span key={minute} className="inline-flex items-center gap-1">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{rises ? "Sunrise" : "Sunset"}</span>
            {format(at, "HH:mm")}
          </span>
        );
      })}
    </span>
  );
};

export default SunTimes;
