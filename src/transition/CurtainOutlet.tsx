import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useRouteCurtainContext } from "./useRouteCurtain";

/**
 * Avisa que la página de esta ruta ya está pintada. Va junto a ella, dentro del `Suspense`: no monta mientras una
 * página `lazy()` sigue descargándose.
 */
function PageReady({ pathname, onReady }: { pathname: string; onReady: (pathname: string) => void }) {
  useEffect(() => onReady(pathname), [pathname, onReady]);
  return null;
}

/**
 * `<Outlet>` con cortina (BR-018, BR-135): muestra la página que decide `<RouteTransition>`. Mientras la cortina
 * aparece es la vieja; desde que tapa, la de la ruta actual, que avisa al pintarse. Sin cortina es un `<Outlet>` normal.
 */
export function CurtainOutlet() {
  const { shown, onPageReady } = useRouteCurtainContext();
  const { key, pathname } = useLocation();

  return (
    <>
      {shown.page}
      {shown.isCurrent && <PageReady key={key} pathname={pathname} onReady={onPageReady} />}
    </>
  );
}
