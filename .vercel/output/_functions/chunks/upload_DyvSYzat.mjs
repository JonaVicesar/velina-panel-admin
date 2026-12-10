import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { r as requireAdminApi } from "./auth_DvJrhUCB.mjs";
import { a as jsonResponse, i as isSameOrigin, r as getClientIp } from "./supabase_C2ULJs3j.mjs";
import { n as ALLOWED_SHARP_FORMATS, t as ALLOWED_IMAGE_TYPES } from "./validation_BOgoany0.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
import sharp from "sharp";
// src/lib/images.ts
var InvalidImageError = class extends Error {
	constructor(message = "Imagen inválida") {
		super(message);
		this.name = "InvalidImageError";
	}
};
/**
* Re-encode any accepted image as WebP, max 1600 px on the long side.
* Re-encoding strips EXIF metadata and prevents polyglot/HTML payloads.
*/
async function optimizeImage(input) {
	try {
		const image = sharp(input, { failOn: "error" }).rotate();
		const metadata = await image.metadata();
		if (!metadata.format || !ALLOWED_SHARP_FORMATS.has(metadata.format)) throw new InvalidImageError();
		return await image.resize({
			width: 1600,
			height: 1600,
			fit: "inside",
			withoutEnlargement: true
		}).webp({ quality: 80 }).toBuffer();
	} catch (error) {
		if (error instanceof InvalidImageError) throw error;
		throw new InvalidImageError();
	}
}
// src/pages/api/upload.ts
var upload_exports = /* @__PURE__ */ __exportAll({
	DELETE: () => DELETE,
	GET: () => GET,
	POST: () => POST
});
var SAFE_OBJECT_NAME = /^[A-Za-z0-9-]+\.webp$/;
function methodNotAllowed() {
	return jsonResponse({ error: "method_not_allowed" }, 405, { Allow: "POST, DELETE" });
}
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return jsonResponse({ error: "forbidden" }, 403);
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return auth;
	const limit = rateLimit(`upload:${getClientIp(context)}`, 60, 6e5);
	if (!limit.ok) return jsonResponse({
		error: "limite",
		retryAfter: limit.retryAfter
	}, 429, { "Retry-After": String(limit.retryAfter) });
	let form;
	try {
		form = await context.request.formData();
	} catch {
		return jsonResponse({ error: "datos" }, 400);
	}
	const file = form.get("file");
	if (!(file instanceof File) || file.size === 0) return jsonResponse({ error: "datos" }, 400);
	if (file.size > 4194304) return jsonResponse({ error: "imagen" }, 413);
	if (!ALLOWED_IMAGE_TYPES.has(file.type)) return jsonResponse({ error: "imagen" }, 415);
	let optimized;
	try {
		optimized = await optimizeImage(Buffer.from(await file.arrayBuffer()));
	} catch {
		return jsonResponse({ error: "imagen" }, 415);
	}
	const objectName = `${crypto.randomUUID()}.webp`;
	const { error } = await auth.supabase.storage.from("productos").upload(objectName, optimized, {
		contentType: "image/webp",
		cacheControl: "31536000",
		upsert: false
	});
	if (error) {
		console.error("[velina-admin] Error subiendo imagen:", error.message);
		return jsonResponse({ error: "servidor" }, 502);
	}
	const { data } = auth.supabase.storage.from("productos").getPublicUrl(objectName);
	return jsonResponse({
		ok: true,
		url: data.publicUrl,
		path: objectName,
		bytes: optimized.byteLength
	});
};
var DELETE = async (context) => {
	if (!isSameOrigin(context.request)) return jsonResponse({ error: "forbidden" }, 403);
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return auth;
	const body = await context.request.json().catch(() => null);
	const path = typeof body?.path === "string" ? body.path : "";
	if (!SAFE_OBJECT_NAME.test(path)) return jsonResponse({ error: "datos" }, 400);
	const { error } = await auth.supabase.storage.from("productos").remove([path]);
	if (error) {
		console.error("[velina-admin] Error borrando imagen:", error.message);
		return jsonResponse({ error: "servidor" }, 502);
	}
	return jsonResponse({ ok: true });
};
var GET = () => methodNotAllowed();
// \0virtual:astro:page:src/pages/api/upload@_@ts
var page = () => upload_exports;
export { page };
