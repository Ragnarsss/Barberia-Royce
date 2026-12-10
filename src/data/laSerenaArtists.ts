import socialProof560w from "@/assets/optimized/social_proof_560w.webp";
import socialProof1120w from "@/assets/optimized/social_proof_1120w.webp";
import socialProof1680w from "@/assets/optimized/social_proof_1680w.webp";
import nicoOg480w from "@/assets/optimized/artist_nico_og_480w.webp";
import nicoOg800w from "@/assets/optimized/artist_nico_og_800w.webp";
import almighty480w from "@/assets/optimized/artist_almighty_480w.webp";
import almighty800w from "@/assets/optimized/artist_almighty_800w.webp";
import platense480w from "@/assets/optimized/artist_platense_jugadores_480w.webp";
import platense800w from "@/assets/optimized/artist_platense_jugadores_800w.webp";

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
  src: string;
  srcSet: string;
  width: number;
  height: number;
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
    src: socialProof560w,
    srcSet: `${socialProof560w} 560w, ${socialProof1120w} 1120w, ${socialProof1680w} 1680w`,
    width: 560,
    height: 330,
    position: "50% 35%",
  },
  {
    id: "nico",
    name: "Nico OG",
    role: "Artista urbano",
    kind: "music",
    alt: "Cliente con la capa de Royce Barbería y su barbero en el salón de La Serena",
    src: nicoOg480w,
    srcSet: `${nicoOg480w} 480w, ${nicoOg800w} 721w`,
    width: 480,
    height: 547,
    position: "50% 30%",
  },
  {
    id: "almighty",
    name: "Almighty",
    role: "Artista urbano",
    kind: "music",
    alt: "Cliente con la capa de Royce Barbería y su barbero, haciendo un gesto con las manos",
    src: almighty480w,
    srcSet: `${almighty480w} 480w, ${almighty800w} 800w`,
    width: 480,
    height: 504,
    position: "50% 25%",
  },
  {
    id: "platense",
    name: "Jugadores de Platense",
    role: "Futbolistas",
    kind: "sport",
    alt: "Dos futbolistas posan junto a su barbero",
    src: platense480w,
    srcSet: `${platense480w} 480w, ${platense800w} 800w`,
    width: 480,
    height: 483,
    position: "50% 30%",
  },
];

/** Testimonio destacado de la sección (el mismo que muestra Coquimbo). */
export const FEATURED_TESTIMONIAL = {
  author: "DrefQuila",
  role: "Artista Urbano Chileno",
  badge: "Cliente hace 5 años",
} as const;
