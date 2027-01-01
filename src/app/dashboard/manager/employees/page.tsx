"use client";

import { useState, useEffect } from "react";
import { getEmployees } from "../../../actions/getEmployees";
import { editEmployee } from "../../../actions/editEmployee";
import { deleteEmployee } from "../../../actions/deleteEmployee";
import { deleteAssignedShifts } from "../../../actions/deleteAssignedShifts";
import { toast } from "sonner";
import CreateEmployeeForm from "../components/CreateEmployeeForm";
import EditEmployeeModal from "../components/EditEmployeeModal";
import Avatar from "../../../components/Avatar";
import ConfirmDialog from "../../../components/ConfirmDialog";
import RowsSkeleton from "../../../components/RowsSkeleton";
import { Plus, Search, X } from "lucide-react";

type Employee = {
  id: string;
  name: string;
  position?: string;
  phone?: string;
  createdAt?: string;
  shiftCount?: number;
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [phone, setPhone] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [toDelete, setToDelete] = useState<Employee | null>(null);
  const [toClear, setToClear] = useState<Employee | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setEmployees(await getEmployees());
    } catch {
      toast.error("Could not load the team. Refresh to try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOptimisticAdd = (newEmployee: Employee) => {
    setEmployees((prev) => [newEmployee, ...prev]);
  };

  const handleEmployeeCreated = (tempId: string, realEmployee: Employee) => {
    setEmployees((prevEmployees) =>
      prevEmployees.map((emp) => (emp.id === tempId ? realEmployee : emp))
    );
  };

  const handleOptimisticRemove = (id: string) => {
    setEmployees((prev) => prev.filter((employee) => employee.id !== id));
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    const updated = await editEmployee(editingEmployee.id, name, position, phone);
    if (updated) {
      toast.success("Details saved");
      fetchEmployees();
      setEditingEmployee(null);
    } else {
      toast.error("Could not save the details. Try again.");
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setToDelete(null);
    handleOptimisticRemove(toDelete.id);
    if (await deleteEmployee(toDelete.id)) {
      toast.success(`${toDelete.name} was removed`);
    } else {
      toast.error(`Could not remove ${toDelete.name}. Try again.`);
      fetchEmployees();
    }
  };

  const handleClearShifts = async () => {
    if (!toClear) return;
    setToClear(null);
    if (await deleteAssignedShifts(toClear.id)) {
      toast.success(`${toClear.name} is off all shifts`);
      fetchEmployees();
    } else {
      toast.error("Could not clear the shifts. Try again.");
    }
  };

  const openEditModal = (employee: Employee) => {
    setEditingEmployee(employee);
    setName(employee.name);
    setPhone(employee.phone || "");
    setPosition(employee.position || "");
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-soft" />
          <input
            type="search"
            aria-label="Search by name or role"
            placeholder="Search by name or role"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="field pl-10"
          />
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          aria-expanded={showCreateForm}
          className={showCreateForm ? "btn-quiet" : "btn-main"}
        >
          {showCreateForm ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          {showCreateForm ? "Close" : "Add someone"}
        </button>
      </div>

      {showCreateForm && (
        <CreateEmployeeForm
          onOptimisticAdd={handleOptimisticAdd}
          onEmployeeCreated={handleEmployeeCreated}
          onCreateFailed={handleOptimisticRemove}
        />
      )}

      {loading ? (
        <RowsSkeleton />
      ) : filteredEmployees.length === 0 ? (
        <p className="card p-10 text-center text-soft">
          {searchQuery ? "No one matches that search." : "Your team is empty. Add the first person."}
        </p>
      ) : (
        <ul className="card divide-y divide-line">
          {filteredEmployees.map((employee) => (
            <li key={employee.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
              <Avatar name={employee.name} />
              <div className="min-w-0 flex-1 basis-40">
                <p className="break-words font-semibold">{employee.name}</p>
                <p className="text-sm text-soft">{employee.position || "Staff"}</p>
              </div>
              {employee.phone && (
                <a href={`tel:${employee.phone}`} className="inline-flex min-h-11 items-center text-soft hover:text-ink">
                  {employee.phone}
                </a>
              )}
              <div className="-mr-3 flex">
                <button
                  onClick={() => openEditModal(employee)}
                  aria-label={`Edit ${employee.name}`}
                  className="min-h-11 rounded-full px-3 font-medium hover:bg-pick"
                >
                  Edit
                </button>
                {employee.shiftCount ? (
                  <button
                    onClick={() => setToClear(employee)}
                    aria-label={`Clear the shifts of ${employee.name}`}
                    className="min-h-11 rounded-full px-3 font-medium hover:bg-pick"
                  >
                    Clear shifts
                  </button>
                ) : (
                  <button
                    onClick={() => setToDelete(employee)}
                    aria-label={`Remove ${employee.name}`}
                    className="min-h-11 rounded-full px-3 font-medium text-danger hover:bg-pick"
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editingEmployee && (
        <EditEmployeeModal
          name={name}
          position={position}
          phone={phone}
          setName={setName}
          setPosition={setPosition}
          setPhone={setPhone}
          onClose={() => setEditingEmployee(null)}
          onSave={handleEdit}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title={`Remove ${toDelete.name}?`}
          message="They leave your team for good. This can't be undone."
          confirmText="Remove"
          danger
          onClose={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}

      {toClear && (
        <ConfirmDialog
          title={`Clear the shifts of ${toClear.name}?`}
          message="They come off every shift they are on, past and future. The shifts and their details stay."
          confirmText="Clear shifts"
          danger
          onClose={() => setToClear(null)}
          onConfirm={handleClearShifts}
        />
      )}
    </>
  );
}
