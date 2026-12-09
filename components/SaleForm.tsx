"use client";

import { useState } from "react";
import SubmitButton from "./SubmitButton";
import { rupiah } from "@/lib/cogs";

type P = { id: number; name: string; unit: string; price: number; hpp: number };
type Row = { key: number; pid: number; qty: string; price: string };

export default function SaleForm({
  products, today, action,
}: { products: P[]; today: string; action: (f: FormData) => void | Promise<void> }) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const [rows, setRows] = useState<Row[]>([
    { key: 1, pid: products[0].id, qty: "1", price: String(products[0].price) },
  ]);

  const upd = (key: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const total = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
  const cost = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (byId.get(r.pid)?.hpp ?? 0), 0);

  return (
    <form action={action}>
      <div style={{ maxWidth: 200, marginBottom: 14 }}>
        <label>Tanggal</label>
        <input type="date" name="sold_at" defaultValue={today} required />
      </div>

      {rows.map((r, idx) => {
        const p = byId.get(r.pid);
        return (
          <div className="sale-row" key={r.key}>
            <div className="sr-prod">
              <label>Produk</label>
              <select
                name="product_id"
                value={r.pid}
                onChange={(e) => {
                  const np = byId.get(Number(e.target.value))!;
                  upd(r.key, { pid: np.id, price: String(np.price) });
                }}
              >
                {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </div>
            <div className="sr-qty">
              <label>Jumlah{p ? ` (${p.unit})` : ""}</label>
              <input name="qty" type="number" step="any" min="0.001" required value={r.qty}
                onChange={(e) => upd(r.key, { qty: e.target.value })} />
            </div>
            <div className="sr-price">
              <label>Harga jual / {p?.unit ?? "unit"} (Rp)</label>
              <input name="price" type="number" step="any" min="0" required value={r.price}
                onChange={(e) => upd(r.key, { price: e.target.value })} />
            </div>
            {rows.length > 1 && (
              <button type="button" className="danger sr-x" aria-label={`Hapus baris ${idx + 1}`}
                onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>×</button>
            )}
          </div>
        );
      })}

      <button type="button" className="ghost" style={{ marginBottom: 14 }}
        onClick={() => setRows((rs) => [...rs, { key: Date.now(), pid: products[0].id, qty: "1", price: String(products[0].price) }])}>
        + Tambah produk
      </button>

      <div style={{ marginBottom: 14 }}>
        <label>Catatan (opsional, misalnya tema atau tulisan di cake)</label>
        <input name="note" maxLength={200} />
      </div>

      <div className="sale-total">
        <div><span>Total</span><b>{rupiah(total)}</b></div>
        <div><span>Perkiraan laba</span><b className={total - cost < 0 ? "bad" : "good"}>{rupiah(total - cost)}</b></div>
      </div>

      <SubmitButton pending="Menyimpan...">Simpan &amp; buat nota</SubmitButton>
    </form>
  );
}
