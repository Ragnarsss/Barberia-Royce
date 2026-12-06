import { describe, expect, it } from "vitest";
import {
  BRANCH_SWITCH_STATE,
  CURTAIN_TIMING,
  isCurtainShown,
  isOldPageShown,
  shouldCoverNavigation,
  startNavigation,
  type CurtainNavigation,
} from "./curtainState";

// BR-018 (HU-EXP-004 CA-43): cortina entre rutas. La decisión de cubrir y qué se ve en cada momento son lógica pura
// (BR-135: sin fases ni reducer, se derivan de la navegación en curso). Decisión del usuario (2026-11-28): una sola vez por ruta (la primera vez que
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

describe("navegación con cortina: qué se ve en cada momento (BR-018, BR-135)", () => {
  const onScreen = { page: "página vieja", pathname: "/servicios" };
  const nav = (steps: Partial<CurtainNavigation> = {}): CurtainNavigation => ({
    ...startNavigation("k1", onScreen, null),
    ...steps,
  });

  it("al empezar, la cortina se ve y la página vieja sigue a la vista", () => {
    const started = nav();

    expect(started).toMatchObject({ key: "k1", oldPage: "página vieja", oldPathname: "/servicios", covered: false });
    expect(isCurtainShown(started)).toBe(true);
    expect(isOldPageShown(started)).toBe(true);
  });

  it("desde que tapa se ve la página nueva, pero la cortina sigue", () => {
    const covered = nav({ covered: true });

    expect(isOldPageShown(covered)).toBe(false);
    expect(isCurtainShown(covered)).toBe(true);
  });

  it("CA-43: se retira solo con la pantalla tapada, la página lista y el mínimo cumplido", () => {
    expect(isCurtainShown(nav({ covered: true, ready: true }))).toBe(true);
    expect(isCurtainShown(nav({ covered: true, minElapsed: true }))).toBe(true);
    expect(isCurtainShown(nav({ ready: true, minElapsed: true }))).toBe(true);
    expect(isCurtainShown(nav({ covered: true, ready: true, minElapsed: true }))).toBe(false);
  });

  it("sin navegación en curso no hay cortina y se ve la página de la ruta", () => {
    expect(isCurtainShown(null)).toBe(false);
    expect(isOldPageShown(null)).toBe(false);
  });

  it("si se navega de nuevo con la pantalla tapada, la nueva arranca tapada; si no, vuelve a tapar", () => {
    const covering = nav({ covered: true });
    const finished = nav({ covered: true, ready: true, minElapsed: true });

    expect(startNavigation("k2", onScreen, covering)).toMatchObject({ key: "k2", covered: true, ready: false, minElapsed: false });
    expect(startNavigation("k2", onScreen, nav()).covered).toBe(false);
    expect(startNavigation("k2", onScreen, finished).covered).toBe(false);
  });
});
