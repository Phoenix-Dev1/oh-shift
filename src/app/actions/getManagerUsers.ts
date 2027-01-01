// src\app\actions\getManagerUsers.ts

export interface ManagerUser {
  id: string;
  email: string;
  name?: string;
}

export const getManagerUsers = async (): Promise<ManagerUser[]> => {
  const response = await fetch("/api/manager/users", { cache: "no-store" });
  if (!response.ok) throw new Error(`Error: ${response.status}`);
  return response.json();
};
