"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

// Tombol submit yang langsung memberi umpan balik saat diklik (nonaktif + teks "Menyimpan...").
// Harus berada di dalam <form>.
export default function SubmitButton({
  children, pending = "Menyimpan...", className,
}: { children: ReactNode; pending?: string; className?: string }) {
  const { pending: busy } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={busy} aria-busy={busy}>
      {busy ? pending : children}
    </button>
  );
}
