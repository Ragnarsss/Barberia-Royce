/**
 * Catálogo de fotos del sitio (BR-144, ADR-012): el único lugar que importa una imagen. Ningún componente importa un
 * archivo suelto; usan `PHOTOS` con el componente `<Photo>` (un test lo comprueba).
 *
 * - Cada foto se guarda una sola vez en `src/assets/photos/<sucursal o artists>/`, nombrada por lo que muestra.
 * - Cada import pide los anchos que se sirven (`?w=…`); el build genera las variantes (`vite-plugins/photoPipeline.ts`,
 *   que fija el formato y la calidad para todas).
 * - Los anchos salen de cómo se muestra la foto: el ancho en pantalla a 1x, 2x y a veces 3x. Nunca más que el original.
 *
 * Excepción: los originales de Nico OG, Almighty y Platense se perdieron; sus fuentes son los WebP de 800 px (721 en
 * Nico OG) que se servían antes. Se reemplazan cuando el dueño vuelva a mandar las fotos (`BR-142`).
 */

// Coquimbo
import barberAtWork from "./photos/coquimbo/barber-at-work.png?w=780;1170&as=picture";
import barberBack from "./photos/coquimbo/barber-back.png?w=954;1908&as=picture";
import crew from "./photos/coquimbo/crew.png?w=455&as=picture";
import modelProfile from "./photos/coquimbo/model-profile.png?w=842;1060;1672&as=picture";
import modelThreeQuarter from "./photos/coquimbo/model-three-quarter.png?w=700;1400&as=picture";
import coquimboSalon from "./photos/coquimbo/salon.png?w=400;697&as=picture";
// La Serena
import laSerenaSalon from "./photos/la-serena/salon.png?w=480;874&as=picture";
// Clientes conocidos (BR-142)
import drefquila from "./photos/artists/drefquila.png?w=560;1120;1680&as=picture";
import nicoOg from "./photos/artists/nico-og.webp?w=480;721&as=picture";
import almighty from "./photos/artists/almighty.webp?w=480;800&as=picture";
import platensePlayers from "./photos/artists/platense-players.webp?w=480;800&as=picture";

/** Lo que entrega `vite-imagetools` por cada foto: el `srcset` de cada formato y la imagen de respaldo. */
export interface PictureAsset {
  /** Formato → `srcset`, en orden de preferencia. */
  sources: Record<string, string>;
  img: { src: string; w: number; h: number };
}

export const PHOTOS = {
  barberAtWork,
  barberBack,
  crew,
  modelProfile,
  modelThreeQuarter,
  coquimboSalon,
  laSerenaSalon,
  drefquila,
  nicoOg,
  almighty,
  platensePlayers,
} as const satisfies Record<string, PictureAsset>;

export type PhotoKey = keyof typeof PHOTOS;
