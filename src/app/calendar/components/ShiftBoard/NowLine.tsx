"use client";

import { useEffect, useState } from "react";
import { getGridRow, HOUR_HEIGHT } from "../../libs/calendarUtils";

/** Marks the current time on today's column. */
const NowLine = ({ startHour }: { startHour: number }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-[5] h-0.5 bg-[#D8400C]"
      style={{ top: getGridRow(now, startHour) * HOUR_HEIGHT }}
    >
      <span className="absolute -top-1.5 left-0 h-3.5 w-3.5 rounded-full bg-[#D8400C] ring-4 ring-white/70" />
    </div>
  );
};

export default NowLine;
