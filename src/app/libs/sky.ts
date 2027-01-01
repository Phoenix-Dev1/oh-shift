import { Place } from "./places";
import { atMinute, sunHeight } from "./sun";

// The color of the sky by the sun's height in degrees, for a rising and a setting
// sun. The variables are in globals.css.
const SKY: [height: number, rising: string, setting: string][] = [
  [-18, "night", "night"],
  [-11, "deep", "deep"],
  [-5, "dawn", "dusk"],
  [-0.8, "sunrise", "sunset"],
  [6, "gold", "amber"],
  [15, "cream", "cream"],
  [27, "clear", "clear"],
  [45, "blue", "blue"],
  [80, "noon", "noon"],
];
const STEP = 10;

const colorAt = (height: number, rising: boolean) => {
  const color = (row: (typeof SKY)[number]) => `var(--sky-${rising ? row[1] : row[2]})`;
  const next = SKY.findIndex(([limit]) => height <= limit);
  if (next === 0) return color(SKY[0]);
  if (next === -1) return color(SKY[SKY.length - 1]);
  const [low, high] = [SKY[next - 1], SKY[next]];
  const share = Math.round(((height - low[0]) / (high[0] - low[0])) * 100);
  return `color-mix(in srgb, ${color(high)} ${share}%, ${color(low)})`;
};

/** The sky over a place for the 24 hours from start, from top to bottom. */
export const skyGradient = (start: Date, place: Place, direction = "180deg") => {
  const heights = Array.from({ length: 1440 / STEP + 1 }, (_, i) =>
    sunHeight(atMinute(start, i * STEP), place)
  );
  const stops: string[] = [];
  heights.forEach((height, i) => {
    const before = heights[i - 1] ?? height;
    const after = heights[i + 1] ?? height;
    // Between these moments the color changes evenly, so the browser can fill it in.
    const turns = (height - before) * (after - height) <= 0;
    const passes = SKY.some(([limit]) => before < limit !== height < limit);
    if (turns || passes) {
      const rising = i === 0 ? after > height : height > before;
      stops.push(`${colorAt(height, rising)} ${((i * STEP) / 14.4).toFixed(2)}%`);
    }
  });
  return `linear-gradient(${direction}, ${stops.join(", ")})`;
};
