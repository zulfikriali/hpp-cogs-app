import Calculators from "./Calculators";

export default function KalkulatorBiaya() {
  return (
    <>
      <h1>Kalkulator Biaya</h1>
      <p className="muted" style={{ marginTop: -8 }}>
        Hitung tenaga kerja dan overhead per batch, lalu salin angkanya ke halaman produk. Data di sini tidak disimpan.
      </p>
      <Calculators />
    </>
  );
}
