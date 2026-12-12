import { BRANCH_THEME_COLOR } from "@/config/branches";
import { brandMarkInSquare } from "./brandArt";

/**
 * Los íconos del sitio, desde el monograma vectorial (BR-137, RF-SEO-004): dorado sobre el fondo oscuro (decisión del
 * usuario, 2026-12-06). Aquí está el dibujo de cada variante como SVG; `vite-plugins/brandAssetsPlugin.ts` lo pasa a PNG
 * e ICO con `sharp`. Nada de esto se guarda en el repo: si cambia `brand/logo-rb.svg` (y con él `brandMarkPaths.ts`), cambian
 * todos los íconos.
 */
export const BRAND_ICON_COLORS = {
  /** El dorado de `src/assets/brand/logo-rb.svg` (un test lo compara con el archivo). */
  mark: "#c8a746",
  /** El fondo de Coquimbo, el mismo de la barra del navegador y del manifest. */
  background: BRANCH_THEME_COLOR.coquimbo,
} as const;

export type IconVariant = "favicon" | "any" | "apple" | "maskable";

/**
 * Proporciones de cada variante, como fracción del lado: `mark` es el alto del monograma y `radius`, el de las esquinas.
 * - `favicon` y `any`: el ícono se ve tal cual, así que lleva sus propias esquinas.
 * - `apple` y `maskable`: el sistema recorta la forma (iOS redondea; Android usa círculo, gota o cuadrado), así que el
 *   fondo llena el cuadro. El `maskable` deja el monograma dentro del círculo del 80 % (zona segura del W3C).
 */
export const ICON_LAYOUT: Record<IconVariant, { mark: number; radius: number }> = {
  favicon: { mark: 0.72, radius: 0.2 },
  any: { mark: 0.64, radius: 0.2 },
  apple: { mark: 0.6, radius: 0 },
  maskable: { mark: 0.52, radius: 0 },
};

/** Los íconos PNG que se publican, con el nombre que usan `index.html` y `site.webmanifest`. */
export const BRAND_ICONS: readonly { file: string; size: number; variant: IconVariant }[] = [
  { file: "favicon-96x96.png", size: 96, variant: "favicon" },
  { file: "apple-touch-icon.png", size: 180, variant: "apple" },
  { file: "web-app-manifest-192x192.png", size: 192, variant: "any" },
  { file: "web-app-manifest-512x512.png", size: 512, variant: "any" },
  { file: "web-app-manifest-maskable-512x512.png", size: 512, variant: "maskable" },
];

/** Las medidas que lleva `favicon.ico`, para los navegadores y lectores que no usan el SVG. */
export const FAVICON_ICO_SIZES = [16, 32, 48] as const;

/** El ícono como SVG. El `favicon.svg` es la variante `favicon` tal cual: solo trazados, sin ninguna imagen incrustada. */
export function brandIconSvg(variant: IconVariant): string {
  const { mark, radius } = ICON_LAYOUT[variant];
  const corner = radius ? ` rx="${radius * 100}"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
    `<rect width="100" height="100"${corner} fill="${BRAND_ICON_COLORS.background}"/>` +
    brandMarkInSquare(mark, BRAND_ICON_COLORS.mark) +
    `</svg>`
  );
}
