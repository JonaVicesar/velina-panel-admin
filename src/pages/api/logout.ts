import type { APIRoute } from "astro";
import { redirectWithHeaders } from "../../lib/http";
import { createSupabaseServerClient } from "../../lib/supabase";

export const POST: APIRoute = async (context) => {
  try {
    const { supabase, headers } = createSupabaseServerClient(context);
    await supabase.auth.signOut();
    return redirectWithHeaders(context, "/login", 303, headers);
  } catch (error) {
    console.error("[velina-admin] Error al cerrar sesión:", error);
    return redirectWithHeaders(context, "/login", 303);
  }
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/login", 303);
