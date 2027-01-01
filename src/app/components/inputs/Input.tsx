"use client";

import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

interface InputProps {
  label: string;
  id: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors;
  disabled?: boolean;
}

const Input: React.FC<InputProps> = ({
  label,
  id,
  type,
  autoComplete = id,
  required,
  register,
  errors,
  disabled,
}) => (
  <div>
    <label className="label" htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      type={type}
      autoComplete={autoComplete}
      disabled={disabled}
      aria-invalid={!!errors[id]}
      aria-describedby={errors[id] ? `${id}-error` : undefined}
      {...register(id, { required })}
      className="field aria-[invalid=true]:border-danger"
    />
    {errors[id] && (
      <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
        Enter your {label.toLowerCase()}
      </p>
    )}
  </div>
);

export default Input;
