export interface Categoria {
  id: string;
  nombre: string;
  emoji?: string | null;
  descripcion?: string | null;
}

export interface CategoriaRef {
  nombre: string;
  emoji?: string | null;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion?: string | null;
  precio?: number | string | null;
  foto_url?: string | string[] | null;
  disponible?: boolean | null;
  oculto?: boolean | null;
  categoria_id?: string | null;
  created_at?: string | null;
  categorias?: CategoriaRef | CategoriaRef[] | null;
}

export interface Resena {
  id: string;
  nombre?: string | null;
  estrellas?: number | null;
  mensaje?: string | null;
  aprobada?: boolean | null;
  created_at?: string | null;
}

export interface Idea {
  id: string;
  nombre?: string | null;
  texto?: string | null;
  foto_url?: string | null;
  votes?: number | null;
  aprobada?: boolean | null;
  aprobada_at?: string | null;
  aprobada_por?: string | null;
  created_at?: string | null;
}
