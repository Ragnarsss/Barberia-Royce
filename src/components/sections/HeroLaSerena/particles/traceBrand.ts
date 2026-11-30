interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** La marca vista como píxeles: la imagen RGBA (`width` x `height`) donde la tinta tiene opacidad. */
export interface BrandInk {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
}

/**
 * Cómo se dibuja un SVG en el lienzo de la marca: la escala y el desplazamiento que reproducen el encaje del `viewBox`
 * en su caja (centrado y sin deformar, como `preserveAspectRatio="xMidYMid meet"`). Las posiciones son relativas a la
 * esquina de la marca (`origin`).
 */
export function fitViewBox(svgBox: Box, viewBox: ViewBox, origin: Pick<Box, "left" | "top">): { scale: number; offsetX: number; offsetY: number } {
  const scale = Math.min(svgBox.width / viewBox.width, svgBox.height / viewBox.height);
  return {
    scale,
    offsetX: svgBox.left - origin.left + (svgBox.width - viewBox.width * scale) / 2 - viewBox.x * scale,
    offsetY: svgBox.top - origin.top + (svgBox.height - viewBox.height * scale) / 2 - viewBox.y * scale,
  };
}

/**
 * Calca la marca: rellena en un lienzo fuera de pantalla los trazados de sus SVG (los marcados con `data-particle-path`),
 * en el mismo lugar y tamaño que se ven, y devuelve los píxeles. El lienzo es del tamaño de la marca, no de la pantalla:
 * menos píxeles que leer. Devuelve `null` si el navegador no da un contexto 2D.
 *
 * `brandBox` es la caja de la marca en pantalla (la que ya midió quien llama).
 * Solo rellena los `path` tal cual, sin aplicar `transform` de grupos ni de ellos mismos: el lettering no los usa.
 */
export function traceBrand(brand: HTMLElement, brandBox: Box): BrandInk | null {
  const offscreen = document.createElement("canvas");
  offscreen.width = Math.max(1, Math.round(brandBox.width));
  offscreen.height = Math.max(1, Math.round(brandBox.height));
  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  for (const svg of brand.querySelectorAll<SVGSVGElement>("svg[data-particle-path]")) {
    const viewBox = svg.viewBox.baseVal;
    if (!viewBox || viewBox.width === 0) continue;
    const { scale, offsetX, offsetY } = fitViewBox(svg.getBoundingClientRect(), viewBox, brandBox);
    context.save();
    context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    for (const path of svg.querySelectorAll("path")) {
      const d = path.getAttribute("d");
      if (d) context.fill(new Path2D(d));
    }
    context.restore();
  }

  return { pixels: context.getImageData(0, 0, offscreen.width, offscreen.height).data, width: offscreen.width, height: offscreen.height };
}
