import { skyGradient } from "../libs/sky";

interface SkyBarProps {
  startHour: number;
  /** Hours since midnight. The end may go past 24. Left out: no shift on the bar. */
  from?: number;
  to?: number;
}

const hourLabel = (hour: number) => `${String(hour % 24).padStart(2, "0")}:00`;

/** One business day from left to right, with the shift marked on it. */
const SkyBar = ({ startHour, from, to }: SkyBarProps) => {
  const left = from === undefined ? 0 : (from - startHour + 24) % 24;
  const width = from === undefined || to === undefined ? 0 : Math.min(to - from, 24 - left);

  return (
    <div>
      <div
        className="relative h-12 overflow-hidden rounded-xl"
        style={{ background: skyGradient(startHour, "90deg") }}
      >
        {width > 0 && (
          <div
            className="absolute inset-y-1.5 rounded-lg border-2 border-white bg-ember transition-[left,width] duration-300"
            style={{ left: `${(left / 24) * 100}%`, width: `${(width / 24) * 100}%` }}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[13px] text-soft" aria-hidden="true">
        {[0, 8, 16, 24].map((offset) => (
          <span key={offset}>{hourLabel(startHour + offset)}</span>
        ))}
      </div>
    </div>
  );
};

export default SkyBar;
