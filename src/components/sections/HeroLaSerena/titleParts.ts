import { HERO_SERENA_TITLE_ARC as ARC } from "@/config/animations.config";

type Range = readonly [number, number];

/**
 * Las partes del título del hero de La Serena (BR-126, HU-SUC-002 CA-15): una por línea de `heroserena.titulo`. Así, si
 * el dueño cambia el texto en la hoja, el corte sigue a sus saltos de línea. Sin líneas vacías ni espacios sobrantes.
 */
export function splitTitle(title: string): string[] {
  return title
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Reparte el tramo del título en `count` tramos seguidos e iguales: cada parte entra cuando la anterior se asentó. */
export function titlePartRanges(range: Range, count: number): Range[] {
  const [start, end] = range;
  const size = (end - start) / count;
  return Array.from({ length: count }, (_, index) => [
    index === 0 ? start : start + size * index,
    index === count - 1 ? end : start + size * (index + 1),
  ]);
}

export interface TitlePartMotion {
  /** Puntos del tramo del avance del scroll, crecientes: del inicio al fin del tramo. */
  times: number[];
  y: string[];
  x: string[];
  scale: number[];
}

/**
 * Trayectoria de una parte en su tramo: sube desde abajo de la pantalla en arco (se desvía de lado y vuelve a cero) y
 * crece hasta pasarse de su tamaño (`peakScale`) justo al llegar a su lugar; en el resto del tramo se achica hasta 1.
 * Termina exactamente en su posición y su tamaño finales. Solo `transform`.
 */
export function titlePartMotion([start, end]: Range): TitlePartMotion {
  const span = end - start;
  const { rise, arrival, sideVw, startScale, peakScale } = ARC;
  return {
    times: [start, start + span * rise, start + span * arrival, end],
    y: ["100vh", `${Math.round((1 - rise) * 60)}vh`, "0vh", "0vh"],
    x: ["0vw", `${sideVw}vw`, `${sideVw * 0.3}vw`, "0vw"],
    scale: [startScale, (startScale + peakScale) / 2, peakScale, 1],
  };
}
