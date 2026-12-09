"use client";
import SubmitButton from "./SubmitButton";

import { useState } from "react";
import { compatibleUnits, convertFactor } from "@/lib/units";

type Ing = { id: number; name: string; unit: string; unitCost: number };

export default function RecipeAddForm({
  productId,
  ingredients,
  action,
}: {
  productId: number;
  ingredients: Ing[];
  action: (f: FormData) => void | Promise<void>;
}) {
  const [iid, setIid] = useState(ingredients[0]?.id ?? 0);
  const [unit, setUnit] = useState<string | null>(null);
  const [qty, setQty] = useState("");

  const ing = ingredients.find((i) => i.id === iid) ?? ingredients[0];
  const units = compatibleUnits(ing.unit);
  const u = unit && units.includes(unit) ? unit : ing.unit;
  const q = Number(qty.replace(",", "."));
  const f = convertFactor(u, ing.unit) ?? 1;
  const cost = Number.isFinite(q) && q > 0 ? q * f * ing.unitCost : 0;

  return (
    <form action={action} className="form-row recipe-form">
      <input type="hidden" name="product_id" value={productId} />
      <div className="rf-ing">
        <label>Bahan</label>
        <select
          name="ingredient_id"
          value={iid}
          onChange={(e) => {
            setIid(Number(e.target.value));
            setUnit(null);
          }}
          required
        >
          {ingredients.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} (dicatat per {i.unit})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label>Jumlah</label>
        <input name="qty" type="number" step="any" min="0.001" required value={qty} onChange={(e) => setQty(e.target.value)} />
      </div>
      <div>
        <label>Satuan</label>
        <select name="unit" value={u} onChange={(e) => setUnit(e.target.value)}>
          {units.map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      </div>
      <SubmitButton>Tambah</SubmitButton>
      {cost > 0 && (
        <p className="muted" style={{ gridColumn: "1 / -1", margin: 0 }}>
          Perkiraan biaya: <b>Rp {Math.round(cost).toLocaleString("id-ID")}</b>
          {u !== ing.unit && <> ({qty} {u} = {+(q * f).toPrecision(6)} {ing.unit})</>}
        </p>
      )}
    </form>
  );
}
