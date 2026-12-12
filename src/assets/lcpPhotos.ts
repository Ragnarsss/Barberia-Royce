import { MEDIA } from "@/config/breakpoints";
import type { RouteKey } from "@/config/routes";
// Solo el tipo: se borra al compilar, así que cargar este archivo no carga las fotos.
import type { PhotoKey } from "./photos";

/**
 * Las fotos del LCP de cada ruta y cómo se muestran (BR-144). Es la única fuente de la precarga: el build la escribe en
 * el HTML de su ruta (`vite-plugins/routeHeadPlugin.ts`) y los heroes usan los mismos `sizes`, así que la precarga y el
 * `<picture>` piden siempre el mismo archivo. Sin imports de imágenes: el plugin la carga en Node.
 */

/** Los `sizes` de las fotos del LCP, compartidos por el componente y su precarga. */
export const LCP_SIZES = {
  /** Hero de Coquimbo en el móvil: la foto cubre toda la portada (BR-061). */
  homeMobile: "100vw",
  /** Hero de Coquimbo desde 769 px: la foto a media pantalla. */
  homeDesktop: "(max-width: 1400px) 50vw, 842px",
  /** Hero de La Serena en el móvil: la foto de la sesión a pantalla completa (BR-138, BR-121). */
  laSerenaMobile: "100vw",
} as const;

export interface LcpPreload {
  /** La ruta en cuyo HTML va la precarga (`data-route-preload`, BR-111). */
  route: RouteKey;
  /** La foto del catálogo (`src/assets/photos.ts`). */
  photo: PhotoKey;
  /** El mismo `media` que la fuente del `<picture>`: las dos precargas de una ruta son excluyentes. */
  media: string;
  sizes: string;
}

export const LCP_PRELOADS: readonly LcpPreload[] = [
  { route: "home", photo: "barberAtWork", media: `not all and ${MEDIA.desktop}`, sizes: LCP_SIZES.homeMobile },
  { route: "home", photo: "modelProfile", media: MEDIA.desktop, sizes: LCP_SIZES.homeDesktop },
  // En escritorio el hero de La Serena es la secuencia de partículas: no hay foto que precargar.
  { route: "laSerena", photo: "laSerenaSalon", media: `not all and ${MEDIA.desktop}`, sizes: LCP_SIZES.laSerenaMobile },
];
