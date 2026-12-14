import { PHOTOS, type PictureAsset } from "@/assets/photos";

/**
 * Fotos de La Serena para los carruseles: los laterales del hero (BR-114) y la franja de Beneficios (BR-117). Salen de la
 * sesión del local del 2026-11-20 (BR-121), elegidas con mapas de saliencia: un solo foco por foto y sin repetir la misma
 * ráfaga. El orden alterna personas, detalle y el local, para que dos tarjetas vecinas no se parezcan.
 */

/**
 * Ancho que ocupa cada tarjeta, medido en el build (BR-121): las del riel del hero (solo desde 769 px) rondan el 20 % del
 * ancho hasta 18rem; las de la tira de Benefits, 15rem en el móvil y entre 20rem y 31rem desde 769 px. Con variantes de
 * 600 y 1200 px, el tope basta para elegir bien el archivo. Las tarjetas son más altas que anchas y recortan la foto
 * vertical con `object-fit: cover`.
 */
export const LA_SERENA_RAIL_SIZES = "min(20vw, 18rem)";
export const LA_SERENA_STRIP_SIZES = "(min-width: 769px) 31rem, 15rem";

export interface LaSerenaPhoto {
  /** La foto del catálogo (`src/assets/photos.ts`). */
  photo: PictureAsset;
  /** Encuadre de la foto dentro de la tarjeta (`object-position`): el foco del mapa de saliencia. */
  position: string;
}

export const LA_SERENA_PHOTOS: readonly LaSerenaPhoto[] = [
  { photo: PHOTOS.laSerenaChair, position: "50% 40%" },
  { photo: PHOTOS.laSerenaScissors, position: "50% 30%" },
  { photo: PHOTOS.laSerenaFinish, position: "50% 30%" },
  { photo: PHOTOS.laSerenaClippers, position: "45% 40%" },
  { photo: PHOTOS.laSerenaPortraitCap, position: "50% 25%" },
  { photo: PHOTOS.laSerenaPomade, position: "60% 30%" },
  { photo: PHOTOS.laSerenaStyling, position: "55% 35%" },
  { photo: PHOTOS.laSerenaPortrait, position: "50% 25%" },
];
