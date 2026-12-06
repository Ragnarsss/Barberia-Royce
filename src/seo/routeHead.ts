import { BRANCH_LOCATION_ID } from "@/config/branches";
import { SITE } from "@/config/constants";
import { ROUTES, type RouteKey } from "@/config/routes";
import type { SiteContent } from "@/content/types";
import { faqPageJsonLd, hairSalonJsonLd, serializeJsonLd } from "./structuredData";

/**
 * El `<head>` de cada ruta (BR-140, RNF-SEO-003): una sola función que usan la página (`SEOHelmet`, al montar) y el
 * build (`vite-plugins/routeHeadPlugin.ts`, que escribe un HTML por ruta para quien no ejecuta JavaScript). Como las dos
 * salen de aquí, el HTML estático y lo que pinta React no pueden contradecirse.
 */

/** Lo que el `<head>` necesita del contenido editable: el del build o, en el navegador, el que haya dado la hoja. */
export type HeadContent = Pick<SiteContent, "business" | "locations" | "faq">;

export interface ShareImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface RouteHead {
  title: string;
  description: string;
  /** Sin canonical en la 404: no es una URL que deba indexarse. */
  canonical?: string;
  robots?: string;
  image: ShareImage;
  jsonLd: readonly object[];
}

/**
 * Marca de las etiquetas que escribe el build. `main.tsx` las quita antes de montar React: con React 19,
 * `react-helmet-async` no reemplaza etiquetas que ya existen, solo agrega las suyas.
 */
export const PRERENDERED_ATTR = "data-prerendered";

/** Dónde pone el build el `<head>` de cada ruta: un comentario de `index.html`, que Vite conserva. */
export const PRERENDER_PLACEHOLDER = "<!-- prerender:head -->";

/** Imagen para compartir de todo el sitio, con sus medidas reales. `BR-137` la reemplaza por una por sucursal. */
const SHARE_IMAGE: ShareImage = {
  url: `${SITE.domain}/og-image.jpg`,
  width: 1200,
  height: 628,
  alt: `${SITE.name}, barbería en Coquimbo y La Serena`,
};

const salonsOf = ({ business, locations }: Pick<HeadContent, "business" | "locations">, locationId?: string) =>
  hairSalonJsonLd({
    site: SITE,
    business,
    locations: locationId ? locations.filter((location) => location.id === locationId) : locations,
  });

const none = (): readonly object[] => [];

/**
 * Datos estructurados de cada página, con los mismos datos que muestra (RF-SEO-002). Una entrada por ruta y obligatoria:
 * al agregar una ruta a `ROUTES`, el proyecto no compila hasta decidir qué declara. Cada entrada toma solo lo que usa.
 */
const JSON_LD: Record<RouteKey, (content: HeadContent) => readonly object[]> = {
  home: ({ business, locations }) => salonsOf({ business, locations }, BRANCH_LOCATION_ID.coquimbo),
  laSerena: ({ business, locations }) => salonsOf({ business, locations }, BRANCH_LOCATION_ID["la-serena"]),
  location: ({ business, locations }) => salonsOf({ business, locations }),
  faq: ({ faq }) => {
    const faqPage = faqPageJsonLd(faq);
    return faqPage ? [faqPage] : [];
  },
  about: none,
  team: none,
  products: none,
  services: none,
  privacy: none,
};

export function routeHead(key: RouteKey, content: HeadContent): RouteHead {
  const route = ROUTES[key];
  return {
    title: route.title,
    description: route.description,
    canonical: `${SITE.domain}${route.path}`,
    robots: route.indexable === false ? "noindex, follow" : undefined,
    image: SHARE_IMAGE,
    jsonLd: JSON_LD[key](content),
  };
}

export function notFoundHead(): RouteHead {
  return {
    title: `Página no encontrada | ${SITE.name}`,
    description: SITE.description,
    robots: "noindex",
    image: SHARE_IMAGE,
    jsonLd: [],
  };
}

/** Las rutas que la app renderiza, y por eso tienen su propio HTML: `/privacidad` solo existe con analítica (BR-044). */
export function prerenderedRoutes({ analytics }: { analytics: boolean }): RouteKey[] {
  const keys = Object.keys(ROUTES) as RouteKey[];
  return keys.filter((key) => analytics || !ROUTES[key].requiresAnalytics);
}

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Atributos ya escapados, en el orden dado. */
const tag = (name: string, attributes: Record<string, string>) =>
  `<${name} ${PRERENDERED_ATTR} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(" ")}>`;

const meta = (key: "name" | "property", id: string, content: string) => tag("meta", { [key]: id, content });

/** El `<head>` de una ruta como HTML, para el build. Cada etiqueta lleva `PRERENDERED_ATTR`. */
export function renderHeadTags(head: RouteHead): string {
  const { title, description, canonical, robots, image, jsonLd } = head;
  const tags = [
    `<title ${PRERENDERED_ATTR}>${escapeHtml(title)}</title>`,
    meta("name", "description", description),
    robots ? meta("name", "robots", robots) : undefined,
    canonical ? tag("link", { rel: "canonical", href: canonical }) : undefined,

    meta("property", "og:type", "website"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    canonical ? meta("property", "og:url", canonical) : undefined,
    meta("property", "og:image", image.url),
    meta("property", "og:image:width", String(image.width)),
    meta("property", "og:image:height", String(image.height)),
    meta("property", "og:image:alt", image.alt),
    meta("property", "og:site_name", SITE.name),
    meta("property", "og:locale", SITE.locale),

    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", image.url),
    meta("name", "twitter:image:alt", image.alt),

    ...jsonLd.map((block) => `<script ${PRERENDERED_ATTR} type="application/ld+json">${serializeJsonLd(block)}</script>`),
  ];
  return tags.filter((value) => value !== undefined).join("\n    ");
}
