import { useSyncExternalStore } from "react";

/**
 * Cortina entre rutas (BR-018, HU-EXP-004 CA-43).
 *
 * Al navegar a una ruta que se abre por primera vez, una cortina (el letrero de neón sobre la pared, que aparece con un
 * fundido) tapa la página vieja; debajo cambia la ruta y sube el scroll, y la cortina se desvanece cuando la página
 * nueva avisa que está pintada (`notifyPageReady`, desde `CurtainOutlet`). Así tapa también la descarga de una página
 * `lazy()`. Dura al menos `MIN_TOTAL_MS` para que se lea. Una vez pintada una ruta, volver a ella no lleva cortina
 * (decisión del usuario, 2026-11-28): la lista de rutas pintadas vive en memoria, por carga de página. No corre en la
 * primera carga (la tapa el letrero de BR-123) ni en el cambio de sucursal (BR-105 tiene su propia cortina).
 *
 * Este módulo es la lógica (pura y con test) y un store mínimo que comparten la cortina y el outlet.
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

export type CurtainPhase = "idle" | "covering" | "covered" | "revealing";

export interface CurtainState {
  phase: CurtainPhase;
  /** La página nueva ya avisó que está pintada. */
  ready: boolean;
  /** Todavía no pasó el tiempo mínimo: aunque la página esté lista, la cortina se sostiene. */
  held: boolean;
}

export type CurtainEvent =
  | { type: "navigate"; cover: boolean }
  | { type: "covered" }
  | { type: "pageReady" }
  | { type: "minElapsed" }
  | { type: "timeout" }
  | { type: "revealed" };

export const CURTAIN_IDLE: CurtainState = { phase: "idle", ready: false, held: false };
const REVEALING: CurtainState = { phase: "revealing", ready: false, held: false };

/** Con la pantalla tapada, la página lista y el mínimo cumplido, empieza a desvanecerse. */
const settle = (state: CurtainState): CurtainState => (state.phase === "covered" && state.ready && !state.held ? REVEALING : state);

export function curtainReducer(state: CurtainState, event: CurtainEvent): CurtainState {
  const active = state.phase === "covering" || state.phase === "covered";
  switch (event.type) {
    case "navigate":
      return event.cover ? { phase: "covering", ready: false, held: true } : state;
    case "covered":
      return state.phase === "covering" ? settle({ ...state, phase: "covered" }) : state;
    case "pageReady":
      return active ? settle({ ...state, ready: true }) : state;
    case "minElapsed":
      return active ? settle({ ...state, held: false }) : state;
    case "timeout":
      return state.phase === "covered" ? REVEALING : state;
    case "revealed":
      return state.phase === "revealing" ? CURTAIN_IDLE : state;
  }
}

// --- Store -----------------------------------------------------------------------------------------------------

let current: CurtainState = CURTAIN_IDLE;
let timeoutId: ReturnType<typeof setTimeout> | undefined;
let holdId: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const visitedRoutes = new Set<string>();

/** Las rutas que ya se pintaron en esta carga de página. */
export const getVisitedRoutes = (): ReadonlySet<string> => visitedRoutes;

export function dispatchCurtain(event: CurtainEvent): void {
  const next = curtainReducer(current, event);
  if (next === current) return;
  const started = event.type === "navigate" && next.phase === "covering";
  current = next;
  clearTimeout(timeoutId);
  if (started) {
    clearTimeout(holdId);
    holdId = setTimeout(() => dispatchCurtain({ type: "minElapsed" }), CURTAIN_TIMING.HOLD_MS);
  }
  if (next.phase === "covered") {
    timeoutId = setTimeout(() => dispatchCurtain({ type: "timeout" }), CURTAIN_TIMING.MAX_COVERED_MS);
  }
  if (next.phase === "idle") clearTimeout(holdId);
  for (const listener of listeners) listener();
}

/**
 * La página de esta ruta ya está pintada (lo llama `CurtainOutlet` al montarla): la ruta queda como vista, y si hay
 * una cortina en curso, avisa para que se desvanezca.
 */
export function notifyPageReady(pathname: string): void {
  visitedRoutes.add(pathname);
  dispatchCurtain({ type: "pageReady" });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => current;

export function useCurtainState(): CurtainState {
  return useSyncExternalStore(subscribe, getSnapshot, () => CURTAIN_IDLE);
}
