import { describe, expect, it } from "vitest";
import { HERO_SERENA_TIMELINE, HERO_SERENA_TITLE_ARC } from "@/config/animations.config";
import { splitTitle, titlePartMotion, titlePartRanges } from "./titleParts";

// BR-126 (HU-SUC-002 CA-15, RF-SUC-009): el título del hero de La Serena entra por partes (una por línea), cada una sube
// en arco y crece de más hasta pasarse de su tamaño final al llegar (overshoot), y se asienta.

describe("splitTitle: las partes son las líneas del título (BR-126 criterio 4)", () => {
  it("el título de hoy, en dos líneas, da dos partes", () => {
    expect(splitTitle("Tu estilo,\nnuestra pasión.")).toEqual(["Tu estilo,", "nuestra pasión."]);
  });

  it("si el dueño lo deja en una línea, entra de una vez", () => {
    expect(splitTitle("Tu estilo es nuestra pasión")).toEqual(["Tu estilo es nuestra pasión"]);
  });

  it("ignora líneas vacías, espacios sobrantes y saltos de Windows de la hoja", () => {
    expect(splitTitle("  Uno \r\n\r\nDos\nTres \n")).toEqual(["Uno", "Dos", "Tres"]);
  });
});

describe("titlePartRanges: cada parte entra cuando la anterior se asentó (BR-126 criterio 1)", () => {
  it("dos partes reparten el tramo del título, una después de la otra", () => {
    const [first, second] = titlePartRanges(HERO_SERENA_TIMELINE.title, 2);
    expect(first[0]).toBe(HERO_SERENA_TIMELINE.title[0]);
    expect(first[1]).toBeCloseTo(0.39);
    expect(second[0]).toBeCloseTo(0.39);
    expect(second[1]).toBe(HERO_SERENA_TIMELINE.title[1]);
  });

  it("con una sola parte, usa el tramo entero", () => {
    expect(titlePartRanges([0.2, 0.5], 1)).toEqual([[0.2, 0.5]]);
  });

  it("con tres, tercios seguidos; la última termina donde baja la barra (BR-125)", () => {
    const ranges = titlePartRanges([0.3, 0.6], 3);
    expect(ranges).toHaveLength(3);
    expect(ranges[0][1]).toBeCloseTo(0.4);
    expect(ranges[1][0]).toBeCloseTo(ranges[0][1]);
    expect(ranges[2][1]).toBe(0.6);
    expect(titlePartRanges(HERO_SERENA_TIMELINE.title, 2).at(-1)?.[1]).toBe(HERO_SERENA_TIMELINE.navbar);
  });
});

describe("titlePartMotion: arco y overshoot de una parte (BR-126 criterios 1 y 2)", () => {
  it.each([
    [[0.34, 0.39]],
    [[0.5, 0.7]],
  ] as const)("en el tramo %j: puntos crecientes que empiezan y terminan con el tramo", (range) => {
    const { times } = titlePartMotion(range);
    expect(times[0]).toBe(range[0]);
    expect(times.at(-1)).toBe(range[1]);
    expect(times.length).toBeGreaterThanOrEqual(3);
    times.slice(1).forEach((time, index) => expect(time).toBeGreaterThan(times[index]));
  });

  it("sube desde abajo de la pantalla y termina exactamente en su lugar", () => {
    const { y } = titlePartMotion([0.34, 0.39]);
    expect(y[0]).toBe("100vh");
    expect(y.at(-1)).toBe("0vh");
  });

  it("en arco: se desvía de lado al subir y vuelve a cero", () => {
    const { x } = titlePartMotion([0.34, 0.39]);
    expect(x[0]).toBe("0vw");
    expect(x.some((value) => value !== "0vw")).toBe(true);
    expect(x.at(-1)).toBe("0vw");
  });

  it("overshoot: al llegar es más grande que su tamaño final y se asienta en 1", () => {
    const { times, y, scale } = titlePartMotion([0.34, 0.39]);
    const arrival = y.indexOf("0vh");
    expect(scale[arrival]).toBe(HERO_SERENA_TITLE_ARC.peakScale);
    expect(HERO_SERENA_TITLE_ARC.peakScale).toBeGreaterThan(1);
    expect(scale[0]).toBeLessThan(1);
    expect(scale.at(-1)).toBe(1);
    // Llega antes del final del tramo: queda un trecho para achicarse.
    expect(times[arrival]).toBeLessThan(0.39);
  });
});
