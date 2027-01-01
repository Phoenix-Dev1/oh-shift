"use client";

import { Shift } from "../../../types";
import { shiftTitle, timeRange } from "../../../libs/shifts";
import { usePlace } from "../../../context/PlaceContext";
import { sunEvents } from "../../../libs/sun";
import { format, parseISO } from "date-fns";

interface BoardOverviewProps {
  today: Shift[];
  /** Shifts in view that nobody is on. */
  empty: Shift[];
  isReadOnly: boolean;
  onOpen: (shift: Shift) => void;
}

const ShiftList = ({ shifts, onOpen, withDay }: { shifts: Shift[]; onOpen: (shift: Shift) => void; withDay?: boolean }) => (
  <ul className="-mx-2 mt-2">
    {shifts.map((shift) => (
      <li key={shift.id}>
        <button
          onClick={() => onOpen(shift)}
          className="block min-h-12 w-full rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-pick"
        >
          <span className="block font-semibold">{shiftTitle(shift)}</span>
          <span className="block text-sm text-soft">
            {withDay && `${format(parseISO(shift.startTime), "EEE d")}, `}
            {timeRange(shift)}
            {!withDay && `, ${shift.employees.map((e) => e.name.split(" ")[0]).join(", ") || "nobody yet"}`}
          </span>
        </button>
      </li>
    ))}
  </ul>
);

const NextSun = () => {
  const [next] = sunEvents(new Date(), usePlace());
  if (!next) return null;
  return (
    <p className="text-sm text-soft">
      {next.rises ? "Sunrise" : "Sunset"} at {format(next.at, "HH:mm")}
    </p>
  );
};

/** What the side panel shows while no shift is open. */
const BoardOverview = ({ today, empty, isReadOnly, onOpen }: BoardOverviewProps) => (
  <div className="space-y-6 p-6">
    <section>
      <h2 className="text-xl font-bold">Today</h2>
      <NextSun />
      {today.length > 0 ? (
        <ShiftList shifts={today} onOpen={onOpen} />
      ) : (
        <p className="mt-1 text-soft">No shifts today.</p>
      )}
    </section>
    {!isReadOnly && empty.length > 0 && (
      <section>
        <h2 className="text-xl font-bold">Needs someone</h2>
        <ShiftList shifts={empty} onOpen={onOpen} withDay />
      </section>
    )}
    <p className="text-sm text-soft">
      {isReadOnly
        ? "Click a shift to see who is on it."
        : "Drag a shift to move it. Click an empty spot to add one."}
    </p>
  </div>
);

export default BoardOverview;
