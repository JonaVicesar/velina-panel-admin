import { c as SUPABASE_URL } from "./supabase_C2ULJs3j.mjs";
// src/lib/urls.ts
function safeHttpUrl(value) {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	try {
		const url = new URL(trimmed);
		if (url.protocol !== "http:" && url.protocol !== "https:") return null;
		return url.toString();
	} catch {
		return null;
	}
}
function normalizeImageUrls(value) {
	const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
	const urls = [];
	for (const item of raw) {
		const url = safeHttpUrl(item);
		if (url && !urls.includes(url)) urls.push(url);
	}
	return urls;
}
function firstImage(value) {
	return normalizeImageUrls(value)[0] ?? null;
}
function formatPrice(value) {
	if (value === null || value === void 0 || value === "") return "Consultar precio";
	const number = Number(value);
	if (Number.isFinite(number) && number >= 0) return `$${number.toLocaleString("es-PY")}`;
	return String(value).slice(0, 40);
}
function storagePrefix(bucket) {
	return `/storage/v1/object/public/${bucket}/`;
}
/**
* Devuelve la ruta interna de un objeto de Supabase Storage a partir de su
* URL pública. Rechaza cualquier URL de otro origen o con path traversal.
*/
function storagePathFromPublicUrl(value, bucket) {
	if (!SUPABASE_URL || typeof value !== "string") return null;
	try {
		const url = new URL(value);
		if (url.origin !== new URL(SUPABASE_URL).origin) return null;
		const prefix = storagePrefix(bucket);
		if (!url.pathname.startsWith(prefix)) return null;
		const path = decodeURIComponent(url.pathname.slice(prefix.length));
		if (!path || path.includes("..") || path.startsWith("/")) return null;
		return path;
	} catch {
		return null;
	}
}
function isProductImageUrl(value) {
	return storagePathFromPublicUrl(value, "productos") !== null;
}
export { safeHttpUrl as a, normalizeImageUrls as i, formatPrice as n, storagePathFromPublicUrl as o, isProductImageUrl as r, firstImage as t };
