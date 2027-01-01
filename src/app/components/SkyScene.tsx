interface SkySceneProps {
  night: boolean;
  className?: string;
}

/** Sun or moon over a hill. Fills its parent, which has to be positioned. */
const SkyScene = ({ night, className = "" }: SkySceneProps) => (
  <div aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
    <div
      className="absolute inset-0"
      style={{
        background: night
          ? "linear-gradient(180deg,#171A3D,#4A4FA3 65%,#C98A9A 95%)"
          : "linear-gradient(180deg,#BFE0FF,#FFE9BF 55%,#FFC79C 95%)",
      }}
    />
    {night &&
      [
        [7, 7], [24, 4], [43, 8], [59, 5], [68, 30], [74, 8], [84, 50], [95, 40],
      ].map(([left, top]) => (
        <span
          key={left}
          className="absolute h-1 w-1 rounded-full bg-white/80"
          style={{ left: `${left}%`, top: `${top}%` }}
        />
      ))}
    <div
      className={`absolute right-[8%] h-[88px] w-[88px] rounded-full ${
        night ? "top-[12%] bg-[#FFF3D6]" : "top-[34%] bg-ember"
      }`}
    />
    <svg viewBox="0 0 390 100" preserveAspectRatio="none" className="absolute bottom-0 h-1/3 w-full">
      <path
        d="M0 50C60 12 118 20 172 42s130 22 218-26v84H0z"
        fill={night ? "#2B2F6E" : "#F0A36E"}
      />
    </svg>
  </div>
);

export default SkyScene;
