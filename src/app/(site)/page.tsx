import AuthForm from "./components/AuthForm";
import Logo from "../components/Logo";
import SkyScene from "../components/SkyScene";
import ThemeToggle from "../components/ThemeToggle";

const SHIFTS = [
  { title: "Opening", time: "07:00 to 13:00", look: "bg-white text-midnight", place: "left-[10%] top-[16%]" },
  { title: "Delivery", time: "12:00 to 18:00", look: "bg-white text-midnight", place: "left-[38%] top-[32%]" },
  { title: "Late bar", time: "18:00 to 02:00", look: "bg-night text-white", place: "left-[16%] top-[50%]" },
];

const Scene = ({ night }: { night: boolean }) => (
  <>
    <SkyScene night={night} />
    {SHIFTS.map(({ title, time, look, place }) => (
      <div
        key={title}
        aria-hidden="true"
        className={`absolute w-44 rounded-2xl border border-white/40 px-4 pb-9 pt-3 shadow-lg ${look} ${place}`}
      >
        <p className="font-semibold">{title}</p>
        <p className="text-sm">{time}</p>
      </div>
    ))}
    <p
      className={`absolute bottom-10 left-10 right-10 text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.05] tracking-tight ${
        night ? "text-white" : "text-midnight"
      }`}
    >
      Plan every shift, from sunrise to close.
    </p>
  </>
);

export default function Home() {
  return (
    <div className="mx-auto grid max-w-[1480px] lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col px-4 py-4 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <AuthForm />
        </div>
      </div>

      {/* Day in the light theme, night in the dark one. */}
      <div className="relative m-4 hidden overflow-hidden rounded-[28px] lg:block">
        <div className="contents dark:hidden">
          <Scene night={false} />
        </div>
        <div className="hidden dark:contents">
          <Scene night />
        </div>
      </div>
    </div>
  );
}
