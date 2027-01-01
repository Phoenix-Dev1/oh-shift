"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, format, isSameDay, parseISO, startOfDay, startOfToday } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Avatar from "../../../components/Avatar";
import RowsSkeleton from "../../../components/RowsSkeleton";
import SkyBar from "../../../components/SkyBar";
import SkyScene from "../../../components/SkyScene";
import WeekStrip from "../../../calendar/components/ShiftBoard/WeekStrip";
import {
  businessDay,
  count,
  formatHours,
  hoursOf,
  isNightShift,
  shiftsInPeriod,
  shiftTitle,
  timeRange,
} from "../../../libs/shifts";
import { PlaceProvider, usePlace } from "../../../context/PlaceContext";
import { monthPeriod } from "../../../libs/periods";
import { Employee, Shift } from "../../../types";

interface TeamShift extends Omit<Shift, "employees"> {
  assignments: { employee: Employee }[];
}

interface MyShiftsProps {
  firstName: string;
  startHour: number;
}

type State =
  | { status: "loading" | "failed" | "unlinked" }
  | { status: "ready"; me: string; shifts: Shift[] };

const load = async (): Promise<State> => {
  const [mine, team] = await Promise.all([
    fetch("/api/employees/shifts", { cache: "no-store" }),
    fetch("/api/shifts/employee", { cache: "no-store" }),
  ]);
  // The account is not connected to a person on the team yet.
  if (mine.status === 404) return { status: "unlinked" };
  if (!mine.ok || !team.ok) return { status: "failed" };

  const me: string = (await mine.json()).employee.id;
  const teamShifts: TeamShift[] = await team.json();
  const shifts = teamShifts
    .map(({ assignments, ...shift }) => ({
      ...shift,
      employees: assignments.map((assignment) => assignment.employee),
    }))
    .filter((shift) => shift.employees.some((person) => person.id === me));
  return { status: "ready", me, shifts };
};

const ShiftCard = ({ shift, me, startHour }: { shift: Shift; me: string; startHour: number }) => {
  const start = parseISO(shift.startTime);
  const from = start.getHours() + start.getMinutes() / 60;
  const others = shift.employees.filter((person) => person.id !== me);

  return (
    <section className="card mb-4 p-6">
      <h2 className="text-xl font-bold">{shiftTitle(shift)}</h2>
      <p className="mb-4 text-soft">{timeRange(shift)}</p>
      {!shift.allDay && <SkyBar startHour={startHour} day={start} from={from} to={from + hoursOf(shift)} />}
      <h3 className="mt-5 font-semibold">
        {others.length ? "Working with you" : "You are on your own so far"}
      </h3>
      {others.length > 0 && (
        <ul className="mt-3 space-y-3">
          {others.map((person) => (
            <li key={person.id} className="flex items-center gap-3">
              <Avatar name={person.name} />
              <span>
                <span className="block font-semibold leading-tight">{person.name}</span>
                <span className="text-sm text-soft">
                  {person.id === shift.shiftLeadId ? "Shift lead" : person.position || "Staff"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default function MyShifts({ city, ...props }: MyShiftsProps & { city: string | null }) {
  return (
    <PlaceProvider city={city}>
      <MyShiftsContent {...props} />
    </PlaceProvider>
  );
}

function MyShiftsContent({ firstName, startHour }: MyShiftsProps) {
  const place = usePlace();
  const [state, setState] = useState<State>({ status: "loading" });
  const [pickedDay, setPickedDay] = useState<Date | null>(null);

  const refresh = () =>
    load()
      .catch((): State => ({ status: "failed" }))
      .then(setState);

  useEffect(() => {
    refresh();
  }, []);

  const shifts = useMemo(() => (state.status === "ready" ? state.shifts : []), [state]);

  // Opens on the next shift, which is what people come to check.
  const nextDay = useMemo(() => {
    const now = new Date();
    const next = shifts.find((shift) => parseISO(shift.endTime) > now);
    if (!next) return null;
    const start = parseISO(next.startTime);
    return next.allDay ? startOfDay(start) : businessDay(start, startHour);
  }, [shifts, startHour]);

  if (state.status === "loading") {
    return (
      <div className="pt-20">
        <RowsSkeleton />
      </div>
    );
  }

  if (state.status !== "ready") {
    const unlinked = state.status === "unlinked";
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold">
          {unlinked ? "Your shifts are not connected yet" : "Your shifts could not be loaded"}
        </h1>
        <p className="mt-2 text-soft">
          {unlinked
            ? "Ask your manager to pick your account under Team, Logins."
            : "Check your connection and try again."}
        </p>
        {!unlinked && (
          <button onClick={refresh} className="btn-main mt-5">
            Try again
          </button>
        )}
      </div>
    );
  }

  const day = pickedDay ?? nextDay ?? startOfToday();
  const onDay = shiftsInPeriod(shifts, { start: day, end: addDays(day, 1) }, startHour);
  const first = onDay[0];
  const night = first ? isNightShift(first, place) : false;
  const month = shiftsInPeriod(shifts, monthPeriod(day), startHour);
  const hours = month.reduce((sum, shift) => sum + hoursOf(shift), 0);

  return (
    <div className="mx-auto max-w-2xl">
      <section
        className={`relative min-h-[250px] overflow-hidden rounded-[28px] p-6 sm:p-8 ${
          night ? "text-white" : "text-midnight"
        }`}
      >
        <SkyScene night={night} />
        <div className="relative max-w-[65%]" aria-live="polite">
          <p className="font-semibold">{firstName ? `Hi, ${firstName}` : "Hi"}</p>
          <h1 className="mt-3 break-words text-[34px] font-bold leading-[1.08] tracking-tight sm:text-[42px]">
            {!first
              ? `You are off ${isSameDay(day, startOfToday()) ? "today" : `on ${format(day, "EEEE")}`}`
              : first.allDay
                ? `${shiftTitle(first)}, all day`
                : `${shiftTitle(first)}, ${format(parseISO(first.startTime), "HH:mm")}`}
          </h1>
          {first && (
            <p className="mt-2 text-[17px]">
              {format(day, "EEEE, MMM d")}
              {!first.allDay &&
                `, until ${format(parseISO(first.endTime), "HH:mm")} (${formatHours(hoursOf(first))})`}
            </p>
          )}
        </div>
      </section>

      <div className="my-4 flex items-center">
        <button onClick={() => setPickedDay(addDays(day, -7))} className="icon-btn" aria-label="Previous week">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <WeekStrip date={day} shifts={shifts} startHour={startHour} onPick={setPickedDay} />
        </div>
        <button onClick={() => setPickedDay(addDays(day, 7))} className="icon-btn" aria-label="Next week">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {onDay.map((shift) => (
        <ShiftCard key={shift.id} shift={shift} me={state.me} startHour={startHour} />
      ))}

      <p className="card p-6 text-soft">
        <strong className="text-lg text-ink">{format(day, "MMMM")}:</strong>{" "}
        {count(month.length, "shift")}, {formatHours(hours)}
      </p>
    </div>
  );
}
