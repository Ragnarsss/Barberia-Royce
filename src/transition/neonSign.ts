import source from "@/assets/brand/neon-name.svg?raw";

/**
 * El letrero de neón real («Barber», «Royce», la tijera y el marco), leído de `src/assets/brand/neon-name.svg` para la cortina
 * entre rutas (BR-018). Es el mismo archivo del que salen los trazados del loader de `index.html` (BR-057, BR-123): el
 * SVG sigue siendo la única fuente. Se espera lo que exporta Inkscape: una capa `<g>` con un `translate` y un `<path>`
 * por tubo. El color rojo del archivo no se usa: lo pone el CSS de cada sucursal.
 */
export const NEON_SIGN_PATHS: readonly string[] = [...source.matchAll(/<path d="([^"]+)"/g)].map((match) =>
  match[1].replace(/\s+/g, " ").trim(),
);

/** El `viewBox` de la página de Inkscape, con el origen que dice el `translate` de la capa. */
const page = source.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)\s*"/);
const shift = source.match(/<g transform="translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)"/);
const [width, height] = page ? [page[1], page[2]] : ["0", "0"];
const [originX, originY] = shift ? [-Number(shift[1]), -Number(shift[2])] : [0, 0];

export const NEON_SIGN_VIEWBOX = `${originX} ${originY} ${width} ${height}`;
