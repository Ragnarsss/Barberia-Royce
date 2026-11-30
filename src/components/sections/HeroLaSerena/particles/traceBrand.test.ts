import { describe, expect, it } from "vitest";
import { fitViewBox } from "./traceBrand";

// BR-127: el encaje del `viewBox` (centrado, sin deformar) estaba escrito en línea dentro del muestreo.
describe("fitViewBox", () => {
  const viewBox = { x: 0, y: 0, width: 100, height: 50 };

  it("si el SVG tiene la misma proporción, lo estira a su caja sin márgenes", () => {
    expect(fitViewBox({ left: 40, top: 10, width: 200, height: 100 }, viewBox, { left: 0, top: 0 })).toEqual({ scale: 2, offsetX: 40, offsetY: 10 });
  });

  it("si la caja es más alta que el dibujo, lo centra en vertical sin deformarlo", () => {
    const fit = fitViewBox({ left: 0, top: 0, width: 200, height: 200 }, viewBox, { left: 0, top: 0 });

    expect(fit.scale).toBe(2);
    expect(fit.offsetX).toBe(0);
    expect(fit.offsetY).toBe(50);
  });

  it("las posiciones son relativas a la marca, y el origen del viewBox se resta (triangulación)", () => {
    const fit = fitViewBox({ left: 130, top: 70, width: 100, height: 50 }, { x: 10, y: 4, width: 100, height: 50 }, { left: 100, top: 60 });

    expect(fit).toEqual({ scale: 1, offsetX: 20, offsetY: 6 });
  });
});
