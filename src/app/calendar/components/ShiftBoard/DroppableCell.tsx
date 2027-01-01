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
  style?: React.CSSProperties;
  slot?: boolean;
}

const DroppableCell: React.FC<DroppableCellProps> = ({ 
  id, 
  data,
  onClick, 
  onPointerDown,
  onPointerEnter,
  children, 
  className = "",
  style,
  slot,
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      data-slot={slot || undefined}
      style={style}
      className={`${className} ${isOver ? "bg-white/30" : ""}`}
    >
      {children}
    </div>
  );
};

export default DroppableCell;
