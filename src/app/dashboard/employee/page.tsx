import { redirect } from "next/navigation";
import getCurrentUser from "../../actions/getCurrentUser";
import getWorkplace from "../../actions/getWorkplace";
import MyShifts from "./components/MyShifts";

export default async function MyShiftsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/signout");
  if (user.role !== "EMPLOYEE") redirect("/dashboard/manager");

  return (
    <MyShifts
      firstName={user.name?.trim().split(/\s+/)[0] ?? ""}
      city={await getWorkplace(user)}
      startHour={user.businessDayStartHour ?? 7}
    />
  );
}
