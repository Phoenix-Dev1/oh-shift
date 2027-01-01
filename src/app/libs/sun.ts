import { Place } from "./places";

const RAD = Math.PI / 180;
const MINUTE = 60_000;
/** The sun's height at sunrise and sunset: its top edge touches the horizon. */
export const HORIZON = -0.833;

/** How high the sun stands, in degrees. Below zero it is under the horizon. */
export const sunHeight = (at: Date, { lat, lon }: Place) => {
  const days = at.getTime() / 86_400_000 - 10957.5; // since noon on Jan 1, 2000
  const anomaly = RAD * (357.5291 + 0.98560028 * days);
  const longitude =
    anomaly + RAD * (1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 282.9372);
  const tilt = RAD * 23.4397;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const ascension = Math.atan2(Math.sin(longitude) * Math.cos(tilt), Math.cos(longitude));
  const hourAngle = RAD * (280.16 + 360.9856235 * days + lon) - ascension;

  return (
    Math.asin(
      Math.sin(lat * RAD) * Math.sin(declination) +
        Math.cos(lat * RAD) * Math.cos(declination) * Math.cos(hourAngle)
    ) / RAD
  );
};

export const isSunUp = (at: Date, place: Place) => sunHeight(at, place) > HORIZON;

/** The clock time some minutes into a day, also on days when the clocks change. */
export const atMinute = (start: Date, minutes: number) => {
  const at = new Date(start);
  at.setHours(start.getHours(), start.getMinutes() + minutes, 0, 0);
  return at;
};

export interface SunEvent {
  rises: boolean;
  /** Minutes after the start of the day that was asked about. */
  minute: number;
  at: Date;
}

/** Every sunrise and sunset in the 24 hours from start. Far north there may be none. */
export const sunEvents = (start: Date, place: Place): SunEvent[] => {
  const STEP = 10;
  const events: SunEvent[] = [];
  let before = sunHeight(start, place) - HORIZON;
  for (let minute = STEP; minute <= 1440; minute += STEP) {
    const after = sunHeight(atMinute(start, minute), place) - HORIZON;
    if (before < 0 !== after < 0) {
      const exact = Math.round(minute - STEP + (STEP * before) / (before - after));
      events.push({ rises: after > 0, minute: exact, at: atMinute(start, exact) });
    }
    before = after;
  }
  return events;
};

/** 0 and 1 are a new moon, 0.5 is a full moon. */
export const moonPhase = (at: Date) => {
  const months = (at.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / MINUTE / 42524.0467;
  return months - Math.floor(months);
};
