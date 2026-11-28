import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import type Lenis from "lenis";
import { resetScroll } from "@/utils/resetScroll";
import { useLenisInstance } from "@/hooks/useLenisContext";
import { getVisitedRoutes, shouldCoverNavigation, type CurtainLocation } from "@/transition/curtainState";

/**
 * Hace scroll al top cuando cambia la ruta. Si la navegación lleva cortina (BR-018), no lo hace aquí: lo hace
 * `CurtainOutlet` cuando la cortina ya tapa la página, para que el salto no se vea.
 */
export const ScrollToTop = () => {
    const location = useLocation();
    const lenis = useLenisInstance();
    const previous = useRef<{ location: CurtainLocation; lenis: Lenis | null } | null>(null);

    useEffect(() => {
        const from = previous.current;
        previous.current = { location, lenis };
        // Solo cuenta un cambio de ruta (o la llegada de Lenis): el hash o los parámetros no mueven el scroll.
        if (from && from.location.pathname === location.pathname && from.lenis === lenis) return;
        if (shouldCoverNavigation(from?.location ?? null, location, getVisitedRoutes())) return;
        return resetScroll(lenis);
    }, [location, lenis]);

    return null;
};
