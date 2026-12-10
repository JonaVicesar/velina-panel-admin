import type { APIRoute } from "astro";
import { requireAdminApi } from "../../lib/auth";
import {
  dashboardUrl,
  getClientIp,
  isSameOrigin,
  redirectWithHeaders,
} from "../../lib/http";
import { rateLimit } from "../../lib/rate-limit";
import { storagePathFromPublicUrl } from "../../lib/urls";
import { formString, isValidId } from "../../lib/validation";

function fail(context: Parameters<APIRoute>[0], code: string): Response {
  return redirectWithHeaders(context, dashboardUrl("ideas", { error: code }));
}

export const POST: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return new Response("Forbidden", { status: 403 });
  }

  const auth = await requireAdminApi(context);
  if (auth instanceof Response) {
    return redirectWithHeaders(context, "/login?error=sesion");
  }

  const limit = rateLimit(`ideas:${getClientIp(context)}`, 60, 10 * 60 * 1000);
  if (!limit.ok) return fail(context, "limite");

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return fail(context, "datos");
  }

  const { supabase, user } = auth;
  const headers = auth.headers;
  const action = formString(form, "action", 32);
  const id = formString(form, "id", 64);

  if (!isValidId(id)) return fail(context, "datos");

  if (action === "approve") {
    const { error } = await supabase
      .from("ideas")
      .update({
        aprobada: true,
        aprobada_at: new Date().toISOString(),
        aprobada_por: user.id,
      })
      .eq("id", id);

    if (error) {
      console.error("[velina-admin] Error aprobando idea:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("ideas", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("ideas", { ok: "idea_aprobada" }),
      303,
      headers,
    );
  }

  if (action === "unapprove") {
    const { error } = await supabase
      .from("ideas")
      .update({ aprobada: false, aprobada_at: null, aprobada_por: null })
      .eq("id", id);

    if (error) {
      console.error(
        "[velina-admin] Error devolviendo idea a pendientes:",
        error.message,
      );
      return redirectWithHeaders(
        context,
        dashboardUrl("ideas", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("ideas", { ok: "idea_pendiente" }),
      303,
      headers,
    );
  }

  if (action === "delete") {
    const { data, error: readError } = await supabase
      .from("ideas")
      .select("foto_url")
      .eq("id", id)
      .maybeSingle();

    if (readError) {
      console.error("[velina-admin] Error leyendo idea:", readError.message);
      return fail(context, "servidor");
    }

    const { error } = await supabase.from("ideas").delete().eq("id", id);
    if (error) {
      console.error("[velina-admin] Error borrando idea:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("ideas", { error: "servidor" }),
        303,
        headers,
      );
    }

    if (data?.foto_url) {
      const path = storagePathFromPublicUrl(data.foto_url, "ideas");
      if (path) {
        const { error: storageError } = await supabase.storage
          .from("ideas")
          .remove([path]);
        if (storageError) {
          console.error(
            "[velina-admin] No se pudo borrar la foto de la idea:",
            storageError.message,
          );
        }
      }
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("ideas", { ok: "idea_eliminada" }),
      303,
      headers,
    );
  }

  return fail(context, "datos");
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/", 303);
