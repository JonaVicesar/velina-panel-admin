import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { n as isAdminUser } from "./auth_DvJrhUCB.mjs";
import { i as isSameOrigin, o as redirectWithHeaders, r as getClientIp, t as createSupabaseServerClient } from "./supabase_C2ULJs3j.mjs";
import { t as rateLimit } from "./rate-limit_BxUFMwOY.mjs";
// src/pages/api/login.ts
var login_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
var POST = async (context) => {
	if (!isSameOrigin(context.request)) return redirectWithHeaders(context, "/login?error=credenciales");
	const ip = getClientIp(context);
	if (!rateLimit(`login:${ip}`, 10, 6e5).ok) return redirectWithHeaders(context, "/login?error=rate");
	let form;
	try {
		form = await context.request.formData();
	} catch {
		return redirectWithHeaders(context, "/login?error=datos");
	}
	const emailRaw = form.get("email");
	const passwordRaw = form.get("password");
	const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
	const password = typeof passwordRaw === "string" ? passwordRaw : "";
	if (!email || !password) return redirectWithHeaders(context, "/login?error=datos");
	try {
		const { supabase, headers } = createSupabaseServerClient(context);
		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password
		});
		if (error || !data.user) return redirectWithHeaders(context, "/login?error=credenciales", 303, headers);
		if (!isAdminUser(data.user)) {
			await supabase.auth.signOut();
			return redirectWithHeaders(context, "/login?error=no_autorizado", 303, headers);
		}
		return redirectWithHeaders(context, "/", 303, headers);
	} catch (error) {
		console.error("[velina-admin] Error en login:", error);
		return redirectWithHeaders(context, "/login?error=config");
	}
};
var GET = (context) => redirectWithHeaders(context, "/login", 303);
// \0virtual:astro:page:src/pages/api/login@_@ts
var page = () => login_exports;
export { page };
