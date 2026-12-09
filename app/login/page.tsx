import SubmitButton from "@/components/SubmitButton";
import Image from "next/image";
import { redirect } from "next/navigation";
import { authConfigured } from "@/lib/auth";
import { isLoggedIn } from "@/lib/session";
import { login } from "./actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  if (await isLoggedIn()) redirect("/");
  const { error } = await searchParams;
  const configured = authConfigured();

  return (
    <div className="login">
      <div className="card">
        <Image src="/logo.png" alt="Logo Sendok Garpu Cake" width={96} height={96} priority />
        <h1 className="brand-title">Sendok Garpu Cake</h1>
        {!configured && (
          <div className="err">
            Login belum dikonfigurasi. Atur <code>ADMIN_USERNAME</code> dan{" "}
            <code>ADMIN_PASSWORD</code> di environment variables, lalu deploy ulang.
          </div>
        )}
        {error && configured && <div className="err">Username atau password salah.</div>}
        <form action={login}>
          <div><label>Username</label><input name="username" autoComplete="username" required autoFocus /></div>
          <div><label>Password</label><input name="password" type="password" autoComplete="current-password" required /></div>
          <SubmitButton pending="Masuk...">Masuk</SubmitButton>
        </form>
      </div>
    </div>
  );
}
