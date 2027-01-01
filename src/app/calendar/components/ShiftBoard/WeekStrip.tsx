"use client";

import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { Shift } from "../../../types";
import { generateWeekDays } from "../../libs/calendarUtils";
import { usePlace } from "../../../context/PlaceContext";
import { isNightShift, shiftsInPeriod } from "../../../libs/shifts";

interface WeekStripProps {
  date: Date;
  shifts: Shift[];
  startHour: number;
  onPick: (day: Date) => void;
}

/** The seven days of a week as buttons, with a dot on days that have shifts. */
const WeekStrip = ({ date, shifts, startHour, onPick }: WeekStripProps) => {
  const place = usePlace();

  return (
    <div className="grid grid-cols-7 gap-1">
      {generateWeekDays(date).map((day) => {
        const start = startOfDay(day);
        const onDay = shiftsInPeriod(shifts, { start, end: addDays(start, 1) }, startHour);
        const picked = isSameDay(day, date);

        return (
          <button
            key={day.toISOString()}
            onClick={() => onPick(day)}
            aria-pressed={picked}
            aria-label={`${format(day, "EEEE, MMM d")}, ${onDay.length ? "has shifts" : "no shifts"}`}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
              picked ? "bg-action text-on-action" : "hover:bg-pick"
            }`}
          >
            <span className="text-[13px]">{format(day, "EEE")}</span>
            <strong className="text-[17px] leading-tight">{format(day, "d")}</strong>
            <span
              className={`h-2 w-2 rounded-full ${
                onDay.length === 0 ? "" : onDay.every((shift) => isNightShift(shift, place)) ? "bg-[#8B72B8]" : "bg-ember"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

export default WeekStrip;
