import { HOUR_HEIGHT } from "../../libs/calendarUtils";

// The real sky needs the browser's clock. This one only holds its place.
const SKY =
  "linear-gradient(var(--sky-gold), var(--sky-clear) 20%, var(--sky-blue) 35%, var(--sky-sunset) 50%, var(--sky-deep) 60%, var(--sky-night))";

const ShiftBoardSkeleton = () => (
  <div role="status" className="mx-auto max-w-[1480px] px-4 py-4 sm:px-8">
    <span className="sr-only">Loading the schedule</span>
    <div className="mb-8 h-12 w-64 animate-pulse rounded-xl bg-line" />
    <div
      className="animate-pulse rounded-[20px] opacity-60"
      style={{ height: 24 * HOUR_HEIGHT, background: SKY }}
    />
  </div>
);

export default ShiftBoardSkeleton;
