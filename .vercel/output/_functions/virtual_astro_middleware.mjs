import { t as sequence, vt as defineMiddleware } from "./chunks/sequence_D3ApHYyj.mjs";
// src/lib/security.ts
function applyAdminHeaders(headers) {
	headers.set("X-Content-Type-Options", "nosniff");
	headers.set("X-Frame-Options", "DENY");
	headers.set("X-XSS-Protection", "0");
	headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
	headers.set("Cross-Origin-Opener-Policy", "same-origin");
	headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
	headers.set("Cache-Control", "no-store, max-age=0");
	headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
}
// src/middleware.ts
var onRequest$1 = defineMiddleware(async (_context, next) => {
	const response = await next();
	applyAdminHeaders(response.headers);
	return response;
});
// \0virtual:astro:middleware
var onRequest = sequence(onRequest$1);
export { onRequest };
