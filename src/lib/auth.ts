import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { APIContext } from "astro";
import { ADMIN_EMAILS } from "./env";
import { jsonResponse } from "./http";
import { createSupabaseServerClient } from "./supabase";

export interface AdminSession {
  supabase: SupabaseClient;
  user: User;
  headers: Record<string, string>;
}

export type AdminAuthResult =
  | { ok: true; session: AdminSession }
  | {
      ok: false;
      reason: "unauthenticated" | "forbidden" | "config";
      headers: Record<string, string>;
    };

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;

  const role = user.app_metadata?.role;
  if (typeof role === "string") {
    const roles = role
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (roles.includes("admin")) return true;
  }

  const allowlist = ADMIN_EMAILS.split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const email = user.email?.toLowerCase();

  return Boolean(email && allowlist.includes(email));
}

export async function getAdminSession(context: APIContext): Promise<AdminAuthResult> {
  try {
    const { supabase, headers } = createSupabaseServerClient(context);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { ok: false, reason: "unauthenticated", headers };
    }

    if (!isAdminUser(user)) {
      await supabase.auth.signOut();
      return { ok: false, reason: "forbidden", headers };
    }

    return { ok: true, session: { supabase, user, headers } };
  } catch (error) {
    console.error("[velina-admin] Error creando la sesión:", error);
    return { ok: false, reason: "config", headers: {} };
  }
}

/** Para páginas: devuelve la sesión o una redirección al login. */
export async function requireAdminPage(
  context: APIContext,
): Promise<AdminSession | Response> {
  const auth = await getAdminSession(context);
  if (auth.ok) return auth.session;

  const code =
    auth.reason === "forbidden"
      ? "no_autorizado"
      : auth.reason === "config"
        ? "config"
        : "sesion";

  return context.redirect(`/login?error=${code}`, 303);
}

/** Para endpoints: devuelve la sesión o una respuesta JSON 401/403/500. */
export async function requireAdminApi(
  context: APIContext,
): Promise<AdminSession | Response> {
  const auth = await getAdminSession(context);
  if (auth.ok) return auth.session;

  if (auth.reason === "config") {
    return jsonResponse({ error: "config" }, 500, auth.headers);
  }

  return jsonResponse(
    { error: auth.reason === "forbidden" ? "forbidden" : "unauthorized" },
    auth.reason === "forbidden" ? 403 : 401,
    auth.headers,
  );
}

export function loginErrorFor(
  reason: "unauthenticated" | "forbidden" | "config",
): string {
  if (reason === "forbidden") return "no_autorizado";
  if (reason === "config") return "config";
  return "credenciales";
}
