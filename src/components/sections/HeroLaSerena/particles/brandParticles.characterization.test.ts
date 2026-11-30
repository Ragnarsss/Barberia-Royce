import { describe, expect, it } from "vitest";
import { createSeededRandom } from "@/utils/seededRandom";
import { particleAt, createParticles } from "./brandParticles";

/** Cuadrado de tinta de 80 x 60 px dentro de una imagen de 120 x 100. */
function inkedImage(): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(120 * 100 * 4);
  for (let y = 20; y < 80; y++) for (let x = 20; x < 100; x++) pixels[(y * 120 + x) * 4 + 3] = 255;
  return pixels;
}

const round = (value: number) => Math.round(value * 1000) / 1000;

// BR-127 (refactor sin cambio visual): fija lo que hoy ven las personas, para que ordenar el código no lo altere.
// Si este test falla tras un refactor, el efecto cambió: no se actualiza el resultado sin decidirlo.
describe("caracterización de las partículas (BR-127, CA-1)", () => {
  const particles = createParticles(inkedImage(), 120, 100, {
    step: 4,
    colorCount: 4,
    center: { x: 60, y: 50 },
    spread: 150,
    maxParticles: 10_000,
    sparks: { ratio: 0.1, colorIndex: 2 },
    random: createSeededRandom(7),
  });

  it("el muestreo con una semilla fija da siempre las mismas partículas", () => {
    expect(particles).toHaveLength(300);
    expect(particles.filter((p) => p.isSpark)).toHaveLength(35);
    expect(
      particles.slice(0, 3).map((p) => ({
        color: p.colorIndex,
        delay: round(p.startDelay),
        dx: round(p.travelX),
        dy: round(p.travelY),
        scale: p.sizeScale,
        spark: p.isSpark,
        sx: round(p.swirlX),
        sy: round(p.swirlY),
        x: p.x,
        y: p.y,
      })),
    ).toMatchInlineSnapshot(`
      [
        {
          "color": 2,
          "delay": 0.029,
          "dx": -63.089,
          "dy": -140.376,
          "scale": 2.4,
          "spark": true,
          "sx": 59.476,
          "sy": -26.73,
          "x": 20,
          "y": 20,
        },
        {
          "color": 2,
          "delay": 0.065,
          "dx": -165.717,
          "dy": -88.373,
          "scale": 1,
          "spark": false,
          "sx": 54.285,
          "sy": -101.796,
          "x": 24,
          "y": 20,
        },
        {
          "color": 2,
          "delay": 0.085,
          "dx": -47.159,
          "dy": -100.816,
          "scale": 1,
          "spark": false,
          "sx": 48.491,
          "sy": -22.683,
          "x": 28,
          "y": 20,
        },
      ]
    `);
  });

  it.each([0.25, 0.5, 0.75])("en t = %s, cada partícula está donde siempre", (t) => {
    const frame = particles.map((p) => particleAt(p, t));
    const total = frame.reduce((sum, p) => ({ x: sum.x + p.x, y: sum.y + p.y, alpha: sum.alpha + p.alpha }), { x: 0, y: 0, alpha: 0 });
    expect({ x: round(total.x), y: round(total.y), alpha: round(total.alpha) }).toMatchSnapshot();
    expect(frame.slice(0, 5).map((p) => ({ x: round(p.x), y: round(p.y), alpha: round(p.alpha) }))).toMatchSnapshot();
  });
});
