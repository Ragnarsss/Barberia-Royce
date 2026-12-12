import { PHOTOS, type PictureAsset } from "@/assets/photos";

/** Qué ícono acompaña el nombre en la etiqueta de la foto. */
export type ArtistKind = "music" | "sport";

export interface LaSerenaArtist {
  id: "dref" | "nico" | "almighty" | "platense";
  /** Nombre que se ve en la etiqueta de la foto. */
  name: string;
  /** Oficio, debajo del nombre. */
  role: string;
  kind: ArtistKind;
  /** Lo que se ve en la foto, sin repetir el nombre (la etiqueta ya lo dice). */
  alt: string;
  /** La foto del catálogo (`src/assets/photos.ts`). */
  photo: PictureAsset;
  /** Encuadre dentro de la celda (`object-position`): las celdas recortan la foto. */
  position: string;
}

/**
 * Clientes conocidos de la sucursal de La Serena para el bento de «Respaldados por los mejores» (BR-142). Las fotos son
 * capturas de Instagram que pasó el dueño, recortadas sin las marcas del carrusel.
 *
 * **Provisorio, pendiente del dueño:** los nombres y oficios salen del nombre de cada archivo, y falta su confirmación
 * del permiso de las personas que aparecen. El primero es la celda grande, la del testimonio.
 */
export const LA_SERENA_ARTISTS: readonly LaSerenaArtist[] = [
  {
    id: "dref",
    name: "DrefQuila",
    role: "Artista urbano",
    kind: "music",
    alt: "Cliente con capa de Royce Barbería junto a su barbero, recién cortado",
    photo: PHOTOS.drefquila,
    position: "50% 35%",
  },
  {
    id: "nico",
    name: "Nico OG",
    role: "Artista urbano",
    kind: "music",
    alt: "Cliente con la capa de Royce Barbería y su barbero en el salón de La Serena",
    photo: PHOTOS.nicoOg,
    position: "50% 30%",
  },
  {
    id: "almighty",
    name: "Almighty",
    role: "Artista urbano",
    kind: "music",
    alt: "Cliente con la capa de Royce Barbería y su barbero, haciendo un gesto con las manos",
    photo: PHOTOS.almighty,
    position: "50% 25%",
  },
  {
    id: "platense",
    name: "Jugadores de Platense",
    role: "Futbolistas",
    kind: "sport",
    alt: "Dos futbolistas posan junto a su barbero",
    photo: PHOTOS.platensePlayers,
    position: "50% 30%",
  },
];

/** Testimonio destacado de la sección (el mismo que muestra Coquimbo). */
export const FEATURED_TESTIMONIAL = {
  author: "DrefQuila",
  role: "Artista Urbano Chileno",
  badge: "Cliente hace 5 años",
} as const;
