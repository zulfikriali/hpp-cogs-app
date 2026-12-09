"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { convertFactor } from "@/lib/units";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = Number(String(f.get(k) ?? "0").replace(",", "."));
  return Number.isFinite(v) ? v : 0;
};

// ---------- Bahan baku ----------
export async function saveIngredient(f: FormData) {
  await requireAuth();
  const id = num(f, "id");
  const name = str(f, "name");
  const unit = str(f, "unit");
  const size = num(f, "pack_size");
  const price = num(f, "pack_price");
  if (!name || !unit || size <= 0 || price < 0) redirect("/ingredients?error=invalid");

  try {
    if (id) {
      await query(
        "UPDATE ingredients SET name=$1, unit=$2, pack_size=$3, pack_price=$4 WHERE id=$5",
        [name, unit, size, price, id],
      );
    } else {
      await query(
        "INSERT INTO ingredients (name, unit, pack_size, pack_price) VALUES ($1,$2,$3,$4)",
        [name, unit, size, price],
      );
    }
  } catch {
    redirect("/ingredients?error=duplicate");
  }
  revalidatePath("/", "layout");
  redirect(id ? "/ingredients?ok=saved" : "/ingredients?ok=added");
}

export async function deleteIngredient(f: FormData) {
  await requireAuth();
  try {
    await query("DELETE FROM ingredients WHERE id=$1", [num(f, "id")]);
  } catch {
    redirect("/ingredients?error=used");
  }
  revalidatePath("/", "layout");
  redirect("/ingredients?ok=deleted");
}

// ---------- Produk ----------
export async function createProduct(f: FormData) {
  await requireAuth();
  const name = str(f, "name");
  if (!name) redirect("/products/new");
  const rows = await query<{ id: number }>(
    "INSERT INTO products (name, yield_unit) VALUES ($1, 'pcs') RETURNING id",
    [name],
  );
  revalidatePath("/", "layout");
  redirect(`/products/${rows[0].id}`);
}

export async function updateProduct(f: FormData) {
  await requireAuth();
  const id = num(f, "id");
  const yieldQty = Math.max(num(f, "yield_qty"), 0.001);
  await query(
    `UPDATE products SET name=$1, yield_qty=$2, yield_unit=$3, labor_cost=$4,
       overhead_cost=$5, packaging_cost=$6, selling_price=$7, target_margin=$8
     WHERE id=$9`,
    [
      str(f, "name") || "Tanpa nama",
      yieldQty,
      str(f, "yield_unit") || "pcs",
      Math.max(num(f, "labor_cost"), 0),
      Math.max(num(f, "overhead_cost"), 0),
      Math.max(num(f, "packaging_cost"), 0),
      Math.max(num(f, "selling_price"), 0),
      Math.min(Math.max(num(f, "target_margin"), 0), 99),
      id,
    ],
  );
  revalidatePath("/", "layout");
  redirect(`/products/${id}?ok=saved`);
}

export async function deleteProduct(f: FormData) {
  await requireAuth();
  await query("DELETE FROM products WHERE id=$1", [num(f, "id")]);
  revalidatePath("/", "layout");
  redirect("/");
}

// ---------- Resep ----------
export async function addRecipeItem(f: FormData) {
  await requireAuth();
  const pid = num(f, "product_id");
  const iid = num(f, "ingredient_id");
  const qty = num(f, "qty");
  const unit = String(f.get("unit") ?? "").trim();
  if (iid && qty > 0) {
    // Satuan resep hanya boleh yang bisa dikonversi ke satuan bahan; satu query saja.
    const ing = await query<{ unit: string }>("SELECT unit FROM ingredients WHERE id=$1", [iid]);
    const ok = ing[0] && unit && unit !== ing[0].unit && convertFactor(unit, ing[0].unit) !== null;
    await query(
      `INSERT INTO recipe_items (product_id, ingredient_id, qty, unit) VALUES ($1,$2,$3,$4)
       ON CONFLICT (product_id, ingredient_id) DO UPDATE SET qty = EXCLUDED.qty, unit = EXCLUDED.unit`,
      [pid, iid, qty, ok ? unit : null],
    );
  }
  revalidatePath("/", "layout");
  redirect(`/products/${pid}?ok=${iid && qty > 0 ? "recipe-added" : "none"}`);
}

export async function removeRecipeItem(f: FormData) {
  await requireAuth();
  const pid = num(f, "product_id");
  await query("DELETE FROM recipe_items WHERE id=$1 AND product_id=$2", [
    num(f, "id"),
    pid,
  ]);
  revalidatePath("/", "layout");
  redirect(`/products/${pid}?ok=recipe-removed`);
}
