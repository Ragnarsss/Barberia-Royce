import type { LcpPreload } from "@/assets/lcpPhotos";

/**
 * La precarga de la foto del LCP, generada desde el catálogo de fotos (BR-144). Funciones puras: el plugin de Vite
 * (`vite-plugins/routeHeadPlugin.ts`) les da el código que `vite-imagetools` dejó para cada foto y el nombre final de
 * cada archivo, y escribe el resultado en `index.html`. Antes la precarga se copiaba a mano y había que mantenerla
 * igual al `<picture>` del hero.
 */

/** Dónde escribe el build las precargas del LCP en `index.html`. */
export const LCP_PRELOAD_PLACEHOLDER = "<!-- lcp-preloads -->";

/**
 * Nombre → ruta (relativa a `src/assets/`, con su consulta) de cada import de `src/assets/photos.ts`. Con eso el build
 * encuentra el módulo que `vite-imagetools` generó para una foto, que se identifica por esa ruta.
 */
export function photoImports(source: string): Record<string, string> {
  return Object.fromEntries([...source.matchAll(/import (\w+) from "\.\/([^"]+)"/g)].map(([, name, path]) => [name, path]));
}

/**
 * Marca que Vite deja en el código por cada archivo emitido, hasta que el build le da su nombre final:
 * `__VITE_ASSET__<referencia>__`. La referencia puede llevar `$`.
 */
const ASSET_MARKER = /__VITE_ASSET__([\w$]+)__/g;

/**
 * Los `srcset` de una foto importada con `as=picture`, por formato y en el orden del import (el primero es el que se
 * prefiere), con los nombres finales de los archivos. `fileName` traduce una referencia de Vite a la ruta del archivo
 * dentro de `dist/`; `base` es la `base` del sitio.
 */
export function pictureSourcesFromModule(
  code: string,
  fileName: (reference: string) => string,
  base: string,
): Record<string, string> {
  const block = code.match(/export const sources\s*=\s*\{([^}]*)\}/);
  if (!block) {
    throw new Error(`La foto no se importó con as=picture: no hay fuentes de las que armar la precarga (${code.slice(0, 160)}).`);
  }
  const sources: Record<string, string> = {};
  for (const [, format, srcset] of block[1].matchAll(/(\w+):\s*"([^"]*)"/g)) {
    sources[format] = srcset.replace(ASSET_MARKER, (_marker, reference: string) => `${base}${fileName(reference)}`);
  }
  return sources;
}

/**
 * Una etiqueta `<link rel="preload">` por foto del LCP, con la marca de su ruta para que el build la deje solo en el
 * HTML de esa ruta (BR-111). Se precarga el primer formato de la foto, que es el que eligen los navegadores que lo
 * aceptan; el `type` hace que los demás ignoren la precarga.
 */
export function renderLcpPreloads(
  preloads: readonly LcpPreload[],
  sourcesOf: (photo: LcpPreload["photo"]) => Record<string, string>,
): string {
  return preloads
    .map(({ route, photo, media, sizes }) => {
      const [format, srcset] = Object.entries(sourcesOf(photo))[0];
      return (
        `<link rel="preload" as="image" type="image/${format}" fetchpriority="high" data-route-preload="${route}" ` +
        `media="${media}" imagesrcset="${srcset}" imagesizes="${sizes}" />`
      );
    })
    .join("\n");
}

/** Pone las precargas donde `index.html` tiene el marcador. Falla si no lo tiene. */
export function injectLcpPreloads(html: string, links: string): string {
  if (!html.includes(LCP_PRELOAD_PLACEHOLDER)) {
    throw new Error(`index.html no tiene el marcador ${LCP_PRELOAD_PLACEHOLDER}: la foto del LCP quedaría sin precarga.`);
  }
  return html.replace(LCP_PRELOAD_PLACEHOLDER, () => links);
}
