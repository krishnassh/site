// single user admin: one password, kept in ADMIN_PASSWORD
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "admin";
const MAX_AGE = 60 * 60 * 24 * 7;

// changing the password signs everyone out
const sign = (value: string) =>
  createHmac("sha256", process.env.ADMIN_PASSWORD!).update(value).digest("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin() {
  // read the cookie first: it is what keeps admin pages from being prerendered
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!process.env.ADMIN_PASSWORD) return false;
  const [expires, signature] = cookie?.split(".") ?? [];
  return Boolean(
    signature && Number(expires) > Date.now() && same(signature, sign(expires)),
  );
}

export async function signIn(password: string) {
  if (
    !process.env.ADMIN_PASSWORD ||
    !same(sign(password), sign(process.env.ADMIN_PASSWORD))
  ) {
    return false;
  }
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
