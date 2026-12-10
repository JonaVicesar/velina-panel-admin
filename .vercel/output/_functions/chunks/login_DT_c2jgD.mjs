import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { A as maybeRenderHead, k as renderTemplate, w as renderComponent } from "./sequence_D3ApHYyj.mjs";
import { n as createComponent, t as createAstro } from "./compiler_MNi8ZeFW.mjs";
import { t as $$AdminLayout } from "./AdminLayout_D_6JR6CJ.mjs";
import { t as getAdminSession } from "./auth_DvJrhUCB.mjs";
// src/pages/login.astro
var login_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Login,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://velina-admin.vercel.app");
var $$Login = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Login;
	if ((await getAdminSession(Astro)).ok) return Astro.redirect("/", 303);
	const code = Astro.url.searchParams.get("error");
	const messages = {
		credenciales: "Email o contraseña incorrectos.",
		no_autorizado: "Esa cuenta no tiene permisos de administración.",
		rate: "Demasiados intentos. Esperá unos minutos antes de volver a probar.",
		datos: "Completá tu email y tu contraseña.",
		config: "Faltan las variables de entorno de Supabase. Revisá la configuración del proyecto.",
		sesion: "Tu sesión expiró. Iniciá sesión de nuevo."
	};
	const errorMessage = code ? messages[code] ?? messages.credenciales : null;
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
		"title": "Ingresar · Velina Admin",
		"showHeader": false
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<main class="login-screen"> <div class="login-card"> <h1>Velina ✦</h1> <p class="login-subtitle">Panel de administración</p> ${errorMessage && renderTemplate`<p class="login-error" role="alert">${errorMessage}</p>`} <form method="post" action="/api/login"> <div class="field"> <label for="email">Email</label> <input type="email" id="email" name="email" placeholder="arita@ejemplo.com" autocomplete="username" required> </div> <div class="field"> <label for="password">Contraseña</label> <input type="password" id="password" name="password" placeholder="Tu contraseña" autocomplete="current-password" required> </div> <button class="btn-primary" type="submit">Entrar</button> </form> <p class="login-hint">
El acceso usa Supabase Auth. Solo las cuentas autorizadas pueden entrar
        a este panel.
</p> </div> </main> ` })}`;
}, "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/pages/login.astro", void 0);
var $$file = "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/pages/login.astro";
var $$url = "/login";
// \0virtual:astro:page:src/pages/login@_@astro
var page = () => login_exports;
export { page };
