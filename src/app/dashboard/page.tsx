import { redirect } from "next/navigation";
import getCurrentUser from "../actions/getCurrentUser";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/signout");
  redirect(user.role === "MANAGER" ? "/dashboard/manager" : "/dashboard/employee");
}
