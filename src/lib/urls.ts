import { SUPABASE_URL } from "./env";

export function safeHttpUrl(value: unknown): string | null {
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

export function normalizeImageUrls(value: unknown): string[] {
  const raw: unknown[] = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const urls: string[] = [];
  for (const item of raw) {
    const url = safeHttpUrl(item);
    if (url && !urls.includes(url)) urls.push(url);
  }
  return urls;
}

export function firstImage(value: unknown): string | null {
  return normalizeImageUrls(value)[0] ?? null;
}

export function formatPrice(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "Consultar precio";
  }
  const number = Number(value);
  if (Number.isFinite(number) && number >= 0) {
    return `$${number.toLocaleString("es-PY")}`;
  }
  return String(value).slice(0, 40);
}

export function truncate(value: unknown, max: number): string {
  const text = String(value ?? "");
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}...`;
}

function storagePrefix(bucket: string): string {
  return `/storage/v1/object/public/${bucket}/`;
}

/**
 * Devuelve la ruta interna de un objeto de Supabase Storage a partir de su
 * URL pública. Rechaza cualquier URL de otro origen o con path traversal.
 */
export function storagePathFromPublicUrl(
  value: unknown,
  bucket: string,
): string | null {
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

export function isProductImageUrl(value: unknown): value is string {
  return storagePathFromPublicUrl(value, "productos") !== null;
}
