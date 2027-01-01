"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";

interface DroppableCellProps {
  id: string;
  data?: Record<string, unknown>;
  onClick: () => void;
  onPointerDown?: (e: React.PointerEvent) => void;
  onPointerEnter?: (e: React.PointerEvent) => void;
  children?: React.ReactNode;
  className?: string;
}

const DroppableCell: React.FC<DroppableCellProps> = ({ 
  id, 
  data,
  onClick, 
  onPointerDown,
  onPointerEnter,
  children, 
  className 
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data,
  });

  // Default time-slot class used when no className is provided
  const defaultClass = "h-16 border-b border-slate-100 dark:border-slate-800/40 last:border-b-0 transition-colors cursor-pointer";

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      className={`${className ? className : defaultClass} ${
        isOver ? "bg-indigo-500/10 dark:bg-indigo-500/20" : ""
      }`}
    >
      {children}
    </div>
  );
};

export default DroppableCell;
