import { MEDIA } from "@/config/breakpoints";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { HeroLaSerenaDesktop } from "./HeroLaSerenaDesktop";
import { HeroLaSerenaMobile } from "./HeroLaSerenaMobile";

/**
 * Hero de la portada de La Serena. Desde 769 px, la secuencia con partículas atada al scroll (BR-114, RF-SUC-009); por
 * debajo, un hero de alto normal con la estructura del de Coquimbo, todo a la vista al cargar (BR-138, RF-SUC-017,
 * decisión del usuario 2026-12-06). `useMediaQuery` responde ya en el primer render, así que no hay cambio de variante
 * después de pintar.
 */
export function HeroLaSerena() {
  const desktop = useMediaQuery(MEDIA.desktop);
  return desktop ? <HeroLaSerenaDesktop /> : <HeroLaSerenaMobile />;
}
