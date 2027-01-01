import DashboardSkeleton from "./manager/components/DashboardSkeleton";

// Stays inside the dashboard, so the sidebar doesn't disappear between pages.
export default function DashboardLoading() {
  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardSkeleton />
    </div>
  );
}
