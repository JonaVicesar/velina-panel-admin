import { createServerClient } from "@supabase/ssr";
// src/lib/env.ts
function serverEnv(name) {
	const fromProcess = process.env[name];
	if (typeof fromProcess === "string" && fromProcess.length > 0) return fromProcess;
	const fromVite = name === "SUPABASE_URL" ? void 0 : name === "SUPABASE_ANON_KEY" ? void 0 : name === "ADMIN_EMAILS" ? void 0 : void 0;
	return typeof fromVite === "string" ? fromVite : "";
}
var SUPABASE_URL = serverEnv("SUPABASE_URL").replace(/\/+$/, "");
var SUPABASE_ANON_KEY = serverEnv("SUPABASE_ANON_KEY");
var ADMIN_EMAILS = serverEnv("ADMIN_EMAILS");
serverEnv("SITE_URL");
function assertSupabaseConfigured() {
	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error("Faltan SUPABASE_URL o SUPABASE_ANON_KEY en el entorno.");
}
// src/lib/http.ts
function jsonResponse(data, status = 200, extraHeaders = {}) {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store",
			...extraHeaders
		}
	});
}
function getClientIp(context) {
	const forwarded = context.request.headers.get("x-forwarded-for");
	if (forwarded) return forwarded.split(",")[0].trim();
	const realIp = context.request.headers.get("x-real-ip");
	if (realIp) return realIp.trim();
	try {
		return context.clientAddress || "unknown";
	} catch {
		return "unknown";
	}
}
function isSameOrigin(request) {
	const origin = request.headers.get("origin");
	const site = request.headers.get("sec-fetch-site");
	if (site && ![
		"same-origin",
		"same-site",
		"none"
	].includes(site)) return false;
	if (!origin) return true;
	try {
		return new URL(origin).host === new URL(request.url).host;
	} catch {
		return false;
	}
}
function redirectWithHeaders(context, location, status = 303, extraHeaders = {}) {
	const response = context.redirect(location, status);
	for (const [name, value] of Object.entries(extraHeaders)) response.headers.set(name, value);
	return response;
}
function dashboardUrl(tab, flash = {}) {
	const params = new URLSearchParams();
	if (tab) params.set("tab", tab);
	if (flash.ok) params.set("ok", flash.ok);
	if (flash.error) params.set("error", flash.error);
	const query = params.toString();
	return query ? `/?${query}` : "/";
}
// src/lib/supabase.ts
function parseCookieHeader(header) {
	const cookies = /* @__PURE__ */ new Map();
	if (!header) return cookies;
	for (const part of header.split(";")) {
		const separator = part.indexOf("=");
		if (separator < 0) continue;
		const name = part.slice(0, separator).trim();
		if (!name) continue;
		let value = part.slice(separator + 1).trim();
		try {
			value = decodeURIComponent(value);
		} catch {}
		cookies.set(name, value);
	}
	return cookies;
}
/**
* Cliente de Supabase para el servidor del admin.
*
* Lee la sesión desde las cookies de la petición y escribe los tokens
* renovados en la respuesta. Debe crearse uno nuevo por cada petición.
*/
function createSupabaseServerClient(context) {
	assertSupabaseConfigured();
	const cookieMap = parseCookieHeader(context.request.headers.get("cookie"));
	const headers = {};
	return {
		supabase: createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, { cookies: {
			getAll() {
				return Array.from(cookieMap, ([name, value]) => ({
					name,
					value
				}));
			},
			setAll(cookiesToSet, responseHeaders) {
				for (const { name, value, options } of cookiesToSet) {
					cookieMap.set(name, value);
					context.cookies.set(name, value, {
						path: options.path ?? "/",
						domain: options.domain,
						maxAge: options.maxAge,
						expires: options.expires,
						httpOnly: options.httpOnly,
						sameSite: options.sameSite,
						secure: options.secure
					});
				}
				Object.assign(headers, responseHeaders);
			}
		} }),
		headers
	};
}
export { jsonResponse as a, SUPABASE_URL as c, isSameOrigin as i, dashboardUrl as n, redirectWithHeaders as o, getClientIp as r, ADMIN_EMAILS as s, createSupabaseServerClient as t };
