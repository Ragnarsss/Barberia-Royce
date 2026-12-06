import type { ReactNode } from "react";

/**
 * Cortina entre rutas (BR-018, HU-EXP-004 CA-43): reglas puras, sin estado ni React.
 *
 * Al navegar a una ruta que se abre por primera vez, una cortina (el letrero de neón sobre la pared, que aparece con un
 * fundido) tapa la página vieja; debajo cambia la página y sube el scroll, y la cortina se desvanece cuando la nueva
 * está pintada y pasó el mínimo. Así tapa también la descarga de una página `lazy()`. Una vez pintada una ruta, volver
 * a ella no lleva cortina (decisión del usuario, 2026-11-28). No corre en la primera carga (la tapa el letrero de
 * BR-123) ni en el cambio de sucursal (BR-105 tiene su propia cortina).
 *
 * El estado vive en `useRouteCurtain` (BR-135); aquí está lo que decide, con test.
 */

/** Estado de navegación que marca un cambio de sucursal: `BranchProvider` lo pasa a `navigate()`. */
export const BRANCH_SWITCH_STATE = { branchSwitch: true } as const;

const COVER_MS = 200;
const REVEAL_MS = 250;
const MIN_TOTAL_MS = 1000;

export const CURTAIN_TIMING = {
  /** Lo que tarda en tapar; la página vieja sigue a la vista ese tiempo. */
  COVER_MS,
  /** Lo que tarda en desvanecerse. */
  REVEAL_MS,
  /** Duración mínima de todo el ciclo, desde que empieza a tapar hasta que desaparece. */
  MIN_TOTAL_MS,
  /** Cuánto se sostiene tapando como mínimo: lo que falta para completar el total. */
  HOLD_MS: MIN_TOTAL_MS - REVEAL_MS,
  /** Con reducir movimiento: el mismo fundido, más corto. */
  REDUCED_MS: 150,
  /** Si la página nunca avisa (un error que nadie captura), la cortina se desvanece igual. */
  MAX_COVERED_MS: 8000,
} as const;

export interface CurtainLocation {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
}

const isBranchSwitch = (state: unknown) =>
  typeof state === "object" && state !== null && (state as { branchSwitch?: unknown }).branchSwitch === true;

/**
 * ¿Esta navegación lleva cortina? `from` es `null` en la primera carga; `visited` son las rutas que ya se pintaron en
 * esta carga de página (volver a ellas es instantáneo: no hay nada que tapar).
 */
export function shouldCoverNavigation(from: CurtainLocation | null, to: CurtainLocation, visited: ReadonlySet<string>): boolean {
  if (!from) return false;
  if (from.pathname === to.pathname) return false;
  if (visited.has(to.pathname)) return false;
  return !isBranchSwitch(to.state);
}

/** Una navegación con cortina, de principio a fin. Una navegación nueva la reemplaza entera. */
export interface CurtainNavigation {
  /** `location.key` de la navegación. */
  key: string;
  /** La página que sigue a la vista mientras la cortina tapa, y su ruta. */
  oldPage: ReactNode;
  oldPathname: string;
  /** La cortina ya tapa: la página nueva puede montarse detrás. */
  covered: boolean;
  /** La página nueva avisó que está pintada (o venció `MAX_COVERED_MS`). */
  ready: boolean;
  /** Pasó `HOLD_MS`: la cortina ya se vio el tiempo mínimo. */
  minElapsed: boolean;
}

/** La cortina se ve mientras hay una navegación sin terminar: tapada, con la página lista y el mínimo cumplido. */
export const isCurtainShown = (nav: CurtainNavigation | null): boolean =>
  nav !== null && !(nav.covered && nav.ready && nav.minElapsed);

/** Mientras la cortina no tapa, se ve la página vieja; desde que tapa, la nueva. */
export const isOldPageShown = (nav: CurtainNavigation | null): nav is CurtainNavigation => nav !== null && !nav.covered;

/**
 * Empieza una navegación con cortina. Si la anterior todavía tapa la pantalla (se navegó de nuevo con la cortina
 * puesta), la nueva arranca tapada: no hay fundido que esperar.
 */
export function startNavigation(
  key: string,
  onScreen: { page: ReactNode; pathname: string },
  previous: CurtainNavigation | null,
): CurtainNavigation {
  const alreadyCovered = previous !== null && previous.covered && isCurtainShown(previous);
  return {
    key,
    oldPage: onScreen.page,
    oldPathname: onScreen.pathname,
    covered: alreadyCovered,
    ready: false,
    minElapsed: false,
  };
}
