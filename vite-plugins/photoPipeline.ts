import { imagetools } from "vite-imagetools";
import type { Plugin } from "vite";

/**
 * Las variantes de las fotos, generadas al construir (BR-144, ADR-012). Cada foto se guarda una sola vez en
 * `src/assets/photos/` y `src/assets/photos.ts` la importa con sus anchos (`?w=780;1170&as=picture`); el formato y la
 * calidad se fijan aquí para todas, y cada archivo se codifica una sola vez.
 *
 * Dos formatos por foto: AVIF primero, para los navegadores que lo aceptan, y WebP de respaldo. Las calidades salen de
 * la prueba del ADR-012: con AVIF 55 cada foto del LCP se ve igual o más nítida que con WebP 80 y pesa entre un 25 y un
 * 40 % menos.
 *
 * La usan `vite.config.ts` y `vitest.config.ts`: los componentes reciben en los tests las mismas fotos que en el sitio.
 * Las variantes quedan en caché (`node_modules/.cache/imagetools`): solo la primera corrida las codifica.
 */
export const PHOTO_FORMATS = "avif;webp";
export const PHOTO_QUALITY: Record<string, string> = { avif: "55", webp: "80" };

export function photoPipeline(): Plugin {
  return imagetools({
    // Solo las fotos del catálogo: el resto de las imágenes (los SVG de la marca) no pasa por aquí.
    include: /\/src\/assets\/photos\/[^?]+\?.*as=picture/,
    defaultDirectives: () => new URLSearchParams({ format: PHOTO_FORMATS }),
    // `vite-imagetools` aplica una sola calidad a todos los formatos; cada formato necesita la suya. Se envuelve su paso
    // de codificación: recibe la calidad del formato que está escribiendo, salvo que el import pida otra.
    extendTransforms: (builtins) =>
      builtins.map((factory) =>
        factory.name === "format"
          ? (config, context) => factory({ quality: PHOTO_QUALITY[String(config.format)], ...config }, context)
          : factory,
      ),
  });
}
