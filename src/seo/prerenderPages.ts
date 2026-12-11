import { ROUTES, type RouteKey } from "@/config/routes";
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

/** Una precarga de `index.html` que pertenece a una ruta: `<link … data-route-preload="home" …>`, en una o varias líneas. */
const ROUTE_PRELOAD = /[ \t]*<link\b[^>]*\sdata-route-preload="([^"]*)"[^>]*>[ \t]*\r?\n?/g;

/**
 * Deja en el HTML de `route` solo las precargas marcadas para ella (BR-111 punto 1). `index.html` es la plantilla de
 * todas las rutas, así que sin esto cada página bajaría con prioridad alta la imagen del hero de Coquimbo aunque no la
 * use. Las precargas sin marca (fuentes, por ejemplo) quedan en todas. Una marca con una ruta que no existe es un error.
 */
export function keepRoutePreloads(html: string, route: RouteKey | "notFound"): string {
  return html.replace(ROUTE_PRELOAD, (link: string, owner: string) => {
    if (!(owner in ROUTES)) {
      throw new Error(`index.html marca una precarga para la ruta «${owner}», que no está en ROUTES (src/config/routes.ts).`);
    }
    return owner === route ? link : "";
  });
}

export function prerenderPages({ html, content, analytics }: { html: string; content: HeadContent; analytics: boolean }): PrerenderedPage[] {
  const routes = prerenderedRoutes({ analytics }).map((key) => ({
    fileName: fileNameOf(ROUTES[key].path),
    html: injectHead(keepRoutePreloads(html, key), renderHeadTags(routeHead(key, content))),
  }));

  // Lo que no es una ruta de la app lo sirve Vercel con este archivo y un estado 404; la aplicación muestra «no encontrada».
  return [...routes, { fileName: "404.html", html: injectHead(keepRoutePreloads(html, "notFound"), renderHeadTags(notFoundHead())) }];
}
