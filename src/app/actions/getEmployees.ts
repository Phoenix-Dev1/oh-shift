// src/actions/getEmployees.ts

interface Employee {
  id: string;
  name: string;
  phone?: string;
  email?: string | null;
  position?: string;
  employeeManagerId: string | null;
  shiftCount?: number;
}

/** Throws when the list can't be loaded, so an outage never looks like an empty team. */
export const getEmployees = async (): Promise<Employee[]> => {
  const response = await fetch("/api/employees", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load employees");
  return response.json();
};
