export type Ingredient = {
  id: number;
  name: string;
  unit: string;
  pack_size: number;
  pack_price: number;
};

export type Product = {
  id: number;
  name: string;
  yield_qty: number;
  yield_unit: string;
  labor_cost: number;
  overhead_cost: number;
  packaging_cost: number;
  selling_price: number;
  target_margin: number;
};

export type RecipeLine = {
  id: number;
  ingredient_id: number;
  name: string;
  unit: string; // satuan yang dipakai di resep
  base_unit: string; // satuan bahan (dasar harga)
  qty: number;
  unit_cost: number; // harga per 1 satuan resep
  line_cost: number; // qty * unit_cost (sudah dikonversi)
};

export function unitCost(i: Pick<Ingredient, "pack_size" | "pack_price">) {
  return i.pack_size > 0 ? i.pack_price / i.pack_size : 0;
}

export function computeCogs(p: Product, lines: RecipeLine[]) {
  const ingredientCost = lines.reduce((s, l) => s + l.line_cost, 0);
  const batchCost = ingredientCost + p.labor_cost + p.overhead_cost;
  const perUnitBase = batchCost / p.yield_qty;
  const hpp = perUnitBase + p.packaging_cost; // HPP per unit
  const profit = p.selling_price - hpp;
  const margin = p.selling_price > 0 ? (profit / p.selling_price) * 100 : 0;
  const markup = hpp > 0 ? (profit / hpp) * 100 : 0;
  // harga jual agar margin = target (margin dihitung dari harga jual)
  const suggestedPrice =
    p.target_margin < 100 ? hpp / (1 - p.target_margin / 100) : 0;
  return {
    ingredientCost,
    batchCost,
    perUnitBase,
    hpp,
    profit,
    margin,
    markup,
    suggestedPrice,
  };
}

export const rupiah = (n: number) =>
  "Rp " + Math.round(n).toLocaleString("id-ID");

export const num = (n: number, d = 2) =>
  n.toLocaleString("id-ID", { maximumFractionDigits: d });

// Untuk harga per satuan bahan: tampilkan desimal (mis. Rp 12,5) agar tidak menyesatkan.
export const rupiahDetail = (n: number) =>
  "Rp " + n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
