import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { n as createComponent, t as createAstro } from "./compiler_MNi8ZeFW.mjs";
import { t as $$AdminLayout } from "./AdminLayout_D_6JR6CJ.mjs";
import { i as requireAdminPage } from "./auth_DvJrhUCB.mjs";
import { a as safeHttpUrl, i as normalizeImageUrls, n as formatPrice, t as firstImage } from "./urls_BG4VjUk6.mjs";
import { A as maybeRenderHead, M as addAttribute, N as createRenderInstruction, k as renderTemplate, w as renderComponent } from "./sequence_D3ApHYyj.mjs";
// node_modules/astro/dist/runtime/server/render/script.js
async function renderScript(result, id) {
	const inlined = result.inlinedScripts.get(id);
	let content = "";
	if (inlined != null) {
		if (inlined) content = `<script type="module">${inlined}<\/script>`;
	} else {
		const resolved = await result.resolve(id);
		content = `<script type="module" src="${result.userAssetsBase ? (result.base === "/" ? "" : result.base) + result.userAssetsBase : ""}${resolved}"><\/script>`;
	}
	return createRenderInstruction({
		type: "script",
		id,
		content
	});
}
// src/lib/flash.ts
var OK_MESSAGES = {
	producto_creado: "Producto publicado.",
	producto_actualizado: "Disponibilidad actualizada.",
	producto_eliminado: "Producto eliminado.",
	categoria_creada: "Categoría creada.",
	categoria_eliminada: "Categoría eliminada.",
	resena_aprobada: "Reseña aprobada.",
	resena_eliminada: "Reseña eliminada.",
	idea_aprobada: "Idea aprobada y publicada.",
	idea_pendiente: "Idea devuelta a pendientes.",
	idea_eliminada: "Idea eliminada."
};
var ERROR_MESSAGES = {
	datos: "Revisá los datos del formulario.",
	nombre: "El nombre es obligatorio.",
	precio: "El precio no es válido.",
	categoria: "La categoría elegida no existe.",
	imagenes: "Agregá al menos una imagen válida del producto.",
	imagen: "La imagen no es válida o supera los 4 MB.",
	limite: "Hiciste demasiadas operaciones seguidas. Esperá un momento.",
	servidor: "Ocurrió un error en el servidor. Intentá de nuevo.",
	no_autorizado: "Tu cuenta no tiene permisos de administración."
};
function getFlash(search) {
	const ok = search.get("ok");
	if (ok && OK_MESSAGES[ok]) return {
		kind: "ok",
		message: OK_MESSAGES[ok]
	};
	const error = search.get("error");
	if (error && ERROR_MESSAGES[error]) return {
		kind: "err",
		message: ERROR_MESSAGES[error]
	};
	return null;
}
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
createAstro("https://velina-admin.vercel.app");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const session = await requireAdminPage(Astro);
	if (session instanceof Response) return session;
	const { supabase, user } = session;
	const search = Astro.url.searchParams;
	const flash = getFlash(search);
	const allowedTabs = /* @__PURE__ */ new Set([
		"productos",
		"categorias",
		"resenas",
		"ideas"
	]);
	const requestedTab = search.get("tab") ?? "productos";
	const activeTab = allowedTabs.has(requestedTab) ? requestedTab : "productos";
	const [categoriasRes, productosRes, resenasRes, ideasRes] = await Promise.all([
		supabase.from("categorias").select("*").order("nombre", { ascending: true }),
		supabase.from("productos").select("*,categorias(nombre,emoji)").order("created_at", { ascending: false }),
		supabase.from("resenas").select("*").order("created_at", { ascending: false }),
		supabase.from("ideas").select("*").order("created_at", { ascending: false })
	]);
	const queryError = categoriasRes.error ?? productosRes.error ?? resenasRes.error ?? ideasRes.error ?? null;
	if (queryError) console.error("[velina-admin] Error cargando el panel:", queryError.message);
	const categorias = categoriasRes.data ?? [];
	const productos = productosRes.data ?? [];
	const resenas = resenasRes.data ?? [];
	const ideas = ideasRes.data ?? [];
	const pendientes = ideas.filter((idea) => !idea.aprobada).length;
	function categoriaDe(producto) {
		const value = producto.categorias;
		if (Array.isArray(value)) return value[0] ?? null;
		return value ?? null;
	}
	function fecha(value) {
		if (!value) return "";
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return "";
		return date.toLocaleDateString("es-PY", {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
	}
	return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
		"title": "Panel · Velina Admin",
		"userEmail": user.email ?? ""
	}, { "default": async ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="container"> ${flash && renderTemplate`<p${addAttribute(`flash ${flash.kind}`, "class")} role="status">${flash.message}</p>`} ${queryError && renderTemplate`<p class="flash err" role="alert">
Algunas tablas no se pudieron cargar. Revisá que el SQL de seguridad
          esté aplicado y que las variables de Supabase sean correctas.
</p>`} <div class="tabs" role="tablist" aria-label="Secciones del panel"> <button type="button"${addAttribute(["tab", { active: activeTab === "productos" }], "class:list")} data-tab="productos" role="tab"${addAttribute(activeTab === "productos", "aria-selected")} aria-controls="panel-productos">
Productos
</button> <button type="button"${addAttribute(["tab", { active: activeTab === "categorias" }], "class:list")} data-tab="categorias" role="tab"${addAttribute(activeTab === "categorias", "aria-selected")} aria-controls="panel-categorias">
Categorías
</button> <button type="button"${addAttribute(["tab", { active: activeTab === "resenas" }], "class:list")} data-tab="resenas" role="tab"${addAttribute(activeTab === "resenas", "aria-selected")} aria-controls="panel-resenas">
Reseñas
</button> <button type="button"${addAttribute(["tab", { active: activeTab === "ideas" }], "class:list")} data-tab="ideas" role="tab"${addAttribute(activeTab === "ideas", "aria-selected")} aria-controls="panel-ideas">
Ideas ${pendientes > 0 && renderTemplate`<span class="count-badge">${pendientes}</span>`} </button> </div> <!-- PRODUCTOS --> <section class="tab-panel" id="panel-productos" data-panel="productos" role="tabpanel" aria-labelledby="tab-productos"${addAttribute(activeTab !== "productos", "hidden")}> <div class="form-card"> <h2>Agregar producto</h2> <form id="product-form" method="post" action="/api/products" enctype="multipart/form-data"> <input type="hidden" name="action" value="create"> <input type="hidden" name="image_urls" id="product-image-urls" value=""> <div class="form-grid"> <div class="field"> <label for="p-nombre">Nombre del producto</label> <input type="text" id="p-nombre" name="nombre" placeholder="Ej: Bolso de tela reciclada" maxlength="100" required> </div> <div class="field"> <label for="p-categoria">Categoría</label> <select id="p-categoria" name="categoria_id"> <option value="">Sin categoría</option> ${categorias.map((categoria) => renderTemplate`<option${addAttribute(categoria.id, "value")}> ${categoria.emoji ? `${categoria.emoji} ` : ""} ${categoria.nombre} </option>`)} </select> </div> <div class="field"> <label for="p-precio">Precio (opcional)</label> <input type="number" id="p-precio" name="precio" min="0" step="0.01" placeholder="Ej: 150000"> </div> <div class="field"> <label for="p-desc">Descripción (opcional)</label> <input type="text" id="p-desc" name="descripcion" placeholder="Ej: Hecho con jeans vintage" maxlength="500"> </div> </div> <div class="field"> <label for="p-fotos">Fotos del producto</label> <div class="upload-previews" id="product-previews"></div> <label class="upload-zone" id="product-upload-zone" for="p-fotos"> <input type="file" id="p-fotos" accept="image/jpeg,image/png,image/webp,image/avif" multiple> <span class="upload-icon" aria-hidden="true">📸</span> <p>➕ Agregar imágenes</p> <p class="upload-hint">JPG, PNG, WebP o AVIF hasta 4 MB</p> </label> <p class="upload-status" id="upload-status" role="status" aria-live="polite"></p> <p class="form-note">
Cada foto se sube por separado y se optimiza a WebP. Podés quitar
              una foto antes de publicar.
</p> </div> <div class="field"> <label class="checkbox-label" for="p-disponible"> <input type="checkbox" id="p-disponible" name="disponible" value="true" checked>
Mostrar en el catálogo
</label> <input type="hidden" name="disponible" value="false"> </div> <div class="form-actions"> <button class="btn-submit" id="product-submit" type="submit">
Publicar
</button> <span class="form-msg" id="product-msg" role="status"></span> </div> </form> </div> <div class="list-header"> <h2>Productos</h2> <span class="count-badge">${productos.length}</span> </div> ${productos.length === 0 ? renderTemplate`<div class="empty-state"> <p>🧵</p> <span>Todavía no hay productos.</span> </div>` : renderTemplate`<div class="product-list"> ${productos.map((producto) => {
		const urls = normalizeImageUrls(producto.foto_url);
		const image = firstImage(producto.foto_url);
		const categoria = categoriaDe(producto);
		return renderTemplate`<div class="product-item"> <div class="product-image-wrap"> ${image ? renderTemplate`<img class="product-thumb"${addAttribute(image, "src")}${addAttribute(`Foto de ${producto.nombre}`, "alt")} loading="lazy">` : renderTemplate`<div class="product-thumb-placeholder" aria-hidden="true">🧵</div>`} ${urls.length > 1 && renderTemplate`<span class="image-count">+${urls.length - 1}</span>`} </div> <div class="product-info"> <strong>${producto.nombre}</strong> ${producto.descripcion && renderTemplate`<span>${producto.descripcion}</span>`} <span class="product-price">${formatPrice(producto.precio)}</span> ${categoria && renderTemplate`<span class="category-tag"> ${categoria.emoji ? `${categoria.emoji} ` : ""} ${categoria.nombre} </span>`} </div> <form method="post" action="/api/products" class="inline-form"> <input type="hidden" name="action" value="toggle"> <input type="hidden" name="id"${addAttribute(producto.id, "value")}> <button type="submit"${addAttribute(["disponible-toggle", producto.disponible ? "on" : "off"], "class:list")}${addAttribute(producto.disponible ? `Ocultar ${producto.nombre} del catálogo` : `Mostrar ${producto.nombre} en el catálogo`, "aria-label")}> ${producto.disponible ? "✓ Disponible" : "✗ No disponible"} </button> </form> <form method="post" action="/api/products" class="inline-form" data-confirm="¿Eliminar este producto? También se borrarán sus fotos."> <input type="hidden" name="action" value="delete"> <input type="hidden" name="id"${addAttribute(producto.id, "value")}> <button type="submit" class="btn-delete"${addAttribute(`Eliminar ${producto.nombre}`, "aria-label")}>
🗑
</button> </form> </div>`;
	})} </div>`} </section> <!-- CATEGORÍAS --> <section class="tab-panel" id="panel-categorias" data-panel="categorias" role="tabpanel" aria-labelledby="tab-categorias"${addAttribute(activeTab !== "categorias", "hidden")}> <div class="form-card"> <h2>Nueva categoría</h2> <form method="post" action="/api/categories"> <input type="hidden" name="action" value="create"> <div class="form-grid"> <div class="field"> <label for="c-nombre">Nombre</label> <input type="text" id="c-nombre" name="nombre" placeholder="Ej: Remeras, Polleras..." maxlength="60" required> </div> <div class="field"> <label for="c-emoji">Emoji (opcional)</label> <input type="text" id="c-emoji" name="emoji" placeholder="Ej: 👗" maxlength="16"> </div> <div class="field field--full"> <label for="c-desc">Descripción (opcional)</label> <input type="text" id="c-desc" name="descripcion" placeholder="Ej: Piezas livianas para todos los días" maxlength="300"> </div> </div> <div class="form-actions"> <button class="btn-submit" type="submit">Crear categoría</button> </div> </form> </div> <div class="list-header"> <h2>Categorías</h2> <span class="count-badge">${categorias.length}</span> </div> ${categorias.length === 0 ? renderTemplate`<div class="empty-state"> <p>🏷️</p> <span>Todavía no hay categorías.</span> </div>` : renderTemplate`<div class="category-list"> ${categorias.map((categoria) => renderTemplate`<div class="category-item"> <div class="cat-icon" aria-hidden="true"> ${categoria.emoji || "🏷️"} </div> <div class="cat-info"> <strong>${categoria.nombre}</strong> ${categoria.descripcion && renderTemplate`<span>${categoria.descripcion}</span>`} </div> <form method="post" action="/api/categories" class="inline-form" data-confirm="¿Eliminar esta categoría? Los productos quedarán sin categoría."> <input type="hidden" name="action" value="delete"> <input type="hidden" name="id"${addAttribute(categoria.id, "value")}> <button type="submit" class="btn-delete"${addAttribute(`Eliminar categoría ${categoria.nombre}`, "aria-label")}>
🗑
</button> </form> </div>`)} </div>`} </section> <!-- RESEÑAS --> <section class="tab-panel" id="panel-resenas" data-panel="resenas" role="tabpanel" aria-labelledby="tab-resenas"${addAttribute(activeTab !== "resenas", "hidden")}> <div class="list-header"> <h2>Reseñas</h2> <span class="count-badge">${resenas.length}</span> </div> ${resenas.length === 0 ? renderTemplate`<div class="empty-state"> <p>⭐</p> <span>Todavía no hay reseñas.</span> </div>` : renderTemplate`<div class="review-list"> ${resenas.map((resena) => {
		const estrellas = Math.max(1, Math.min(5, Number(resena.estrellas) || 5));
		return renderTemplate`<div class="review-item"> <div class="review-body"> <strong>${resena.nombre || "Anónima"}</strong> <div class="review-stars"${addAttribute(`${estrellas} de 5 estrellas`, "aria-label")}> ${"⭐".repeat(estrellas)} </div> <p>${resena.mensaje || ""}</p> <div class="review-meta">${fecha(resena.created_at)}</div> </div> <span${addAttribute(resena.aprobada ? "review-approved" : "review-pending", "class")}> ${resena.aprobada ? "Aprobada" : "Pendiente"} </span> <div class="review-actions"> ${!resena.aprobada && renderTemplate`<form method="post" action="/api/reviews" class="inline-form"> <input type="hidden" name="action" value="approve"> <input type="hidden" name="id"${addAttribute(resena.id, "value")}> <button type="submit" class="btn-sm ok">✓ Aprobar</button> </form>`} <form method="post" action="/api/reviews" class="inline-form" data-confirm="¿Eliminar esta reseña?"> <input type="hidden" name="action" value="delete"> <input type="hidden" name="id"${addAttribute(resena.id, "value")}> <button type="submit" class="btn-sm" aria-label="Eliminar reseña">
🗑
</button> </form> </div> </div>`;
	})} </div>`} </section> <!-- IDEAS --> <section class="tab-panel" id="panel-ideas" data-panel="ideas" role="tabpanel" aria-labelledby="tab-ideas"${addAttribute(activeTab !== "ideas", "hidden")}> <div class="list-header"> <h2>Ideas de clientes</h2> <span class="count-badge"> ${ideas.length} · ${pendientes} pendientes
</span> </div> ${ideas.length === 0 ? renderTemplate`<div class="empty-state"> <p>💡</p> <span>Todavía no hay ideas enviadas.</span> </div>` : renderTemplate`<div class="idea-list"> ${ideas.map((idea) => {
		const foto = safeHttpUrl(idea.foto_url);
		const votos = Number(idea.votes) || 0;
		return renderTemplate`<article class="idea-item"> ${foto ? renderTemplate`<img class="idea-admin-photo"${addAttribute(foto, "src")}${addAttribute(`Foto de la idea de ${idea.nombre || "una clienta"}`, "alt")} loading="lazy">` : renderTemplate`<div class="idea-admin-photo idea-admin-photo--empty" aria-hidden="true">
🧵
</div>`} <div class="idea-admin-body"> <strong>${idea.nombre || "Anónima"}</strong> <p class="idea-admin-text">${idea.texto || ""}</p> <div class="idea-admin-meta"> <span${addAttribute(idea.aprobada ? "review-approved" : "review-pending", "class")}> ${idea.aprobada ? "Aprobada" : "Pendiente"} </span> <span>${votos} votos</span> ${fecha(idea.created_at) && renderTemplate`<span>${fecha(idea.created_at)}</span>`} ${idea.aprobada && fecha(idea.aprobada_at) && renderTemplate`<span>Aprobada el ${fecha(idea.aprobada_at)}</span>`} </div> </div> <div class="idea-admin-actions"> ${idea.aprobada ? renderTemplate`<form method="post" action="/api/ideas" class="inline-form"> <input type="hidden" name="action" value="unapprove"> <input type="hidden" name="id"${addAttribute(idea.id, "value")}> <button type="submit" class="btn-sm">↩ A pendientes</button> </form>` : renderTemplate`<form method="post" action="/api/ideas" class="inline-form"> <input type="hidden" name="action" value="approve"> <input type="hidden" name="id"${addAttribute(idea.id, "value")}> <button type="submit" class="btn-sm ok">✓ Aprobar</button> </form>`} <form method="post" action="/api/ideas" class="inline-form" data-confirm="¿Eliminar esta idea? También se borrará su foto."> <input type="hidden" name="action" value="delete"> <input type="hidden" name="id"${addAttribute(idea.id, "value")}> <button type="submit" class="btn-sm" aria-label="Eliminar idea">
🗑
</button> </form> </div> </article>`;
	})} </div>`} </section> </div>${renderScript($$result, "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/pages/index.astro?astro&type=script&index=0&lang.ts")} ` })}`;
}, "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/pages/index.astro", void 0);
var $$file = "/home/jonavicesar/Trabajo/velina/velina-astro/admin/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };
