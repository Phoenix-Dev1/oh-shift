"use client";

import React, { useState, useEffect, useMemo } from "react";
import { format, isValid, parseISO } from "date-fns";
import { monthPeriod, periodLabel, periodQuery, weekPeriod, weeksOfMonth } from "../../../libs/periods";
import { toast } from "sonner";
import Avatar from "../../../components/Avatar";
import RowsSkeleton from "../../../components/RowsSkeleton";
import { count, formatHours } from "../../../libs/shifts";

interface EmployeeAggregate {
  id: string;
  name: string;
  shiftCount: number;
  totalHours: number;
}

const PERIODS = [
  { type: "month", label: "Month" },
  { type: "specificWeek", label: "Week" },
  { type: "currentWeek", label: "This week" },
] as const;

export default function TeamHours() {
  const [periodType, setPeriodType] = useState<(typeof PERIODS)[number]["type"]>("month");
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [employeeData, setEmployeeData] = useState<EmployeeAggregate[] | null>(null);
  const [loading, setLoading] = useState(true);

  // The month field is empty while someone is typing in it, so fall back to today.
  const weeks = useMemo(() => {
    const month = parseISO(selectedMonth);
    return weeksOfMonth(isValid(month) ? month : new Date());
  }, [selectedMonth]);

  useEffect(() => {
    const controller = new AbortController();
    const month = weeks[0].start;
    const period =
      periodType === "month"
        ? monthPeriod(month)
        : periodType === "currentWeek"
          ? weekPeriod(new Date())
          : weeks[Math.min(selectedWeek, weeks.length - 1)];

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/employees/dashboard?${periodQuery(period)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        setEmployeeData(await res.json());
      } catch {
        if (controller.signal.aborted) return;
        toast.error("Could not load the numbers. Try again.");
        setEmployeeData((current) => current ?? []);
      }
      setLoading(false);
    };
    load();
    // A newer choice cancels this request, so an old answer can't overwrite it.
    return () => controller.abort();
  }, [periodType, weeks, selectedWeek]);

  if (!employeeData) return <RowsSkeleton />;

  const total = employeeData.reduce((sum, person) => sum + person.totalHours, 0);
  const most = Math.max(...employeeData.map((person) => person.totalHours), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="segments" role="group" aria-label="Period">
          {PERIODS.map(({ type, label }) => (
            <button
              key={type}
              onClick={() => setPeriodType(type)}
              aria-pressed={periodType === type}
              className="segment"
            >
              {label}
            </button>
          ))}
        </div>
        {periodType !== "currentWeek" && (
          <input
            type="month"
            aria-label="Month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="field w-auto"
          />
        )}
        {periodType === "specificWeek" && (
          <select
            aria-label="Week"
            value={Math.min(selectedWeek, weeks.length - 1)}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            className="field w-auto"
          >
            {weeks.map((week, index) => (
              <option key={index} value={index}>
                {periodLabel(week)}
              </option>
            ))}
          </select>
        )}
        <p className="ml-auto text-lg">
          <strong className="text-[32px] font-bold leading-none">{formatHours(total)}</strong> in total
        </p>
      </div>

      <div aria-busy={loading} className={`card transition-opacity ${loading ? "opacity-60" : ""}`}>
        {employeeData.length === 0 ? (
          <p className="p-10 text-center text-soft">Add people on the Team page to see their hours.</p>
        ) : (
          <table className="w-full text-left">
            <caption className="sr-only">Hours and shifts for each person</caption>
            <thead className="sr-only">
              <tr>
                <th>Name</th>
                <th>Shifts and hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {employeeData.map((person) => (
                <tr key={person.id}>
                  <th scope="row" className="w-2/5 px-4 py-3 font-semibold sm:px-6">
                    <span className="flex items-center gap-3">
                      <Avatar name={person.name} />
                      <span className="min-w-0 break-words">{person.name}</span>
                    </span>
                  </th>
                  <td className="py-3 pr-4 sm:pr-6">
                    <span className="flex justify-between gap-2">
                      <span className="text-soft">{count(person.shiftCount, "shift")}</span>{" "}
                      <strong className="font-semibold">{formatHours(person.totalHours)}</strong>
                    </span>
                    <span aria-hidden="true" className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-pick">
                      <span
                        className="block h-full rounded-full bg-ember transition-[width] duration-500"
                        style={{ width: `${(person.totalHours / most) * 100}%` }}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
