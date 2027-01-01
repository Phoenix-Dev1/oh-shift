"use client";

import Dialog from "./Dialog";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ConfirmDialog = ({
  title,
  message,
  confirmText,
  cancelText = "Cancel",
  danger = false,
  onClose,
  onConfirm,
}: ConfirmDialogProps) => (
  <Dialog title={title} onClose={onClose}>
    <div className="px-6 pb-6">
      <p className="mt-2 text-soft">{message}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button onClick={onClose} className="btn-quiet">
          {cancelText}
        </button>
        <button onClick={onConfirm} className={danger ? "btn-danger" : "btn-main"}>
          {confirmText}
        </button>
      </div>
    </div>
  </Dialog>
);

export default ConfirmDialog;
