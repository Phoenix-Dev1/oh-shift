// The color of the sky at an hour of the day. The variables are in globals.css.
const SKY: [hour: number, color: string][] = [
  [0, "night"],
  [5, "evening"],
  [6.5, "dawn"],
  [9, "morning"],
  [12.5, "noon"],
  [16, "afternoon"],
  [18.5, "sunset"],
  [20.5, "dusk"],
  [22.5, "evening"],
];

/** 24 hours of sky, beginning at the hour the business day starts. */
export const skyGradient = (startHour: number, direction = "180deg") => {
  // A day before and a day after as well, so both ends blend into the right color.
  const stops = [-24, 0, 24]
    .flatMap((shift) =>
      SKY.map(([hour, color]) => [hour - startHour + shift, color] as const)
    )
    .filter(([hour]) => hour > -8 && hour < 32)
    .map(([hour, color]) => `var(--sky-${color}) ${((hour / 24) * 100).toFixed(2)}%`);
  return `linear-gradient(${direction}, ${stops.join(", ")})`;
};
