"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearFailures, lockedFor, registerFailure } from "@/lib/rate-limit";
import { createSessionToken, safeEqual, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import type { ActionState } from "@/lib/types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const expectedEmail = process.env.AUTH_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.AUTH_PASSWORD;
  if (!expectedEmail || !expectedPassword || !process.env.AUTH_SECRET) {
    console.error("[auth] AUTH_EMAIL, AUTH_PASSWORD e AUTH_SECRET precisam estar configuradas.");
    return { ok: false, message: "Login indisponível no momento. Contate o administrador." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const wait = lockedFor(ip);
  if (wait > 0) return { ok: false, message: `Muitas tentativas. Tente novamente em ${Math.ceil(wait / 60)} min.` };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  // avalia os dois para não revelar qual deles errou pelo tempo de resposta
  const [emailOk, passwordOk] = await Promise.all([safeEqual(email, expectedEmail), safeEqual(password, expectedPassword)]);
  if (!emailOk || !passwordOk) {
    registerFailure(ip);
    await sleep(600); // desacelera tentativas em sequência
    return { ok: false, message: "E-mail ou senha incorretos." };
  }

  clearFailures(ip);
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/");
}

export async function logout(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
