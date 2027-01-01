"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { getEmployees } from "../../../../actions/getEmployees";
import { getManagerUsers } from "../../../../actions/getManagerUsers";
import { getEmployeeAssignments } from "../../../../actions/getEmployeeAssignments";
import Avatar from "../../../../components/Avatar";
import RowsSkeleton from "../../../../components/RowsSkeleton";

interface Logins {
  employees: { id: string; name: string }[];
  users: { id: string; email: string }[];
  /** The account of each employee id */
  linked: Map<string, { id: string; email: string }>;
}

const send = async (path: string, method: string, body: object) => {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error();
};

export default function LoginsPage() {
  const [logins, setLogins] = useState<Logins | null>(null);
  const [failed, setFailed] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [employees, users, assignments] = await Promise.all([
        getEmployees(),
        getManagerUsers(),
        getEmployeeAssignments(),
      ]);
      setLogins({
        employees,
        users,
        linked: new Map(assignments.map((a) => [a.employeeId, a.user])),
      });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeLogin = async (employeeId: string, userId: string) => {
    setSavingId(employeeId);
    try {
      if (logins?.linked.has(employeeId)) {
        await send("/api/manager/unassignEmployeeUser", "DELETE", { employeeId });
      }
      if (userId) {
        await send("/api/manager/assignEmployeeUser", "POST", { employeeId, userId });
      }
      toast.success("Login saved");
    } catch {
      toast.error("Could not save the login. Try again.");
    }
    // Also after a failure: an old link may be gone while the new one was not made.
    await load();
    setSavingId(null);
  };

  if (failed && !logins) {
    return (
      <div className="card p-10 text-center">
        <p className="text-soft">The logins could not be loaded.</p>
        <button onClick={load} className="btn-main mt-4">
          Try again
        </button>
      </div>
    );
  }
  if (!logins) return <RowsSkeleton />;

  const { employees, users, linked } = logins;
  const taken = new Set([...linked.values()].map((user) => user.id));

  return (
    <>
      <p className="mb-4 max-w-prose text-soft">
        Pick which account belongs to whom, so each person sees their own shifts. Accounts appear
        here after you share the schedule with them.
      </p>
      {employees.length === 0 ? (
        <p className="card p-10 text-center text-soft">Add people to your team first.</p>
      ) : (
        <ul className="card divide-y divide-line">
          {employees.map(({ id, name }) => {
            const current = linked.get(id);
            // A linked account stays in the list after its sharing was stopped.
            const options =
              current && !users.some((user) => user.id === current.id) ? [...users, current] : users;
            return (
              <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
                <Avatar name={name} />
                <span className="min-w-0 flex-1 basis-40 break-words font-semibold">{name}</span>
                <select
                  aria-label={`Login for ${name}`}
                  value={current?.id ?? ""}
                  disabled={savingId !== null}
                  onChange={(e) => changeLogin(id, e.target.value)}
                  className="field sm:w-72"
                >
                  <option value="">No login</option>
                  {options.map((user) => (
                    <option key={user.id} value={user.id} disabled={taken.has(user.id) && user.id !== current?.id}>
                      {user.email}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
