import ShiftBoardManager from "./components/ShiftBoard/ShiftBoardManager";
import { redirect } from "next/navigation";
import getCurrentUser from "../actions/getCurrentUser";

export default async function ShiftsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/signout");

  if (user.role !== "MANAGER" && !user.employeeManagerId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-8">
        <h1 className="text-[42px] font-bold leading-tight tracking-tight">Welcome to Oh-Shift</h1>
        <p className="mt-4 text-lg text-soft">
          Your account is ready. Ask your manager to add you with this email address, and your
          shifts appear here.
        </p>
        <p className="mt-6 inline-block rounded-xl bg-pick px-4 py-3 font-semibold">{user.email}</p>
      </div>
    );
  }

  return <ShiftBoardManager role={user.role} />;
}
