import { redirect } from "next/navigation";
import getCurrentUser from "../../actions/getCurrentUser";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/signout");
  if (user.role !== "MANAGER") redirect("/dashboard/employee");
  return children;
}
