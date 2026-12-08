"use client";

import type { ReactNode } from "react";

// Tombol submit yang meminta konfirmasi dulu; jika dibatalkan, form tidak dikirim.
export default function ConfirmButton({
  message, form, className, children, ariaLabel,
}: { message: string; form?: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  return (
    <button
      type="submit"
      form={form}
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
