"use client";

import { useId } from "react";

export interface EmployeeFieldsProps {
  name: string;
  position: string;
  phone: string;
  setName: (value: string) => void;
  setPosition: (value: string) => void;
  setPhone: (value: string) => void;
}

/** The fields of a team member, for adding and for editing one. */
export default function EmployeeFields({
  name,
  position,
  phone,
  setName,
  setPosition,
  setPhone,
}: EmployeeFieldsProps) {
  const id = useId();

  return (
    <>
      <div>
        <label htmlFor={`${id}-name`} className="label">
          Name
        </label>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor={`${id}-position`} className="label">
          Role
        </label>
        <input
          id={`${id}-position`}
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder="Barista"
          autoComplete="off"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="label">
          Phone <span className="font-normal text-soft">(optional)</span>
        </label>
        <input
          id={`${id}-phone`}
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="off"
          className="field"
        />
      </div>
    </>
  );
}
