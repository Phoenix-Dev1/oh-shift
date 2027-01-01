"use client";

import React, { useMemo, useState } from "react";
import { 
  format, 
  isSameDay, 
  parseISO, 
  differenceInMinutes,
  differenceInCalendarDays,
  addMinutes, 
  startOfDay, 
  endOfDay, 
  isSameMonth,
  areIntervalsOverlapping,
  addHours,
  addDays
} from "date-fns";
import { 
  generateWeekDays, 
  generateMonthDays,
  calculateShiftPosition,
  HOUR_HEIGHT,
} from "../../libs/calendarUtils";
import { Shift } from "../../../types";
import ShiftItem, { DraggedShift } from "./ShiftItem";
import DroppableCell from "./DroppableCell";
import NowLine from "./NowLine";
import DaySky from "./DaySky";
import SunTimes from "../../../components/SunTimes";
import { usePlace } from "../../../context/PlaceContext";
import { Place } from "../../../libs/places";
import { sunEvents } from "../../../libs/sun";
import { businessDay, isNightShift, shiftTitle } from "../../../libs/shifts";
import { ViewMode } from "../../hooks/useShiftBoard";
import { 
  DndContext, 
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useSensor, 
  useSensors,
  DragOverlay,
  DragEndEvent,
  DragStartEvent
} from "@dnd-kit/core";

const pillColors = (shift: Shift, place: Place) =>
  shift.employees.length === 0
    ? "bg-peach text-rust"
    : isNightShift(shift, place)
      ? "bg-night text-white"
      : "bg-[#DDF1FF] text-midnight";

interface DropTarget {
  type: "slot" | "allday";
  day: Date;
}

interface ShiftBoardCalendarProps {
  shifts: Shift[];
  viewMode: ViewMode;
  currentDate: Date;
  onEventClick: (shift: Shift) => void;
  onEventDrop: (shift: Shift) => void;
  onEventResize: (shift: Shift) => void;
  onEventDelete?: (shift: Shift) => void;
  onDateSelect: (start: Date, end: Date, allDay?: boolean) => void;
  businessDayStartHour?: number;
  isReadOnly?: boolean;
  selectedId?: string;
}

const ShiftBoardCalendar: React.FC<ShiftBoardCalendarProps> = ({
  shifts,
  viewMode,
  currentDate,
  onEventClick,
  onEventDrop,
  onEventResize,
  onEventDelete,
  onDateSelect,
  businessDayStartHour = 7,
  isReadOnly = false,
  selectedId,
}) => {
  const place = usePlace();
  const baseDate = currentDate;
  
  const days = useMemo(() => {
    if (viewMode === 'day') return [baseDate];
    if (viewMode === 'month') return generateMonthDays(baseDate);
    return generateWeekDays(baseDate);
  }, [viewMode, baseDate]);

  // The 24 hours of a business day, in order
  const BUSINESS_HOURS = useMemo(() => Array.from({ length: 24 }, (_, i) => (i + businessDayStartHour) % 24), [businessDayStartHour]);
  const [active, setActive] = useState<DraggedShift | null>(null);
  const [selection, setSelection] = React.useState<{
    active: boolean;
    date: Date | null;
    startIndex: number;
    endIndex: number;
  }>({
    active: false,
    date: null,
    startIndex: -1,
    endIndex: -1
  });
  
  // Set when a mouse selection already opened the dialog, so its click is ignored.
  const selectionHandledRef = React.useRef(false);

  // On touch a shift is picked up with a long press, so a swipe still scrolls.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    if (isReadOnly) return;
    setActive(event.active.data.current as DraggedShift);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActive(null);
    const { active: dragged, over, delta } = event;
    if (isReadOnly || !over) return;

    const { shift, day } = dragged.data.current as DraggedShift;
    const target = over.data.current as DropTarget;

    if (target.type === "allday") {
      onEventDrop({
        ...shift,
        startTime: startOfDay(target.day).toISOString(),
        endTime: endOfDay(target.day).toISOString(),
        allDay: true,
      });
      return;
    }

    // Move by what the pointer travelled, in 15-minute steps, so the shift lands
    // where it is shown and keeps its minutes wherever it was picked up.
    const minutes = Math.round(delta.y / (HOUR_HEIGHT / 4)) * 15;
    const days = differenceInCalendarDays(target.day, day);
    if (minutes === 0 && days === 0) return;

    const start = parseISO(shift.startTime);
    const duration = differenceInMinutes(parseISO(shift.endTime), start);
    const newStart = addMinutes(addDays(start, days), minutes);

    onEventDrop({
      ...shift,
      startTime: newStart.toISOString(),
      endTime: addMinutes(newStart, duration).toISOString(),
      allDay: false,
    });
  };

  const handlePointerDown = (e: React.PointerEvent, date: Date, index: number) => {
    // Touch and pen scroll the grid. A tap there still opens the dialog by click.
    if (isReadOnly || e.pointerType !== "mouse" || e.button !== 0) return;
    setSelection({ active: true, date, startIndex: index, endIndex: index });
  };

  const handlePointerEnter = (date: Date, index: number) => {
    if (isReadOnly) return;
    if (selection.active && selection.date && isSameDay(date, selection.date)) {
      setSelection(prev => ({ ...prev, endIndex: index }));
    }
  };

  React.useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (selection.active && selection.date) {
        const minIdx = Math.min(selection.startIndex, selection.endIndex);
        const maxIdx = Math.max(selection.startIndex, selection.endIndex);
        
        const startHour = BUSINESS_HOURS[minIdx];
        const endHour = BUSINESS_HOURS[maxIdx];

        let start = startOfDay(selection.date);
        if (startHour < businessDayStartHour) start = addDays(start, 1);
        start.setHours(startHour, 0, 0, 0);

        let end = startOfDay(selection.date);
        if (endHour < businessDayStartHour) end = addDays(end, 1);
        end.setHours(endHour + 1, 0, 0, 0);

        selectionHandledRef.current = true;
        setTimeout(() => { selectionHandledRef.current = false; }, 0);
        onDateSelect(start, end, false);
      }
      clearSelection();
    };
    const clearSelection = () =>
      setSelection({ active: false, date: null, startIndex: -1, endIndex: -1 });

    if (selection.active) {
      window.addEventListener("pointerup", handleGlobalPointerUp);
      window.addEventListener("pointercancel", clearSelection);
    }
    
    return () => {
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", clearSelection);
    };
  }, [selection, BUSINESS_HOURS, businessDayStartHour, onDateSelect]);

  // Helper to ensure robust date comparison regardless of exact time
  const isShiftOnDay = (shiftDateStr: string, dayDate: Date) => {
    return isSameDay(parseISO(shiftDateStr), dayDate);
  };

  if (viewMode === 'month') {
    return (
      <DndContext id="shift-board" sensors={sensors}>
        <div className="grid grid-cols-7 pb-2">
          {days.slice(0, 7).map((day) => (
            <span key={day.toISOString()} className="px-2 text-soft">{format(day, "EEE")}</span>
          ))}
        </div>
        <div className="card grid grid-cols-7 gap-px overflow-hidden bg-line">
          {days.map((day) => {
            const dayShifts = shifts.filter(s => isShiftOnDay(s.startTime, day));
            const isToday = isSameDay(day, new Date());

            return (
              <DroppableCell
                key={day.toISOString()}
                id={`monthday-${day.toISOString()}`}
                data={{ type: "allday", day }}
                onClick={() => !isReadOnly && onDateSelect(startOfDay(day), endOfDay(day), true)}
                className={`flex min-h-[124px] min-w-0 flex-col gap-1 p-2 ${
                  isReadOnly ? "" : "cursor-pointer hover:bg-pick"
                } ${isSameMonth(day, baseDate) ? "bg-panel" : "bg-page text-soft"}`}
              >
                <span className={`grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${isToday ? "bg-action text-on-action" : ""}`}>
                  {format(day, "d")}
                </span>
                {dayShifts.slice(0, 3).map(s => (
                  <button
                    key={s.id}
                    onClick={(e) => { e.stopPropagation(); onEventClick(s); }}
                    className={`truncate rounded-md px-2 py-0.5 text-left text-[13px] font-medium ${pillColors(s, place)}`}
                  >
                    {shiftTitle(s)}
                  </button>
                ))}
                {dayShifts.length > 3 && (
                  <span className="pl-2 text-[13px] text-soft">{dayShifts.length - 3} more</span>
                )}
              </DroppableCell>
            );
          })}
        </div>
      </DndContext>
    );
  }

  const columns = { gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` };
  const today = businessDay(new Date(), businessDayStartHour);

  // The hours on the left also name today's sunrise and sunset, or those of the
  // middle of the week when today is not in view.
  const sunDay = days.find((day) => isSameDay(day, today)) ?? days[days.length >> 1];
  const sun = sunEvents(addHours(startOfDay(sunDay), businessDayStartHour), place);

  const layOutDay = (day: Date) => {
    const dayShifts = shifts.filter((shift) => {
      const opStart = addHours(startOfDay(day), businessDayStartHour);
      const opEnd = addHours(opStart, 24);

      const overlap = areIntervalsOverlapping(
        { start: parseISO(shift.startTime), end: parseISO(shift.endTime) },
        { start: opStart, end: opEnd }
      );
      return overlap && shift.allDay !== true;
    });

    // Shifts that overlap share the width of the column
    const sortedShifts = [...dayShifts].sort((a, b) => 
      parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime()
    );

    const clusters: Shift[][] = [];
    sortedShifts.forEach(shift => {
      let placed = false;
      for (const cluster of clusters) {
        const overlaps = cluster.some(s => 
          areIntervalsOverlapping(
            { start: parseISO(s.startTime), end: parseISO(s.endTime) },
            { start: parseISO(shift.startTime), end: parseISO(shift.endTime) }
          )
        );
        if (overlaps) {
          cluster.push(shift);
          placed = true;
          break;
        }
      }
      if (!placed) clusters.push([shift]);
    });

    const processedShifts: (Shift & { overlapCount: number; overlapIndex: number })[] = [];
    const colIdxMap = new Map<string, number>();
    clusters.forEach(cluster => {
      const columns: Shift[][] = [];
      cluster.forEach(shift => {
        let colIdx = 0;
        while (true) {
          if (!columns[colIdx]) {
            columns[colIdx] = [shift];
            break;
          }
          const overlapsInCol = columns[colIdx].some(s => 
            areIntervalsOverlapping(
              { start: parseISO(s.startTime), end: parseISO(s.endTime) },
              { start: parseISO(shift.startTime), end: parseISO(shift.endTime) }
            )
          );
          if (!overlapsInCol) {
            columns[colIdx].push(shift);
            break;
          }
          colIdx++;
        }
        colIdxMap.set(shift.id, colIdx);
      });
      const overlapCount = columns.length;
      cluster.forEach(shift => {
        processedShifts.push({
          ...shift,
          overlapCount,
          overlapIndex: colIdxMap.get(shift.id) || 0
        });
      });
    });
    return processedShifts;
  };

  return (
    <DndContext 
      id="shift-board"
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragCancel={() => setActive(null)}
      onDragEnd={handleDragEnd}
    >
      <div className={`grid grid-cols-[48px_minmax(0,1fr)] sm:grid-cols-[56px_minmax(0,1fr)] ${selection.active ? "touch-none select-none" : ""}`}>
        {viewMode === "week" && (
          <div className="sticky top-[--nav] z-20 col-span-2 grid grid-cols-subgrid bg-page py-1.5">
            <div className="col-start-2 grid" style={columns}>
              {days.map((day) => (
                <div key={day.toISOString()} className="px-1 text-soft">
                  <div className="flex items-center gap-1.5">
                    {format(day, "EEE")}
                    <strong
                      className={`grid h-8 min-w-8 place-items-center rounded-full px-1.5 text-lg ${
                        isSameDay(day, today) ? "bg-action text-on-action" : "text-ink"
                      }`}
                    >
                      {format(day, "d")}
                    </strong>
                  </div>
                  <SunTimes day={day} />
                </div>
              ))}
            </div>
          </div>
        )}

        <span className="self-center text-[13px] leading-tight text-soft">All day</span>
        <div className="mb-2 grid" style={columns}>
          {days.map((day) => (
            <DroppableCell
              key={day.toISOString()}
              id={`allday-${day.toISOString()}`}
              data={{ type: "allday", day }}
              className={`mx-[3px] flex min-h-11 min-w-0 flex-col justify-center gap-1 rounded-xl border border-dashed border-line p-1 ${
                isReadOnly ? "" : "cursor-pointer hover:bg-pick"
              }`}
              onClick={() => {
                if (!isReadOnly) onDateSelect(startOfDay(day), endOfDay(day), true);
              }}
            >
              {shifts
                .filter((s) => {
                  const dayStart = startOfDay(day);
                  return s.allDay && areIntervalsOverlapping(
                    { start: parseISO(s.startTime), end: parseISO(s.endTime) },
                    { start: dayStart, end: addDays(dayStart, 1) }
                  );
                })
                .map((s) => (
                  <button
                    key={s.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(s);
                    }}
                    className={`truncate rounded-lg px-2 py-1.5 text-left text-[13px] font-semibold ${pillColors(s, place)} ${
                      s.id === selectedId ? "ring-[3px] ring-ember" : ""
                    }`}
                  >
                    {shiftTitle(s)}
                  </button>
                ))}
            </DroppableCell>
          ))}
        </div>

        <div className="relative">
          {BUSINESS_HOURS.map((hour, index) => index % 2 === 0 && sun.every(({ minute }) => Math.abs(minute - index * 60) > 30) && (
            <span
              key={hour}
              data-hour={hour}
              className="absolute right-2.5 text-[13px] tabular-nums text-soft"
              style={{ top: index * HOUR_HEIGHT - (index ? 10 : 2) }}
            >
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
          {sun.map(({ rises, minute, at }) => (
            <span
              key={minute}
              className="absolute right-2.5 text-[13px] font-bold tabular-nums"
              style={{ top: Math.max((minute / 60) * HOUR_HEIGHT - 10, -2) }}
            >
              <span className="sr-only">{rises ? "Sunrise" : "Sunset"} </span>
              {format(at, "HH:mm")}
            </span>
          ))}
        </div>

        <div
          className="relative isolate grid overflow-hidden rounded-[20px]"
          style={{ ...columns, height: 24 * HOUR_HEIGHT }}
        >
          {days.map((day) => (
            <div key={day.toISOString()} data-day-column className="relative border-l border-white/30 first:border-l-0">
              <DaySky start={addHours(startOfDay(day), businessDayStartHour).getTime()} />
              {BUSINESS_HOURS.map((hour, index) => {
                // Hours before the business day starts belong to the next calendar day.
                const cellDate = addDays(startOfDay(day), hour < businessDayStartHour ? 1 : 0);
                cellDate.setHours(hour, 0, 0, 0);

                return (
                  <DroppableCell
                    key={hour}
                    id={cellDate.toISOString()}
                    data={{ type: "slot", day }}
                    slot
                    style={{ height: HOUR_HEIGHT }}
                    onClick={() => {
                      if (isReadOnly || selectionHandledRef.current) return;
                      const end = new Date(cellDate);
                      end.setHours(hour + 1);
                      onDateSelect(cellDate, end, false);
                    }}
                    onPointerDown={(e) => handlePointerDown(e, day, index)}
                    onPointerEnter={() => handlePointerEnter(day, index)}
                    className={`border-b border-white/15 ${isReadOnly ? "" : "cursor-cell hover:bg-white/25"}`}
                  />
                );
              })}

              {selection.active && selection.date && isSameDay(day, selection.date) && (
                <div
                  className="pointer-events-none absolute inset-x-[3px] z-[14] rounded-xl border-2 border-ember bg-white/60"
                  style={{
                    top: Math.min(selection.startIndex, selection.endIndex) * HOUR_HEIGHT,
                    height: (Math.abs(selection.endIndex - selection.startIndex) + 1) * HOUR_HEIGHT,
                  }}
                />
              )}

              {isSameDay(day, today) && <NowLine startHour={businessDayStartHour} />}

              {layOutDay(day).map((shift) => {
                const pos = calculateShiftPosition(shift.startTime, shift.endTime, day, businessDayStartHour);
                if (!pos) return null;

                return (
                  <ShiftItem
                    key={shift.id}
                    shift={shift}
                    day={day}
                    top={pos.top}
                    height={pos.height}
                    isClippedStart={pos.isClippedStart}
                    isClippedEnd={pos.isClippedEnd}
                    overlapCount={shift.overlapCount}
                    overlapIndex={shift.overlapIndex}
                    isReadOnly={isReadOnly}
                    isSelected={shift.id === selectedId}
                    onClick={() => onEventClick(shift)}
                    onResizeEnd={(newEndTime: string) => onEventResize({
                      ...shift,
                      endTime: newEndTime
                    })}
                    onDelete={() => onEventDelete?.(shift)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {active ? (
          <ShiftItem 
            shift={active.shift} 
            top={0} 
            height={active.height}
            onClick={() => {}}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default ShiftBoardCalendar;
