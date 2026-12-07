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
        <Link className="btn" href="/products/new">+ Produk baru</Link>
      </div>
      <div className="card">
        {products.length === 0 ? (
          <p className="muted">
            Belum ada produk. Mulai dengan menambah <Link href="/ingredients">bahan baku</Link>,
            lalu buat produk dan resepnya.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Produk</th><th className="r">HPP / unit</th><th className="r">Harga jual</th>
                <th className="r">Laba / unit</th><th className="r">Margin</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const c = computeCogs(p, recipes.get(p.id) ?? []);
                return (
                  <tr key={p.id}>
                    <td><Link href={`/products/${p.id}`}>{p.name}</Link>
                      <div className="muted">{num(p.yield_qty)} {p.yield_unit}/batch</div></td>
                    <td className="r">{rupiah(c.hpp)}</td>
                    <td className="r">{rupiah(p.selling_price)}</td>
                    <td className={`r ${c.profit < 0 ? "bad" : "good"}`}>{rupiah(c.profit)}</td>
                    <td className={`r ${c.margin < 0 ? "bad" : ""}`}>
                      {p.selling_price > 0 ? num(c.margin, 1) + "%" : "-"}</td>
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
