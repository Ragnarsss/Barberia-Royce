import { createContext, use, useCallback, useState, type ReactNode } from "react";
import { useLocation, useOutlet, type Location } from "react-router-dom";
import { useTimeout } from "@/hooks/useTimeout";
import {
  CURTAIN_TIMING,
  isCurtainShown,
  isOldPageShown,
  shouldCoverNavigation,
  startNavigation,
  type CurtainNavigation,
} from "./curtainState";

/** La página en pantalla. */
export interface ShownPage {
  /** Lo que va en el `<main>`: la página vieja mientras la cortina aparece, después la de la ruta actual. */
  page: ReactNode;
  /** Su ruta: el scroll la sigue a ella, no a la URL. */
  pathname: string;
  /** Es la página de la ruta actual (ya puede avisar que se pintó). */
  isCurrent: boolean;
}

export interface RouteCurtain {
  shown: ShownPage;
  /** ¿Se ve la cortina? */
  covering: boolean;
  /** La cortina terminó de aparecer. */
  onCovered: () => void;
  /** La página de esta ruta ya está pintada. */
  onPageReady: (pathname: string) => void;
}

/** La última ruta vista (con su página, para decidir la siguiente) y la navegación con cortina en curso. */
interface Tracked {
  location: Location;
  outlet: ReactNode;
  nav: CurtainNavigation | null;
}

type Step = "covered" | "ready" | "minElapsed";

/** Marca un paso de la navegación en curso; si ya estaba marcado (o no hay navegación), no cambia nada. */
const mark =
  (step: Step) =>
  (tracked: Tracked): Tracked =>
    tracked.nav && !tracked.nav[step] ? { ...tracked, nav: { ...tracked.nav, [step]: true } } : tracked;

/** Ajusta lo que se sigue a una ruta nueva: si lleva cortina, empieza una navegación que congela la página en pantalla. */
function follow(tracked: Tracked, location: Location, outlet: ReactNode, visited: ReadonlySet<string>): Tracked {
  const { nav } = tracked;
  if (!shouldCoverNavigation(tracked.location, location, visited)) {
    // Sin cortina: la que haya en curso sigue su curso.
    return { location, outlet, nav };
  }
  const onScreen = isOldPageShown(nav)
    ? { page: nav.oldPage, pathname: nav.oldPathname }
    : { page: tracked.outlet, pathname: tracked.location.pathname };
  return { location, outlet, nav: startNavigation(location.key, onScreen, nav) };
}

/**
 * Estado de la cortina entre rutas (BR-018, BR-135). Todo se deriva de la navegación en curso: qué página se ve, si la
 * cortina se ve y cuándo se va. Lo único que se decide en un momento es al cambiar la ruta: si lleva cortina y qué
 * página queda congelada mientras tapa.
 */
export function useRouteCurtain(): RouteCurtain {
  const location = useLocation();
  const outlet = useOutlet();
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set());
  const [tracked, setTracked] = useState<Tracked>({ location, outlet, nav: null });
  const { nav } = tracked;

  // Cambió la ruta: se ajusta durante el render (el patrón de React para no pintar un cuadro de más).
  if (location !== tracked.location) setTracked(follow(tracked, location, outlet, visited));

  // Mínimo visible desde que empieza a tapar, y salvavidas si la página nunca avisa.
  useTimeout(() => setTracked(mark("minElapsed")), nav && !nav.minElapsed ? CURTAIN_TIMING.HOLD_MS : null, nav?.key);
  useTimeout(() => setTracked(mark("ready")), nav?.covered && !nav.ready ? CURTAIN_TIMING.MAX_COVERED_MS : null, nav?.key);

  const onCovered = useCallback(() => setTracked(mark("covered")), []);
  const onPageReady = useCallback((pathname: string) => {
    setVisited((routes) => (routes.has(pathname) ? routes : new Set(routes).add(pathname)));
    setTracked(mark("ready"));
  }, []);

  const shown: ShownPage = isOldPageShown(nav)
    ? { page: nav.oldPage, pathname: nav.oldPathname, isCurrent: false }
    : { page: outlet, pathname: location.pathname, isCurrent: true };

  return { shown, covering: isCurtainShown(nav), onCovered, onPageReady };
}

export const RouteCurtainContext = createContext<RouteCurtain | null>(null);

/** El estado de la cortina para el outlet. Solo existe dentro de `<RouteTransition>`. */
export function useRouteCurtainContext(): RouteCurtain {
  const curtain = use(RouteCurtainContext);
  if (!curtain) throw new Error("useRouteCurtainContext must be used within <RouteTransition>");
  return curtain;
}
