export const metadata = { title: "Panduan Pengguna - SENDOK GARPU" };

const TOC = [
  ["alur", "Alur singkat memakai aplikasi"],
  ["harga-satuan", "Harga per satuan bahan"],
  ["isi-kemasan", "Isi per kemasan dan satuan"],
  ["tenaga-kerja", "Tenaga kerja per batch"],
  ["overhead", "Overhead per batch"],
  ["hpp", "HPP per unit"],
  ["margin", "Margin, markup, dan harga jual saran"],
  ["target-margin", "Cara menentukan target margin"],
  ["penjualan", "Mencatat penjualan dan nota"],
  ["tanya-jawab", "Tanya-jawab singkat"],
] as const;

function Rumus({ children }: { children: React.ReactNode }) {
  return <div className="rumus">{children}</div>;
}

function Contoh({ title = "Contoh", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="contoh">
      <b>{title}</b>
      {children}
    </div>
  );
}

function Top() {
  return <a className="to-top small" href="#atas">↑ Kembali ke daftar isi</a>;
}

export default function Panduan() {
  return (
    <div className="guide">
      <h1 id="atas">Panduan Pengguna</h1>
      <p className="muted" style={{ marginTop: -8 }}>
        Ringkasan rumus dan cara mengisi aplikasi ini, lengkap dengan contoh angka.
      </p>

      <nav className="card toc" aria-label="Daftar isi">
        <h2>Daftar isi</h2>
        <ol>
          {TOC.map(([id, label]) => (
            <li key={id}><a href={`#${id}`}>{label}</a></li>
          ))}
        </ol>
      </nav>

      <section className="card" id="alur">
        <h2>1. Alur singkat memakai aplikasi</h2>
        <ol>
          <li><b>Bahan Baku</b>: masukkan bahan yang Anda beli beserta harga kemasannya.</li>
          <li><b>Produk → Produk Baru</b>: buat produk (misalnya satu cake utuh), lalu isi <b>resep</b>, yaitu bahan dan jumlahnya untuk satu batch.</li>
          <li><b>Kalkulator Biaya</b>: hitung tenaga kerja dan overhead per batch, lalu salin angkanya.</li>
          <li>Di halaman produk, isi <b>Tenaga kerja</b>, <b>Overhead</b>, <b>Kemasan</b>, dan <b>Target margin</b>, lalu klik Simpan.</li>
          <li>Baca kartu <b>Harga jual saran</b>. Itulah harga yang disarankan. Kolom Harga jual boleh dikosongkan.</li>
        </ol>
        <Top />
      </section>

      <section className="card" id="harga-satuan">
        <h2>2. Harga per satuan bahan</h2>
        <p>Aplikasi mengubah harga kemasan menjadi harga per satuan, lalu mengalikannya dengan jumlah yang dipakai di resep.</p>
        <Rumus>harga per satuan = harga kemasan ÷ isi per kemasan<br />biaya di resep = jumlah dipakai × harga per satuan</Rumus>
        <Contoh>
          <p>Tepung Rp12.500 per kemasan 1.000 gr.</p>
          <ul>
            <li>Harga per gram = 12.500 ÷ 1.000 = <b>Rp12,5/gr</b></li>
            <li>Dipakai 200 gr, jadi biaya = 200 × 12,5 = <b>Rp2.500</b></li>
          </ul>
        </Contoh>
        <Top />
      </section>

      <section className="card" id="isi-kemasan">
        <h2>3. Isi per kemasan dan satuan</h2>
        <ul>
          <li><b>Isi per kemasan</b>: berapa banyak bahan di dalam satu kemasan yang Anda beli.</li>
          <li><b>Satuan</b>: satuan yang Anda pakai di resep (gr, kg, ml, l, butir/pcs, sdm, sdt, dll).</li>
          <li><b>Harga kemasan</b>: harga satu kemasan itu.</li>
        </ul>
        <div className="scroll"><table>
          <thead><tr><th>Bahan</th><th className="r">Isi per kemasan</th><th>Satuan</th><th className="r">Harga kemasan</th><th className="r">Harga per satuan</th></tr></thead>
          <tbody>
            <tr><td>Tepung 1 kg</td><td className="r">1000</td><td>gr</td><td className="r">Rp14.000</td><td className="r">Rp14/gr</td></tr>
            <tr><td>Susu cair 1 liter</td><td className="r">1000</td><td>ml</td><td className="r">Rp18.000</td><td className="r">Rp18/ml</td></tr>
            <tr><td>Telur 1 tray</td><td className="r">30</td><td>pcs</td><td className="r">Rp54.000</td><td className="r">Rp1.800/pcs</td></tr>
            <tr><td>Mentega 250 gr</td><td className="r">250</td><td>gr</td><td className="r">Rp25.000</td><td className="r">Rp100/gr</td></tr>
          </tbody>
        </table></div>
        <div className="tip">
          <b>Satuan di resep boleh berbeda.</b> Bahan dicatat per <code>kg</code>, di resep cukup tulis <code>200</code> lalu pilih
          satuan <code>gr</code>. Aplikasi mengubahnya otomatis, termasuk harganya. Konversi hanya antar satuan sejenis:
          mg, gr, ons, kg (berat) dan ml, l, sdt, sdm, cup (volume: 1 sdt = 5 ml, 1 sdm = 15 ml, 1 cup = 240 ml).
          Berat tidak bisa diubah ke butir, jadi bahan yang dihitung per butir (telur) catat saja dalam <code>pcs</code>.
        </div>
        <Top />
      </section>

      <section className="card" id="tenaga-kerja">
        <h2>4. Tenaga kerja per batch</h2>
        <p>Biaya tenaga kerja untuk satu kali produksi. Angka ini lalu dibagi ke semua unit yang dihasilkan.</p>
        <Rumus>tenaga kerja per batch = tarif per jam × lama mengerjakan (jam) × jumlah orang<br />tarif per jam (dari gaji) = gaji sebulan ÷ jam kerja sebulan</Rumus>
        <Contoh>
          <ul>
            <li>Tarif Rp15.000/jam, mengerjakan 40 menit, 1 orang.</li>
            <li>40 ÷ 60 jam × 15.000 = <b>Rp10.000 per batch</b>.</li>
            <li>Kalau satu batch menghasilkan 12 porsi, tenaga kerja per porsi = Rp833.</li>
          </ul>
        </Contoh>
        <ul>
          <li>Hitung hanya waktu yang benar-benar dikerjakan. Waktu menunggu oven tidak dihitung.</li>
          <li>Kalau Anda mengerjakan sendiri, isi upah wajar untuk diri sendiri. <b>Jangan 0</b>, karena HPP jadi terlihat terlalu murah.</li>
          <li>Pakai menu <b>Kalkulator Biaya</b> supaya tidak perlu menghitung manual.</li>
        </ul>
        <Top />
      </section>

      <section className="card" id="overhead">
        <h2>5. Overhead per batch</h2>
        <p>Biaya produksi selain bahan baku dan tenaga kerja: gas, listrik, air, sewa, penyusutan alat, dan sejenisnya.</p>
        <Rumus>gas per batch = (harga tabung ÷ lama tabung habis dalam jam) × jam oven menyala<br />listrik per alat = (watt ÷ 1.000) × (menit pakai ÷ 60) × tarif per kWh<br />listrik per batch = jumlah listrik semua alat<br />biaya bulanan per batch = total biaya bulanan ÷ jumlah batch sebulan<br />overhead per batch = gas + listrik + biaya bulanan per batch</Rumus>
        <Contoh>
          <ul>
            <li>Gas: tabung Rp25.000 habis dalam 15 jam, oven menyala 1 jam, jadi <b>Rp1.667</b>.</li>
            <li>Listrik: mixer 300 watt dipakai 30 menit = 0,15 kWh × Rp1.500 = <b>Rp225</b>. Alat lain (misalnya oven listrik) dihitung dengan cara yang sama, lalu dijumlahkan.</li>
            <li>Bulanan: sewa 500.000 + air 50.000 + penyusutan alat 83.000 + lain-lain 40.000 = 673.000. Dibagi 60 batch = <b>Rp11.217</b>.</li>
            <li>Overhead per batch = 1.667 + 225 + 11.217 ≈ <b>Rp13.108</b> (selisih Rp1 karena pembulatan).</li>
          </ul>
        </Contoh>
        <ul>
          <li>Penyusutan alat = harga alat ÷ umur pakai (bulan). Contoh: Rp3.000.000 ÷ 36 bulan = Rp83.000 per bulan.</li>
          <li><b>Kemasan jangan dimasukkan ke overhead.</b> Isi di kolom <b>Kemasan / unit</b>, karena biayanya naik sebanding dengan jumlah unit.</li>
          <li>Tidak perlu terlalu presisi. Perkiraan yang masuk akal lebih baik daripada mengisi 0.</li>
        </ul>
        <Top />
      </section>

      <section className="card" id="hpp">
        <h2>6. HPP per unit</h2>
        <p>HPP (Harga Pokok Penjualan) adalah seluruh biaya untuk menghasilkan satu unit produk.</p>
        <Rumus>HPP per unit = (bahan + tenaga kerja + overhead) ÷ hasil per batch + kemasan per unit</Rumus>
        <Contoh title="Contoh: cake utuh (satu cake = satu unit)">
          <ul>
            <li>Hasil per batch = <b>1</b>, satuan hasil = <code>pcs</code>. Resep, tenaga kerja, dan overhead diisi untuk satu cake.</li>
            <li>Bahan Rp45.000 + tenaga kerja Rp11.250 + overhead Rp5.000 = Rp61.250. Dibagi 1 = Rp61.250.</li>
            <li>Ditambah kemasan Rp6.000, jadi HPP per cake = <b>Rp67.250</b>.</li>
          </ul>
        </Contoh>
        <ul>
          <li>Satu adonan menghasilkan beberapa cake (misalnya 2 loyang)? Isi <b>Hasil per batch = 2</b>, dan isi resep serta tenaga kerja untuk seluruh batch.</li>
          <li>Cake dengan ukuran berbeda sebaiknya dibuat sebagai <b>produk terpisah</b> (misalnya Chesee Cake 16 cm dan 20 cm), karena bahannya berbeda.</li>
        </ul>
        <Top />
      </section>

      <section className="card" id="margin">
        <h2>7. Margin, markup, dan harga jual saran</h2>
        <Rumus>laba per unit = harga jual − HPP<br />margin = laba ÷ harga jual × 100%<br />markup = laba ÷ HPP × 100%<br />harga jual saran = HPP ÷ (1 − target margin)</Rumus>
        <Contoh title="Contoh margin dan markup">
          <p>HPP Rp20.000, dijual Rp30.000. Laba Rp10.000.</p>
          <ul>
            <li>Margin = 10.000 ÷ 30.000 = <b>33%</b> (dari harga jual)</li>
            <li>Markup = 10.000 ÷ 20.000 = <b>50%</b> (dari HPP)</li>
          </ul>
          <p>Aplikasi ini memakai hitungan <b>margin</b> untuk target dan harga saran.</p>
        </Contoh>
        <Contoh title="Contoh harga jual saran">
          <ul>
            <li>HPP Rp20.000, target margin 40%.</li>
            <li>Harga saran = 20.000 ÷ (1 − 0,40) = 20.000 ÷ 0,6 = <b>Rp33.333</b>.</li>
            <li>Laba = Rp13.333, yaitu tepat 40% dari harga jual. Bulatkan ke harga yang enak dijual, misalnya Rp34.000.</li>
          </ul>
        </Contoh>
        <p><b>Margin untuk apa?</b> HPP hanya biaya membuat cake. Margin menutup hal-hal yang tidak ada di HPP: cake gagal atau tidak terjual, ongkos kirim dan potongan marketplace, diskon dan iklan, biaya tetap, serta penghasilan dan dana pengembangan usaha Anda.</p>
        <Top />
      </section>

      <section className="card" id="target-margin">
        <h2>8. Cara menentukan target margin</h2>
        <p>Tidak ada angka yang benar untuk semua orang. Cara aman untuk pemula:</p>
        <ol>
          <li><b>Mulai dari kisaran umum.</b> Untuk kue rumahan biasanya 30–50%. Mulai dari <b>40%</b>.</li>
          <li><b>Sesuaikan dengan situasi.</b>
            <div className="scroll"><table>
              <thead><tr><th>Situasi</th><th>Margin cenderung</th></tr></thead>
              <tbody>
                <tr><td>Cake custom, dekorasi rumit, pesanan khusus</td><td>Lebih tinggi (50–60%)</td></tr>
                <tr><td>Banyak pesaing, harga pasar rendah</td><td>Lebih rendah (25–35%)</td></tr>
                <tr><td>Jual lewat marketplace atau antar jauh</td><td>Naikkan 5–15%</td></tr>
                <tr><td>Produk baru dan sedikit terjual</td><td>Lebih tinggi</td></tr>
              </tbody>
            </table></div>
          </li>
          <li><b>Cek harga pasar.</b> Bandingkan harga saran dengan cake serupa di sekitar Anda atau di marketplace.</li>
          <li><b>Hitung dari target penghasilan.</b> Mau laba Rp3.000.000 per bulan dan sanggup membuat 30 cake? Berarti laba per cake sekitar Rp100.000. Cek apakah harga yang dihasilkan masuk akal di pasar.</li>
        </ol>
        <div className="tip">Margin di bawah 10% hampir tidak menyisakan laba. Satu cake gagal atau potongan marketplace saja bisa membuat Anda rugi.</div>
        <Top />
      </section>

      <section className="card" id="penjualan">
        <h2>9. Mencatat penjualan dan nota</h2>
        <p>Menu <b>Penjualan</b> dipakai setelah cake diserahkan dan dibayar lunas. Tujuannya melihat untung yang sebenarnya, bukan hanya perkiraan.</p>
        <ol>
          <li>Buka <b>Penjualan → Catat Penjualan</b>. Pilih produk, isi jumlah, dan cek <b>harga jual sebenarnya</b> (awalnya terisi harga jual atau harga saran, boleh diubah, misalnya karena ada tambahan hiasan).</li>
          <li>Tekan <b>Simpan &amp; buat nota</b>. Nota muncul dengan nomor otomatis, tanggal, dan jam saat tombol itu ditekan.</li>
          <li>Tekan <b>Bagikan ke WhatsApp</b> (memakai menu bagi HP) atau <b>Simpan gambar</b> untuk menyimpannya ke galeri.</li>
        </ol>
        <div className="tip">
          <b>HPP dikunci saat dicatat.</b> Kalau harga bahan naik dan HPP produk berubah nanti, penjualan yang lama tidak ikut berubah.
          Laporan bulan lalu tetap sesuai kondisi saat itu.
        </div>
        <ul>
          <li>Nota tidak menampilkan HPP dan laba, jadi aman dikirim ke pelanggan.</li>
          <li>Nota tidak bisa diedit. Kalau ada yang salah, hapus nota lalu catat ulang.</li>
          <li>Halaman <b>Penjualan</b> menampilkan omzet, HPP, laba, margin aktual, rekap per produk (dibandingkan target margin), dan perbandingan antar bulan.</li>
        </ul>
        <Top />
      </section>

      <section className="card" id="tanya-jawab">
        <h2>10. Tanya-jawab singkat</h2>
        <h3>Kenapa Harga jual boleh kosong?</h3>
        <p>Tujuan aplikasi ini mencari harga terbaik, dan itu dijawab oleh <b>Harga jual saran</b>. Kolom Harga jual hanya untuk membandingkan dengan harga yang sudah Anda pakai. Kalau kosong (0), Laba dan Margin ditampilkan &quot;-&quot;.</p>
        <h3>Saya jual cake utuh, bukan potongan. Apa yang diisi?</h3>
        <p>Satu cake = satu unit. Isi <b>Hasil per batch = 1</b>, satuan hasil <code>pcs</code>, dan semua biaya untuk satu cake.</p>
        <h3>Tenaga kerja dan overhead ikut dibagi hasil per batch?</h3>
        <p>Ya. Keduanya diisi per batch, lalu aplikasi membaginya dengan hasil per batch. Kemasan tidak dibagi karena diisi per unit.</p>
        <h3>Harga bahan naik, apa yang harus dilakukan?</h3>
        <p>Ubah harga kemasan di menu <b>Bahan Baku</b>. HPP dan harga saran semua produk yang memakai bahan itu ikut berubah otomatis.</p>
        <Top />
      </section>
    </div>
  );
}
