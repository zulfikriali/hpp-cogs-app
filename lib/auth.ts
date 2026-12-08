// Sesi login berbasis cookie bertanda tangan (HMAC-SHA256). Berjalan di runtime Node maupun Edge.
export const COOKIE = "session";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

const enc = new TextEncoder();

function secret() {
  return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || "";
}

export const authConfigured = () =>
  Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function hmac(data: string) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return `${exp}.${await hmac(exp)}`;
}

export async function verifySession(token?: string) {
  if (!token || !secret()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(exp));
}

// Bandingkan lewat hash agar waktu pemeriksaan tidak membocorkan panjang kredensial.
export async function checkCredentials(user: string, pass: string) {
  if (!authConfigured()) return false;
  const h = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  const [u1, u2, p1, p2] = await Promise.all([
    h(user), h(process.env.ADMIN_USERNAME!), h(pass), h(process.env.ADMIN_PASSWORD!),
  ]);
  return safeEqual(u1, u2) && safeEqual(p1, p2);
}
