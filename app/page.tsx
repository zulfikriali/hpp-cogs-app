import Link from "next/link";
import { getAllRecipes, listProducts } from "@/lib/data";
import { computeCogs, rupiah, num } from "@/lib/cogs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, recipes] = await Promise.all([listProducts(), getAllRecipes()]);

  return (
    <>
      <div className="row">
        <h1>Produk &amp; HPP</h1>
        <Link className="btn" href="/products/new">+ Produk Baru</Link>
      </div>
      <div className="card">
        {products.length === 0 ? (
          <p className="muted">
            Belum ada produk. Mulai dengan menambah <Link href="/ingredients">bahan baku</Link>,
            lalu buat produk dan resepnya.
          </p>
        ) : (
          <table className="stack">
            <thead>
              <tr>
                <th>Produk</th><th className="r">HPP / unit</th><th className="r">Harga saran</th><th className="r">Harga jual (opsional)</th>
                <th className="r">Laba / unit</th><th className="r">Margin</th><th className="r">Preview</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const c = computeCogs(p, recipes.get(p.id) ?? []);
                return (
                  <tr key={p.id}>
                    <td data-label="" className="first"><span className="pname">{p.name}</span>
                      <div className="muted">{num(p.yield_qty)} {p.yield_unit}/batch</div></td>
                    <td className="r" data-label="HPP / unit">{rupiah(c.hpp)}</td>
                    <td className="r" data-label="Harga saran"><span><b>{rupiah(c.suggestedPrice)}</b>
                      <div className="muted small">margin {num(p.target_margin, 0)}%</div></span></td>
                    <td className="r" data-label="Harga jual">{p.selling_price > 0 ? rupiah(p.selling_price) : "-"}</td>
                    <td data-label="Laba / unit" className={`r ${p.selling_price <= 0 ? "" : c.profit < 0 ? "bad" : "good"}`}>
                      {p.selling_price > 0 ? rupiah(c.profit) : "-"}</td>
                    <td data-label="Margin" className={`r ${c.margin < 0 ? "bad" : ""}`}>
                      {p.selling_price > 0 ? num(c.margin, 1) + "%" : "-"}</td>
                    <td className="r view" data-label="">
                      <Link href={`/products/${p.id}`} className="icon-btn" title="Lihat produk" aria-label={`Lihat ${p.name}`}>
                        <span className="only-sm">Lihat detail</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
