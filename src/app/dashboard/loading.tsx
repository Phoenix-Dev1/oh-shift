import RowsSkeleton from "../components/RowsSkeleton";

// Same place as the page that follows, so nothing jumps when it arrives.
export default function DashboardLoading() {
  return (
    <div className="pt-20">
      <RowsSkeleton />
    </div>
  );
}
