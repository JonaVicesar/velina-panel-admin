import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { r as requireAdminApi } from "./auth_DvJrhUCB.mjs";
import { i as isSameOrigin, n as dashboardUrl, o as redirectWithHeaders, r as getClientIp } from "./supabase_C2ULJs3j.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
import { o as storagePathFromPublicUrl } from "./urls_BG4VjUk6.mjs";
import { a as isValidId, i as formString } from "./validation_BOgoany0.mjs";
// src/pages/api/ideas.ts
var ideas_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
function fail(context, code) {
	return redirectWithHeaders(context, dashboardUrl("ideas", { error: code }));
}
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return new Response("Forbidden", { status: 403 });
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return redirectWithHeaders(context, "/login?error=sesion");
	if (!rateLimit(`ideas:${getClientIp(context)}`, 60, 6e5).ok) return fail(context, "limite");
	let form;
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
		const { error } = await supabase.from("ideas").update({
			aprobada: true,
			aprobada_at: (/* @__PURE__ */ new Date()).toISOString(),
			aprobada_por: user.id
		}).eq("id", id);
		if (error) {
			console.error("[velina-admin] Error aprobando idea:", error.message);
			return redirectWithHeaders(context, dashboardUrl("ideas", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("ideas", { ok: "idea_aprobada" }), 303, headers);
	}
	if (action === "unapprove") {
		const { error } = await supabase.from("ideas").update({
			aprobada: false,
			aprobada_at: null,
			aprobada_por: null
		}).eq("id", id);
		if (error) {
			console.error("[velina-admin] Error devolviendo idea a pendientes:", error.message);
			return redirectWithHeaders(context, dashboardUrl("ideas", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("ideas", { ok: "idea_pendiente" }), 303, headers);
	}
	if (action === "delete") {
		const { data, error: readError } = await supabase.from("ideas").select("foto_url").eq("id", id).maybeSingle();
		if (readError) {
			console.error("[velina-admin] Error leyendo idea:", readError.message);
			return fail(context, "servidor");
		}
		const { error } = await supabase.from("ideas").delete().eq("id", id);
		if (error) {
			console.error("[velina-admin] Error borrando idea:", error.message);
			return redirectWithHeaders(context, dashboardUrl("ideas", { error: "servidor" }), 303, headers);
		}
		if (data?.foto_url) {
			const path = storagePathFromPublicUrl(data.foto_url, "ideas");
			if (path) {
				const { error: storageError } = await supabase.storage.from("ideas").remove([path]);
				if (storageError) console.error("[velina-admin] No se pudo borrar la foto de la idea:", storageError.message);
			}
		}
		return redirectWithHeaders(context, dashboardUrl("ideas", { ok: "idea_eliminada" }), 303, headers);
	}
	return fail(context, "datos");
};
var GET = (context) => redirectWithHeaders(context, "/", 303);
// \0virtual:astro:page:src/pages/api/ideas@_@ts
var page = () => ideas_exports;
export { page };
