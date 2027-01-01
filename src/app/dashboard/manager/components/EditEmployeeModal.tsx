"use client";

import Dialog from "../../../components/Dialog";
import EmployeeFields, { EmployeeFieldsProps } from "./EmployeeFields";

interface EditEmployeeModalProps extends EmployeeFieldsProps {
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
}

export default function EditEmployeeModal({ onClose, onSave, ...fields }: EditEmployeeModalProps) {
  return (
    <Dialog title="Edit details" onClose={onClose}>
      <form onSubmit={onSave} className="space-y-4 overflow-y-auto px-6 pb-6 pt-3">
        <EmployeeFields {...fields} />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-quiet">
            Cancel
          </button>
          <button type="submit" className="btn-main">
            Save
          </button>
        </div>
      </form>
    </Dialog>
  );
}
