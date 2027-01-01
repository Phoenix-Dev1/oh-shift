import "server-only";
import prisma from "../libs/prismadb";

/** The city someone works in: their own setting, or their manager's for an employee. */
const getWorkplace = async (user: { role: string; city: string | null; employeeManagerId: string | null }) => {
  if (user.role === "MANAGER" || !user.employeeManagerId) return user.city;
  const manager = await prisma.user.findUnique({
    where: { id: user.employeeManagerId },
    select: { city: true },
  });
  return manager?.city ?? null;
};

export default getWorkplace;
