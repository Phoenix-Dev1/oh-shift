"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { addDays, addHours, startOfDay } from "date-fns";
import { useShiftBoard } from "../../hooks/useShiftBoard";
import ShiftBoardHeader from "./ShiftBoardHeader";
import ShiftBoardCalendar from "./ShiftBoardCalendar";
import ShiftBoardSkeleton from "./ShiftBoardSkeleton";
import ShiftEditor, { ShiftFormData } from "./ShiftEditor";
import BoardOverview from "./BoardOverview";
import WeekStrip from "./WeekStrip";
import Dialog from "../../../components/Dialog";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { PlaceProvider } from "../../../context/PlaceContext";
import useIsMobile from "../../../hooks/useIsMobile";
import { businessDay, count, shiftsInPeriod } from "../../../libs/shifts";
import { monthPeriod, weekPeriod } from "../../../libs/periods";
import { Role, Shift } from "../../../types";

const toInput = (shift: Shift) => ({
  startTime: shift.startTime,
  endTime: shift.endTime,
  allDay: shift.allDay,
  employees: shift.employees.map((employee) => employee.id),
  title: shift.title,
  shiftLeadId: shift.shiftLeadId,
});

const ShiftBoardManager = ({ role }: { role: Role }) => {
  const {
    shifts,
    employees,
    isLoading,
    isError,
    retry,
    updateShift,
    createShift,
    deleteShift,
    isSaving,
    viewMode,
    setViewMode,
    currentDate,
    setCurrentDate,
    businessDayStartHour,
    city,
    handleToday,
    handlePrevious,
    handleNext,
    isMobile,
    isReadOnly,
  } = useShiftBoard(role);

  // Beside the board when there is room for it, in a dialog when there isn't.
  const isDocked = !useIsMobile(1280);

  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  // Where the person wants to go while the open shift has unsaved changes.
  const [leaveTo, setLeaveTo] = useState<{ shift: Shift | null } | null>(null);
  const [shiftToDelete, setShiftToDelete] = useState<Shift | null>(null);
  // A dragged or resized shift waiting for confirmation. The board already shows it
  // in its new place, and cancelling puts it back.
  const [pendingShift, setPendingShift] = useState<Shift | null>(null);
  const [isConfirmingMove, setIsConfirmingMove] = useState(false);

  const visibleShifts = useMemo(
    () =>
      pendingShift
        ? shifts.map((s) => (s.id === pendingShift.id ? pendingShift : s))
        : shifts,
    [shifts, pendingShift]
  );

  if (isError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-2xl font-bold">The schedule could not be loaded</h1>
        <p className="text-soft">Your shifts are safe. Check your connection and try again.</p>
        <button onClick={retry} className="btn-main mt-3">
          Try again
        </button>
      </div>
    );
  }

  if (isLoading) return <ShiftBoardSkeleton />;

  const goTo = (shift: Shift | null) => {
    setSelectedShift(shift);
    setIsDirty(false);
    setLeaveTo(null);
  };

  const openShift = (shift: Shift | null) => {
    if (shift && shift.id !== "new" && shift.id === selectedShift?.id) return;
    if (isDirty) setLeaveTo({ shift });
    else goTo(shift);
  };

  const handleDateSelect = (start: Date, end: Date, allDay: boolean = false) => {
    if (isReadOnly) return;
    openShift({
      id: "new",
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      employees: [],
      allDay,
      title: "",
      managerId: "",
      shiftLeadId: null,
    });
  };

  // The header button: an 8-hour shift on the day in view, from the next full hour.
  const handleAddShift = () => {
    const start = new Date(currentDate);
    start.setHours(new Date().getHours() + 1, 0, 0, 0);
    handleDateSelect(start, addHours(start, 8));
  };

  const handleSave = async (data: ShiftFormData) => {
    if (!selectedShift || isReadOnly || isSaving) return;
    const input = toInput({ ...selectedShift, ...data });
    try {
      if (selectedShift.id === "new") await createShift(input);
      else await updateShift({ id: selectedShift.id, ...input });
      goTo(null);
    } catch {
      // The form stays open with everything typed in it; a toast says what failed.
    }
  };

  const handleDelete = () => {
    if (!shiftToDelete || isReadOnly) return;
    deleteShift(shiftToDelete.id).catch(() => {});
    if (shiftToDelete.id === selectedShift?.id) goTo(null);
    setShiftToDelete(null);
  };

  const handleConfirmUpdate = () => {
    if (!pendingShift || isReadOnly) return;
    // If the shift is open as well, the form follows it to the new time.
    const syncOpenShift = ({ id, startTime, endTime, allDay }: Shift) =>
      setSelectedShift((open) =>
        open?.id === id ? { ...open, startTime, endTime, allDay } : open
      );
    const before = shifts.find((shift) => shift.id === pendingShift.id);
    syncOpenShift(pendingShift);
    updateShift({ id: pendingShift.id, ...toInput(pendingShift) })
      .catch(() => before && syncOpenShift(before))
      .finally(() =>
        setPendingShift((current) => (current === pendingShift ? null : current))
      );
    setIsConfirmingMove(false);
  };

  const handleMove = (updatedShift: Shift) => {
    if (isReadOnly) return;
    setPendingShift(updatedShift);
    setIsConfirmingMove(true);
  };

  const day = startOfDay(currentDate);
  const period =
    viewMode === "month"
      ? monthPeriod(currentDate)
      : viewMode === "week"
        ? weekPeriod(currentDate)
        : { start: day, end: addDays(day, 1) };
  const inView = shiftsInPeriod(shifts, period, businessDayStartHour);
  const empty = inView.filter((shift) => shift.employees.length === 0);

  const today = businessDay(new Date(), businessDayStartHour);
  const todayShifts = shiftsInPeriod(
    shifts,
    { start: today, end: addDays(today, 1) },
    businessDayStartHour
  );

  const summary =
    inView.length === 0
      ? "No shifts planned yet."
      : `${count(inView.length, "shift")} planned.` +
        (isReadOnly
          ? ""
          : empty.length
            ? ` ${empty.length} still ${empty.length === 1 ? "needs" : "need"} someone.`
            : " Every shift has someone.");

  const editorTitle = isReadOnly
    ? "Shift details"
    : selectedShift?.id === "new"
      ? "New shift"
      : "Edit shift";

  const editor = selectedShift && (
    <ShiftEditor
      // A new draft starts from a clean form, also when another draft was open.
      key={selectedShift.id === "new" ? selectedShift.startTime + selectedShift.endTime : selectedShift.id}
      shift={selectedShift}
      employees={employees}
      shifts={shifts}
      startHour={businessDayStartHour}
      isReadOnly={isReadOnly}
      isSaving={isSaving}
      onDirty={() => setIsDirty(true)}
      onSave={handleSave}
      onDelete={selectedShift.id === "new" ? undefined : () => setShiftToDelete(selectedShift)}
    />
  );

  return (
    <PlaceProvider city={city}>
      <div className="mx-auto max-w-[1480px] px-4 pt-4 sm:px-8">
        <ShiftBoardHeader
          summary={summary}
          onAddShift={handleAddShift}
          viewMode={viewMode}
          setViewMode={setViewMode}
          currentDate={currentDate}
          onToday={handleToday}
          onPrevious={handlePrevious}
          onNext={handleNext}
          isReadOnly={isReadOnly}
          isMobile={isMobile}
        />

        {isMobile && (
          <div className="mb-4">
            <WeekStrip
              date={currentDate}
              shifts={shifts}
              startHour={businessDayStartHour}
              onPick={setCurrentDate}
            />
          </div>
        )}

        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            <ShiftBoardCalendar
              shifts={visibleShifts}
              viewMode={viewMode}
              currentDate={currentDate}
              businessDayStartHour={businessDayStartHour}
              isReadOnly={isReadOnly}
              selectedId={selectedShift?.id}
              onEventClick={openShift}
              onEventDrop={handleMove}
              onEventResize={handleMove}
              onEventDelete={setShiftToDelete}
              onDateSelect={handleDateSelect}
            />
          </div>

          {isDocked && (
            <aside
              aria-label={editor ? editorTitle : "Today"}
              className="card sticky top-[calc(var(--nav)+0.5rem)] flex max-h-[calc(100dvh-var(--nav)-1.5rem)] w-[340px] shrink-0 flex-col overflow-hidden"
            >
              {editor ? (
                <>
                  <div className="flex items-center justify-between pl-6 pr-4 pt-4">
                    <h2 className="text-xl font-bold">{editorTitle}</h2>
                    <button onClick={() => openShift(null)} className="icon-btn" aria-label="Close">
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  {editor}
                </>
              ) : (
                <div className="overflow-y-auto">
                  <BoardOverview
                    today={todayShifts}
                    empty={empty}
                    isReadOnly={isReadOnly}
                    onOpen={openShift}
                  />
                </div>
              )}
            </aside>
          )}
        </div>

        {!isDocked && editor && (
          <Dialog title={editorTitle} onClose={() => openShift(null)} sheet>
            {isReadOnly ? <div className="overflow-y-auto">{editor}</div> : editor}
          </Dialog>
        )}

        {leaveTo && (
          <ConfirmDialog
            title="Leave without saving?"
            message="The changes you made to this shift will be lost."
            confirmText="Leave"
            cancelText="Keep editing"
            onClose={() => setLeaveTo(null)}
            onConfirm={() => goTo(leaveTo.shift)}
          />
        )}

        {shiftToDelete && (
          <ConfirmDialog
            title="Delete this shift?"
            message="It disappears from everyone's schedule. This can't be undone."
            confirmText="Delete shift"
            danger
            onClose={() => setShiftToDelete(null)}
            onConfirm={handleDelete}
          />
        )}

        {isConfirmingMove && (
          <ConfirmDialog
            title="Move this shift?"
            message="Everyone on it will see the new time."
            confirmText="Move shift"
            onClose={() => {
              setIsConfirmingMove(false);
              setPendingShift(null);
            }}
            onConfirm={handleConfirmUpdate}
          />
        )}
      </div>
    </PlaceProvider>
  );
};

export default ShiftBoardManager;
