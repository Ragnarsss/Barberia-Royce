import type { ReactNode } from "react";
import { ScrollToTop } from "@/components/common/ScrollToTop";
import { RouteCurtain } from "./RouteCurtain";
import { RouteCurtainContext, useRouteCurtain } from "./useRouteCurtain";

/** Al desvanecerse la cortina, el foco va al título de la página nueva (o al contenido), sin mover el scroll. */
function focusNewPage() {
  const main = document.getElementById("main-content");
  const heading = main?.querySelector<HTMLElement>("h1");
  const target = heading ?? main;
  if (!target) return;
  if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

/**
 * Transición entre rutas (BR-018, BR-135). Envuelve el `<main>` del layout: dentro, `<CurtainOutlet>` muestra la
 * página que corresponde; encima, la cortina. La cortina va fuera del `Suspense` de las páginas para que una página
 * que todavía se descarga no la oculte. El scroll sube cuando cambia la página que se ve, no la URL: con cortina, eso
 * pasa con la pantalla ya tapada.
 */
export function RouteTransition({ children }: { children: ReactNode }) {
  const curtain = useRouteCurtain();

  return (
    <RouteCurtainContext value={curtain}>
      <ScrollToTop pathname={curtain.shown.pathname} />
      {children}
      <RouteCurtain show={curtain.covering} onCovered={curtain.onCovered} onHidden={focusNewPage} />
    </RouteCurtainContext>
  );
}
