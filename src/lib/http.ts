import type { APIContext } from "astro";

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function getClientIp(context: APIContext): string {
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

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");

  if (site && !["same-origin", "same-site", "none"].includes(site)) {
    return false;
  }

  if (!origin) return true;

  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function redirectWithHeaders(
  context: APIContext,
  location: string,
  status: 301 | 302 | 303 | 307 | 308 = 303,
  extraHeaders: Record<string, string> = {},
): Response {
  const response = context.redirect(location, status);
  for (const [name, value] of Object.entries(extraHeaders)) {
    response.headers.set(name, value);
  }
  return response;
}

export function dashboardUrl(
  tab: string,
  flash: { ok?: string; error?: string } = {},
): string {
  const params = new URLSearchParams();
  if (tab) params.set("tab", tab);
  if (flash.ok) params.set("ok", flash.ok);
  if (flash.error) params.set("error", flash.error);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
