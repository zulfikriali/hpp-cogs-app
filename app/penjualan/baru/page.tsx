import Link from "next/link";
import { getAllRecipes, listProducts } from "@/lib/data";
import { computeCogs } from "@/lib/cogs";
import { todayWib } from "@/lib/sales";
import SaleForm from "@/components/SaleForm";
import { createSale } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Catat Penjualan - SENDOK GARPU" };

export default async function NewSale({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const [products, recipes] = await Promise.all([listProducts(), getAllRecipes()]);

  const options = products.map((p) => {
    const c = computeCogs(p, recipes.get(p.id) ?? []);
    // Harga awal: harga jual yang sudah Anda isi, atau harga saran dibulatkan ke atas (kelipatan Rp500).
    const price = p.selling_price > 0 ? p.selling_price : Math.ceil(c.suggestedPrice / 500) * 500;
    return { id: p.id, name: p.name, unit: p.yield_unit, price, hpp: c.hpp };
  });

  return (
    <>
      <h1>Catat Penjualan</h1>
      {error && <div className="err">Data tidak valid. Pilih produk, isi jumlah, dan harga jual.</div>}
      <div className="card">
        {options.length === 0 ? (
          <p className="muted">Belum ada produk. Buat dulu di halaman <Link href="/">Produk</Link>.</p>
        ) : (
          <SaleForm products={options} today={todayWib()} action={createSale} />
        )}
      </div>
    </>
  );
}
