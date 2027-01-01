"use client";

import { useMemo } from "react";
import { addHours, startOfDay } from "date-fns";
import { useIsClient, usePlace } from "../context/PlaceContext";
import { skyGradient } from "../libs/sky";

interface SkyBarProps {
  startHour: number;
  /** Whose sunrise and sunset to show. Left out: today's. */
  day?: Date;
  /** Hours since midnight. The end may go past 24. Left out: no shift on the bar. */
  from?: number;
  to?: number;
}

const hourLabel = (hour: number) => `${String(hour % 24).padStart(2, "0")}:00`;

/** One business day from left to right, with the shift marked on it. */
const SkyBar = ({ startHour, day, from, to }: SkyBarProps) => {
  const place = usePlace();
  const isClient = useIsClient();
  const date = startOfDay(day ?? new Date()).getTime();
  const background = useMemo(
    () => (isClient ? skyGradient(addHours(date, startHour), place, "90deg") : undefined),
    [isClient, date, startHour, place]
  );
  const left = from === undefined ? 0 : (from - startHour + 24) % 24;
  const width = from === undefined || to === undefined ? 0 : Math.min(to - from, 24 - left);

  return (
    <div>
      <div
        className="relative h-12 overflow-hidden rounded-xl"
        style={{ background }}
      >
        {width > 0 && (
          <div
            className="absolute inset-y-1.5 rounded-lg border-2 border-white bg-ember transition-[left,width] duration-300"
            style={{ left: `${(left / 24) * 100}%`, width: `${(width / 24) * 100}%` }}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[13px] text-soft" aria-hidden="true">
        {[0, 8, 16, 24].map((offset) => (
          <span key={offset}>{hourLabel(startHour + offset)}</span>
        ))}
      </div>
    </div>
  );
};

export default SkyBar;
