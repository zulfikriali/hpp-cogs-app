export const UNITS = ["gr", "kg", "mg", "ons", "ml", "l", "sdm", "sdt", "cup", "pax", "pcs"];

// Satuan hasil produk (pcs = satu cake utuh)
export const YIELD_UNITS = ["pcs", "loyang", "buah", "porsi", "potong", "box", "pax"];

// Konversi satuan. Hanya satuan sekelompok yang bisa saling diubah.
// massa: dasar gr | volume: dasar ml (sdm = 15 ml, sdt = 5 ml, cup = 240 ml)
const FACTORS: Record<string, { group: string; f: number }> = {
  mg: { group: "massa", f: 0.001 },
  gr: { group: "massa", f: 1 },
  ons: { group: "massa", f: 100 },
  kg: { group: "massa", f: 1000 },
  ml: { group: "volume", f: 1 },
  sdt: { group: "volume", f: 5 },
  sdm: { group: "volume", f: 15 },
  cup: { group: "volume", f: 240 },
  l: { group: "volume", f: 1000 },
  pcs: { group: "pcs", f: 1 },
  pax: { group: "pax", f: 1 },
};

// Satuan yang boleh dipilih di resep untuk bahan bersatuan `unit` (yang pertama = satuan bahan itu sendiri).
export function compatibleUnits(unit: string): string[] {
  const g = FACTORS[unit]?.group;
  if (!g) return [unit];
  return [unit, ...UNITS.filter((u) => u !== unit && FACTORS[u]?.group === g)];
}

// Pengali untuk mengubah 1 `from` menjadi satuan `to`. null = tidak bisa dikonversi.
export function convertFactor(from: string, to: string): number | null {
  if (from === to) return 1;
  const a = FACTORS[from];
  const b = FACTORS[to];
  if (!a || !b || a.group !== b.group) return null;
  return a.f / b.f;
}
