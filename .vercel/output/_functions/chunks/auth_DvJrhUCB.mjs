import { a as jsonResponse, s as ADMIN_EMAILS, t as createSupabaseServerClient } from "./supabase_C2ULJs3j.mjs";
// src/lib/auth.ts
function isAdminUser(user) {
	if (!user) return false;
	const role = user.app_metadata?.role;
	if (typeof role === "string") {
		if (role.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean).includes("admin")) return true;
	}
	const allowlist = ADMIN_EMAILS.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
	const email = user.email?.toLowerCase();
	return Boolean(email && allowlist.includes(email));
}
async function getAdminSession(context) {
	try {
		const { supabase, headers } = createSupabaseServerClient(context);
		const { data: { user }, error } = await supabase.auth.getUser();
		if (error || !user) return {
			ok: false,
			reason: "unauthenticated",
			headers
		};
		if (!isAdminUser(user)) {
			await supabase.auth.signOut();
			return {
				ok: false,
				reason: "forbidden",
				headers
			};
		}
		return {
			ok: true,
			session: {
				supabase,
				user,
				headers
			}
		};
	} catch (error) {
		console.error("[velina-admin] Error creando la sesión:", error);
		return {
			ok: false,
			reason: "config",
			headers: {}
		};
	}
}
/** Para páginas: devuelve la sesión o una redirección al login. */
async function requireAdminPage(context) {
	const auth = await getAdminSession(context);
	if (auth.ok) return auth.session;
	const code = auth.reason === "forbidden" ? "no_autorizado" : auth.reason === "config" ? "config" : "sesion";
	return context.redirect(`/login?error=${code}`, 303);
}
/** Para endpoints: devuelve la sesión o una respuesta JSON 401/403/500. */
async function requireAdminApi(context) {
	const auth = await getAdminSession(context);
	if (auth.ok) return auth.session;
	if (auth.reason === "config") return jsonResponse({ error: "config" }, 500, auth.headers);
	return jsonResponse({ error: auth.reason === "forbidden" ? "forbidden" : "unauthorized" }, auth.reason === "forbidden" ? 403 : 401, auth.headers);
}
export { requireAdminPage as i, isAdminUser as n, requireAdminApi as r, getAdminSession as t };
