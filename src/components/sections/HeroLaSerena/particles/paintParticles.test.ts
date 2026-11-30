import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Particle } from "./brandParticles";
import { ALPHA_LEVELS, alphaLevel, groupByColor, paintParticles } from "./paintParticles";

const particle = (overrides: Partial<Particle> = {}): Particle => ({
  x: 10,
  y: 10,
  travelX: 0,
  travelY: 0,
  swirlX: 0,
  swirlY: 0,
  startDelay: 0,
  sizeScale: 1,
  isSpark: false,
  colorIndex: 0,
  ...overrides,
});

/** Un `Path2D` que solo anota los rectángulos que se le piden, porque jsdom no trae canvas. */
class RecordingPath {
  static all: RecordingPath[] = [];
  rects: number[][] = [];
  constructor() {
    RecordingPath.all.push(this);
  }
  rect(...args: number[]) {
    this.rects.push(args);
  }
}

function fakeContext() {
  const calls: string[] = [];
  return {
    calls,
    clearRect: vi.fn(() => calls.push("clear")),
    fill: vi.fn((path: RecordingPath) => calls.push(`fill:${path.rects.length}`)),
    canvas: { width: 100, height: 80 },
    fillStyle: "",
    globalAlpha: 1,
  };
}

beforeEach(() => {
  RecordingPath.all = [];
  vi.stubGlobal("Path2D", RecordingPath);
});
afterEach(() => vi.unstubAllGlobals());

// BR-127 (CA-5): pintar en lotes y no una partícula a la vez.
describe("alphaLevel", () => {
  it("lo invisible no se pinta, lo opaco usa el nivel más alto y los valores cercanos comparten nivel", () => {
    expect(alphaLevel(0)).toBe(0);
    expect(alphaLevel(0.001)).toBe(0);
    expect(alphaLevel(1)).toBe(ALPHA_LEVELS);
    expect(alphaLevel(0.5)).toBe(alphaLevel(0.51));
    expect(alphaLevel(0.9)).toBeGreaterThan(alphaLevel(0.3));
  });
});

describe("groupByColor", () => {
  it("reparte las partículas por su color, conservando el orden", () => {
    const [a, b, c] = [particle({ colorIndex: 1, x: 1 }), particle({ colorIndex: 0, x: 2 }), particle({ colorIndex: 1, x: 3 })];

    expect(groupByColor([a, b, c], 3)).toEqual([[b], [a, c], []]);
  });
});

describe("paintParticles", () => {
  it("borra el lienzo y, fuera de la explosión (t ≤ 0 o t ≥ 1), no pinta nada", () => {
    for (const t of [0, 1]) {
      const context = fakeContext();
      paintParticles(context as never, [[particle()]], ["red"], t, 1);
      expect(context.calls).toEqual(["clear"]);
    }
  });

  it("junta en un solo trazo las partículas del mismo color y opacidad: un `fill` por lote, no uno por partícula", () => {
    const context = fakeContext();
    const group = Array.from({ length: 500 }, (_, index) => particle({ x: index }));

    paintParticles(context as never, [group], ["red"], 0.001, 1);

    expect(context.fill).toHaveBeenCalledTimes(1);
    expect(RecordingPath.all.flatMap((path) => path.rects)).toHaveLength(500);
  });

  it("el color y la opacidad de cada lote son los suyos, y la opacidad vuelve a 1 al terminar", () => {
    const context = fakeContext();
    const seen: Array<{ style: string; alpha: number }> = [];
    context.fill.mockImplementation(() => seen.push({ style: context.fillStyle, alpha: context.globalAlpha }));

    paintParticles(context as never, [[particle()], [particle({ colorIndex: 1 })]], ["red", "blue"], 0.1, 1);

    expect(seen.map((s) => s.style)).toEqual(["red", "blue"]);
    for (const { alpha } of seen) {
      expect(alpha).toBeGreaterThan(0);
      expect(alpha).toBeLessThanOrEqual(1);
    }
    expect(context.globalAlpha).toBe(1);
  });

  it("una chispa se dibuja más grande y centrada en el mismo punto que un polvo", () => {
    const context = fakeContext();

    paintParticles(context as never, [[particle({ sizeScale: 3, x: 10, y: 20 })]], ["red"], 0.001, 2);

    const [[x, y, width, height]] = RecordingPath.all.flatMap((path) => path.rects);
    expect(width).toBe(6);
    expect(height).toBe(6);
    expect(x + width / 2).toBeCloseTo(11, 1);
    expect(y + height / 2).toBeCloseTo(21, 1);
  });
});
