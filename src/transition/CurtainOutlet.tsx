import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useOutlet, type Location } from "react-router-dom";
import { useLenisInstance } from "@/hooks/useLenisContext";
import { resetScroll } from "@/utils/resetScroll";
import { wantsHeroComplete } from "@/components/sections/HeroLaSerena/heroComplete";
import { dispatchCurtain, getVisitedRoutes, notifyPageReady, shouldCoverNavigation, useCurtainState } from "./curtainState";

/**
 * Avisa que la página de esta ruta ya está pintada: va junto a ella, así no monta mientras una página `lazy()` espera.
 * La ruta queda como vista (no vuelve a llevar cortina) y, si hay una en curso, se desvanece.
 */
function PageMounted({ pathname }: { pathname: string }) {
  useEffect(() => notifyPageReady(pathname), [pathname]);
  return null;
}

interface View {
  location: Location;
  /** La página que se muestra. Mientras la cortina tapa, sigue siendo la vieja. */
  outlet: ReactNode;
  /** Hay una página nueva esperando a que la cortina termine de tapar. */
  pending: boolean;
}

/**
 * `<Outlet>` con cortina (BR-018, HU-EXP-004 CA-43). En una navegación con cortina, la página vieja sigue a la vista
 * mientras la cortina entra; cuando ya tapa, sube el scroll y monta la nueva, que avisa al pintarse y la cortina se
 * retira. Sin cortina (primera carga, cambio de sucursal, solo hash) se comporta como un `<Outlet>` normal.
 */
export function CurtainOutlet() {
  const location = useLocation();
  const outlet = useOutlet();
  const lenis = useLenisInstance();
  const { phase } = useCurtainState();
  const [view, setView] = useState<View>({ location, outlet, pending: false });

  // Estado derivado de la navegación, ajustado durante el render (patrón de React para no pintar un cuadro de más).
  let current = view;
  if (view.location !== location) {
    const cover = shouldCoverNavigation(view.location, location, getVisitedRoutes());
    current = cover ? { location, outlet: view.outlet, pending: true } : { location, outlet, pending: false };
    setView(current);
  } else if (view.pending && phase === "covered") {
    current = { location, outlet, pending: false };
    setView(current);
  }

  useEffect(() => {
    if (current.pending) dispatchCurtain({ type: "navigate", cover: true });
  }, [current.pending, current.location]);

  // La cortina ya tapa: el salto de scroll y el montaje de la página nueva quedan detrás.
  // Si el logo pide el hero de La Serena completo, el scroll lo pone el hero (BR-128): este efecto corre después del
  // suyo (el padre después del hijo) y lo devolvería arriba.
  const swapped = !current.pending && phase === "covered";
  const heroComplete = wantsHeroComplete(location.state);
  useEffect(() => {
    if (swapped && !heroComplete) return resetScroll(lenis);
  }, [swapped, heroComplete, lenis]);

  return (
    <>
      {current.pending ? current.outlet : outlet}
      {!current.pending && <PageMounted key={location.key} pathname={location.pathname} />}
    </>
  );
}
