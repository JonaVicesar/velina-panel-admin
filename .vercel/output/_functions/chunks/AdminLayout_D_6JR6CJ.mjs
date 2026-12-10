import { E as renderSlot, M as addAttribute, j as renderHead, k as renderTemplate } from "./sequence_D3ApHYyj.mjs";
import { n as createComponent, t as createAstro } from "./compiler_MNi8ZeFW.mjs";
// src/layouts/AdminLayout.astro
createAstro("https://velina-admin.vercel.app");
var $$AdminLayout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$AdminLayout;
	const { title = "Velina · Admin", userEmail = "", showHeader = true } = Astro.props;
	return renderTemplate`<html lang="es"> <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex, nofollow, noarchive"><meta name="theme-color" content="#2c2320"><meta name="color-scheme" content="light"><meta name="generator"${addAttribute(Astro.generator, "content")}><title>${title}</title><link rel="icon" type="image/png" href="/favicon.png">${renderHead($$result)}</head> <body> ${showHeader && renderTemplate`<header class="app-header"> <a href="/" class="app-logo">
Velina <span>Admin</span> </a> <div class="header-right"> ${userEmail && renderTemplate`<span class="header-email">${userEmail}</span>`} <form method="post" action="/api/logout" class="inline-form"> <button type="submit" class="btn-logout">Salir</button> </form> </div> </header>`} ${renderSlot($$result, $$slots["default"])} </body> </html>`;
}, "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/layouts/AdminLayout.astro", void 0);
export { $$AdminLayout as t };
