import type { APIRoute } from "astro";
import { requireAdminApi } from "../../lib/auth";
import {
  dashboardUrl,
  getClientIp,
  isSameOrigin,
  redirectWithHeaders,
} from "../../lib/http";
import { rateLimit } from "../../lib/rate-limit";
import {
  formString,
  isValidId,
  parsePrice,
  splitImageUrls,
} from "../../lib/validation";
import {
  isProductImageUrl,
  normalizeImageUrls,
  storagePathFromPublicUrl,
} from "../../lib/urls";

const MAX_IMAGES = 12;

function fail(context: Parameters<APIRoute>[0], code: string): Response {
  return redirectWithHeaders(context, dashboardUrl("productos", { error: code }));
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
    `products:${getClientIp(context)}`,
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
  const action = formString(form, "action", 32);
  const headers = auth.headers;

  if (action === "create") {
    const nombre = formString(form, "nombre", 100);
    if (!nombre) return fail(context, "nombre");

    const descripcion = formString(form, "descripcion", 500) || null;
    const precioRaw = formString(form, "precio", 40);
    const parsedPrice = parsePrice(precioRaw);
    if (!parsedPrice.ok) return fail(context, "precio");

    const categoriaRaw = formString(form, "categoria_id", 64);
    let categoriaId: string | null = null;
    if (categoriaRaw) {
      if (!isValidId(categoriaRaw)) return fail(context, "categoria");
      categoriaId = categoriaRaw;

      const { data: categoria, error: categoriaError } = await supabase
        .from("categorias")
        .select("id")
        .eq("id", categoriaId)
        .maybeSingle();

      if (categoriaError || !categoria) return fail(context, "categoria");
    }

    const urls = splitImageUrls(formString(form, "image_urls", 8000));
    if (
      urls.length === 0 ||
      urls.length > MAX_IMAGES ||
      !urls.every(isProductImageUrl)
    ) {
      return fail(context, "imagenes");
    }

    const disponibleValue = form.get("disponible");
    const disponible = disponibleValue === "true" || disponibleValue === "on";

    const { error } = await supabase.from("productos").insert({
      nombre,
      descripcion,
      precio: parsedPrice.value,
      foto_url: urls.join(","),
      disponible,
      oculto: false,
      categoria_id: categoriaId,
    });

    if (error) {
      console.error("[velina-admin] Error creando producto:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("productos", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("productos", { ok: "producto_creado" }),
      303,
      headers,
    );
  }

  if (action === "toggle") {
    const id = formString(form, "id", 64);
    if (!isValidId(id)) return fail(context, "datos");

    const { data, error: readError } = await supabase
      .from("productos")
      .select("disponible")
      .eq("id", id)
      .maybeSingle();

    if (readError || !data) {
      console.error(
        "[velina-admin] Error leyendo producto:",
        readError?.message ?? "no encontrado",
      );
      return fail(context, "servidor");
    }

    const { error } = await supabase
      .from("productos")
      .update({ disponible: !data.disponible })
      .eq("id", id);

    if (error) {
      console.error("[velina-admin] Error actualizando producto:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("productos", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("productos", { ok: "producto_actualizado" }),
      303,
      headers,
    );
  }

  if (action === "toggle-oculto") {
    const id = formString(form, "id", 64);
    if (!isValidId(id)) return fail(context, "datos");

    const { data, error: readError } = await supabase
      .from("productos")
      .select("oculto")
      .eq("id", id)
      .maybeSingle();

    if (readError || !data) {
      console.error(
        "[velina-admin] Error leyendo producto:",
        readError?.message ?? "no encontrado",
      );
      return fail(context, "servidor");
    }

    const { error } = await supabase
      .from("productos")
      .update({ oculto: !data.oculto })
      .eq("id", id);

    if (error) {
      console.error("[velina-admin] Error actualizando producto:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("productos", { error: "servidor" }),
        303,
        headers,
      );
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("productos", { ok: "producto_actualizado" }),
      303,
      headers,
    );
  }

  if (action === "delete") {
    const id = formString(form, "id", 64);
    if (!isValidId(id)) return fail(context, "datos");

    const { data, error: readError } = await supabase
      .from("productos")
      .select("foto_url")
      .eq("id", id)
      .maybeSingle();

    if (readError) {
      console.error(
        "[velina-admin] Error leyendo producto:",
        readError.message,
      );
      return fail(context, "servidor");
    }

    const { error } = await supabase.from("productos").delete().eq("id", id);
    if (error) {
      console.error("[velina-admin] Error borrando producto:", error.message);
      return redirectWithHeaders(
        context,
        dashboardUrl("productos", { error: "servidor" }),
        303,
        headers,
      );
    }

    if (data?.foto_url) {
      const paths = normalizeImageUrls(data.foto_url)
        .map((url) => storagePathFromPublicUrl(url, "productos"))
        .filter((path): path is string => Boolean(path));

      if (paths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("productos")
          .remove(paths);
        if (storageError) {
          console.error(
            "[velina-admin] No se pudieron borrar las imágenes:",
            storageError.message,
          );
        }
      }
    }

    return redirectWithHeaders(
      context,
      dashboardUrl("productos", { ok: "producto_eliminado" }),
      303,
      headers,
    );
  }

  return fail(context, "datos");
};

export const GET: APIRoute = (context) =>
  redirectWithHeaders(context, "/", 303);
