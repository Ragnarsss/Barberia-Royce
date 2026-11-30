import { particleAt, type Particle } from "./brandParticles";

/**
 * En cuántos escalones se redondea la opacidad al pintar. Con 16 el ojo no ve la diferencia en puntos de 1 a 3 px, y las
 * miles de partículas de un color caen en 16 lotes como mucho (BR-127).
 */
export const ALPHA_LEVELS = 16;

/** El escalón de opacidad de una partícula: 0 es invisible (no se pinta) y `ALPHA_LEVELS`, opaca. */
export function alphaLevel(alpha: number): number {
  return Math.round(alpha * ALPHA_LEVELS);
}

/** Reparte las partículas por color (la posición en la lista es el índice del color), sin cambiar su orden. */
export function groupByColor(particles: Particle[], colorCount: number): Particle[][] {
  const groups: Particle[][] = Array.from({ length: colorCount }, () => []);
  for (const particle of particles) groups[particle.colorIndex].push(particle);
  return groups;
}

/**
 * Pinta un cuadro de la explosión (`t`, de 0 a 1). Las partículas del mismo color y escalón de opacidad se juntan en un
 * solo trazo y se rellenan de una vez: unos pocos `fill` por cuadro en lugar de uno por partícula (hasta 20.000).
 * Fuera de la explosión solo deja el lienzo limpio.
 */
export function paintParticles(context: CanvasRenderingContext2D, groups: Particle[][], colors: string[], t: number, dotSize: number): void {
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  if (t <= 0 || t >= 1) return;

  groups.forEach((group, colorIndex) => {
    const batches: Array<Path2D | undefined> = new Array(ALPHA_LEVELS + 1);
    for (const particle of group) {
      const { x, y, alpha } = particleAt(particle, t);
      const level = alphaLevel(alpha);
      if (level === 0) continue;
      // Las chispas son más grandes y crecen desde su centro, no desde la esquina.
      const side = dotSize * particle.sizeScale;
      const offset = (side - dotSize) / 2;
      (batches[level] ??= new Path2D()).rect(x - offset, y - offset, side, side);
    }

    context.fillStyle = colors[colorIndex];
    batches.forEach((batch, level) => {
      if (!batch) return;
      context.globalAlpha = level / ALPHA_LEVELS;
      context.fill(batch);
    });
  });
  context.globalAlpha = 1;
}
