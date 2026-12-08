"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, MAX_AGE, checkCredentials, createSession } from "@/lib/auth";

export async function login(f: FormData) {
  const ok = await checkCredentials(
    String(f.get("username") ?? "").trim(),
    String(f.get("password") ?? ""),
  );
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700)); // perlambat tebak-tebakan password
    redirect("/login?error=1");
  }
  (await cookies()).set(COOKIE, await createSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}
