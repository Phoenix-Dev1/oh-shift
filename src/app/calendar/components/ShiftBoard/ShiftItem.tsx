"use client";

import React, { useState, useEffect, useRef } from "react";
import { Shift } from "../../../types";
import { Star, Trash2 } from "lucide-react";
import { format, parseISO, addMinutes } from "date-fns";
import { useDraggable } from "@dnd-kit/core";
import { isNightShift, shiftTitle, timeRange } from "../../../libs/shifts";
import { usePlace } from "../../../context/PlaceContext";
import { HOUR_HEIGHT } from "../../libs/calendarUtils";

export interface DraggedShift {
  shift: Shift;
  day: Date;
  height: number;
}

interface ShiftItemProps {
  shift: Shift;
  day?: Date;
  top: number;
  height: number;
  onClick: () => void;
  onResizeEnd?: (newEndTime: string) => void;
  onDelete?: () => void;
  isOverlay?: boolean;
  isClippedStart?: boolean;
  isClippedEnd?: boolean;
  overlapCount?: number;
  overlapIndex?: number;
  isReadOnly?: boolean;
  isSelected?: boolean;
}

// Pieces shorter than this show one line, and the whole name list needs more.
const ONE_LINE = 52;
const WITH_NAMES = 66;

const formatName = (fullName: string) => {
  const parts = fullName.trim().split(" ");
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1].charAt(0)}.`;
};

const ShiftItem: React.FC<ShiftItemProps> = ({
  shift,
  day,
  top,
  height: initialHeight,
  onClick,
  onResizeEnd,
  onDelete,
  isOverlay = false,
  isClippedStart = false,
  isClippedEnd = false,
  overlapCount = 1,
  overlapIndex = 0,
  isReadOnly = false,
  isSelected = false,
}) => {
  const [currentHeight, setCurrentHeight] = useState(initialHeight);
  const [isResizing, setIsResizing] = useState(false);
  const startYRef = useRef<number>(0);
  const startHeightRef = useRef<number>(0);
  const suppressClickRef = useRef(false);

  // An overnight shift is drawn once per day column, and each piece needs its own id.
  const { listeners, setNodeRef, isDragging } = useDraggable({
    id: isOverlay ? `${shift.id}-overlay` : `${shift.id}-${day?.toISOString()}`,
    data: { shift, day, height: initialHeight } satisfies Partial<DraggedShift>,
    disabled: isResizing || isReadOnly || isOverlay
  });

  useEffect(() => {
    setCurrentHeight(initialHeight);
  }, [initialHeight]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isReadOnly) return;
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    startYRef.current = e.clientY;
    startHeightRef.current = currentHeight;

    // Capture pointer to continue receiving events even if moved outside handle
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isResizing || isReadOnly) return;

    const deltaY = e.clientY - startYRef.current;

    // 15-minute steps, and never shorter than half an hour.
    const step = HOUR_HEIGHT / 4;
    const snappedDelta = Math.round(deltaY / step) * step;
    const newHeight = Math.max(step * 2, startHeightRef.current + snappedDelta);

    if (newHeight !== currentHeight) {
      setCurrentHeight(newHeight);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isResizing || isReadOnly) return;

    setIsResizing(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);

    // The click that follows belongs to the resize, not to the shift underneath.
    suppressClickRef.current = true;
    setTimeout(() => { suppressClickRef.current = false; }, 0);

    if (onResizeEnd && currentHeight !== startHeightRef.current) {
      // Work from the change in height: this piece may be only part of the shift.
      const addedMinutes = ((currentHeight - startHeightRef.current) / HOUR_HEIGHT) * 60;
      onResizeEnd(addMinutes(parseISO(shift.endTime), addedMinutes).toISOString());
    }
  };

  const handlePointerCancel = () => {
    setIsResizing(false);
    setCurrentHeight(initialHeight);
  };

  const empty = shift.employees.length === 0;
  const night = isNightShift(shift, usePlace());
  const people = [...shift.employees].sort(
    (a, b) => Number(b.id === shift.shiftLeadId) - Number(a.id === shift.shiftLeadId)
  );
  const oneLine = currentHeight < ONE_LINE;
  const since = format(parseISO(shift.startTime), "HH:mm");

  const colors = empty
    ? "border-2 border-dashed border-[#C2410C] bg-peach text-rust"
    : night
      ? "border border-white/30 bg-night text-white"
      : "border border-white/50 bg-white text-midnight";

  return (
    <div
      ref={setNodeRef}
      {...(isReadOnly ? {} : listeners)}
      data-shift={isOverlay ? undefined : shift.id}
      onClick={() => { if (!suppressClickRef.current) onClick(); }}
      style={{
        top: isOverlay ? 0 : top,
        height: currentHeight,
        width: isOverlay ? "100%" : `calc(100% / ${overlapCount} - 6px)`,
        left: isOverlay ? 0 : `calc((100% / ${overlapCount}) * ${overlapIndex} + 3px)`,
        zIndex: isResizing || isDragging ? 15 : isSelected ? 12 : undefined,
      }}
      className={`group ${isOverlay ? "relative rotate-1 shadow-2xl" : "absolute z-10 hover:z-[13] hover:shadow-lg"} flex select-none flex-col overflow-hidden rounded-xl text-left shadow-sm transition-shadow ${
        oneLine ? "justify-center py-0.5" : "py-2"
      } ${overlapCount > 1 ? "px-1.5" : "px-2.5"} ${colors} ${isClippedStart ? "rounded-t-none border-t-0" : ""} ${
        isClippedEnd ? "rounded-b-none border-b-0" : ""
      } ${isDragging ? "opacity-40" : ""} ${isSelected ? "ring-[3px] ring-ember" : ""} ${
        isResizing ? "cursor-ns-resize ring-2 ring-ember" : isReadOnly ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Covers the card for the keyboard. Its click reaches the card around it. */}
      {!isOverlay && (
        <button
          aria-label={`${shiftTitle(shift)}, ${day ? format(day, "EEEE") : ""}, ${timeRange(shift)}, ${
            empty ? "nobody yet" : people.map((person) => person.name).join(", ")
          }`}
          className="absolute inset-0 cursor-[inherit] rounded-xl focus-visible:-outline-offset-4"
        />
      )}

      {oneLine ? (
        <p className="truncate text-[13px] leading-tight">
          <strong className="font-semibold">{shiftTitle(shift)}</strong> {isClippedStart ? `from ${since}` : since}
        </p>
      ) : (
        <>
          <p className="shrink-0 truncate text-sm font-semibold leading-tight">{shiftTitle(shift)}</p>
          <p className="mt-0.5 shrink-0 text-[13px] leading-snug">
            {overlapCount > 1 ? (
              <>
                {since}
                <br />
                {format(parseISO(shift.endTime), "HH:mm")}
              </>
            ) : (
              timeRange(shift)
            )}
          </p>
          {currentHeight >= WITH_NAMES && (
            <div className="mt-1.5 overflow-hidden text-[13px] leading-snug">
              {empty
                ? "Nobody yet"
                : people.map((person) => (
                    <p key={person.id} className="flex items-center gap-1">
                      <span className="truncate">{formatName(person.name)}</span>
                      {person.id === shift.shiftLeadId && (
                        <Star className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                      )}
                    </p>
                  ))}
            </div>
          )}
        </>
      )}

      {!isOverlay && !isReadOnly && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Delete ${shiftTitle(shift)}`}
          className="absolute right-1 top-1 hidden h-7 w-7 place-items-center rounded-lg bg-white text-[#b42318] shadow group-focus-within:grid group-hover:grid"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}

      {/* Not on a piece that continues on the next day: its end is over there. */}
      {!isOverlay && !isClippedEnd && !isReadOnly && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 flex h-2.5 cursor-ns-resize touch-none items-center justify-center"
        >
          <div className="h-1 w-8 rounded-full bg-current opacity-0 group-hover:opacity-40" />
        </div>
      )}
    </div>
  );
};

export default ShiftItem;
