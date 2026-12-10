export const OK_MESSAGES: Record<string, string> = {
  producto_creado: "Producto publicado.",
  producto_actualizado: "Disponibilidad actualizada.",
  producto_eliminado: "Producto eliminado.",
  categoria_creada: "Categoría creada.",
  categoria_eliminada: "Categoría eliminada.",
  resena_aprobada: "Reseña aprobada.",
  resena_eliminada: "Reseña eliminada.",
  idea_aprobada: "Idea aprobada y publicada.",
  idea_pendiente: "Idea devuelta a pendientes.",
  idea_eliminada: "Idea eliminada.",
};

export const ERROR_MESSAGES: Record<string, string> = {
  datos: "Revisá los datos del formulario.",
  nombre: "El nombre es obligatorio.",
  precio: "El precio no es válido.",
  categoria: "La categoría elegida no existe.",
  imagenes: "Agregá al menos una imagen válida del producto.",
  imagen: "La imagen no es válida o supera los 4 MB.",
  limite: "Hiciste demasiadas operaciones seguidas. Esperá un momento.",
  servidor: "Ocurrió un error en el servidor. Intentá de nuevo.",
  no_autorizado: "Tu cuenta no tiene permisos de administración.",
};

export interface Flash {
  kind: "ok" | "err";
  message: string;
}

export function getFlash(search: URLSearchParams): Flash | null {
  const ok = search.get("ok");
  if (ok && OK_MESSAGES[ok]) {
    return { kind: "ok", message: OK_MESSAGES[ok] };
  }

  const error = search.get("error");
  if (error && ERROR_MESSAGES[error]) {
    return { kind: "err", message: ERROR_MESSAGES[error] };
  }

  return null;
}
