import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { r as requireAdminApi } from "./auth_DvJrhUCB.mjs";
import { i as isSameOrigin, n as dashboardUrl, o as redirectWithHeaders, r as getClientIp } from "./supabase_C2ULJs3j.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
import { a as isValidId, i as formString } from "./validation_BOgoany0.mjs";
// src/pages/api/categories.ts
var categories_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
function fail(context, code) {
	return redirectWithHeaders(context, dashboardUrl("categorias", { error: code }));
}
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return new Response("Forbidden", { status: 403 });
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return redirectWithHeaders(context, "/login?error=sesion");
	if (!rateLimit(`categories:${getClientIp(context)}`, 60, 6e5).ok) return fail(context, "limite");
	let form;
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
			descripcion
		});
		if (error) {
			console.error("[velina-admin] Error creando categoría:", error.message);
			return redirectWithHeaders(context, dashboardUrl("categorias", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("categorias", { ok: "categoria_creada" }), 303, headers);
	}
	if (action === "delete") {
		const id = formString(form, "id", 64);
		if (!isValidId(id)) return fail(context, "datos");
		const { error: detachError } = await supabase.from("productos").update({ categoria_id: null }).eq("categoria_id", id);
		if (detachError) {
			console.error("[velina-admin] Error desvinculando productos:", detachError.message);
			return redirectWithHeaders(context, dashboardUrl("categorias", { error: "servidor" }), 303, headers);
		}
		const { error } = await supabase.from("categorias").delete().eq("id", id);
		if (error) {
			console.error("[velina-admin] Error borrando categoría:", error.message);
			return redirectWithHeaders(context, dashboardUrl("categorias", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("categorias", { ok: "categoria_eliminada" }), 303, headers);
	}
	return fail(context, "datos");
};
var GET = (context) => redirectWithHeaders(context, "/", 303);
// \0virtual:astro:page:src/pages/api/categories@_@ts
var page = () => categories_exports;
export { page };
