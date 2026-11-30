import { describe, expect, it } from "vitest";
import { createSeededRandom } from "./seededRandom";

const take = (random: () => number, count: number) => Array.from({ length: count }, random);

// BR-127 (CA-3): el azar con semilla hace que volver a muestrear dé las mismas partículas.
describe("createSeededRandom (BR-127)", () => {
  it("la misma semilla da siempre la misma secuencia", () => {
    expect(take(createSeededRandom(7), 20)).toEqual(take(createSeededRandom(7), 20));
  });

  it("otra semilla da otra secuencia (triangulación)", () => {
    expect(take(createSeededRandom(7), 5)).not.toEqual(take(createSeededRandom(8), 5));
  });

  it("cada valor está en [0, 1), como `Math.random`", () => {
    for (const value of take(createSeededRandom(3), 1000)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("reparte los valores en todo el rango, no en un rincón", () => {
    const values = take(createSeededRandom(1), 2000);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;

    expect(mean).toBeGreaterThan(0.45);
    expect(mean).toBeLessThan(0.55);
  });

  it("la semilla 0 (o un múltiplo del módulo) no deja el generador clavado en 0", () => {
    expect(new Set(take(createSeededRandom(0), 10)).size).toBeGreaterThan(1);
    expect(new Set(take(createSeededRandom(2147483647), 10)).size).toBeGreaterThan(1);
  });
});
