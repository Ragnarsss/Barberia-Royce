import { cleanup, renderHook } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Particle } from "./brandParticles";

const traceBrand = vi.hoisted(() => vi.fn());
const paintParticles = vi.hoisted(() => vi.fn());
vi.mock("./traceBrand", () => ({ traceBrand }));
vi.mock("./paintParticles", async (importOriginal) => ({ ...(await importOriginal<typeof import("./paintParticles")>()), paintParticles }));

import { useBrandParticles } from "./useBrandParticles";

/** Una marca de 20 x 10 px, toda con tinta, para que haya partículas. */
const INK = { pixels: new Uint8ClampedArray(20 * 10 * 4).fill(255), width: 20, height: 10 };

const rect = (width: number, height: number) => ({ left: 0, top: 0, width, height, right: width, bottom: height, x: 0, y: 0 }) as DOMRect;

let canvasSize = { width: 400, height: 300 };
let idleTasks: Array<() => void> = [];
let resizeCallbacks: Array<() => void> = [];
let disconnects = 0;

function setup(initial: number, options: { enabled?: boolean } = {}) {
  const progress = motionValue(initial);
  const canvas = document.createElement("canvas");
  canvas.getContext = (() => ({ setTransform: vi.fn() })) as never;
  canvas.getBoundingClientRect = () => rect(canvasSize.width, canvasSize.height);
  const brand = document.createElement("h1");
  brand.getBoundingClientRect = () => rect(20, 10);
  const hook = renderHook(() =>
    useBrandParticles({ brandRef: { current: brand }, canvasRef: { current: canvas }, progress, enabled: options.enabled ?? true, desktop: true }),
  );
  return { progress, ...hook };
}

/** Las partículas con las que se pintó por última vez, en un solo arreglo. */
const lastPainted = (): Particle[] => paintParticles.mock.calls.at(-1)![1].flat();

beforeEach(() => {
  canvasSize = { width: 400, height: 300 };
  idleTasks = [];
  resizeCallbacks = [];
  disconnects = 0;
  traceBrand.mockReset().mockReturnValue(INK);
  paintParticles.mockReset();
  vi.stubGlobal("requestIdleCallback", (task: () => void) => idleTasks.push(task));
  vi.stubGlobal("cancelIdleCallback", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resizeCallbacks.push(callback);
      }
      observe() {}
      disconnect() {
        disconnects++;
      }
    },
  );
});
afterEach(() => {
  cleanup(); // desmonta antes de quitar los globales falsos: la limpieza del hook los usa
  vi.unstubAllGlobals();
});

// BR-127: el hook solo coordina; calcular cuesta, así que solo se hace cuando sirve.
describe("useBrandParticles (BR-127)", () => {
  it("CA-8: si la explosión ya terminó (hero completo desde el logo o volver atrás), no calcula nada, ni ahora ni al quedarse ahí", () => {
    const { progress } = setup(1);

    expect(traceBrand).not.toHaveBeenCalled();
    expect(idleTasks).toHaveLength(0);
    progress.set(1);
    expect(traceBrand).not.toHaveBeenCalled();
  });

  it("CA-8: con la explosión sin empezar no calcula en la carga, y tampoco al pasar a t = 0 o a t = 1", () => {
    const { progress } = setup(0);

    expect(traceBrand).not.toHaveBeenCalled();
    progress.set(1);
    expect(traceBrand).not.toHaveBeenCalled();
  });

  it("CA-10: deja calculadas las partículas cuando el navegador queda libre, antes del primer scroll, y el scroll ya no recalcula", () => {
    const { progress } = setup(0);
    expect(idleTasks).toHaveLength(1);

    idleTasks[0]();
    expect(traceBrand).toHaveBeenCalledTimes(1);

    progress.set(0.2);
    progress.set(0.6);
    expect(traceBrand).toHaveBeenCalledTimes(1);
    expect(paintParticles).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), expect.anything(), 0.6, expect.any(Number));
  });

  it("CA-10: si el scroll llega antes de que el navegador quede libre, calcula en ese momento una sola vez", () => {
    const { progress } = setup(0);

    progress.set(0.1);
    progress.set(0.2);
    expect(traceBrand).toHaveBeenCalledTimes(1);

    idleTasks[0]();
    expect(traceBrand).toHaveBeenCalledTimes(1);
  });

  it("CA-9: observa el lienzo, y si cambia de tamaño las partículas se vuelven a calcular; con el mismo tamaño, no", () => {
    setup(0);
    idleTasks[0]();
    expect(traceBrand).toHaveBeenCalledTimes(1);

    resizeCallbacks[0]();
    expect(traceBrand).toHaveBeenCalledTimes(1);

    canvasSize = { width: 800, height: 600 };
    resizeCallbacks[0]();
    expect(traceBrand).toHaveBeenCalledTimes(2);
  });

  it("CA-3: al volver a calcular tras un cambio de tamaño, cada partícula conserva su trayectoria (la semilla es fija)", () => {
    const { progress } = setup(0.3);
    const before = lastPainted();
    expect(before.length).toBeGreaterThan(0);

    progress.set(0.31);
    canvasSize = { width: 400, height: 300 };
    resizeCallbacks[0]();

    expect(lastPainted()).toEqual(before);
  });

  it("CA-6: sin permiso (reducir movimiento) no calcula, no pinta ni vigila nada", () => {
    setup(0.5, { enabled: false });

    expect(traceBrand).not.toHaveBeenCalled();
    expect(paintParticles).not.toHaveBeenCalled();
    expect(resizeCallbacks).toHaveLength(0);
  });

  it("al desmontar deja de escuchar el scroll y de vigilar el lienzo", () => {
    const { progress, unmount } = setup(0.5);
    const paints = paintParticles.mock.calls.length;

    unmount();
    progress.set(0.6);

    expect(paintParticles.mock.calls.length).toBe(paints);
    expect(disconnects).toBe(1);
  });
});
