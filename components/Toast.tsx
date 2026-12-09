"use client";

import { useEffect, useRef, useState } from "react";

// Notifikasi singkat (toast). Hilang sendiri setelah beberapa detik, berhenti saat disorot/disentuh,
// dan bisa ditutup dengan klik. Parameter ?ok=... dibersihkan dari URL supaya muat ulang tidak menampilkannya lagi.
export default function Toast({ message, duration = 3500 }: { message: string; duration?: number }) {
  const [open, setOpen] = useState(true);
  const [paused, setPaused] = useState(false);
  const left = useRef(duration);
  const last = useRef(0);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("ok")) {
      url.searchParams.delete("ok");
      window.history.replaceState(window.history.state, "", url.pathname + url.search);
    }
  }, []);

  useEffect(() => {
    if (!open || paused) return;
    last.current = Date.now();
    const t = setTimeout(() => setOpen(false), left.current);
    return () => {
      clearTimeout(t);
      left.current -= Date.now() - last.current;
    };
  }, [open, paused]);

  if (!open) return null;
  return (
    <div className="toast-wrap" aria-live="polite">
      <div
        className="toast"
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <span className="toast-ic" aria-hidden="true">✓</span>
        <span className="toast-msg">{message}</span>
        <button type="button" className="toast-x" aria-label="Tutup notifikasi" onClick={() => setOpen(false)}>×</button>
        <span className="toast-bar" style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? "paused" : "running" }} />
      </div>
    </div>
  );
}
