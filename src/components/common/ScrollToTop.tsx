import { useEffect, useEffectEvent } from "react";
import { useLocation } from "react-router-dom";
import type Lenis from "lenis";
import { resetScroll } from "@/utils/resetScroll";
import { useLenisInstance } from "@/hooks/useLenisContext";
import { wantsHeroComplete } from "@/components/sections/HeroLaSerena/heroComplete";

/**
 * Sube el scroll cuando cambia la página que se ve (`pathname`) o llega Lenis. El hash y los parámetros no lo mueven.
 * Lo monta `<RouteTransition>` con la ruta de la página en pantalla: con la cortina de BR-018 eso cambia cuando la
 * cortina ya tapa, así el salto no se ve (BR-135).
 */
export function ScrollToTop({ pathname }: { pathname: string }) {
  const { state } = useLocation();
  const lenis = useLenisInstance();

  // El logo pide el hero de La Serena completo: el hero pone el scroll, no lo devolvemos arriba (BR-128).
  const reset = useEffectEvent((instance: Lenis | null) => (wantsHeroComplete(state) ? undefined : resetScroll(instance)));

  useEffect(() => reset(lenis), [pathname, lenis]);

  return null;
}
