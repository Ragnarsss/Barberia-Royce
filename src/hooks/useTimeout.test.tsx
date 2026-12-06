import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useTimeout } from "./useTimeout";

// BR-135: temporizador declarativo para la cortina entre rutas. `delay` en `null` lo apaga; cambiar la clave lo
// reinicia; al desmontar o apagarse no queda vivo.

describe("useTimeout (BR-135)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("llama al callback cuando pasa el tiempo, una sola vez", () => {
    const callback = vi.fn();
    renderHook(() => useTimeout(callback, 500));

    vi.advanceTimersByTime(499);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5000);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("con delay null no corre, y al encenderlo cuenta desde ese momento", () => {
    const callback = vi.fn();
    const { rerender } = renderHook(({ delay }) => useTimeout(callback, delay), {
      initialProps: { delay: null as number | null },
    });

    vi.advanceTimersByTime(1000);
    expect(callback).not.toHaveBeenCalled();

    rerender({ delay: 300 });
    vi.advanceTimersByTime(299);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("al apagarse o desmontarse antes de tiempo, no llama", () => {
    const off = vi.fn();
    const { rerender } = renderHook(({ delay }) => useTimeout(off, delay), {
      initialProps: { delay: 300 as number | null },
    });
    vi.advanceTimersByTime(200);
    rerender({ delay: null });
    vi.advanceTimersByTime(1000);
    expect(off).not.toHaveBeenCalled();

    const unmounted = vi.fn();
    const { unmount } = renderHook(() => useTimeout(unmounted, 300));
    unmount();
    vi.advanceTimersByTime(1000);
    expect(unmounted).not.toHaveBeenCalled();
  });

  it("cambiar la clave reinicia la cuenta", () => {
    const callback = vi.fn();
    const { rerender } = renderHook(({ key }) => useTimeout(callback, 300, key), { initialProps: { key: "a" } });

    vi.advanceTimersByTime(200);
    rerender({ key: "b" });
    vi.advanceTimersByTime(200);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("usa el callback más reciente sin reiniciar la cuenta", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ callback }) => useTimeout(callback, 300), { initialProps: { callback: first } });

    vi.advanceTimersByTime(200);
    rerender({ callback: second });
    vi.advanceTimersByTime(100);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
