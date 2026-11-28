import { useEffect } from "react";
import type { MotionValue } from "framer-motion";
import { HERO_SERENA_TIMELINE } from "@/config/animations.config";

/**
 * Aviso de la introducción del hero de La Serena (BR-125, HU-SUC-002 CA-14). Mientras el hero no se asienta (la marca
 * entera, su explosión y la llegada del título), `<html>` lleva este atributo: la barra de navegación y la de progreso
 * quedan escondidas arriba, el hero muestra su propio botón de agendar y nada corta las partículas. Cuando termina de
 * llegar el título, el atributo se quita y la barra baja. Un atributo leído con CSS, y no un estado de React, porque las
 * barras y el hero no comparten árbol y el cambio depende del scroll: así no hay `setState` por scroll.
 */
export const HERO_INTRO_ATTRIBUTE = "data-hero-intro";

/** ¿El hero sigue en su introducción en este punto de su línea de tiempo? */
export const isHeroIntro = (progress: number): boolean => progress < HERO_SERENA_TIMELINE.navbar;

function mark(intro: boolean) {
  if (intro) document.documentElement.setAttribute(HERO_INTRO_ATTRIBUTE, "on");
  else document.documentElement.removeAttribute(HERO_INTRO_ATTRIBUTE);
}

/**
 * Pone o quita el atributo según el avance del hero. Solo escribe en el DOM al cruzar el umbral, no en cada cambio del
 * scroll, y lo quita al desmontar (otras páginas no lo heredan). Con `enabled` en falso (reducir movimiento: sin
 * secuencia) no marca nada y las barras se ven siempre.
 */
export function useHeroIntroFlag(progress: MotionValue<number>, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    let intro = isHeroIntro(progress.get());
    mark(intro);
    const unsubscribe = progress.on("change", (value) => {
      const next = isHeroIntro(value);
      if (next === intro) return;
      intro = next;
      mark(next);
    });
    return () => {
      unsubscribe();
      document.documentElement.removeAttribute(HERO_INTRO_ATTRIBUTE);
    };
  }, [progress, enabled]);
}
