import SubmitButton from "@/components/SubmitButton";
import { listIngredients } from "@/lib/data";
import { unitCost, rupiahDetail } from "@/lib/cogs";
import { UNITS } from "@/lib/units";
import Toast from "@/components/Toast";
import ConfirmButton from "@/components/ConfirmButton";
import { saveIngredient, deleteIngredient } from "../actions";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  invalid: "Data tidak valid. Isi semua kolom; isi kemasan harus > 0.",
  duplicate: "Nama bahan sudah ada.",
  used: "Bahan masih dipakai di resep, hapus dari resep dulu.",
};

const OK: Record<string, string> = {
  added: "Bahan baku berhasil ditambahkan",
  saved: "Simpan sukses",
  deleted: "Bahan baku berhasil dihapus",
};

export default async function Ingredients({
  searchParams,
}: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const items = await listIngredients();

  return (
    <>
      <h1>Bahan Baku</h1>
      {ok && OK[ok] && <Toast key={Date.now()} message={OK[ok]} />}
      {error && <div className="err">{ERRORS[error] ?? "Terjadi kesalahan."}</div>}

      <div className="card">
        <h2>Tambah Bahan Baku</h2>
        <form action={saveIngredient} className="form-row">
          <div><label>Nama</label><input name="name" required /></div>
          <div><label>Isi per kemasan</label><input name="pack_size" type="number" step="any" min="0.001" required /></div>
          <div><label>Satuan</label>
            <select name="unit" required defaultValue="">
              <option value="" disabled>Pilih</option>
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select></div>
          <div><label>Harga kemasan (Rp)</label><input name="pack_price" type="number" step="any" min="0" required /></div>
          <SubmitButton>Tambah</SubmitButton>
        </form>
        <p className="muted">Contoh: tepung 1 kg = isi 1000 gram, harga Rp14.000 → Rp14/gram.</p>
      </div>

      <div className="card">
        <h2>Daftar Bahan Baku ({items.length})</h2>
        {items.length === 0 ? <p className="muted">Belum ada bahan.</p> : (
          <div className="scroll">
          <table className="stack">
            <thead>
              <tr>
                <th>Nama</th><th>Isi per kemasan</th><th>Satuan</th><th>Harga kemasan (Rp)</th>
                <th className="r pr">Harga / satuan</th><th className="c">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const f = `edit-${i.id}`;
                const units = UNITS.includes(i.unit) ? UNITS : [i.unit, ...UNITS];
                return (
                  <tr key={i.id}>
                    <td data-label="Nama">
                      <form id={f} action={saveIngredient}><input type="hidden" name="id" value={i.id} /></form>
                      <form id={`del-${i.id}`} action={deleteIngredient}><input type="hidden" name="id" value={i.id} /></form>
                      <input form={f} name="name" defaultValue={i.name} required />
                    </td>
                    <td data-label="Isi per kemasan"><input form={f} name="pack_size" type="number" step="any" min="0.001" defaultValue={i.pack_size} required /></td>
                    <td data-label="Satuan">
                      <select form={f} name="unit" defaultValue={i.unit} required>
                        {units.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </td>
                    <td data-label="Harga kemasan (Rp)"><input form={f} name="pack_price" type="number" step="any" min="0" defaultValue={i.pack_price} required /></td>
                    <td className="r pr" data-label="Harga / satuan">{rupiahDetail(unitCost(i))}/{i.unit}</td>
                    <td className="actions" data-label="">
                      <button form={f} className="ghost">Simpan</button>
                      <ConfirmButton form={`del-${i.id}`} className="danger" message={`Apakah yakin menghapus bahan baku "${i.name}"?`}>Hapus</ConfirmButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </>
  );
}
