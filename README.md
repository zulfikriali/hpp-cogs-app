# Kalkulator HPP / COGS Cake

Aplikasi untuk menghitung Harga Pokok Penjualan (HPP/COGS) dan harga jual cake.
Stack: **Next.js (App Router)** · **PostgreSQL** (`pg`) · deploy ke **Vercel**.

## Fitur
- **Bahan baku**: harga beli per kemasan → otomatis jadi harga per satuan (gram/ml/butir).
- **Produk & resep**: susun bahan + jumlah per batch.
- **Biaya lain**: tenaga kerja & overhead per batch, kemasan per unit.
- **Hasil**: HPP per batch & per unit, laba, margin, markup, dan **harga jual saran** dari target margin.

Rumus: `HPP/unit = (bahan + tenaga kerja + overhead) ÷ hasil per batch + kemasan`
dan `harga saran = HPP ÷ (1 − target margin)`.

## Jalankan lokal
```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL
npm run dev
```
Tabel dibuat otomatis saat aplikasi pertama kali mengakses database
(`sql/schema.sql`). Bisa juga manual: `npm run db:migrate`.

## Deploy ke Vercel
1. Push repo ke GitHub, lalu **Import** di Vercel.
2. Tambah database Postgres lewat **Storage / Marketplace** (Neon, Supabase, dll).
   Pastikan env var `DATABASE_URL` terisi (kalau integrasi memakai nama lain,
   mis. `POSTGRES_URL`, tambahkan `DATABASE_URL` dengan nilai yang sama).
3. Deploy. Tidak perlu langkah migrasi terpisah.

## Login
Semua halaman membutuhkan login. Kredensial **tidak** disimpan di kode (repo ini publik);
atur lewat environment variable di Vercel (**Settings → Environment Variables**, centang
Production dan Preview), lalu **Redeploy**:

| Variabel | Keterangan |
| --- | --- |
| `ADMIN_USERNAME` | Username admin (wajib) |
| `ADMIN_PASSWORD` | Password admin (wajib; gunakan yang panjang dan sulit ditebak) |
| `NOTA_CONTACT` | Opsional: teks kontak di bagian bawah nota (mis. nomor WhatsApp) |
| `AUTH_SECRET` | Opsional: kunci penanda tangan sesi. Jika kosong memakai `ADMIN_PASSWORD` |

Jika variabel belum diatur, halaman login menampilkan petunjuk dan tidak ada yang bisa masuk.
Sesi berlaku 7 hari. Tombol 🌙/☀️ mengganti mode gelap/terang (mengikuti pengaturan sistem secara default).
