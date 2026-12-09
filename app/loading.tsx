// Tampil seketika saat pindah halaman, selagi data dimuat.
export default function Loading() {
  return (
    <div className="card" aria-busy="true" aria-live="polite">
      <p className="muted" style={{ margin: 0 }}>Memuat...</p>
    </div>
  );
}
