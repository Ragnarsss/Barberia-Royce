/**
 * Partículas de la marca del hero de La Serena (BR-114, ordenadas en BR-127). Este archivo es solo la parte que se puede
 * calcular sin DOM: dada la imagen de la marca, decide cuántas partículas hay y a dónde va cada una (`createParticles`),
 * y dónde está una y con qué opacidad en un instante de la explosión (`particleAt`). No usa el azar global: lo recibe,
 * para que los tests y el re-muestreo den siempre el mismo resultado.
 */

export interface Particle {
  /** Posición de origen, en píxeles CSS. */
  x: number;
  y: number;
  /** Desplazamiento total en línea recta al terminar la explosión. */
  travelX: number;
  travelY: number;
  /** Desvío lateral al final del camino (remolino): la trayectoria se curva y termina desplazada de lado. */
  swirlX: number;
  swirlY: number;
  /** Fracción de la explosión (0..1) en que esta partícula empieza a moverse. */
  startDelay: number;
  /** Tamaño relativo al punto de polvo: 1 el polvo, más las chispas. */
  sizeScale: number;
  /** Las chispas son pocas, más grandes y brillantes, y tardan más en apagarse. */
  isSpark: boolean;
  /** Índice del color, entre los que pasa el componente. */
  colorIndex: number;
}

export interface CreateParticlesOptions {
  /** Cada cuántos píxeles de la imagen se mira si hay tinta: más grande, menos partículas. */
  step: number;
  /** Cuántos colores hay para repartir. */
  colorCount: number;
  /** Centro desde el que estalla la marca. */
  center: { x: number; y: number };
  /** Distancia típica que recorre una partícula. */
  spread: number;
  /** Tope de partículas, para que un móvil no dibuje miles. */
  maxParticles: number;
  /** Chispas: qué parte de las partículas lo son (0..1) y el índice del color que llevan. Sin esto, todo es polvo. */
  sparks?: { ratio: number; colorIndex: number };
  /** Generador de números en [0, 1). */
  random: () => number;
}

interface Point {
  x: number;
  y: number;
}

/** Un píxel cuenta como tinta si su opacidad (0..255) supera este umbral. */
const INK_ALPHA_THRESHOLD = 128;
/** Cuánto se desvía cada partícula de la recta que sale del centro (radianes, a cada lado). */
const DIRECTION_JITTER = 0.6;
/** La última partícula de polvo sale como mucho en este punto de la explosión: casi todas salen juntas y la silueta no se queda de fondo. */
const DUST_MAX_DELAY = 0.12;
/** Cuánto se curva el camino (remolino), como fracción de la distancia recorrida; todas hacia el mismo lado. */
const SWIRL_FRACTION = 0.7;
/** Las chispas son más grandes, llegan más lejos y salen casi de inmediato. */
const SPARK_SIZE_SCALE = 2.4;
const SPARK_REACH = 1.3;
const SPARK_MAX_DELAY = 0.04;
/** Exponente del apagado: con 1 es lineal; más de 1, se apaga antes. La chispa dura más que el polvo. */
const DUST_FADE_POWER = 1.4;
const SPARK_FADE_POWER = 0.8;

/** Los puntos de la imagen (RGBA, `width` x `height`) que tienen tinta, mirando uno cada `step` píxeles. */
function findInkPoints(pixels: Uint8ClampedArray, width: number, height: number, step: number): Point[] {
  const points: Point[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (pixels[(y * width + x) * 4 + 3] > INK_ALPHA_THRESHOLD) points.push({ x, y });
    }
  }
  return points;
}

/** Si hay más puntos que el tope, deja uno de cada tantos: se pierde densidad pero no se corta la forma. */
function thinOut(points: Point[], max: number): Point[] {
  const every = Math.max(1, Math.ceil(points.length / max));
  return points.filter((_, index) => index % every === 0);
}

/** Convierte la tinta de una imagen (canal alfa RGBA, `width` x `height`) en partículas. */
export function createParticles(pixels: Uint8ClampedArray, width: number, height: number, options: CreateParticlesOptions): Particle[] {
  const { step, colorCount, center, spread, maxParticles, random, sparks } = options;

  return thinOut(findInkPoints(pixels, width, height, step), maxParticles).map(({ x, y }) => {
    const isSpark = sparks !== undefined && random() < sparks.ratio;
    const outwardAngle = Math.atan2(y - center.y, x - center.x);
    const angle = outwardAngle + (random() * 2 - 1) * DIRECTION_JITTER;
    const distance = spread * (0.5 + random()) * (isSpark ? SPARK_REACH : 1);
    // El remolino empuja de lado (perpendicular a la salida) y siempre hacia el mismo sentido: así las partículas giran
    // juntas como un molinete. Con signo al azar se cancelaban y parecía un estallido recto.
    const swirlDistance = (0.5 + random() * 0.5) * SWIRL_FRACTION * distance;
    return {
      x,
      y,
      travelX: Math.cos(angle) * distance,
      travelY: Math.sin(angle) * distance,
      swirlX: -Math.sin(angle) * swirlDistance,
      swirlY: Math.cos(angle) * swirlDistance,
      startDelay: random() * (isSpark ? SPARK_MAX_DELAY : DUST_MAX_DELAY),
      sizeScale: isSpark ? SPARK_SIZE_SCALE : 1,
      isSpark,
      colorIndex: isSpark && sparks ? sparks.colorIndex : Math.min(colorCount - 1, Math.floor(random() * colorCount)),
    };
  });
}

/**
 * Dónde está una partícula y con qué opacidad, en el punto `t` (0..1) de la explosión. El polvo se apaga un poco antes que
 * en línea recta, para que la silueta de la marca no se vea de fondo; la chispa dura más.
 */
export function particleAt(particle: Particle, t: number): { x: number; y: number; alpha: number } {
  const own = Math.min(1, Math.max(0, (t - particle.startDelay) / (1 - particle.startDelay)));
  const travelled = 1 - (1 - own) ** 3; // sale rápido y frena
  // El desvío crece con el cuadrado del avance: la trayectoria arranca recta y se va curvando hasta terminar de lado.
  const swirled = travelled * travelled;
  return {
    x: particle.x + particle.travelX * travelled + particle.swirlX * swirled,
    y: particle.y + particle.travelY * travelled + particle.swirlY * swirled,
    alpha: (1 - own) ** (particle.isSpark ? SPARK_FADE_POWER : DUST_FADE_POWER),
  };
}
