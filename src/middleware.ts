import { defineMiddleware } from "astro:middleware";
import { applyAdminHeaders } from "./lib/security";

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  applyAdminHeaders(response.headers);
  return response;
});
