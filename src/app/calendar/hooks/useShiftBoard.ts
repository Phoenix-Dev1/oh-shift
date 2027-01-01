"use client";

import { useState, useEffect } from "react";
import { subDays, subWeeks, subMonths, addDays, addWeeks, addMonths } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createShift, updateShift, deleteShiftAction } from "../../actions/shiftActions";
import { getUserSettings } from "../../actions/userSettingsActions";
import { getEmployees } from "../../actions/getEmployees";
import { Shift, Employee, Role } from "../../types";
import { toast } from "sonner";
import useIsMobile from "../../hooks/useIsMobile";

export type ViewMode = "month" | "week" | "day";

interface ShiftResponse extends Omit<Shift, "employees"> {
  assignments?: { employee: Employee }[];
}

const SHIFTS_KEY = ["shifts"];

// The board is edited from other pages too (employees, settings), so it shows what
// it has at once and refreshes whenever it opens or the tab gets focus again.
const LIVE = { staleTime: 0, refetchOnWindowFocus: true } as const;

export const useShiftBoard = (role: Role) => {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const isManager = role === "MANAGER";

  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    setViewMode(isMobile ? "day" : "week");
  }, [isMobile]);

  const shiftsQuery = useQuery({
    queryKey: SHIFTS_KEY,
    ...LIVE,
    queryFn: async (): Promise<Shift[]> => {
      const response = await fetch(
        isManager ? "/api/shifts/manager" : "/api/shifts/employee",
        { cache: "no-store" }
      );
      if (!response.ok) throw new Error("Could not load shifts");
      const data: ShiftResponse[] = await response.json();
      return data.map(({ assignments = [], ...shift }) => ({
        ...shift,
        employees: assignments.map((assignment) => assignment.employee),
      }));
    },
  });

  const employeesQuery = useQuery({
    queryKey: ["employees"],
    ...LIVE,
    enabled: isManager,
    queryFn: async () => (await getEmployees()) as Employee[],
  });

  const settingsQuery = useQuery({
    queryKey: ["userSettings"],
    ...LIVE,
    queryFn: () => getUserSettings(),
  });

  const employees = employeesQuery.data ?? [];

  const step = (direction: 1 | -1) =>
    setCurrentDate((prev) => {
      if (viewMode === "day") return direction === 1 ? addDays(prev, 1) : subDays(prev, 1);
      if (viewMode === "week") return direction === 1 ? addWeeks(prev, 1) : subWeeks(prev, 1);
      return direction === 1 ? addMonths(prev, 1) : subMonths(prev, 1);
    });

  const refreshShifts = () =>
    queryClient.invalidateQueries({ queryKey: SHIFTS_KEY });

  const createMutation = useMutation({
    mutationFn: createShift,
    onSuccess: async () => {
      await refreshShifts();
      toast.success("Shift created");
    },
    onError: () => toast.error("Could not create the shift. Try again."),
  });

  const updateMutation = useMutation({
    mutationFn: updateShift,
    // Show the change right away, and put the old version back if saving fails.
    onMutate: async ({ employees: employeeIds, ...changes }) => {
      await queryClient.cancelQueries({ queryKey: SHIFTS_KEY });
      const previousShifts = queryClient.getQueryData<Shift[]>(SHIFTS_KEY);
      queryClient.setQueryData<Shift[]>(SHIFTS_KEY, (old) =>
        old?.map((shift) => {
          if (shift.id !== changes.id) return shift;
          const known = [...employees, ...shift.employees];
          return {
            ...shift,
            ...changes,
            title: changes.title ?? null,
            employees: employeeIds
              .map((id) => known.find((employee) => employee.id === id))
              .filter((employee): employee is Employee => !!employee),
          };
        })
      );
      return { previousShifts };
    },
    onError: (_error, _shift, context) => {
      if (context?.previousShifts) {
        queryClient.setQueryData(SHIFTS_KEY, context.previousShifts);
      }
      toast.error("Could not save the change. The shift was put back.");
    },
    onSuccess: () => toast.success("Shift updated"),
    onSettled: refreshShifts,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShiftAction,
    onSuccess: async () => {
      await refreshShifts();
      toast.success("Shift deleted");
    },
    onError: () => toast.error("Could not delete the shift. Try again."),
  });

  const queries = [shiftsQuery, settingsQuery, ...(isManager ? [employeesQuery] : [])];

  return {
    shifts: shiftsQuery.data ?? [],
    employees,
    isLoading: queries.some((query) => query.isPending),
    // Only when there is nothing to show. A failed refresh keeps the last good data.
    isError: queries.some((query) => query.isError && query.data === undefined),
    retry: () => queries.forEach((query) => query.isError && query.refetch()),
    viewMode,
    setViewMode,
    currentDate,
    setCurrentDate,
    handleToday: () => setCurrentDate(new Date()),
    handlePrevious: () => step(-1),
    handleNext: () => step(1),
    businessDayStartHour: settingsQuery.data?.businessDayStartHour ?? 7,
    city: settingsQuery.data?.city,
    isMobile,
    isReadOnly: !isManager,
    createShift: createMutation.mutateAsync,
    updateShift: updateMutation.mutateAsync,
    deleteShift: deleteMutation.mutateAsync,
    isSaving: createMutation.isPending || updateMutation.isPending,
  };
};
