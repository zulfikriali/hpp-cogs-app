"use client";

import { useState } from "react";
import { rupiah } from "@/lib/cogs";

const n = (v: string) => {
  const x = Number(v.replace(",", "."));
  return Number.isFinite(x) && x > 0 ? x : 0;
};

function Field({
  label, value, onChange, hint, suffix,
}: { label: string; value: string; onChange: (v: string) => void; hint?: string; suffix?: string }) {
  return (
    <div>
      <label>{label}{suffix ? ` (${suffix})` : ""}</label>
      <input type="number" inputMode="decimal" min="0" step="any" value={value}
        onChange={(e) => onChange(e.target.value)} />
      {hint && <div className="muted small">{hint}</div>}
    </div>
  );
}

function Result({ label, value, note }: { label: string; value: number; note?: string }) {
  const [copied, setCopied] = useState(false);
  const rounded = Math.round(value);
  return (
    <div className="result">
      <div>
        <span className="muted">{label}</span>
        <b>{rupiah(value)}</b>
        {note && <div className="muted small">{note}</div>}
      </div>
      <button type="button" className="ghost" disabled={rounded <= 0}
        onClick={async () => {
          await navigator.clipboard.writeText(String(rounded));
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}>
        {copied ? "Tersalin ✓" : "Salin angka"}
      </button>
    </div>
  );
}

// ---------------- Tenaga kerja ----------------
function Labor() {
  const [mode, setMode] = useState<"rate" | "salary">("rate");
  const [rate, setRate] = useState("");
  const [salary, setSalary] = useState("");
  const [hours, setHours] = useState("200");
  const [minutes, setMinutes] = useState("");
  const [people, setPeople] = useState("1");
  const [yieldQty, setYieldQty] = useState("");

  const hourly = mode === "rate" ? n(rate) : n(hours) > 0 ? n(salary) / n(hours) : 0;
  const perBatch = hourly * (n(minutes) / 60) * (n(people) || 1);

  return (
    <div className="card">
      <h2>Kalkulator Tenaga Kerja</h2>
      <p className="muted">Hasilnya diisi ke kolom <b>Tenaga kerja / batch</b> di halaman produk.</p>

      <div className="seg">
        <button type="button" className={mode === "rate" ? "on" : ""} onClick={() => setMode("rate")}>Isi tarif per jam</button>
        <button type="button" className={mode === "salary" ? "on" : ""} onClick={() => setMode("salary")}>Hitung dari gaji bulanan</button>
      </div>

      <div className="grid calc-grid">
        {mode === "rate" ? (
          <Field label="Tarif per jam" suffix="Rp" value={rate} onChange={setRate} hint="Pemilik yang mengerjakan sendiri: isi upah wajar, jangan 0." />
        ) : (
          <>
            <Field label="Gaji per bulan" suffix="Rp" value={salary} onChange={setSalary} />
            <Field label="Jam kerja per bulan" suffix="jam" value={hours} onChange={setHours} hint="Mis. 25 hari × 8 jam = 200." />
          </>
        )}
        <Field label="Waktu mengerjakan 1 batch" suffix="menit" value={minutes} onChange={setMinutes} hint="Hanya waktu yang dikerjakan, tanpa menunggu oven." />
        <Field label="Jumlah orang" value={people} onChange={setPeople} />
        <Field label="Hasil per batch (opsional)" value={yieldQty} onChange={setYieldQty} hint="Untuk melihat biaya per porsi." />
      </div>

      <p className="formula muted">
        Tarif/jam {rupiah(hourly)} × {n(minutes)} menit ÷ 60 × {n(people) || 1} orang
      </p>
      <Result label="Tenaga kerja / batch" value={perBatch}
        note={n(yieldQty) > 0 ? `≈ ${rupiah(perBatch / n(yieldQty))} per porsi` : undefined} />
    </div>
  );
}

// ---------------- Overhead ----------------
type Row = { id: number; name: string; amount: string };
type Device = { id: number; watt: string; minutes: string; rate: string };

function Overhead() {
  // Gas
  const [gasPrice, setGasPrice] = useState("");
  const [gasHours, setGasHours] = useState("");
  const [ovenHours, setOvenHours] = useState("");
  // Listrik
  const [devices, setDevices] = useState<Device[]>([
    { id: 1, watt: "", minutes: "", rate: "1500" },
    { id: 2, watt: "", minutes: "", rate: "1500" },
  ]);
  // Bulanan
  const [rows, setRows] = useState<Row[]>([
    { id: 1, name: "Sewa tempat", amount: "" },
    { id: 2, name: "Air", amount: "" },
    { id: 3, name: "Penyusutan alat", amount: "" },
    { id: 4, name: "Lain-lain (sabun, tisu, dll)", amount: "" },
  ]);
  const [batches, setBatches] = useState("");
  const [yieldQty, setYieldQty] = useState("");

  const gas = n(gasHours) > 0 ? (n(gasPrice) / n(gasHours)) * n(ovenHours) : 0;
  const deviceCost = (d: Device) => (n(d.watt) / 1000) * (n(d.minutes) / 60) * n(d.rate);
  const electric = devices.reduce((sum, d) => sum + deviceCost(d), 0);
  const monthly = rows.reduce((s, r) => s + n(r.amount), 0);
  const monthlyPerBatch = n(batches) > 0 ? monthly / n(batches) : 0;
  const total = gas + electric + monthlyPerBatch;

  const setDevice = (id: number, patch: Partial<Device>) =>
    setDevices((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const setRow = (id: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="card">
      <h2>Kalkulator Overhead</h2>
      <p className="muted">Hasilnya diisi ke kolom <b>Overhead / batch</b> di halaman produk. Kemasan jangan dimasukkan di sini.</p>

      <h3>1. Gas oven / kompor</h3>
      <div className="grid calc-grid">
        <Field label="Harga 1 tabung gas" suffix="Rp" value={gasPrice} onChange={setGasPrice} />
        <Field label="Tabung habis dalam" suffix="jam" value={gasHours} onChange={setGasHours} hint="Lama pemakaian sampai 1 tabung habis." />
        <Field label="Oven/kompor menyala per batch" suffix="jam" value={ovenHours} onChange={setOvenHours} />
      </div>
      <p className="formula muted">Gas per batch: {rupiah(gas)}</p>

      <h3>2. Listrik (mixer, oven listrik, dll)</h3>
      {devices.map((d, i) => (
        <div className="device" key={d.id}>
          <div className="device-head">
            <b>Alat {i + 1}</b>
            <span className="muted small">{rupiah(deviceCost(d))}</span>
            {devices.length > 1 && (
              <button type="button" className="danger" aria-label={`Hapus alat ${i + 1}`}
                onClick={() => setDevices((ds) => ds.filter((x) => x.id !== d.id))}>×</button>
            )}
          </div>
          <div className="grid calc-grid">
            <Field label="Daya alat" suffix="watt" value={d.watt} onChange={(v) => setDevice(d.id, { watt: v })} />
            <Field label="Dipakai per batch" suffix="menit" value={d.minutes} onChange={(v) => setDevice(d.id, { minutes: v })} />
            <Field label="Tarif listrik per kWh" suffix="Rp" value={d.rate} onChange={(v) => setDevice(d.id, { rate: v })} />
          </div>
        </div>
      ))}
      <button type="button" className="ghost" onClick={() => setDevices((ds) => [...ds, { id: Date.now(), watt: "", minutes: "", rate: ds[ds.length - 1]?.rate ?? "1500" }])}>+ Tambah alat</button>
      <p className="formula muted">Listrik per batch: {rupiah(electric)}</p>

      <h3>3. Biaya bulanan (dibagi ke semua batch)</h3>
      {rows.map((r) => (
        <div className="rowline" key={r.id}>
          <input value={r.name} onChange={(e) => setRow(r.id, { name: e.target.value })} aria-label="Nama biaya" />
          <input type="number" inputMode="decimal" min="0" step="any" placeholder="Rp per bulan"
            value={r.amount} onChange={(e) => setRow(r.id, { amount: e.target.value })} aria-label="Jumlah per bulan" />
          <button type="button" className="danger" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} aria-label="Hapus baris">×</button>
        </div>
      ))}
      <button type="button" className="ghost" onClick={() => setRows((rs) => [...rs, { id: Date.now(), name: "", amount: "" }])}>+ Tambah biaya</button>
      <div className="grid calc-grid" style={{ marginTop: 12 }}>
        <Field label="Jumlah batch per bulan" value={batches} onChange={setBatches} />
        <Field label="Hasil per batch (opsional)" value={yieldQty} onChange={setYieldQty} hint="Untuk melihat biaya per porsi." />
      </div>
      <p className="formula muted">
        Total bulanan {rupiah(monthly)} ÷ {n(batches)} batch = {rupiah(monthlyPerBatch)} per batch.
        Tips penyusutan: harga alat ÷ umur pakai (bulan).
      </p>

      <Result label="Overhead / batch" value={total}
        note={`Gas ${rupiah(gas)} + listrik ${rupiah(electric)} + bulanan ${rupiah(monthlyPerBatch)}` +
          (n(yieldQty) > 0 ? ` · ≈ ${rupiah(total / n(yieldQty))} per porsi` : "")} />
    </div>
  );
}

export default function Calculators() {
  const [tab, setTab] = useState<"labor" | "overhead">("labor");
  return (
    <>
      <div className="seg big">
        <button type="button" className={tab === "labor" ? "on" : ""} onClick={() => setTab("labor")}>Tenaga Kerja</button>
        <button type="button" className={tab === "overhead" ? "on" : ""} onClick={() => setTab("overhead")}>Overhead</button>
      </div>
      {tab === "labor" ? <Labor /> : <Overhead />}
    </>
  );
}
