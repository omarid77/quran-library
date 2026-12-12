"use client";

import type { ChangeEventHandler, ReactNode } from "react";

const inputClassName = "mt-2 w-full rounded-xl border border-[#d9d4c8] bg-white px-4 py-3 text-sm text-[#163b31] outline-none transition placeholder:text-[#9ca69f] focus:border-[#a98750] focus:ring-4 focus:ring-[#c7a66a]/15 disabled:cursor-not-allowed disabled:opacity-60";

export function TextField({
  id,
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  required = true,
}: {
  id: string;
  label: string;
  type?: "email" | "text";
  value?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-[#344d42]">
      {label}
      <input id={id} name={id} type={type} value={value} onChange={onChange} autoComplete={autoComplete} required={required} className={inputClassName} />
    </label>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  visible,
  onToggleVisibility,
  showLabel,
  hideLabel,
  required = true,
}: {
  id: string;
  label: string;
  value?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  autoComplete: string;
  visible: boolean;
  onToggleVisibility: () => void;
  showLabel: string;
  hideLabel: string;
  required?: boolean;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-[#344d42]">
      {label}
      <span className="relative block">
        <input id={id} name={id} type={visible ? "text" : "password"} value={value} onChange={onChange} autoComplete={autoComplete} required={required} className={`${inputClassName} pe-24`} />
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={visible ? hideLabel : showLabel}
          className="absolute inset-y-2 end-2 rounded-lg px-2 text-xs font-semibold text-[#7b6846] hover:bg-[#f5f0e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b08e52]"
        >
          {visible ? hideLabel : showLabel}
        </button>
      </span>
    </label>
  );
}

export function FormNotice({ children, role = "alert" }: { children: ReactNode; role?: "alert" | "status" }) {
  return <p role={role} aria-live={role === "alert" ? "assertive" : "polite"} className="rounded-xl border border-[#d9c89f] bg-[#f2ecdd] px-4 py-3 text-sm leading-6 text-[#5d4d2d]">{children}</p>;
}

export function SubmitButton({ children, disabled = false }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#103b30] px-5 py-3 text-sm font-semibold text-[#fffdf7] shadow-lg shadow-[#103b30]/10 transition hover:bg-[#174c3d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b08e52] disabled:cursor-wait disabled:opacity-65">
      {children}
    </button>
  );
}
