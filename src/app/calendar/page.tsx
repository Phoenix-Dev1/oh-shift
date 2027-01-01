import ShiftBoardManager from "./components/ShiftBoard/ShiftBoardManager";
import { redirect } from "next/navigation";
import getCurrentUser from "../actions/getCurrentUser";

export default async function ShiftsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/signout");

  if (user.role !== "MANAGER" && !user.employeeManagerId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6">
        <div className="max-w-3xl text-center bg-white dark:bg-slate-900 p-8 rounded-lg shadow-lg">
          <h1 className="text-3xl sm:text-4xl font-bold text-indigo-600 dark:text-indigo-400">
            Welcome to Oh-Shift!
          </h1>
          <p className="mt-4 text-lg text-slate-500 dark:text-slate-400">
            You’re all set! However, before you can start using the platform,
            your manager needs to add you to their scheduling system.
          </p>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Oh-Shift helps streamline scheduling, allowing managers to create
            and assign shifts efficiently. Once added, you will be able to view
            your upcoming shifts, check your work schedule, and stay up-to-date!
          </p>
          <div className="mt-6">
            <span className="block text-lg font-semibold text-slate-900 dark:text-white">
              What to do next?
            </span>
            <ul className="mt-3 space-y-2 text-slate-500 dark:text-slate-400 text-sm sm:text-base">
              <li>✅ Contact your manager to get assigned.</li>
              <li>✅ Once assigned, your weekly schedule will appear here.</li>
              <li>
                ✅ Enjoy a better, faster, and smarter scheduling experience.
              </li>
            </ul>
          </div>
          <div className="mt-6">
            <p className="text-slate-500 dark:text-slate-400">
              Need help? Visit our{" "}
              <a
                href="https://barkaziro.co.il/"
                className="text-indigo-600 dark:text-indigo-400 font-semibold"
              >
                Help Center
              </a>{" "}
              or talk to your manager.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen dark:bg-slate-950 dark:text-slate-100">
      <div className="flex-1 p-2">
        <ShiftBoardManager role={user.role} />
      </div>
    </div>
  );
}
