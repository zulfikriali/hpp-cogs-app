import SubmitButton from "@/components/SubmitButton";
import { createProduct } from "../../actions";

export default function NewProduct() {
  return (
    <>
      <h1>Produk Baru</h1>
      <div className="card">
        <form action={createProduct} className="grid">
          <div><label>Nama Produk</label><input name="name" required autoFocus /></div>
          <div style={{ alignSelf: "end" }}><SubmitButton pending="Membuat...">Buat Produk</SubmitButton></div>
        </form>
      </div>
    </>
  );
}
