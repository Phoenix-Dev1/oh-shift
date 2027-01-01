"use client";

import React, { useMemo, useState } from "react";
import { addHours } from "date-fns";
import { useShiftBoard } from "../../hooks/useShiftBoard";
import ShiftBoardHeader from "./ShiftBoardHeader";
import ShiftBoardCalendar from "./ShiftBoardCalendar";
import ShiftBoardSkeleton from "./ShiftBoardSkeleton";
import ShiftModal, { ShiftFormData } from "../ShiftBoardManager/ShiftModal";
import DeleteModal from "../ShiftBoardManager/DeleteModal";
import ConfirmationModal from "../ShiftBoardManager/ConfirmationModal";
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
    businessDayStartHour,
    handleToday,
    handlePrevious,
    handleNext,
    isMobile,
    isReadOnly,
  } = useShiftBoard(role);

  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  // A dragged or resized shift waiting for confirmation. The board already shows it
  // in its new place, and cancelling puts it back.
  const [pendingShift, setPendingShift] = useState<Shift | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const visibleShifts = useMemo(
    () =>
      pendingShift
        ? shifts.map((s) => (s.id === pendingShift.id ? pendingShift : s))
        : shifts,
    [shifts, pendingShift]
  );

  if (isError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          The schedule could not be loaded
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your shifts are safe. Check your connection and try again.
        </p>
        <button
          onClick={retry}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold"
        >
          Try again
        </button>
      </div>
    );
  }

  if (isLoading) return <ShiftBoardSkeleton />;

  const handleEventClick = (shift: Shift) => {
    setSelectedShift(shift);
    setIsModalOpen(true);
  };

  const handleDateSelect = (start: Date, end: Date, allDay: boolean = false) => {
    if (isReadOnly) return;
    setSelectedShift({
      id: "new",
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      employees: [],
      allDay,
      title: "",
      managerId: "",
      shiftLeadId: null,
    });
    setIsModalOpen(true);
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
      setIsModalOpen(false);
    } catch {
      // The dialog stays open with everything typed in it; a toast says what failed.
    }
  };

  const handleDelete = () => {
    if (selectedShift && selectedShift.id !== "new" && !isReadOnly) {
      deleteShift(selectedShift.id).catch(() => {});
    }
    setIsDeleteModalOpen(false);
    setIsModalOpen(false);
  };

  const handleConfirmUpdate = () => {
    if (!pendingShift || isReadOnly) return;
    updateShift({ id: pendingShift.id, ...toInput(pendingShift) })
      .catch(() => {})
      .finally(() =>
        setPendingShift((current) => (current === pendingShift ? null : current))
      );
    setIsConfirmModalOpen(false);
  };

  const handleMove = (updatedShift: Shift) => {
    if (isReadOnly) return;
    setPendingShift(updatedShift);
    setIsConfirmModalOpen(true);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-700">
      <ShiftBoardHeader 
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
      
      <div className="grid grid-cols-1 gap-8">
        <ShiftBoardCalendar
          shifts={visibleShifts}
          viewMode={viewMode}
          currentDate={currentDate}
          businessDayStartHour={businessDayStartHour}
          isReadOnly={isReadOnly}
          onEventClick={handleEventClick}
          onEventDrop={handleMove}
          onEventResize={handleMove}
          onEventDelete={(shift) => {
            if (isReadOnly) return;
            setSelectedShift(shift);
            setIsDeleteModalOpen(true);
          }}
          onDateSelect={handleDateSelect}
        />
      </div>

      {isModalOpen && selectedShift && (
        <ShiftModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          onDelete={
            selectedShift.id === "new"
              ? undefined
              : () => setIsDeleteModalOpen(true)
          }
          isSaving={isSaving}
          shift={selectedShift}
          employees={employees}
          shifts={shifts}
          isReadOnly={isReadOnly}
        />
      )}

      {isDeleteModalOpen && selectedShift && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          title="Delete Shift"
          message="Are you sure you want to delete this shift? This action cannot be undone."
        />
      )}

      {isConfirmModalOpen && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => {
            setIsConfirmModalOpen(false);
            setPendingShift(null);
          }}
          onConfirm={handleConfirmUpdate}
          title="Confirm Shift Change"
          message="Are you sure you want to move this shift? This will update the schedule for all assigned employees."
          confirmText="Update Schedule"
        />
      )}
    </div>
  );
};

export default ShiftBoardManager;
