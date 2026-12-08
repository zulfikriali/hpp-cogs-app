import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifySession } from "./auth";

export async function isLoggedIn() {
  return verifySession((await cookies()).get(COOKIE)?.value);
}

export async function requireAuth() {
  if (!(await isLoggedIn())) redirect("/login");
}
