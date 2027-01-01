"use client";

import { memo, useMemo } from "react";
import { usePlace } from "../../../context/PlaceContext";
import { skyGradient } from "../../../libs/sky";
import { atMinute, sunEvents, sunHeight } from "../../../libs/sun";

const STARS = 24;

// The same stars every time, and different ones for each day.
const scatter = (seed: number) => {
  const value = Math.sin(seed) * 43758.5;
  return value - Math.floor(value);
};

/** One day's sky on the board, with a line at sunrise and sunset and stars at night. */
const DaySky = ({ start }: { start: number }) => {
  const place = usePlace();
  const sky = useMemo(() => {
    const from = new Date(start);
    const seed = from.getDate() * 311.7;
    return {
      background: skyGradient(from, place),
      events: sunEvents(from, place),
      stars: Array.from({ length: STARS }, (_, i) => ({
        minute: scatter(i * 127.1 + seed) * 1440,
        left: scatter(i * 269.5 + seed) * 94 + 3,
      })).filter(({ minute }) => sunHeight(atMinute(from, minute), place) < -10),
    };
  }, [start, place]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-px right-0 -z-10" style={{ background: sky.background }}>
      {sky.stars.map(({ minute, left }, i) => (
        <span
          key={minute}
          className={`absolute h-0.5 w-0.5 rounded-full bg-white/80 ${i % 3 ? "" : "twinkle"}`}
          style={{ top: `${minute / 14.4}%`, left: `${left}%`, animationDelay: `-${i % 7}s` }}
        />
      ))}
      {sky.events.map(({ minute }) => (
        <span key={minute} className="absolute inset-x-0 h-0.5 bg-white/80" style={{ top: `${minute / 14.4}%` }} />
      ))}
    </div>
  );
};

export default memo(DaySky);
