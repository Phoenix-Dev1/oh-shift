import { addDays, addHours, differenceInMinutes, format, parseISO, startOfDay } from "date-fns";
import { Shift } from "../types";
import { Period } from "./periods";
import { Place } from "./places";
import { isSunUp } from "./sun";

type Times = Pick<Shift, "startTime" | "endTime" | "allDay">;

export const shiftTitle = (shift: { title?: string | null }) => shift.title || "Shift";

export const timeRange = ({ startTime, endTime, allDay }: Times) =>
  allDay
    ? "All day"
    : `${format(parseISO(startTime), "HH:mm")} to ${format(parseISO(endTime), "HH:mm")}`;

/**
 * Shifts that start in the dark are drawn dark on the board. A shift that starts
 * within an hour before sunrise counts as a day shift.
 */
export const isNightShift = ({ startTime, allDay }: Times, place: Place) => {
  const start = parseISO(startTime);
  return !allDay && !isSunUp(start, place) && !isSunUp(addHours(start, 1), place);
};

/** Shifts that start inside the period, where each day begins at startHour. */
export const shiftsInPeriod = (shifts: Shift[], { start, end }: Period, startHour: number) =>
  shifts.filter((shift) => {
    const offset = shift.allDay ? 0 : startHour;
    const at = parseISO(shift.startTime);
    return at >= addHours(start, offset) && at < addHours(end, offset);
  });

/** The business day a moment belongs to: 01:00 is still the evening before. */
export const businessDay = (date: Date, startHour: number) =>
  date.getHours() < startHour ? addDays(startOfDay(date), -1) : startOfDay(date);

export const hoursOf = ({ startTime, endTime }: Times) =>
  differenceInMinutes(parseISO(endTime), parseISO(startTime), { roundingMethod: "round" }) / 60;

export const formatHours = (hours: number) => `${Number(hours.toFixed(1))} h`;

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
