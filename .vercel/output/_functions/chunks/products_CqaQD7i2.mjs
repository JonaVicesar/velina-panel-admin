import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { r as requireAdminApi } from "./auth_DvJrhUCB.mjs";
import { i as isSameOrigin, n as dashboardUrl, o as redirectWithHeaders, r as getClientIp } from "./supabase_C2ULJs3j.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
import { a as isValidId, i as formString, o as parsePrice, s as splitImageUrls } from "./validation_BOgoany0.mjs";
import { i as normalizeImageUrls, o as storagePathFromPublicUrl, r as isProductImageUrl } from "./urls_BG4VjUk6.mjs";
// src/pages/api/products.ts
var products_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
var MAX_IMAGES = 12;
function fail(context, code) {
	return redirectWithHeaders(context, dashboardUrl("productos", { error: code }));
}
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return new Response("Forbidden", { status: 403 });
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return redirectWithHeaders(context, "/login?error=sesion");
	if (!rateLimit(`products:${getClientIp(context)}`, 60, 6e5).ok) return fail(context, "limite");
	let form;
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
		let categoriaId = null;
		if (categoriaRaw) {
			if (!isValidId(categoriaRaw)) return fail(context, "categoria");
			categoriaId = categoriaRaw;
			const { data: categoria, error: categoriaError } = await supabase.from("categorias").select("id").eq("id", categoriaId).maybeSingle();
			if (categoriaError || !categoria) return fail(context, "categoria");
		}
		const urls = splitImageUrls(formString(form, "image_urls", 8e3));
		if (urls.length === 0 || urls.length > MAX_IMAGES || !urls.every(isProductImageUrl)) return fail(context, "imagenes");
		const disponibleValue = form.get("disponible");
		const disponible = disponibleValue === "true" || disponibleValue === "on";
		const { error } = await supabase.from("productos").insert({
			nombre,
			descripcion,
			precio: parsedPrice.value,
			foto_url: urls.join(","),
			disponible,
			categoria_id: categoriaId
		});
		if (error) {
			console.error("[velina-admin] Error creando producto:", error.message);
			return redirectWithHeaders(context, dashboardUrl("productos", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("productos", { ok: "producto_creado" }), 303, headers);
	}
	if (action === "toggle") {
		const id = formString(form, "id", 64);
		if (!isValidId(id)) return fail(context, "datos");
		const { data, error: readError } = await supabase.from("productos").select("disponible").eq("id", id).maybeSingle();
		if (readError || !data) {
			console.error("[velina-admin] Error leyendo producto:", readError?.message ?? "no encontrado");
			return fail(context, "servidor");
		}
		const { error } = await supabase.from("productos").update({ disponible: !data.disponible }).eq("id", id);
		if (error) {
			console.error("[velina-admin] Error actualizando producto:", error.message);
			return redirectWithHeaders(context, dashboardUrl("productos", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("productos", { ok: "producto_actualizado" }), 303, headers);
	}
	if (action === "delete") {
		const id = formString(form, "id", 64);
		if (!isValidId(id)) return fail(context, "datos");
		const { data, error: readError } = await supabase.from("productos").select("foto_url").eq("id", id).maybeSingle();
		if (readError) {
			console.error("[velina-admin] Error leyendo producto:", readError.message);
			return fail(context, "servidor");
		}
		const { error } = await supabase.from("productos").delete().eq("id", id);
		if (error) {
			console.error("[velina-admin] Error borrando producto:", error.message);
			return redirectWithHeaders(context, dashboardUrl("productos", { error: "servidor" }), 303, headers);
		}
		if (data?.foto_url) {
			const paths = normalizeImageUrls(data.foto_url).map((url) => storagePathFromPublicUrl(url, "productos")).filter((path) => Boolean(path));
			if (paths.length > 0) {
				const { error: storageError } = await supabase.storage.from("productos").remove(paths);
				if (storageError) console.error("[velina-admin] No se pudieron borrar las imágenes:", storageError.message);
			}
		}
		return redirectWithHeaders(context, dashboardUrl("productos", { ok: "producto_eliminado" }), 303, headers);
	}
	return fail(context, "datos");
};
var GET = (context) => redirectWithHeaders(context, "/", 303);
// \0virtual:astro:page:src/pages/api/products@_@ts
var page = () => products_exports;
export { page };
