import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { o as redirectWithHeaders, t as createSupabaseServerClient } from "./supabase_C2ULJs3j.mjs";
// src/pages/api/logout.ts
var logout_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	POST: () => POST
});
var POST = async (context) => {
	try {
		const { supabase, headers } = createSupabaseServerClient(context);
		await supabase.auth.signOut();
		return redirectWithHeaders(context, "/login", 303, headers);
	} catch (error) {
		console.error("[velina-admin] Error al cerrar sesión:", error);
		return redirectWithHeaders(context, "/login", 303);
	}
};
var GET = (context) => redirectWithHeaders(context, "/login", 303);
// \0virtual:astro:page:src/pages/api/logout@_@ts
var page = () => logout_exports;
export { page };
