function serverEnv(
  name: "SUPABASE_URL" | "SUPABASE_ANON_KEY" | "ADMIN_EMAILS" | "SITE_URL",
): string {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.length > 0) return fromProcess;

  const fromVite =
    name === "SUPABASE_URL"
      ? import.meta.env.SUPABASE_URL
      : name === "SUPABASE_ANON_KEY"
        ? import.meta.env.SUPABASE_ANON_KEY
        : name === "ADMIN_EMAILS"
          ? import.meta.env.ADMIN_EMAILS
          : import.meta.env.SITE_URL;
  return typeof fromVite === "string" ? fromVite : "";
}

export const SUPABASE_URL = serverEnv("SUPABASE_URL").replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = serverEnv("SUPABASE_ANON_KEY");
export const ADMIN_EMAILS = serverEnv("ADMIN_EMAILS");
export const SITE_URL = serverEnv("SITE_URL") || "https://velina-admin.vercel.app";

export function assertSupabaseConfigured(): void {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_ANON_KEY en el entorno.");
  }
}
