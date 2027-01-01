"use client";

import { useState } from "react";
import { toast } from "sonner";
import EmployeeFields from "./EmployeeFields";

export interface CreateEmployeeFormProps {
  onOptimisticAdd: (newEmployee: {
    id: string;
    name: string;
    position?: string;
    phone?: string;
  }) => void;
  onEmployeeCreated: (
    tempId: string,
    realEmployee: {
      id: string;
      name: string;
      position?: string;
      phone?: string;
    }
  ) => void;
  onCreateFailed: (tempId: string) => void;
}

export default function CreateEmployeeForm({
  onOptimisticAdd,
  onEmployeeCreated,
  onCreateFailed,
}: CreateEmployeeFormProps) {
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const tempId = `temp-${Date.now()}`;
    const newEmployee = { id: tempId, name, position, phone };

    onOptimisticAdd(newEmployee);

    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, position, phone }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Added to the team");
        onEmployeeCreated(tempId, data);
        setName("");
        setPosition("");
        setPhone("");
      } else {
        throw new Error(data.error || "Failed to create employee.");
      }
    } catch {
      onCreateFailed(tempId);
      toast.error("Could not add this person. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card mb-4 grid items-end gap-4 p-6 md:grid-cols-[1fr_1fr_1fr_auto]">
      <EmployeeFields
        name={name}
        position={position}
        phone={phone}
        setName={setName}
        setPosition={setPosition}
        setPhone={setPhone}
      />
      <button type="submit" disabled={loading} className="btn-main">
        {loading ? "Adding" : "Add to team"}
      </button>
    </form>
  );
}
