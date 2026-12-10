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
  return redirectWithHeaders(context, dashboardUrl("categorias", { error: code }));
}

export const POST: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return new Response("Forbidden", { status: 403 });
  }

  const auth = await requireAdminApi(context);
  if (auth instanceof Response) {
    return redirectWithHeaders(context, "/login?error=sesion");
  }

  const limit = rateLimit(
    `categories:${getClientIp(context)}`,
    60,
    10 * 60 * 1000,
  );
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

  if (action === "create") {
    const nombre = formString(form, "nombre", 60);
    if (!nombre) return fail(context, "nombre");

    const emoji = formString(form, "emoji", 16) || null;
    const descripcion = formString(form, "descripcion", 300) || null;

    const { error } = await supabase.from("categorias").insert({
      nombre,
      emoji,
      descripcion,
    });

    if (error) {
      console.error("[velina-admin] Error creando categoría:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("categorias", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("categorias", { ok: "categoria_creada" }),
      303,
      headers,
    );
  }

  if (action === "delete") {
    const id = formString(form, "id", 64);
    if (!isValidId(id)) return fail(context, "datos");

    // Emula ON DELETE SET NULL sin depender de cómo se creó la FK.
    const { error: detachError } = await supabase
      .from("productos")
      .update({ categoria_id: null })
      .eq("categoria_id", id);

    if (detachError) {
      console.error(
        "[velina-admin] Error desvinculando productos:",
        detachError.message,
      );
      return redirectWithHeaders(
        context,
        dashboardUrl("categorias", { error: "servidor" }),
        303,
        headers,
      );
    }

    const { error } = await supabase.from("categorias").delete().eq("id", id);
    if (error) {
      console.error("[velina-admin] Error borrando categoría:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("categorias", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("categorias", { ok: "categoria_eliminada" }),
      303,
      headers,
    );
  }

  return fail(context, "datos");
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/", 303);
