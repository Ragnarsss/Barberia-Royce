import { PHOTOS, type PictureAsset } from "@/assets/photos";

/**
 * Fotos del local de La Serena para los carruseles: los laterales del hero (BR-114) y la franja de Beneficios (BR-117).
 * Pendiente del dueño (BR-121): hoy hay una sola foto del local, así que cada tarjeta es un encuadre distinto de la misma.
 * Cuando lleguen las fotos (8 a 12), se reemplaza esta lista y nada más: los componentes no saben cuántas son.
 */

/** Las tarjetas recortan la foto con `cover` en una caja alta: manda el alto, no el ancho. Se revisa con BR-121. */
export const LA_SERENA_CARD_SIZES = "874px";

export interface LaSerenaPhoto {
  /** La foto del catálogo (`src/assets/photos.ts`). */
  photo: PictureAsset;
  /** Encuadre de la foto dentro de la tarjeta (`object-position`). */
  position: string;
}

export const LA_SERENA_PHOTOS: readonly LaSerenaPhoto[] = [
  { photo: PHOTOS.laSerenaSalon, position: "8% 45%" },
  { photo: PHOTOS.laSerenaSalon, position: "42% 30%" },
  { photo: PHOTOS.laSerenaSalon, position: "72% 60%" },
  { photo: PHOTOS.laSerenaSalon, position: "25% 85%" },
  { photo: PHOTOS.laSerenaSalon, position: "90% 35%" },
  { photo: PHOTOS.laSerenaSalon, position: "55% 70%" },
];
