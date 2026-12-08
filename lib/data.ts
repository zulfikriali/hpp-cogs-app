import { query } from "./db";
import { convertFactor } from "./units";
import { unitCost, type Ingredient, type Product, type RecipeLine } from "./cogs";

const n = (v: unknown) => Number(v);

function toIngredient(r: Record<string, unknown>): Ingredient {
  return {
    id: n(r.id),
    name: String(r.name),
    unit: String(r.unit),
    pack_size: n(r.pack_size),
    pack_price: n(r.pack_price),
  };
}

function toProduct(r: Record<string, unknown>): Product {
  return {
    id: n(r.id),
    name: String(r.name),
    yield_qty: n(r.yield_qty),
    yield_unit: String(r.yield_unit),
    labor_cost: n(r.labor_cost),
    overhead_cost: n(r.overhead_cost),
    packaging_cost: n(r.packaging_cost),
    selling_price: n(r.selling_price),
    target_margin: n(r.target_margin),
  };
}

export async function listIngredients() {
  const rows = await query("SELECT * FROM ingredients ORDER BY name");
  return rows.map(toIngredient);
}

export async function listProducts() {
  const rows = await query("SELECT * FROM products ORDER BY name");
  return rows.map(toProduct);
}

export async function getProduct(id: number) {
  const rows = await query("SELECT * FROM products WHERE id = $1", [id]);
  return rows[0] ? toProduct(rows[0]) : null;
}

function toLine(r: Record<string, unknown>): RecipeLine {
  const baseUnit = String(r.unit);
  // Satuan resep; bila kosong atau tidak cocok dengan satuan bahan, pakai satuan bahan.
  let unit = r.recipe_unit ? String(r.recipe_unit) : baseUnit;
  let factor = convertFactor(unit, baseUnit);
  if (factor === null) {
    unit = baseUnit;
    factor = 1;
  }
  const costPerBase = unitCost({ pack_size: n(r.pack_size), pack_price: n(r.pack_price) });
  const uc = costPerBase * factor; // harga per 1 satuan resep
  return {
    id: n(r.id),
    ingredient_id: n(r.ingredient_id),
    name: String(r.name),
    unit,
    base_unit: baseUnit,
    qty: n(r.qty),
    unit_cost: uc,
    line_cost: uc * n(r.qty),
  };
}

const LINE_SQL = `
  SELECT ri.id, ri.product_id, ri.ingredient_id, ri.qty, ri.unit AS recipe_unit,
         i.name, i.unit, i.pack_size, i.pack_price
  FROM recipe_items ri JOIN ingredients i ON i.id = ri.ingredient_id`;

export async function getRecipe(productId: number) {
  const rows = await query(`${LINE_SQL} WHERE ri.product_id = $1 ORDER BY i.name`, [
    productId,
  ]);
  return rows.map(toLine);
}

export async function getAllRecipes() {
  const rows = await query(`${LINE_SQL}`);
  const map = new Map<number, RecipeLine[]>();
  for (const r of rows) {
    const pid = n(r.product_id);
    (map.get(pid) ?? map.set(pid, []).get(pid)!).push(toLine(r));
  }
  return map;
}
