import { BRANCH_LABEL, BRANCH_LOCATION_ID, BRANCHES, type Branch } from "@/config/branches";
import { SITE } from "@/config/constants";
import type { RouteKey } from "@/config/routes";
import type { Location } from "@/types/location.types";

/**
 * Las imágenes para compartir (BR-137, RF-SEO-004, HU-SEO-001 CA-04): una por portada de sucursal, con su tema y su
 * dirección, y una de marca para las demás páginas (decisión del usuario, 2026-12-06).
 *
 * - `shareImageFor` dice qué imagen declara cada ruta. La usa `routeHead`, así que el HTML de cada ruta (build) y lo que
 *   pone `SEOHelmet` (navegador) nombran la misma.
 * - `shareCards` dice qué texto lleva cada imagen. La usa el build (`vite-plugins/brandAssetsPlugin.ts`) con las sucursales
 *   de `src/data/locationsData.ts` (decisión del usuario): ninguna dirección se escribe en otro lado (RNF-DATOS-001).
 */
export interface ShareImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export type ShareImageTheme = Branch | "brand";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

const FILE: Record<ShareImageTheme, string> = {
  coquimbo: "og-coquimbo.jpg",
  "la-serena": "og-la-serena.jpg",
  brand: "og-royce.jpg",
};

const BRANCH_NAMES = BRANCHES.map((branch) => BRANCH_LABEL[branch]);

const ALT: Record<ShareImageTheme, string> = {
  coquimbo: `${SITE.name} ${BRANCH_LABEL.coquimbo}: el local, el logo y la dirección`,
  "la-serena": `${SITE.name} ${BRANCH_LABEL["la-serena"]}: el local, el logo y la dirección`,
  brand: `${SITE.name}, barbería en ${BRANCH_NAMES.join(" y ")}`,
};

/** Las portadas de sucursal llevan la imagen de su sucursal; el resto de las rutas, la de marca. */
const BRANCH_OF_ROUTE: Partial<Record<RouteKey, Branch>> = { home: "coquimbo", laSerena: "la-serena" };

const imageOf = (theme: ShareImageTheme): ShareImage => ({ url: `${SITE.domain}/${FILE[theme]}`, ...SHARE_IMAGE_SIZE, alt: ALT[theme] });

export function shareImageFor(route: RouteKey | "notFound"): ShareImage {
  return imageOf((route !== "notFound" && BRANCH_OF_ROUTE[route]) || "brand");
}

/** La imagen de la sucursal de una fila de `sucursales` (para su `HairSalon`); la de marca si no es de ninguna. */
export function shareImageForLocation(locationId: string): ShareImage {
  return imageOf(BRANCHES.find((branch) => BRANCH_LOCATION_ID[branch] === locationId) ?? "brand");
}

export interface ShareCard {
  file: string;
  theme: ShareImageTheme;
  /** El nombre de la sucursal o, en la de marca, las dos sucursales. */
  title: string;
  /** Debajo del título: dirección y comuna, o el dominio en la de marca. */
  lines: string[];
}

/** El texto de cada imagen. Falla si falta una sucursal: mejor un build roto que una imagen sin dirección. */
export function shareCards(locations: readonly Location[]): ShareCard[] {
  const branchCards = BRANCHES.map((branch): ShareCard => {
    const id = BRANCH_LOCATION_ID[branch];
    const location = locations.find((item) => item.id === id);
    if (!location) throw new Error(`[og] no está la sucursal «${id}» en las sucursales: no hay dirección para su imagen.`);
    return { file: FILE[branch], theme: branch, title: BRANCH_LABEL[branch], lines: [location.address, location.city] };
  });
  return [...branchCards, { file: FILE.brand, theme: "brand", title: BRANCH_NAMES.join(" · "), lines: [new URL(SITE.domain).host] }];
}
