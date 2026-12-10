import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { r as requireAdminApi } from "./auth_DvJrhUCB.mjs";
import { i as isSameOrigin, n as dashboardUrl, o as redirectWithHeaders, r as getClientIp } from "./supabase_C2ULJs3j.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
import { a as isValidId, i as formString } from "./validation_BOgoany0.mjs";
// src/pages/api/reviews.ts
var reviews_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
function fail(context, code) {
	return redirectWithHeaders(context, dashboardUrl("resenas", { error: code }));
}
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return new Response("Forbidden", { status: 403 });
	const auth = await requireAdminApi(context);
	if (auth instanceof Response) return redirectWithHeaders(context, "/login?error=sesion");
	if (!rateLimit(`reviews:${getClientIp(context)}`, 60, 6e5).ok) return fail(context, "limite");
	let form;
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
		const { error } = await supabase.from("resenas").update({ aprobada: true }).eq("id", id);
		if (error) {
			console.error("[velina-admin] Error aprobando reseña:", error.message);
			return redirectWithHeaders(context, dashboardUrl("resenas", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("resenas", { ok: "resena_aprobada" }), 303, headers);
	}
	if (action === "delete") {
		const { error } = await supabase.from("resenas").delete().eq("id", id);
		if (error) {
			console.error("[velina-admin] Error borrando reseña:", error.message);
			return redirectWithHeaders(context, dashboardUrl("resenas", { error: "servidor" }), 303, headers);
		}
		return redirectWithHeaders(context, dashboardUrl("resenas", { ok: "resena_eliminada" }), 303, headers);
	}
	return fail(context, "datos");
};
var GET = (context) => redirectWithHeaders(context, "/", 303);
// \0virtual:astro:page:src/pages/api/reviews@_@ts
var page = () => reviews_exports;
export { page };
