// src/actions/getEmployeeAssignments.ts

export interface EmployeeAssignment {
  id: string;
  employeeId: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

export const getEmployeeAssignments = async (): Promise<EmployeeAssignment[]> => {
  const response = await fetch("/api/manager/employeeAssignments", { cache: "no-store" });
  if (!response.ok) throw new Error(`Error: ${response.status}`);
  return response.json();
};
