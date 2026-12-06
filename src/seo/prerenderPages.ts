import { ROUTES } from "@/config/routes";
import { notFoundHead, prerenderedRoutes, PRERENDER_PLACEHOLDER, renderHeadTags, routeHead, type HeadContent } from "./routeHead";

/**
 * Los HTML que escribe el build, uno por ruta (BR-140, RNF-SEO-003). Es una función pura: el plugin de Vite
 * (`vite-plugins/routeHeadPlugin.ts`) solo le da el `index.html` ya construido y el contenido, y escribe lo que devuelve.
 * Todas las páginas son la misma aplicación; cambia únicamente el `<head>`, que es lo que leen los rastreadores que no
 * ejecutan JavaScript (WhatsApp, Facebook, LinkedIn).
 */

export interface PrerenderedPage {
  /** Ruta del archivo dentro de `dist/`: `index.html` para `/`, `servicios.html` para `/servicios`. */
  fileName: string;
  html: string;
}

/** `/` es `index.html`; las demás, su `path` sin la barra inicial (Vercel las sirve sin extensión con `cleanUrls`). */
const fileNameOf = (path: string) => (path === "/" ? "index.html" : `${path.slice(1)}.html`);

/** Pone `tags` donde el HTML tiene el marcador. Falla si no lo tiene: sin él, ninguna ruta tendría metadatos propios. */
export function injectHead(html: string, tags: string): string {
  if (!html.includes(PRERENDER_PLACEHOLDER)) {
    throw new Error(`index.html no tiene el marcador ${PRERENDER_PLACEHOLDER}: no hay dónde escribir el <head> de cada ruta.`);
  }
  // Con una función: un `$&` o un `$1` dentro de las etiquetas (un precio, por ejemplo) no se interpreta como patrón.
  return html.replace(PRERENDER_PLACEHOLDER, () => tags);
}

export function prerenderPages({ html, content, analytics }: { html: string; content: HeadContent; analytics: boolean }): PrerenderedPage[] {
  const routes = prerenderedRoutes({ analytics }).map((key) => ({
    fileName: fileNameOf(ROUTES[key].path),
    html: injectHead(html, renderHeadTags(routeHead(key, content))),
  }));

  // Lo que no es una ruta de la app lo sirve Vercel con este archivo y un estado 404; la aplicación muestra «no encontrada».
  return [...routes, { fileName: "404.html", html: injectHead(html, renderHeadTags(notFoundHead())) }];
}
