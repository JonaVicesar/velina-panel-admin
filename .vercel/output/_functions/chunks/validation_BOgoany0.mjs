// src/lib/validation.ts
var MAX_IMAGE_BYTES = 4194304;
var ALLOWED_IMAGE_TYPES = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/avif"
]);
var ALLOWED_SHARP_FORMATS = /* @__PURE__ */ new Set([
	"jpeg",
	"png",
	"webp",
	"avif"
]);
function cleanText(value, maxLength) {
	return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}
function formString(form, name, maxLength) {
	const value = form.get(name);
	return typeof value === "string" ? cleanText(value, maxLength) : "";
}
function isValidId(value) {
	if (typeof value !== "string") return false;
	return /^[A-Za-z0-9_-]{1,64}$/.test(value);
}
function parsePrice(value) {
	if (!value.trim()) return {
		ok: true,
		value: null
	};
	const normalized = value.replace(/\s/g, "").replace(",", ".");
	const price = Number(normalized);
	if (!Number.isFinite(price) || price < 0 || price > 1e9) return {
		ok: false,
		value: null
	};
	return {
		ok: true,
		value: Math.round(price * 100) / 100
	};
}
function splitImageUrls(value) {
	return value.split(",").map((url) => url.trim()).filter(Boolean);
}
export { isValidId as a, formString as i, ALLOWED_SHARP_FORMATS as n, parsePrice as o, MAX_IMAGE_BYTES as r, splitImageUrls as s, ALLOWED_IMAGE_TYPES as t };
