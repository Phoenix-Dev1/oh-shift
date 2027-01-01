import {
  addDays,
  addMonths,
  addWeeks,
  format,
  max,
  min,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export interface Period {
  start: Date;
  /** Exclusive: the first moment after the period. */
  end: Date;
}

export const monthPeriod = (date: Date): Period => {
  const start = startOfMonth(date);
  return { start, end: addMonths(start, 1) };
};

export const weekPeriod = (date: Date): Period => {
  const start = startOfWeek(date, { weekStartsOn: 0 });
  return { start, end: addWeeks(start, 1) };
};

/** The Sunday-to-Saturday weeks that touch a month, cut to the month's edges. */
export const weeksOfMonth = (date: Date): Period[] => {
  const month = monthPeriod(date);
  const weeks: Period[] = [];
  for (
    let start = weekPeriod(month.start).start;
    start < month.end;
    start = addWeeks(start, 1)
  ) {
    weeks.push({
      start: max([start, month.start]),
      end: min([addWeeks(start, 1), month.end]),
    });
  }
  return weeks;
};

export const periodLabel = ({ start, end }: Period) =>
  `${format(start, "MMM d")} - ${format(addDays(end, -1), "MMM d")}`;

export const periodQuery = ({ start, end }: Period) =>
  new URLSearchParams({
    start: start.toISOString(),
    end: end.toISOString(),
  }).toString();
