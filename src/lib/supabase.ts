import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { APIContext } from "astro";
import { SUPABASE_ANON_KEY, SUPABASE_URL, assertSupabaseConfigured } from "./env";

export interface AdminSupabase {
  supabase: SupabaseClient;
  headers: Record<string, string>;
}

function parseCookieHeader(header: string | null): Map<string, string> {
  const cookies = new Map<string, string>();
  if (!header) return cookies;

  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    const name = part.slice(0, separator).trim();
    if (!name) continue;
    let value = part.slice(separator + 1).trim();
    try {
      value = decodeURIComponent(value);
    } catch {
      // Si el valor no está codificado, se usa tal cual.
    }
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
export function createSupabaseServerClient(context: APIContext): AdminSupabase {
  assertSupabaseConfigured();

  const cookieMap = parseCookieHeader(context.request.headers.get("cookie"));
  const headers: Record<string, string> = {};

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return Array.from(cookieMap, ([name, value]) => ({ name, value }));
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
            secure: options.secure,
          });
        }
        Object.assign(headers, responseHeaders);
      },
    },
  });

  return { supabase, headers };
}

export { SUPABASE_URL };
