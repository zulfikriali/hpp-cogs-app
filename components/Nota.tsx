import { rupiah, num } from "@/lib/cogs";
import { dateLabel, notaNo, type Sale } from "@/lib/sales";

// Tampilan nota. Sengaja tidak menampilkan HPP maupun laba.
// Latar dan warna tetap (tidak ikut mode gelap) supaya hasil gambarnya selalu sama.
export default function Nota({ sale, contact }: { sale: Sale; contact?: string }) {
  return (
    <div id="nota" className="nota">
      <div className="nota-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={64} height={64} />
        <div className="nota-brand">Sendok Garpu</div>
        <div className="nota-sub">Cake</div>
      </div>

      <div className="nota-meta">
        <div><span>No. Nota</span><b>{notaNo(sale.sold_at, sale.seq)}</b></div>
        <div><span>Tanggal</span><b>{dateLabel(sale.sold_at)}</b></div>
      </div>

      <div className="nota-items">
        {sale.items.map((it) => (
          <div className="nota-item" key={it.id}>
            <div className="ni-name">{it.product_name}</div>
            <div className="ni-line">
              <span>{num(it.qty, 3)} {it.unit} × {rupiah(it.price)}</span>
              <b>{rupiah(it.qty * it.price)}</b>
            </div>
          </div>
        ))}
      </div>

      {sale.note && <div className="nota-note">Catatan: {sale.note}</div>}

      <div className="nota-total"><span>TOTAL</span><b>{rupiah(sale.total)}</b></div>
      <div className="nota-paid">LUNAS</div>

      <div className="nota-foot">
        <div>Terima kasih sudah memesan</div>
        {contact && <div className="nota-contact">{contact}</div>}
      </div>
    </div>
  );
}
