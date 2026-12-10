import type { APIRoute } from "astro";
import { requireAdminApi } from "../../lib/auth";
import { getClientIp, isSameOrigin, jsonResponse } from "../../lib/http";
import { optimizeImage } from "../../lib/images";
import { rateLimit } from "../../lib/rate-limit";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "../../lib/validation";

const SAFE_OBJECT_NAME = /^[A-Za-z0-9-]+\.webp$/;

function methodNotAllowed(): Response {
  return jsonResponse({ error: "method_not_allowed" }, 405, { Allow: "POST, DELETE" });
}

export const POST: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return jsonResponse({ error: "forbidden" }, 403);
  }

  const auth = await requireAdminApi(context);
  if (auth instanceof Response) return auth;

  const limit = rateLimit(`upload:${getClientIp(context)}`, 60, 10 * 60 * 1000);
  if (!limit.ok) {
    return jsonResponse(
      { error: "limite", retryAfter: limit.retryAfter },
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  }

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return jsonResponse({ error: "datos" }, 400);
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return jsonResponse({ error: "datos" }, 400);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return jsonResponse({ error: "imagen" }, 413);
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return jsonResponse({ error: "imagen" }, 415);
  }

  let optimized: Buffer;
  try {
    optimized = await optimizeImage(Buffer.from(await file.arrayBuffer()));
  } catch {
    return jsonResponse({ error: "imagen" }, 415);
  }

  const objectName = `${crypto.randomUUID()}.webp`;
  const { error } = await auth.supabase.storage
    .from("productos")
    .upload(objectName, optimized, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    console.error("[velina-admin] Error subiendo imagen:", error.message);
    return jsonResponse({ error: "servidor" }, 502);
  }

  const { data } = auth.supabase.storage
    .from("productos")
    .getPublicUrl(objectName);

  return jsonResponse({
    ok: true,
    url: data.publicUrl,
    path: objectName,
    bytes: optimized.byteLength,
  });
};

export const DELETE: APIRoute = async (context) => {
  if (!isSameOrigin(context.request)) {
    return jsonResponse({ error: "forbidden" }, 403);
  }

  const auth = await requireAdminApi(context);
  if (auth instanceof Response) return auth;

  const body = (await context.request.json().catch(() => null)) as {
    path?: unknown;
  } | null;
  const path = typeof body?.path === "string" ? body.path : "";

  if (!SAFE_OBJECT_NAME.test(path)) {
    return jsonResponse({ error: "datos" }, 400);
  }

  const { error } = await auth.supabase.storage
    .from("productos")
    .remove([path]);

  if (error) {
    console.error("[velina-admin] Error borrando imagen:", error.message);
    return jsonResponse({ error: "servidor" }, 502);
  }

  return jsonResponse({ ok: true });
};

export const GET: APIRoute = () => methodNotAllowed();
