"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Tombol submit dengan kotak konfirmasi: tanda tanya, lalu pilihan ✕ (batal) atau ✓ (ya).
export default function ConfirmButton({
  message, form, className, children, ariaLabel,
}: { message: string; form?: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancel.current?.focus(); // fokus awal di batal: aman jika langsung tekan Enter
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function yes() {
    setOpen(false);
    const f = btn.current?.form;
    if (f) f.requestSubmit();
  }

  return (
    <>
      <button
        ref={btn}
        type="button"
        form={form}
        className={className}
        aria-label={ariaLabel}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && createPortal(
        <div className="confirm-back" onClick={() => setOpen(false)}>
          <div className="confirm" role="alertdialog" aria-modal="true" aria-label={message} onClick={(e) => e.stopPropagation()}>
            <div className="confirm-ic" aria-hidden="true">?</div>
            <p>{message}</p>
            <div className="confirm-btns">
              <button ref={cancel} type="button" className="confirm-no" aria-label="Batal" title="Batal" onClick={() => setOpen(false)}>✕</button>
              <button type="button" className="confirm-yes" aria-label="Ya, lanjutkan" title="Ya" onClick={yes}>✓</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
