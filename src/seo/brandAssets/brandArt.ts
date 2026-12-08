import { BRAND_MARK_PATHS, BRAND_MARK_TRANSFORM, BRAND_MARK_VIEWBOX } from "@/components/common/BrandMark/brandMarkPaths";
import {
  LETTERING_NAME_PATHS,
  LETTERING_PREFIX_PATHS,
  LETTERING_VIEWBOX,
} from "@/components/common/BrandLettering/letteringPaths";

/**
 * El monograma y el lettering como SVG sueltos, con un color, para componer los íconos y las imágenes para compartir
 * (BR-137). Salen de los mismos trazados que pinta el sitio (`brandMarkPaths.ts`, `letteringPaths.ts`), que a su vez
 * son los archivos del dueño. Solo se usa al construir.
 */
const markPaths = `<g transform="${BRAND_MARK_TRANSFORM}"><path d="${BRAND_MARK_PATHS.b}"/><path d="${BRAND_MARK_PATHS.r}"/></g>`;
const [, , markWidth, markHeight] = BRAND_MARK_VIEWBOX.split(" ").map(Number);

/** Proporción ancho/alto del monograma. */
export const BRAND_MARK_RATIO = markWidth / markHeight;

/** El monograma solo, sin fondo, en su propio `viewBox`. */
export function brandMarkSvg(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BRAND_MARK_VIEWBOX}" fill="${color}">${markPaths}</svg>`;
}

const round = (value: number) => Number(value.toFixed(5));

/** El monograma centrado en un cuadro de 100×100, con el alto dado como fracción del lado. */
export function brandMarkInSquare(height: number, color: string): string {
  const scale = (height * 100) / markHeight;
  const x = (100 - markWidth * scale) / 2;
  const y = (100 - height * 100) / 2;
  return `<g transform="translate(${round(x)} ${round(y)}) scale(${round(scale)})" fill="${color}">${markPaths}</g>`;
}

const [, , letteringWidth, letteringHeight] = LETTERING_VIEWBOX.split(" ").map(Number);

/** Proporción ancho/alto del lettering «Barbería Royce». */
export const LETTERING_RATIO = letteringWidth / letteringHeight;

/** El lettering «Barbería Royce», relleno de un color (sin los trazos de calco del archivo de Inkscape). */
export function letteringSvg(color: string): string {
  const paths = [...LETTERING_PREFIX_PATHS, ...LETTERING_NAME_PATHS].map((d) => `<path d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LETTERING_VIEWBOX}" fill="${color}">${paths}</svg>`;
}
