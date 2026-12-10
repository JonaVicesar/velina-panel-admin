export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
export const ALLOWED_SHARP_FORMATS = new Set(["jpeg", "png", "webp", "avif"]);

export function cleanText(value: unknown, maxLength: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function formString(form: FormData, name: string, maxLength: number): string {
  const value = form.get(name);
  return typeof value === "string" ? cleanText(value, maxLength) : "";
}

export function isValidId(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

export function parsePrice(value: string): { ok: boolean; value: number | null } {
  if (!value.trim()) return { ok: true, value: null };

  const normalized = value.replace(/\s/g, "").replace(",", ".");
  const price = Number(normalized);
  if (!Number.isFinite(price) || price < 0 || price > 1_000_000_000) {
    return { ok: false, value: null };
  }

  return { ok: true, value: Math.round(price * 100) / 100 };
}

export function splitImageUrls(value: string): string[] {
  return value
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}
