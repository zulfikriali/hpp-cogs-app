import { listIngredients } from "@/lib/data";
import { unitCost, rupiah, num } from "@/lib/cogs";
import { saveIngredient, deleteIngredient } from "../actions";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  invalid: "Data tidak valid. Isi semua kolom; isi kemasan harus > 0.",
  duplicate: "Nama bahan sudah ada.",
  used: "Bahan masih dipakai di resep, hapus dari resep dulu.",
};

export default async function Ingredients({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const items = await listIngredients();

  return (
    <>
      <h1>Bahan Baku</h1>
      {error && <div className="err">{ERRORS[error] ?? "Terjadi kesalahan."}</div>}

      <div className="card">
        <h2>Tambah bahan</h2>
        <form action={saveIngredient} className="form-row">
          <div><label>Nama</label><input name="name" placeholder="Tepung terigu" required /></div>
          <div><label>Satuan</label><input name="unit" placeholder="gram" required /></div>
          <div><label>Isi per kemasan</label><input name="pack_size" type="number" step="any" min="0.001" placeholder="1000" required /></div>
          <div><label>Harga kemasan (Rp)</label><input name="pack_price" type="number" step="any" min="0" placeholder="14000" required /></div>
          <button>Tambah</button>
        </form>
        <p className="muted">Contoh: tepung 1 kg = isi 1000 gram, harga Rp14.000 → Rp14/gram.</p>
      </div>

      <div className="card">
        <h2>Daftar bahan ({items.length})</h2>
        {items.length === 0 ? <p className="muted">Belum ada bahan.</p> : (
          <table>
            <thead><tr><th>Edit</th><th className="r">Harga / satuan</th><th></th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>
                    <form action={saveIngredient} className="form-row">
                      <input type="hidden" name="id" value={i.id} />
                      <input name="name" defaultValue={i.name} required />
                      <input name="unit" defaultValue={i.unit} required />
                      <input name="pack_size" type="number" step="any" min="0.001" defaultValue={i.pack_size} required />
                      <input name="pack_price" type="number" step="any" min="0" defaultValue={i.pack_price} required />
                      <button className="ghost">Simpan</button>
                    </form>
                  </td>
                  <td className="r">{rupiah(unitCost(i))}/{i.unit}
                    <div className="muted">{num(unitCost(i), 2)}</div></td>
                  <td>
                    <form action={deleteIngredient}>
                      <input type="hidden" name="id" value={i.id} />
                      <button className="danger">Hapus</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
