import { skyGradient } from "../../../libs/sky";
import { HOUR_HEIGHT } from "../../libs/calendarUtils";

const ShiftBoardSkeleton = () => (
  <div role="status" className="mx-auto max-w-[1480px] px-4 py-4 sm:px-8">
    <span className="sr-only">Loading the schedule</span>
    <div className="mb-8 h-12 w-64 animate-pulse rounded-xl bg-line" />
    <div
      className="animate-pulse rounded-[20px] opacity-60"
      style={{ height: 24 * HOUR_HEIGHT, background: skyGradient(7) }}
    />
  </div>
);

export default ShiftBoardSkeleton;
