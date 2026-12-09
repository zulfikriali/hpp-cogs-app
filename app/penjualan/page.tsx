import Link from "next/link";
import { listProducts } from "@/lib/data";
import { rupiah, num } from "@/lib/cogs";
import {
  dateLabel, listSalesByMonth, monthLabel, monthOf, monthlySummary, notaNo, shiftMonth, todayWib,
} from "@/lib/sales";
import Toast from "@/components/Toast";

export const dynamic = "force-dynamic";
export const metadata = { title: "Penjualan - SENDOK GARPU" };

const OK: Record<string, string> = { deleted: "Nota berhasil dihapus" };
const pct = (a: number, b: number) => (b > 0 ? `${num((a / b) * 100, 1)}%` : "-");

export default async function Penjualan({
  searchParams,
}: { searchParams: Promise<{ bulan?: string; ok?: string }> }) {
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(sp.bulan ?? "") ? sp.bulan! : monthOf(todayWib());
  const [sales, summary, products] = await Promise.all([
    listSalesByMonth(month), monthlySummary(6), listProducts(),
  ]);

  const total = sales.reduce((s, x) => s + x.total, 0);
  const cost = sales.reduce((s, x) => s + x.cost, 0);
  const profit = total - cost;
  const targets = new Map(products.map((p) => [p.id, p.target_margin]));

  // Rekap per produk pada bulan ini.
  const per = new Map<string, { name: string; pid: number | null; qty: number; unit: string; total: number; cost: number }>();
  for (const s of sales) for (const it of s.items) {
    const k = it.product_id ? `p${it.product_id}` : `n${it.product_name}`;
    const e = per.get(k) ?? { name: it.product_name, pid: it.product_id, qty: 0, unit: it.unit, total: 0, cost: 0 };
    e.qty += it.qty; e.total += it.qty * it.price; e.cost += it.qty * it.hpp;
    per.set(k, e);
  }
  const perList = [...per.values()].sort((a, b) => (b.total - b.cost) - (a.total - a.cost));

  return (
    <>
      {sp.ok && OK[sp.ok] && <Toast key={Date.now()} message={OK[sp.ok]} />}
      <div className="row">
        <h1>Penjualan</h1>
        <Link className="btn" href="/penjualan/baru">+ Catat Penjualan</Link>
      </div>

      <div className="month-nav">
        <Link className="btn ghost" href={`/penjualan?bulan=${shiftMonth(month, -1)}`} aria-label="Bulan sebelumnya">‹</Link>
        <b>{monthLabel(month)}</b>
        <Link className="btn ghost" href={`/penjualan?bulan=${shiftMonth(month, 1)}`} aria-label="Bulan berikutnya">›</Link>
      </div>

      <div className="stats">
        <div className="stat"><span>Omzet</span><b>{rupiah(total)}</b></div>
        <div className="stat"><span>Total HPP</span><b>{rupiah(cost)}</b></div>
        <div className="stat"><span>Laba</span><b className={profit < 0 ? "bad" : "good"}>{rupiah(profit)}</b></div>
        <div className="stat hl"><span>Margin aktual</span><b>{pct(profit, total)}</b></div>
        <div className="stat"><span>Jumlah nota</span><b>{sales.length}</b></div>
      </div>

      <div className="card">
        <h2>Rekap per produk</h2>
        {perList.length === 0 ? (
          <p className="muted">Belum ada penjualan di bulan ini.</p>
        ) : (
          <div className="scroll"><table className="stack">
            <thead><tr><th>Produk</th><th className="r">Terjual</th><th className="r">Omzet</th><th className="r">Laba</th><th className="r">Margin</th><th className="r">Target</th></tr></thead>
            <tbody>
              {perList.map((e) => (
                <tr key={e.pid ?? e.name}>
                  <td data-label="Produk">{e.name}</td>
                  <td className="r" data-label="Terjual">{num(e.qty, 3)} {e.unit}</td>
                  <td className="r" data-label="Omzet">{rupiah(e.total)}</td>
                  <td className={`r ${e.total - e.cost < 0 ? "bad" : "good"}`} data-label="Laba">{rupiah(e.total - e.cost)}</td>
                  <td className="r" data-label="Margin">{pct(e.total - e.cost, e.total)}</td>
                  <td className="r" data-label="Target">{e.pid && targets.has(e.pid) ? `${num(targets.get(e.pid)!, 0)}%` : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="card">
        <h2>Riwayat nota</h2>
        {sales.length === 0 ? (
          <p className="muted">Belum ada nota di bulan ini.</p>
        ) : (
          <div className="scroll"><table className="stack">
            <thead><tr><th>Nota</th><th>Tanggal</th><th>Isi</th><th className="r">Total</th><th className="r">Laba</th><th></th></tr></thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id}>
                  <td data-label="Nota"><Link href={`/penjualan/${s.id}`}>{notaNo(s.sold_at, s.seq)}</Link></td>
                  <td data-label="Tanggal">{dateLabel(s.sold_at)}</td>
                  <td data-label="Isi">{s.items.map((i) => `${num(i.qty, 3)} ${i.product_name}`).join(", ")}</td>
                  <td className="r" data-label="Total">{rupiah(s.total)}</td>
                  <td className={`r ${s.profit < 0 ? "bad" : "good"}`} data-label="Laba">{rupiah(s.profit)}</td>
                  <td className="r"><Link className="btn ghost" href={`/penjualan/${s.id}`}>Lihat nota</Link></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="card">
        <h2>Perbandingan antar bulan</h2>
        {summary.length === 0 ? (
          <p className="muted">Belum ada data.</p>
        ) : (
          <div className="scroll"><table className="stack">
            <thead><tr><th>Bulan</th><th className="r">Nota</th><th className="r">Omzet</th><th className="r">Laba</th><th className="r">Margin</th></tr></thead>
            <tbody>
              {summary.map((m) => (
                <tr key={m.month}>
                  <td data-label="Bulan"><Link href={`/penjualan?bulan=${m.month}`}>{monthLabel(m.month)}</Link></td>
                  <td className="r" data-label="Nota">{m.count}</td>
                  <td className="r" data-label="Omzet">{rupiah(m.total)}</td>
                  <td className="r" data-label="Laba">{rupiah(m.total - m.cost)}</td>
                  <td className="r" data-label="Margin">{pct(m.total - m.cost, m.total)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </>
  );
}
