import { notFound } from "next/navigation";
import Link from "next/link";
import { getSale, notaNo } from "@/lib/sales";
import Nota from "@/components/Nota";
import NotaShare from "@/components/NotaShare";
import Toast from "@/components/Toast";
import ConfirmButton from "@/components/ConfirmButton";
import { deleteSale } from "../../actions";

export const dynamic = "force-dynamic";

const OK: Record<string, string> = { created: "Penjualan tersimpan. Nota siap dibagikan" };

export default async function SalePage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [sale, { ok }] = await Promise.all([getSale(id), searchParams]);
  if (!sale) notFound();
  const no = notaNo(sale.sold_at, sale.seq);

  return (
    <>
      {ok && OK[ok] && <Toast key={Date.now()} message={OK[ok]} />}
      <div className="row">
        <h1>Nota {no}</h1>
        <Link className="btn ghost" href="/penjualan">← Riwayat penjualan</Link>
      </div>

      <div className="nota-page">
        <Nota sale={sale} contact={process.env.NOTA_CONTACT} />
        <div className="nota-side">
          <NotaShare filename={`nota-${no}.png`} />
          <p className="muted small">
            Nota tidak menampilkan HPP maupun laba. Nota yang sudah dikirim tidak bisa diedit;
            kalau ada yang salah, hapus lalu catat ulang.
          </p>
          <form action={deleteSale}>
            <input type="hidden" name="id" value={sale.id} />
            <ConfirmButton className="danger" message={`Apakah yakin menghapus nota ${no}?`}>Hapus nota</ConfirmButton>
          </form>
        </div>
      </div>
    </>
  );
}
