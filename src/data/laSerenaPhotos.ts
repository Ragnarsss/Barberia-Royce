import { PHOTOS, type PictureAsset } from "@/assets/photos";

/**
 * Fotos de La Serena para los carruseles: los laterales del hero (BR-114) y la franja de Beneficios (BR-117). Salen de la
 * sesión del local del 2026-11-20 (BR-121), elegidas con mapas de saliencia: un solo foco por foto y sin repetir la misma
 * ráfaga. El orden alterna personas, detalle y el local, para que dos tarjetas vecinas no se parezcan.
 */

/**
 * Ancho que exige cada tarjeta, medido en el build. Las del riel del hero (solo desde 769 px) rondan el 20 % del ancho
 * hasta 18rem y no recortan casi nada (BR-121). Las de la tira de Benefits son mucho más altas que anchas y recortan la
 * foto vertical (2:3) con `object-fit: cover`, así que el `sizes` es su alto por 2/3, no su ancho (BR-160): en el celular
 * la sección crece con las tarjetas apiladas (unos 1.045 px de alto a 390 px, así que unos 700 px de foto; 42rem deja que
 * una pantalla de densidad 1,75 elija la variante de 1.200 px). Desde 769 px mide la pantalla menos la barra (820 px a
 * 1.440 × 900, de ahí 35rem).
 */
export const LA_SERENA_RAIL_SIZES = "min(20vw, 18rem)";
export const LA_SERENA_STRIP_SIZES = "(min-width: 769px) 35rem, 42rem";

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
