"use client";

import type { ChangeEvent, ReactNode } from "react";
import type { userType } from "@/types/register";

export const inputClass =
  "w-full min-w-0 min-h-12 rounded-xl border border-[var(--kh-line)] bg-[var(--kh-bg)] text-[var(--kh-ink)] px-4 py-3 text-base sm:text-sm placeholder:text-[var(--kh-muted)] outline-none transition-colors focus:border-[var(--kh-accent)] focus:ring-2 focus:ring-[var(--kh-accent)]/15 aria-invalid:border-[var(--kh-accent)]";

export const errorClass = "text-xs font-medium text-[var(--kh-accent)]";

type FieldProps = {
  name: keyof userType;
  label: string;
  error?: string;
  fullWidth?: boolean;
  children: ReactNode;
};

export function Field({ name, label, error, fullWidth, children }: FieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${fullWidth ? "sm:col-span-2" : ""}`}>
      <label htmlFor={name} className="text-sm font-medium text-[var(--kh-ink)]">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className={errorClass} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid size-8 place-items-center rounded-lg bg-[var(--kh-soft)] text-xs font-semibold text-[var(--kh-accent)]">
        {number}
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
    </div>
  );
}

type PasswordFieldProps = {
  name: "password" | "confirmPassword";
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  visible: boolean;
  onToggleVisibility: () => void;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  showLabel: string;
  hideLabel: string;
  children?: ReactNode;
};

export function PasswordField({
  name,
  label,
  placeholder,
  value,
  error,
  visible,
  onToggleVisibility,
  onChange,
  showLabel,
  hideLabel,
  children,
}: PasswordFieldProps) {
  return (
    <Field name={name} label={label} error={error}>
      <div className="relative">
        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={`${inputClass} pr-12`}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete="new-password"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          required
        />
        <button
          type="button"
          aria-label={visible ? hideLabel : showLabel}
          aria-controls={name}
          onClick={onToggleVisibility}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[var(--kh-muted)] hover:text-[var(--kh-accent)]"
        >
          <i
            aria-hidden="true"
            className={`fa-regular ${visible ? "fa-eye-slash" : "fa-eye"}`}
          />
        </button>
      </div>
      {children}
    </Field>
  );
}
