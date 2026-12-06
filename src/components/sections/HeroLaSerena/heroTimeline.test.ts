import { describe, expect, it } from "vitest";
import { HERO_SERENA_TIMELINE as T } from "@/config/animations.config";

// BR-139 (HU-SUC-002 CA-18, RF-SUC-018): el título entra mientras se apagan las últimas partículas, sin dejar una pantalla
// en blanco entre la explosión y él. Es la relación entre los tramos; cuánto scroll en blanco queda de verdad lo mide
// `src/test/heroSerenaGap.e2e.test.ts` con Chrome real. Esto además fija lo que el ajuste NO debe mover.
describe("línea de tiempo del hero de La Serena (BR-139)", () => {
  it("CA-18: el título arranca antes de que termine el tramo de la explosión (sin tramo muerto entre los dos)", () => {
    expect(T.title[0]).toBeLessThan(T.explode[1]);
  });

  it("el título sigue empezando después de que la explosión arranca y terminando donde la barra baja", () => {
    expect(T.title[0]).toBeGreaterThan(T.explode[0]);
    expect(T.title[1]).toBe(T.navbar);
  });

  it("el título termina antes de que el subtítulo empiece a escribirse", () => {
    expect(T.title[1]).toBeLessThanOrEqual(T.subtitle[0]);
  });

  it("criterio 2: el subtítulo, el neón, las tarjetas, los carruseles y el aterrizaje del logo conservan sus puntos", () => {
    expect(T.subtitle).toEqual([0.44, 0.59]);
    expect(T.neon).toEqual([0.56, 0.72]);
    expect(T.neonOn).toEqual([0.72, 0.74]);
    expect(T.cards).toEqual([
      [0.59, 0.65],
      [0.63, 0.69],
      [0.67, 0.73],
    ]);
    expect(T.rails).toEqual([0.74, 0.885]);
    expect(T.navbar).toBe(0.44);
    expect(T.complete).toBe(0.885);
    expect(T.explode).toEqual([0, 0.3]);
  });
});
