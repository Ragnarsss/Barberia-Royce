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
// La Serena: el local y la sesión de fotos del 2026-11-20 (BR-121), elegida con mapas de saliencia
import laSerenaSalon from "./photos/la-serena/salon.png?w=480;874&as=picture";
import laSerenaHero from "./photos/la-serena/barber-cutting-client.jpg?w=780;1170&as=picture";
import laSerenaProduct from "./photos/la-serena/barber-applying-product.jpg?w=700;1400&as=picture";
import laSerenaSpray from "./photos/la-serena/barber-with-spray.jpg?w=800;1600&as=picture";
import laSerenaChair from "./photos/la-serena/chair-cape-logo.jpg?w=600;1200&as=picture";
import laSerenaFade from "./photos/la-serena/fade-profile.jpg?w=600;1200&as=picture";
import laSerenaFinish from "./photos/la-serena/barber-finishing-spray.jpg?w=600;1200&as=picture";
import laSerenaTrophy from "./photos/la-serena/award-trophy.jpg?w=600;1200&as=picture";
import laSerenaRazor from "./photos/la-serena/razor-gloves.jpg?w=600;1200&as=picture";
import laSerenaPortraitCap from "./photos/la-serena/barber-portrait-cap.jpg?w=600;1200&as=picture";
import laSerenaStyling from "./photos/la-serena/client-styling.jpg?w=600;1200&as=picture";
import laSerenaPortrait from "./photos/la-serena/barber-portrait.jpg?w=600;1200&as=picture";
// Para la franja, en lugar de las fotos que pasaron a la promesa (BR-159): así no se repiten en la misma página
import laSerenaScissors from "./photos/la-serena/barber-scissors-comb.jpg?w=600;1200&as=picture";
import laSerenaClippers from "./photos/la-serena/clippers-in-hand.jpg?w=600;1200&as=picture";
import laSerenaPomade from "./photos/la-serena/barber-pomade.jpg?w=600;1200&as=picture";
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
  laSerenaHero,
  laSerenaProduct,
  laSerenaSpray,
  laSerenaChair,
  laSerenaFade,
  laSerenaFinish,
  laSerenaTrophy,
  laSerenaRazor,
  laSerenaPortraitCap,
  laSerenaStyling,
  laSerenaPortrait,
  laSerenaScissors,
  laSerenaClippers,
  laSerenaPomade,
  drefquila,
  nicoOg,
  almighty,
  platensePlayers,
} as const satisfies Record<string, PictureAsset>;

export type PhotoKey = keyof typeof PHOTOS;
