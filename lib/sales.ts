import { query } from "./db";

export type SaleItem = {
  id: number;
  product_id: number | null;
  product_name: string;
  unit: string;
  qty: number;
  price: number;
  hpp: number;
};

export type Sale = {
  id: number;
  sold_at: string; // YYYY-MM-DD
  seq: number;
  time: string; // HH.MM (WIB), saat tombol simpan diklik
  note: string;
  items: SaleItem[];
  total: number;
  cost: number;
  profit: number;
};

const n = (v: unknown) => Number(v);

export const notaNo = (soldAt: string, seq: number) =>
  `SG-${soldAt.replaceAll("-", "")}-${String(seq).padStart(3, "0")}`;

// Tanggal hari ini menurut WIB (YYYY-MM-DD).
export const todayWib = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

export const monthOf = (d: string) => d.slice(0, 7);

const DATE_SQL = "to_char(s.sold_at, 'YYYY-MM-DD')";

function build(rows: Record<string, unknown>[]): Sale[] {
  const map = new Map<number, Sale>();
  for (const r of rows) {
    const id = n(r.id);
    let s = map.get(id);
    if (!s) {
      s = {
        id,
        sold_at: String(r.sold_at),
        seq: n(r.seq),
        time: String(r.sold_time ?? ""),
        note: String(r.note ?? ""),
        items: [],
        total: 0,
        cost: 0,
        profit: 0,
      };
      map.set(id, s);
    }
    if (r.item_id != null) {
      const it: SaleItem = {
        id: n(r.item_id),
        product_id: r.product_id == null ? null : n(r.product_id),
        product_name: String(r.product_name),
        unit: String(r.unit),
        qty: n(r.qty),
        price: n(r.price),
        hpp: n(r.hpp),
      };
      s.items.push(it);
      s.total += it.qty * it.price;
      s.cost += it.qty * it.hpp;
    }
  }
  for (const s of map.values()) s.profit = s.total - s.cost;
  return [...map.values()];
}

const SELECT = `
  SELECT s.id, ${DATE_SQL} AS sold_at, s.seq, s.note,
         to_char(s.created_at AT TIME ZONE 'Asia/Jakarta', 'HH24.MI') AS sold_time,
         i.id AS item_id, i.product_id, i.product_name, i.unit, i.qty, i.price, i.hpp
  FROM sales s LEFT JOIN sale_items i ON i.sale_id = s.id`;

export async function getSale(id: number): Promise<Sale | null> {
  const rows = await query(`${SELECT} WHERE s.id = $1 ORDER BY i.id`, [id]);
  return build(rows)[0] ?? null;
}

// Penjualan satu bulan ("YYYY-MM"), terbaru di atas.
export async function listSalesByMonth(month: string): Promise<Sale[]> {
  const rows = await query(
    `${SELECT} WHERE to_char(s.sold_at, 'YYYY-MM') = $1 ORDER BY s.sold_at DESC, s.seq DESC, i.id`,
    [month],
  );
  return build(rows);
}

export type MonthSummary = { month: string; count: number; total: number; cost: number };

// Ringkasan per bulan (omzet dan HPP), bulan terbaru dulu.
export async function monthlySummary(limit = 6): Promise<MonthSummary[]> {
  const rows = await query(
    `SELECT to_char(s.sold_at, 'YYYY-MM') AS month,
            COUNT(DISTINCT s.id) AS count,
            COALESCE(SUM(i.qty * i.price), 0) AS total,
            COALESCE(SUM(i.qty * i.hpp), 0) AS cost
     FROM sales s LEFT JOIN sale_items i ON i.sale_id = s.id
     GROUP BY 1 ORDER BY 1 DESC LIMIT $1`,
    [limit],
  );
  return rows.map((r) => ({
    month: String(r.month),
    count: n(r.count),
    total: n(r.total),
    cost: n(r.cost),
  }));
}

export const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function monthLabel(m: string) {
  const [y, mm] = m.split("-");
  return `${MONTHS[Number(mm) - 1]} ${y}`;
}

export function dateLabel(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

export function shiftMonth(m: string, delta: number) {
  const [y, mm] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mm - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
