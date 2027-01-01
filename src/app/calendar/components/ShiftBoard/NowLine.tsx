"use client";

import { useEffect, useState } from "react";
import { getGridRow, HOUR_HEIGHT } from "../../libs/calendarUtils";
import { usePlace } from "../../../context/PlaceContext";
import { HORIZON, moonPhase, sunHeight } from "../../../libs/sun";

const Moon = ({ phase }: { phase: number }) => {
  const bulge = Math.cos(phase * 2 * Math.PI) * 10;
  const waxing = phase < 0.5;
  return (
    <svg viewBox="0 0 34 34" className="h-full w-full">
      <circle cx="17" cy="17" r="13" fill="#171A3D" />
      <circle cx="17" cy="17" r="10" fill="#555B9C" />
      <path
        d={`M17 7A10 10 0 0 ${waxing ? 1 : 0} 17 27A${Math.abs(bulge)} 10 0 0 ${
          waxing === bulge > 0 ? 0 : 1
        } 17 7`}
        fill="#FFF6DC"
      />
    </svg>
  );
};

/** The current time on today's column: the sun by day, tonight's moon after sunset. */
const NowLine = ({ startHour }: { startHour: number }) => {
  const place = usePlace();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const height = sunHeight(now, place);
  const isDay = height > HORIZON;
  // 1 at the horizon, 0 once the sun is well up.
  const low = Math.min(1, Math.max(0, 1 - height / 30));
  const glow = isDay ? 0.7 : 0.34;
  const light = isDay ? `255, ${255 - 95 * low}, ${250 - 160 * low}` : "190, 200, 255";

  return (
    <div
      aria-hidden="true"
      data-now={isDay ? "sun" : "moon"}
      className="pointer-events-none absolute inset-x-0"
      style={{ top: getGridRow(now, startHour) * HOUR_HEIGHT }}
    >
      <div
        className="absolute left-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 dark:opacity-60"
        style={{
          background: `radial-gradient(closest-side, rgba(${light}, ${glow}), rgba(${light}, ${glow * 0.4}) 35%, rgba(${light}, ${glow * 0.1}) 70%, rgba(${light}, 0))`,
        }}
      />
      <div className="absolute inset-x-0 z-[11] h-0.5 -translate-y-1/2 bg-[#D8400C]" />
      <div className="absolute right-1.5 z-[11] h-[34px] w-[34px] -translate-y-1/2">
        {isDay ? (
          <svg viewBox="0 0 34 34" className="h-full w-full">
            <circle cx="17" cy="17" r="16" fill="#fff" opacity=".65" />
            <circle cx="17" cy="17" r="11.5" fill={`rgb(255, ${190 - 80 * low}, ${60 - 15 * low})`} />
          </svg>
        ) : (
          <Moon phase={moonPhase(now)} />
        )}
      </div>
    </div>
  );
};

export default NowLine;
