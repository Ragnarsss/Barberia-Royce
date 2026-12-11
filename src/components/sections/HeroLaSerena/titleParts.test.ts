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
    // El punto medio sale de la configuración (BR-139 movió el inicio del título de 0,34 a 0,24).
    const middle = (HERO_SERENA_TIMELINE.title[0] + HERO_SERENA_TIMELINE.title[1]) / 2;
    expect(first[0]).toBe(HERO_SERENA_TIMELINE.title[0]);
    expect(first[1]).toBeCloseTo(middle);
    expect(second[0]).toBeCloseTo(middle);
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
    expect(titlePartRanges(HERO_SERENA_TIMELINE.title, 2).at(-1)?.[1]).toBe(HERO_SERENA_TIMELINE.title[1]);
  });
});

describe("titlePartMotion: la trayectoria es vertical y el tamaño dibuja el arco (BR-126, 2026-11-29)", () => {
  const ranges = [
    [0.34, 0.39],
    [0.5, 0.7],
  ] as const;
  const peakIndex = (scale: number[]) => scale.indexOf(Math.max(...scale));

  it.each(ranges)("en el tramo %j: puntos crecientes que empiezan y terminan con el tramo", (...range) => {
    const { times } = titlePartMotion(range as unknown as readonly [number, number]);
    expect(times[0]).toBe(range[0]);
    expect(times.at(-1)).toBe(range[1]);
    expect(times.length).toBeGreaterThanOrEqual(3);
    times.slice(1).forEach((time, index) => expect(time).toBeGreaterThan(times[index]));
  });

  it("sube en vertical, siempre hacia arriba, desde abajo de la pantalla y termina exactamente en su lugar", () => {
    const { y } = titlePartMotion([0.34, 0.39]);
    const values = y.map((value) => parseFloat(value));
    expect(y[0]).toBe("100vh");
    expect(y.at(-1)).toBe("0vh");
    values.slice(1).forEach((value, index) => expect(value).toBeLessThan(values[index]));
  });

  it("sin desvío lateral: el movimiento no lleva `x`", () => {
    expect(titlePartMotion([0.34, 0.39])).not.toHaveProperty("x");
  });

  it("parte más chica que su tamaño real y termina exactamente en 1", () => {
    const { scale } = titlePartMotion([0.34, 0.39]);
    expect(scale[0]).toBe(HERO_SERENA_TITLE_ARC.startScale);
    expect(scale[0]).toBeLessThan(0.5);
    expect(scale.at(-1)).toBe(1);
  });

  it.each(ranges)("el pico es muy notorio (>= 1,5) y llega antes que la parte a su lugar: en el tramo %j", (...range) => {
    const { times, scale } = titlePartMotion(range as unknown as readonly [number, number]);
    const peak = peakIndex(scale);
    expect(scale[peak]).toBe(HERO_SERENA_TITLE_ARC.peakScale);
    expect(HERO_SERENA_TITLE_ARC.peakScale).toBeGreaterThanOrEqual(1.5);
    // El pico cae a `peakAt` del tramo, con trecho por delante para achicarse hasta 1.
    expect(times[peak]).toBeCloseTo(range[0] + HERO_SERENA_TITLE_ARC.peakAt * (range[1] - range[0]));
    expect(peak).toBeLessThan(scale.length - 2);
  });

  it("crece hasta el pico y después solo se achica: una sola joroba", () => {
    const { scale } = titlePartMotion([0.34, 0.39]);
    const peak = peakIndex(scale);
    scale.slice(1, peak + 1).forEach((value, index) => expect(value).toBeGreaterThan(scale[index]));
    scale.slice(peak + 1).forEach((value, index) => expect(value).toBeLessThan(scale[peak + index]));
  });
});
