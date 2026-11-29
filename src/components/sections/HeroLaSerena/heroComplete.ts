import { useEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { HERO_SERENA_TIMELINE } from "@/config/animations.config";
import { useLenisInstance } from "@/hooks/useLenisContext";

/**
 * El hero de La Serena completo (BR-128, HU-SUC-002 CA-16, RF-SUC-013). El logo de la barra navega a `/la-serena` con
 * esta marca en el estado de la navegación; el hero la reconoce y salta en seco al punto donde su secuencia ya terminó
 * (título, subtítulo, tarjetas y fotos de los costados), sin repetirla.
 */
export const HERO_COMPLETE_STATE = { heroComplete: true } as const;

/** ¿La navegación pide el hero completo? Solo con la marca del logo, no con otro estado. */
export const wantsHeroComplete = (state: unknown): boolean =>
  typeof state === "object" && state !== null && (state as { heroComplete?: unknown }).heroComplete === true;

interface HeroGeometry {
  /** Inicio de la sección en el documento, en px. */
  sectionTop: number;
  sectionHeight: number;
  viewportHeight: number;
}

/**
 * Posición de scroll del hero completo. El avance del hero va de 0 (la sección arriba de la ventana) a 1 (su final abajo
 * de la ventana): recorre su alto menos el de la ventana (`useScroll` con `["start start", "end end"]`).
 */
export function heroCompleteScrollY({ sectionTop, sectionHeight, viewportHeight }: HeroGeometry): number {
  return sectionTop + Math.round(HERO_SERENA_TIMELINE.complete * Math.max(0, sectionHeight - viewportHeight));
}

/**
 * Salta al hero completo cuando la navegación trae la marca: al llegar desde otra página o con un clic en el logo estando
 * ya en la portada (misma ruta, otra entrada del historial). Con la marca, el scroll lo pone siempre el hero (la cortina y
 * `ScrollToTop` no lo tocan): con `sequence` en falso (reducir movimiento: no hay secuencia que saltar) va arriba.
 */
export function useHeroCompleteJump(sectionRef: RefObject<HTMLElement | null>, sequence: boolean): void {
  const location = useLocation();
  const lenis = useLenisInstance();
  const wants = wantsHeroComplete(location.state);

  useEffect(() => {
    const section = sectionRef.current;
    if (!wants || !section) return;
    const y = sequence
      ? heroCompleteScrollY({
          sectionTop: section.getBoundingClientRect().top + window.scrollY,
          sectionHeight: section.offsetHeight,
          viewportHeight: window.innerHeight,
        })
      : 0;
    if (lenis) {
      // Lenis recorta el destino con el alto que midió antes; al llegar desde otra página, ese alto es el de la página
      // vieja (más corta) y el salto quedaría a medias. Se vuelve a medir antes de saltar.
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
    } else {
      window.scrollTo(0, y);
    }
    // `location.key`: cada clic en el logo es una entrada nueva, aunque la ruta sea la misma.
  }, [wants, sequence, lenis, location.key, sectionRef]);
}
