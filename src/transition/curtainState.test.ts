import { describe, expect, it } from "vitest";
import { BRANCH_SWITCH_STATE, CURTAIN_IDLE, CURTAIN_TIMING, curtainReducer, shouldCoverNavigation, type CurtainState } from "./curtainState";

// BR-018 (HU-EXP-004 CA-43): cortina entre rutas. La decisión de cubrir y las fases son lógica pura; el componente
// solo traduce las fases a animaciones. Decisión del usuario (2026-11-28): una sola vez por ruta (la primera vez que
// se abre, que es cuando se descarga) y con una duración total de al menos 1 s.

const at = (pathname: string, extra: { search?: string; hash?: string; state?: unknown } = {}) => ({
  pathname,
  search: extra.search ?? "",
  hash: extra.hash ?? "",
  state: extra.state ?? null,
});

const none: ReadonlySet<string> = new Set();

describe("shouldCoverNavigation: qué navegaciones llevan cortina (BR-018)", () => {
  it("CA-43: cubre al abrir por primera vez una ruta", () => {
    expect(shouldCoverNavigation(at("/servicios"), at("/equipo"), none)).toBe(true);
    expect(shouldCoverNavigation(at("/coquimbo"), at("/preguntas-frecuentes"), new Set(["/coquimbo"]))).toBe(true);
  });

  it("una sola vez por ruta: si la ruta ya se pintó, no cubre", () => {
    const visited = new Set(["/servicios", "/equipo"]);

    expect(shouldCoverNavigation(at("/servicios"), at("/equipo"), visited)).toBe(false);
    expect(shouldCoverNavigation(at("/equipo"), at("/servicios"), visited)).toBe(false);
  });

  it("la lista es por ruta: haber visto una no exime a las demás", () => {
    const visited = new Set(["/servicios"]);

    expect(shouldCoverNavigation(at("/servicios"), at("/productos"), visited)).toBe(true);
  });

  it("criterio 3: no cubre la primera carga (la tapa el letrero de BR-123)", () => {
    expect(shouldCoverNavigation(null, at("/coquimbo"), none)).toBe(false);
  });

  it("criterio 3: no cubre el cambio de sucursal, que ya tiene su cortina (BR-105)", () => {
    expect(shouldCoverNavigation(at("/coquimbo"), at("/la-serena", { state: BRANCH_SWITCH_STATE }), none)).toBe(false);
  });

  it("no cubre si solo cambian el hash o los parámetros de búsqueda", () => {
    expect(shouldCoverNavigation(at("/servicios"), at("/servicios", { hash: "#cortes" }), none)).toBe(false);
    expect(shouldCoverNavigation(at("/servicios"), at("/servicios", { search: "?x=1" }), none)).toBe(false);
  });
});

describe("tiempos de la cortina (BR-018)", () => {
  it("dura al menos 1 s en total: lo que tapa, lo que se sostiene y lo que tarda en irse", () => {
    expect(CURTAIN_TIMING.MIN_TOTAL_MS).toBeGreaterThanOrEqual(1000);
    expect(CURTAIN_TIMING.HOLD_MS + CURTAIN_TIMING.REVEAL_MS).toBe(CURTAIN_TIMING.MIN_TOTAL_MS);
    expect(CURTAIN_TIMING.HOLD_MS).toBeGreaterThan(CURTAIN_TIMING.COVER_MS);
    expect(CURTAIN_TIMING.MIN_TOTAL_MS).toBeLessThan(CURTAIN_TIMING.MAX_COVERED_MS);
  });
});

describe("curtainReducer: fases de la cortina (BR-018)", () => {
  const covering: CurtainState = { phase: "covering", ready: false, held: true };
  const revealing: CurtainState = { phase: "revealing", ready: false, held: false };

  it("una navegación cubierta hace entrar la cortina; sin cortina, no cambia nada", () => {
    expect(curtainReducer(CURTAIN_IDLE, { type: "navigate", cover: true })).toEqual(covering);
    expect(curtainReducer(CURTAIN_IDLE, { type: "navigate", cover: false })).toEqual(CURTAIN_IDLE);
  });

  it("CA-43: aunque la página esté lista, la cortina se sostiene hasta cumplir el mínimo", () => {
    const covered = curtainReducer(covering, { type: "covered" });
    expect(covered).toEqual({ phase: "covered", ready: false, held: true });

    const readyEarly = curtainReducer(covered, { type: "pageReady" });
    expect(readyEarly).toEqual({ phase: "covered", ready: true, held: true });

    expect(curtainReducer(readyEarly, { type: "minElapsed" })).toEqual(revealing);
  });

  it("si el mínimo se cumple antes de que la página esté lista, espera a la página", () => {
    const covered = curtainReducer(covering, { type: "covered" });
    const minDone = curtainReducer(covered, { type: "minElapsed" });
    expect(minDone).toEqual({ phase: "covered", ready: false, held: false });

    expect(curtainReducer(minDone, { type: "pageReady" })).toEqual(revealing);
  });

  it("si la página avisa y el mínimo pasa mientras todavía tapa, se retira en cuanto termina de tapar", () => {
    const ready = curtainReducer(curtainReducer(covering, { type: "pageReady" }), { type: "minElapsed" });
    expect(ready).toEqual({ phase: "covering", ready: true, held: false });

    expect(curtainReducer(ready, { type: "covered" })).toEqual(revealing);
  });

  it("si la página nunca avisa, se retira igual al vencer el máximo: nunca tapa el sitio para siempre", () => {
    expect(curtainReducer({ phase: "covered", ready: false, held: false }, { type: "timeout" })).toEqual(revealing);
  });

  it("al terminar de retirarse vuelve al reposo", () => {
    expect(curtainReducer(revealing, { type: "revealed" })).toEqual(CURTAIN_IDLE);
  });

  it("una navegación nueva mientras se retira vuelve a tapar", () => {
    expect(curtainReducer(revealing, { type: "navigate", cover: true })).toEqual(covering);
  });

  it("los avisos sin cortina en curso no hacen nada", () => {
    expect(curtainReducer(CURTAIN_IDLE, { type: "pageReady" })).toEqual(CURTAIN_IDLE);
    expect(curtainReducer(CURTAIN_IDLE, { type: "minElapsed" })).toEqual(CURTAIN_IDLE);
  });
});
