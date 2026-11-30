import { afterEach, describe, expect, it, vi } from "vitest";
import { runWhenIdle } from "./whenIdle";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// BR-127: el trabajo que no hace falta en la carga se hace cuando el navegador queda libre.
describe("runWhenIdle", () => {
  it("con requestIdleCallback, lo usa con un plazo máximo y devuelve la forma de cancelarlo", () => {
    const request = vi.fn(() => 42);
    const cancel = vi.fn();
    vi.stubGlobal("requestIdleCallback", request);
    vi.stubGlobal("cancelIdleCallback", cancel);
    const task = vi.fn();

    const stop = runWhenIdle(task);

    expect(request).toHaveBeenCalledWith(task, { timeout: 3000 });
    stop();
    expect(cancel).toHaveBeenCalledWith(42);
  });

  it("sin requestIdleCallback, lo hace tras un respiro corto, y se puede cancelar antes", () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestIdleCallback", undefined);
    const task = vi.fn();
    const cancelled = vi.fn();

    runWhenIdle(task);
    vi.advanceTimersByTime(1499);
    expect(task).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(task).toHaveBeenCalledTimes(1);

    runWhenIdle(cancelled)();
    vi.advanceTimersByTime(5000);
    expect(cancelled).not.toHaveBeenCalled();
  });
});
