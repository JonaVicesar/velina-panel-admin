import type { APIRoute } from "astro";
import { requireAdminApi } from "../../lib/auth";
import {
  dashboardUrl,
  getClientIp,
  isSameOrigin,
  redirectWithHeaders,
} from "../../lib/http";
import { rateLimit } from "../../lib/rate-limit";
import { formString, isValidId } from "../../lib/validation";

function fail(context: Parameters<APIRoute>[0], code: string): Response {
  return redirectWithHeaders(context, dashboardUrl("resenas", { error: code }));
}

export const POST: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return new Response("Forbidden", { status: 403 });
  }

  const auth = await requireAdminApi(context);
  if (auth instanceof Response) {
    return redirectWithHeaders(context, "/login?error=sesion");
  }

  const limit = rateLimit(`reviews:${getClientIp(context)}`, 60, 10 * 60 * 1000);
  if (!limit.ok) return fail(context, "limite");

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return fail(context, "datos");
  }

  const { supabase } = auth;
  const headers = auth.headers;
  const action = formString(form, "action", 32);
  const id = formString(form, "id", 64);

  if (!isValidId(id)) return fail(context, "datos");

  if (action === "approve") {
    const { error } = await supabase
      .from("resenas")
      .update({ aprobada: true })
      .eq("id", id);

    if (error) {
      console.error("[velina-admin] Error aprobando reseña:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("resenas", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("resenas", { ok: "resena_aprobada" }),
      303,
      headers,
    );
  }

  if (action === "delete") {
    const { error } = await supabase.from("resenas").delete().eq("id", id);
    if (error) {
      console.error("[velina-admin] Error borrando reseña:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("resenas", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("resenas", { ok: "resena_eliminada" }),
      303,
      headers,
    );
  }

  return fail(context, "datos");
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/", 303);
