import { useEffect, type RefObject } from "react";
import type { MotionValue } from "framer-motion";
import { particleAt, sampleParticles, type Particle } from "./brandParticles";

/** Colores de las partículas: los de la paleta de La Serena, leídos de los tokens (nunca un hex en el código). */
const PARTICLE_TOKENS = ["--color-leaf", "--color-earth", "--color-amber", "--color-wood"] as const;
/** Las chispas van en ámbar: el índice de `--color-amber` en la lista de arriba. */
const SPARK_COLOR = PARTICLE_TOKENS.indexOf("--color-amber");
/** Parte de las partículas que son chispas. */
const SPARK_RATIO = 0.04;

interface Options {
  stageRef: RefObject<HTMLElement | null>;
  brandRef: RefObject<HTMLElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** Avance de la explosión (0..1), atado al scroll. */
  progress: MotionValue<number>;
  enabled: boolean;
  /** Escritorio: más partículas y más finas. */
  desktop: boolean;
}

/**
 * Dibuja la marca deshaciéndose en partículas (BR-114). El scroll llega como `MotionValue` y cada cambio solo redibuja el
 * lienzo: no hay `setState` por scroll. Se vuelve a muestrear al cambiar el tamaño del escenario y cuando cargan las fuentes.
 */
export function useBrandParticles({ stageRef, brandRef, canvasRef, progress, enabled, desktop }: Options): void {
  useEffect(() => {
    const stage = stageRef.current;
    const brand = brandRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !stage || !brand || !canvas) return;
    const context = canvas.getContext?.("2d");
    if (!context) return;

    const rootStyle = getComputedStyle(document.documentElement);
    const colors = PARTICLE_TOKENS.map((token) => rootStyle.getPropertyValue(token).trim());
    let groups: Particle[][] = colors.map(() => []);
    let size = 1;
    let cancelled = false;

    const draw = (t: number) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (t <= 0 || t >= 1) return;
      groups.forEach((group, index) => {
        context.fillStyle = colors[index];
        for (const particle of group) {
          const { x, y, alpha } = particleAt(particle, t);
          if (alpha <= 0) continue;
          context.globalAlpha = alpha;
          const side = size * particle.scale;
          context.fillRect(x - (side - size) / 2, y - (side - size) / 2, side, side);
        }
      });
      context.globalAlpha = 1;
    };

    // Muestrear cuesta (lee el layout y los píxeles): se hace recién al empezar la explosión, no al cargar, para no
    // sumar tareas largas en la carga (TBT). Después solo se repite si cambia el tamaño o termina de cargar la fuente.
    let sampled = false;

    const sample = () => {
      if (cancelled) return;
      sampled = true;
      // Se mide el lienzo y no el escenario: el lienzo sube 80 px sobre él, hasta el borde de la pantalla (BR-125).
      const canvasBox = canvas.getBoundingClientRect();
      const { width, height } = canvasBox;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // La marca se dibuja fuera de pantalla con la misma fuente, tamaño y posición que el texto real, en un lienzo del
      // tamaño de la marca (no de la pantalla): menos píxeles que leer.
      const brandBox = brand.getBoundingClientRect();
      const origin = { x: brandBox.left - canvasBox.left, y: brandBox.top - canvasBox.top };
      const offscreen = document.createElement("canvas");
      offscreen.width = Math.max(1, Math.round(brandBox.width));
      offscreen.height = Math.max(1, Math.round(brandBox.height));
      const ink = offscreen.getContext("2d", { willReadFrequently: true });
      if (!ink) return;
      // La marca dibujada (SVG): sus trazados se rellenan con el mismo encaje que el viewBox (centrado, sin deformar).
      for (const svg of brand.querySelectorAll<SVGSVGElement>("svg[data-particle-path]")) {
        const viewBox = svg.viewBox.baseVal;
        if (!viewBox || viewBox.width === 0) continue;
        const box = svg.getBoundingClientRect();
        const scale = Math.min(box.width / viewBox.width, box.height / viewBox.height);
        const offsetX = box.left - brandBox.left + (box.width - viewBox.width * scale) / 2 - viewBox.x * scale;
        const offsetY = box.top - brandBox.top + (box.height - viewBox.height * scale) / 2 - viewBox.y * scale;
        ink.save();
        ink.setTransform(scale, 0, 0, scale, offsetX, offsetY);
        for (const path of svg.querySelectorAll("path")) {
          const d = path.getAttribute("d");
          if (d) ink.fill(new Path2D(d));
        }
        ink.restore();
      }

      // Partículas finas y muchas (polvo, no confeti): un punto de 1 a 1,5 px cada 2 px de tinta, más unas pocas chispas ámbar.
      const gap = 2;
      size = desktop ? 1.5 : 1.2;
      const particles = sampleParticles(ink.getImageData(0, 0, offscreen.width, offscreen.height).data, offscreen.width, offscreen.height, {
        gap,
        colors: colors.length,
        center: { x: brandBox.width / 2, y: brandBox.height / 2 },
        spread: Math.max(width, height) * 0.7,
        max: desktop ? 20000 : 3500,
        sparks: { ratio: SPARK_RATIO, color: SPARK_COLOR },
        random: Math.random,
      }).map((particle) => ({ ...particle, x: particle.x + origin.x, y: particle.y + origin.y }));
      groups = colors.map((_, index) => particles.filter((particle) => particle.color === index));
      draw(progress.get());
    };

    const onProgress = (t: number) => {
      if (t > 0 && !sampled) sample();
      draw(t);
    };

    const unsubscribe = progress.on("change", onProgress);
    // Si ya se muestreó con la fuente de respaldo, se repite con Fraunces cuando llegue.
    void document.fonts?.ready.then(() => sampled && sample());
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => sampled && sample());
    observer?.observe(stage);
    // La página puede abrirse ya desplazada (volver atrás): entonces la explosión ya empezó.
    onProgress(progress.get());

    return () => {
      cancelled = true;
      unsubscribe();
      observer?.disconnect();
    };
  }, [stageRef, brandRef, canvasRef, progress, enabled, desktop]);
}
