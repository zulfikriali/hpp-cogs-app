"use client";

import { useState } from "react";
import { toBlob } from "html-to-image";

// Tombol Bagikan (menu bagi HP, mis. WhatsApp) dan Simpan gambar untuk elemen #nota.
export default function NotaShare({ filename }: { filename: string }) {
  const [busy, setBusy] = useState<"" | "share" | "save">("");
  const [msg, setMsg] = useState("");

  async function render(): Promise<Blob> {
    const el = document.getElementById("nota");
    if (!el) throw new Error("Nota tidak ditemukan");
    await document.fonts.ready;
    const blob = await toBlob(el, { pixelRatio: 2, cacheBust: true, backgroundColor: "#ffffff" });
    if (!blob) throw new Error("Gagal membuat gambar");
    return blob;
  }

  function download(blob: Blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function save() {
    setBusy("save"); setMsg("");
    try {
      download(await render());
      setMsg("Gambar nota tersimpan.");
    } catch { setMsg("Gagal menyimpan gambar. Coba lagi."); }
    setBusy("");
  }

  async function share() {
    setBusy("share"); setMsg("");
    try {
      const blob = await render();
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Nota Sendok Garpu" });
      } else {
        download(blob);
        setMsg("Perangkat ini tidak bisa berbagi langsung. Gambar diunduh, silakan kirim lewat WhatsApp.");
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setMsg("Gagal membagikan nota. Coba lagi.");
    }
    setBusy("");
  }

  return (
    <div className="nota-actions">
      <button type="button" onClick={share} disabled={!!busy}>
        {busy === "share" ? "Menyiapkan..." : "Bagikan ke WhatsApp"}
      </button>
      <button type="button" className="ghost" onClick={save} disabled={!!busy}>
        {busy === "save" ? "Menyimpan..." : "Simpan gambar"}
      </button>
      {msg && <p className="muted" role="status" style={{ flexBasis: "100%", margin: 0 }}>{msg}</p>}
    </div>
  );
}
