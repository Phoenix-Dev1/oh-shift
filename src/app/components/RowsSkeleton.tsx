const RowsSkeleton = () => (
  <div role="status" className="animate-pulse space-y-3">
    <span className="sr-only">Loading</span>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="h-16 rounded-[20px] bg-line opacity-60" />
    ))}
  </div>
);

export default RowsSkeleton;
