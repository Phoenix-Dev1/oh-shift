const OBJECT_ID = /^[0-9a-f]{24}$/i;

export const isObjectId = (value: unknown): value is string =>
  typeof value === "string" && OBJECT_ID.test(value);

export const toText = (value: unknown, maxLength = 120): string =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

/** Parses an ISO date from a request. Returns null when it is not a real date. */
export const toDate = (value: unknown): Date | null => {
  if (typeof value !== "string" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const MAX_RANGE_MS = 62 * 24 * 60 * 60 * 1000;

/**
 * Reads `start` and `end` from a query string. The browser works out the period,
 * because only it knows the user's time zone (the server runs in UTC).
 */
export const readPeriod = (
  params: URLSearchParams
): { start: Date; end: Date } | null => {
  const start = toDate(params.get("start"));
  const end = toDate(params.get("end"));
  if (!start || !end || end <= start) return null;
  if (end.getTime() - start.getTime() > MAX_RANGE_MS) return null;
  return { start, end };
};
