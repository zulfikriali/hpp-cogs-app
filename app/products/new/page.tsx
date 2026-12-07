import { createProduct } from "../../actions";

export default function NewProduct() {
  return (
    <>
      <h1>Produk baru</h1>
      <div className="card">
        <form action={createProduct} className="grid">
          <div><label>Nama cake</label><input name="name" placeholder="Brownies Coklat" required autoFocus /></div>
          <div style={{ alignSelf: "end" }}><button>Buat &amp; isi resep</button></div>
        </form>
      </div>
    </>
  );
}
