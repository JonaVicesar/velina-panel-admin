import type { APIRoute } from "astro";
import { isAdminUser } from "../../lib/auth";
import { getClientIp, isSameOrigin, redirectWithHeaders } from "../../lib/http";
import { rateLimit } from "../../lib/rate-limit";
import { createSupabaseServerClient } from "../../lib/supabase";

export const POST: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return redirectWithHeaders(context, "/login?error=credenciales");
  }

  const ip = getClientIp(context);
  const limit = rateLimit(`login:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return redirectWithHeaders(context, "/login?error=rate");
  }

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return redirectWithHeaders(context, "/login?error=datos");
  }

  const emailRaw = form.get("email");
  const passwordRaw = form.get("password");
  const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!email || !password) {
    return redirectWithHeaders(context, "/login?error=datos");
  }

  try {
    const { supabase, headers } = createSupabaseServerClient(context);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return redirectWithHeaders(context, "/login?error=credenciales", 303, headers);
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      return redirectWithHeaders(context, "/login?error=no_autorizado", 303, headers);
    }

    return redirectWithHeaders(context, "/", 303, headers);
  } catch (error) {
    console.error("[velina-admin] Error en login:", error);
    return redirectWithHeaders(context, "/login?error=config");
  }
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/login", 303);
