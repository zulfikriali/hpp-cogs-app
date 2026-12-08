import { notFound } from "next/navigation";
import { getProduct, getRecipe, listIngredients } from "@/lib/data";
import { computeCogs, rupiah, rupiahDetail, num } from "@/lib/cogs";
import { YIELD_UNITS } from "@/lib/units";
import ConfirmButton from "@/components/ConfirmButton";
import { updateProduct, deleteProduct, addRecipeItem, removeRecipeItem } from "../../actions";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const product = await getProduct(id);
  if (!product) notFound();
  const [lines, ingredients] = await Promise.all([getRecipe(id), listIngredients()]);
  const c = computeCogs(product, lines);

  return (
    <>
      <h1>{product.name}</h1>

      <div className="stats">
        <div className="stat"><span>Biaya bahan / batch</span><b>{rupiah(c.ingredientCost)}</b></div>
        <div className="stat"><span>Total HPP / batch</span><b>{rupiah(c.batchCost)}</b></div>
        <div className="stat"><span>HPP / {product.yield_unit}</span><b>{rupiah(c.hpp)}</b></div>
        <div className="stat"><span>Laba / {product.yield_unit}</span>
          <b className={product.selling_price <= 0 ? "" : c.profit < 0 ? "bad" : "good"}>
            {product.selling_price > 0 ? rupiah(c.profit) : "-"}</b></div>
        <div className="stat"><span>Margin · Markup</span>
          <b>{product.selling_price > 0 ? `${num(c.margin, 1)}% · ${num(c.markup, 1)}%` : "-"}</b></div>
        <div className="stat hl"><span>Harga jual saran ({num(product.target_margin, 0)}% margin)</span>
          <b>{rupiah(c.suggestedPrice)}</b></div>
      </div>

      <div className="card">
        <h2>Resep (per batch)</h2>
        <table>
          <thead><tr><th>Bahan</th><th className="r">Jumlah</th><th className="r hide-sm">Harga/satuan</th><th className="r">Biaya</th><th></th></tr></thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{l.name}</td>
                <td className="r">{num(l.qty, 3)} {l.unit}</td>
                <td className="r hide-sm">{rupiahDetail(l.unit_cost)}</td>
                <td className="r">{rupiah(l.line_cost)}</td>
                <td className="r">
                  <form action={removeRecipeItem} className="inline">
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="product_id" value={id} />
                    <ConfirmButton className="danger" ariaLabel={`Hapus ${l.name} dari resep`} message={`Hapus ${l.name} dari resep?`}>×</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {lines.length === 0 && <tr><td colSpan={5} className="muted">Belum ada bahan di resep.</td></tr>}
            {lines.length > 0 && (
              <tr><td colSpan={3}><b>Total bahan</b></td><td className="r"><b>{rupiah(c.ingredientCost)}</b></td><td /></tr>
            )}
          </tbody>
        </table>

        <h2 style={{ marginTop: 20 }}>Tambah bahan ke resep</h2>
        {ingredients.length === 0 ? (
          <p className="muted">Tambah dulu di halaman <a href="/ingredients">Bahan Baku</a>.</p>
        ) : (
          <form action={addRecipeItem} className="form-row" style={{ gridTemplateColumns: "3fr 1fr auto" }}>
            <input type="hidden" name="product_id" value={id} />
            <div><label>Bahan</label>
              <select name="ingredient_id" required>
                {ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
              </select></div>
            <div><label>Jumlah</label><input name="qty" type="number" step="any" min="0.001" required /></div>
            <button>Tambah</button>
          </form>
        )}
      </div>

      <div className="card">
        <h2>Biaya lain &amp; harga jual</h2>
        <form id="edit-product" action={updateProduct}>
          <input type="hidden" name="id" value={id} />
          <div className="grid end">
            <div><label>Nama</label><input name="name" defaultValue={product.name} required /></div>
            <div><label>Hasil per batch</label><input name="yield_qty" type="number" step="any" min="0.001" defaultValue={product.yield_qty} required /></div>
            <div><label>Satuan hasil</label>
              <select name="yield_unit" defaultValue={product.yield_unit} required>
                {(YIELD_UNITS.includes(product.yield_unit) ? YIELD_UNITS : [product.yield_unit, ...YIELD_UNITS]).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select></div>
            <div><label>Tenaga kerja / batch (Rp)</label><input name="labor_cost" type="number" step="any" min="0" defaultValue={product.labor_cost} /></div>
            <div><label>Overhead / batch (Rp) <span title="gas, listrik, dll">ⓘ</span></label><input name="overhead_cost" type="number" step="any" min="0" defaultValue={product.overhead_cost} /></div>
            <div><label>Kemasan / unit (Rp)</label><input name="packaging_cost" type="number" step="any" min="0" defaultValue={product.packaging_cost} /></div>
            <div><label>Harga jual / unit (Rp) · opsional</label><input name="selling_price" type="number" step="any" min="0" defaultValue={product.selling_price} /></div>
            <div><label>Target margin (%)</label><input name="target_margin" type="number" step="any" min="0" max="99" defaultValue={product.target_margin} /></div>
          </div>
          <p className="muted">Harga jual boleh dikosongkan (0): lihat <b>Harga jual saran</b> di atas. Isi hanya untuk membandingkan dengan harga yang sudah Anda pakai.</p>
          <p className="muted">HPP/unit = (bahan + tenaga kerja + overhead) ÷ hasil per batch + kemasan. Bingung mengisi tenaga kerja dan overhead? Pakai <a href="/kalkulator">Kalkulator Biaya</a> atau baca <a href="/panduan">Panduan Pengguna</a>.</p>
        </form>
        <form id="delete-product" action={deleteProduct}>
          <input type="hidden" name="id" value={id} />
        </form>
        <div className="btn-row">
          <button form="edit-product">Simpan</button>
          <ConfirmButton form="delete-product" className="danger" message={`Hapus produk "${product.name}" beserta resepnya? Tindakan ini tidak bisa dibatalkan.`}>Hapus produk</ConfirmButton>
        </div>
      </div>
    </>
  );
}
