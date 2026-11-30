import { useEffect, type RefObject } from "react";
import type { MotionValue } from "framer-motion";
import { createSeededRandom } from "@/utils/seededRandom";
import { runWhenIdle } from "@/utils/whenIdle";
import { createParticles, type Particle } from "./brandParticles";
import { groupByColor, paintParticles } from "./paintParticles";
import { traceBrand } from "./traceBrand";

/** Colores de las partículas: los de la paleta de La Serena, leídos de los tokens (nunca un hex en el código). */
const PARTICLE_TOKENS = ["--color-leaf", "--color-earth", "--color-amber", "--color-wood"] as const;
/** Las chispas van en ámbar: el índice de `--color-amber` en la lista de arriba. */
const SPARK_COLOR_INDEX = PARTICLE_TOKENS.indexOf("--color-amber");
/** Parte de las partículas que son chispas. */
const SPARK_RATIO = 0.04;
/** Cuánto se alejan las partículas, como fracción del lado mayor del lienzo. */
const SPREAD_FRACTION = 0.7;
/**
 * Semilla del azar. Fija a propósito: si se vuelve a muestrear (cambia el tamaño de la ventana), las partículas conservan
 * sus trayectorias y no saltan a mitad de la explosión.
 */
const RANDOM_SEED = 1127;

/** Partículas finas y muchas (polvo, no confeti): un punto de 1 a 1,5 px cada 2 px de tinta; en móvil, menos y más finas. */
const PARTICLE_SETTINGS = {
  desktop: { step: 2, dotSize: 1.5, maxParticles: 20_000 },
  mobile: { step: 2, dotSize: 1.2, maxParticles: 3_500 },
} as const;

interface Options {
  /** El título con la marca (el SVG con `data-particle-path`): de él salen las partículas. */
  brandRef: RefObject<HTMLElement | null>;
  /**
   * El lienzo donde se pintan. Es una capa fija de pantalla completa (BR-125), y se mide a él, no al escenario. Supuesto del
   * que depende la posición de las partículas: el lienzo y el escenario quedan fijos a la vez (ambos `sticky`, el lienzo
   * en `top: 0` y el escenario a 80 px), así que la distancia entre ellos es la misma al muestrear en reposo que en
   * mitad de la explosión. Lo cubre `HeroLaSerena.test.tsx`.
   */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** Avance de la explosión (0..1), atado al scroll. */
  progress: MotionValue<number>;
  enabled: boolean;
  /** Escritorio: más partículas y más finas. */
  desktop: boolean;
}

const readParticleColors = (): string[] => {
  const rootStyle = getComputedStyle(document.documentElement);
  return PARTICLE_TOKENS.map((token) => rootStyle.getPropertyValue(token).trim());
};

/** Ajusta la resolución del lienzo a su tamaño en pantalla (y a la densidad de la pantalla, hasta 2x). */
function fitCanvas(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, width: number, height: number): void {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/**
 * Dibuja la marca deshaciéndose en partículas (BR-114). Este hook solo coordina: cuándo calcular las partículas, cuándo
 * volver a calcularlas y cuándo pintar. Calcarlas es `traceBrand`; crearlas y moverlas, `brandParticles`; pintarlas,
 * `paintParticles`.
 *
 * El scroll llega como `MotionValue` y cada cambio solo repinta el lienzo: no hay `setState` por scroll. Calcular cuesta
 * (lee el layout y los píxeles), así que se hace cuando el navegador queda libre tras la carga, o al empezar la
 * explosión si todavía no se hizo. No se calcula si la explosión ya terminó (volver atrás con la página desplazada o llegar
 * desde el logo al hero completo). Después solo se repite si cambia el tamaño del lienzo.
 */
export function useBrandParticles({ brandRef, canvasRef, progress, enabled, desktop }: Options): void {
  useEffect(() => {
    const brand = brandRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !brand || !canvas) return;
    const context = canvas.getContext?.("2d");
    if (!context) return;

    const settings = desktop ? PARTICLE_SETTINGS.desktop : PARTICLE_SETTINGS.mobile;
    const colors = readParticleColors();
    let groups: Particle[][] = groupByColor([], colors.length);
    /** Tamaño del lienzo con el que se calcularon las partículas; `null` mientras no se haya calculado. */
    let sampledSize: string | null = null;
    let cancelled = false;

    const sizeKey = (box: DOMRect) => `${box.width}x${box.height}`;
    const paint = (t: number) => paintParticles(context, groups, colors, t, settings.dotSize);

    const sample = () => {
      if (cancelled) return;
      const canvasBox = canvas.getBoundingClientRect();
      const brandBox = brand.getBoundingClientRect();
      fitCanvas(canvas, context, canvasBox.width, canvasBox.height);
      const ink = traceBrand(brand, brandBox);
      if (!ink) return;

      // Las partículas nacen en el lienzo de la marca; se llevan al del escenario sumando dónde está la marca en él.
      const origin = { x: brandBox.left - canvasBox.left, y: brandBox.top - canvasBox.top };
      const particles = createParticles(ink.pixels, ink.width, ink.height, {
        step: settings.step,
        colorCount: colors.length,
        center: { x: brandBox.width / 2, y: brandBox.height / 2 },
        spread: Math.max(canvasBox.width, canvasBox.height) * SPREAD_FRACTION,
        maxParticles: settings.maxParticles,
        sparks: { ratio: SPARK_RATIO, colorIndex: SPARK_COLOR_INDEX },
        random: createSeededRandom(RANDOM_SEED),
      }).map((particle) => ({ ...particle, x: particle.x + origin.x, y: particle.y + origin.y }));

      groups = groupByColor(particles, colors.length);
      sampledSize = sizeKey(canvasBox);
      paint(progress.get());
    };

    const onProgress = (t: number) => {
      if (t > 0 && t < 1 && sampledSize === null) sample();
      paint(t);
    };

    const unsubscribe = progress.on("change", onProgress);
    // Antes de que empiece la explosión se deja calculado, para que el primer cuadro del scroll no se trabe.
    const stopIdle =
      progress.get() <= 0
        ? runWhenIdle(() => {
            if (sampledSize === null) sample();
          })
        : undefined;
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(() => {
            if (sampledSize !== null && sizeKey(canvas.getBoundingClientRect()) !== sampledSize) sample();
          });
    observer?.observe(canvas);
    // La página puede abrirse ya desplazada (volver atrás): entonces la explosión ya empezó.
    onProgress(progress.get());

    return () => {
      cancelled = true;
      unsubscribe();
      stopIdle?.();
      observer?.disconnect();
    };
  }, [brandRef, canvasRef, progress, enabled, desktop]);
}
