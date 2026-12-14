import { PHOTOS, type PictureAsset } from "@/assets/photos";
import type { TextKey } from "@/content/texts";

/**
 * Los pilares de la promesa (BR-159, HU-INFO-007). Cada uno es una prueba concreta con su foto real del local,
 * elegida con el mapa de saliencia. Los textos y el interruptor de cada pilar están en la hoja (`promesa.<id>.*`). Las
 * fotos y su texto alternativo no, porque dependen de lo que se ve en la imagen.
 *
 * Solo se publican los pilares que el dueño confirma (RN-01): el trofeo es de la barbería (decisión del usuario, 2026-12-12).
 */
export interface PromisePillar {
  id: "premiados" | "higiene" | "precision" | "productos";
  photo: PictureAsset;
  /** Recorte de la foto en su cuadro (`object-position`): deja el foco del mapa de saliencia dentro del cuadro. */
  position: string;
  alt: string;
  active: TextKey;
  title: TextKey;
  line: TextKey;
}

export const PROMISE_PILLARS: readonly PromisePillar[] = [
  {
    id: "premiados",
    photo: PHOTOS.laSerenaTrophy,
    position: "30% 40%",
    alt: "Trofeo de cristal de los Aconcagua Barber Awards en el local",
    active: "promesa.premiados.activo",
    title: "promesa.premiados.titulo",
    line: "promesa.premiados.linea",
  },
  {
    id: "higiene",
    photo: PHOTOS.laSerenaRazor,
    position: "45% 35%",
    alt: "Manos con guantes negros pasando la navaja por la nuca de un cliente",
    active: "promesa.higiene.activo",
    title: "promesa.higiene.titulo",
    line: "promesa.higiene.linea",
  },
  {
    id: "precision",
    photo: PHOTOS.laSerenaFade,
    position: "55% 35%",
    alt: "Perfil de un cliente con un degradado recién terminado",
    active: "promesa.precision.activo",
    title: "promesa.precision.titulo",
    line: "promesa.precision.linea",
  },
  {
    id: "productos",
    photo: PHOTOS.laSerenaProduct,
    position: "60% 30%",
    alt: "Barbero aplicando producto en el pelo de un cliente",
    active: "promesa.productos.activo",
    title: "promesa.productos.titulo",
    line: "promesa.productos.linea",
  },
];
