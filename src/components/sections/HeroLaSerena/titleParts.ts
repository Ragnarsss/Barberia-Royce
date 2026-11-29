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
  scale: number[];
}

/**
 * Trayectoria de una parte en su tramo (BR-126): sube en vertical desde abajo de la pantalla y su tamaño dibuja el arco.
 * Parte de `startScale`, crece hasta `peakScale` en `peakAt` del tramo (con la pendiente en cero en el pico) y se achica
 * hasta 1 al llegar. Termina exactamente en su posición (`0vh`) y su tamaño (1) finales. Solo `transform`.
 */
export function titlePartMotion([start, end]: Range): TitlePartMotion {
  const { startScale, peakScale, peakAt, steps } = ARC;
  const times: number[] = [];
  const y: string[] = [];
  const scale: number[] = [];
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    const last = step === steps;
    times.push(last ? end : start + (end - start) * t);
    y.push(last ? "0vh" : `${+(100 * (1 - t) ** 1.5).toFixed(2)}vh`);
    if (t <= peakAt) scale.push(+(startScale + (peakScale - startScale) * Math.sin((Math.PI / 2) * (t / peakAt))).toFixed(4));
    else scale.push(last ? 1 : +(1 + (peakScale - 1) * Math.cos((Math.PI / 2) * ((t - peakAt) / (1 - peakAt)))).toFixed(4));
  }
  return { times, y, scale };
}
