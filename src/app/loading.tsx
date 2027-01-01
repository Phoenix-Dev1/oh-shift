export default function Loading() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <svg width="56" height="56" viewBox="0 0 30 30" className="animate-spin" aria-hidden="true">
        <path d="M1 15a14 14 0 0 1 28 0z" fill="#F2622E" />
        <path d="M1 15a14 14 0 0 0 28 0z" fill="#4A4FA3" />
      </svg>
      <span className="sr-only">Loading</span>
    </div>
  );
}
