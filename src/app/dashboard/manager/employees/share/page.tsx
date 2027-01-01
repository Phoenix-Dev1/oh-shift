"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Employee } from "../../../../types/index";
import Avatar from "../../../../components/Avatar";
import RowsSkeleton from "../../../../components/RowsSkeleton";
import { Search } from "lucide-react";

export default function CalendarSharePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Everyone connected to this manager, plus an exact match for a full email address.
  const fetchEmployees = useCallback(async (email: string) => {
    try {
      const response = await fetch(`/api/users?${new URLSearchParams({ email })}`);
      if (!response.ok) throw new Error();
      setEmployees(await response.json());
    } catch {
      toast.error("Could not load people. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const searchedEmail = searchTerm.includes("@") ? searchTerm.trim() : "";

  // Add to my team
  const assignManager = async (employeeId: string) => {
    try {
      const response = await fetch("/api/users/assignManager", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId }),
      });

      if (response.ok) {
        toast.success("Added to your team");
        fetchEmployees(searchedEmail); // Refresh the list
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Could not add them. Try again.");
      }
    } catch {
      toast.error("Could not add them. Try again.");
    }
  };

  // Remove from my team
  const unassignManager = async (employeeId: string) => {
    try {
      const response = await fetch("/api/users/unassignManager", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId }),
      });

      if (response.ok) {
        toast.success("Removed from your team");
        fetchEmployees(searchedEmail); // Refresh the list
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Could not remove them. Try again.");
      }
    } catch {
      toast.error("Could not remove them. Try again.");
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchEmployees(searchedEmail), searchedEmail ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchEmployees, searchedEmail]);

  // Filter employees based on search term (by email)
  const filteredEmployees = employees.filter(
    (employee) =>
      employee.email?.toLowerCase().includes(searchTerm.trim().toLowerCase()) ?? false
  );

  return (
    <>
      <p className="mb-4 max-w-prose text-soft">
        People you add here see your schedule when they sign in. Search for the email address they
        signed up with.
      </p>
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-soft" />
        <input
          type="search"
          aria-label="Their full email address"
          placeholder="Their full email address"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="field pl-10"
        />
      </div>

      {loading ? (
        <RowsSkeleton />
      ) : filteredEmployees.length === 0 ? (
        <p className="card p-10 text-center text-soft">
          {searchTerm
            ? "No one found. Type the full address. People who already have a manager don't show up."
            : "You haven't shared your schedule with anyone yet."}
        </p>
      ) : (
        <ul className="card divide-y divide-line">
          {filteredEmployees.map((employee) => {
            const shared = !!employee.employeeManagerId;
            return (
              <li key={employee.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
                <Avatar name={employee.name || employee.email || "?"} />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="break-words font-semibold">{employee.name}</p>
                  <p className="break-all text-sm text-soft">{employee.email}</p>
                </div>
                <button
                  onClick={() => (shared ? unassignManager : assignManager)(employee.id)}
                  className={shared ? "btn-quiet" : "btn-main"}
                >
                  {shared ? "Stop sharing" : "Share with them"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
