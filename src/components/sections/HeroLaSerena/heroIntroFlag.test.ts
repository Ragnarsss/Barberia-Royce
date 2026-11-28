import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { HERO_SERENA_TIMELINE } from "@/config/animations.config";
import { HERO_INTRO_ATTRIBUTE, isHeroIntro, useHeroIntroFlag } from "./heroIntroFlag";

// BR-125 (HU-SUC-002 CA-14, alcance ajustado del 2026-11-28): mientras el hero de La Serena no se asienta, la barra de
// navegación y la de progreso quedan escondidas arriba y el hero muestra su propio botón de agendar. El hero lo avisa
// con un atributo en <html> que se lee con CSS; se escribe solo al cruzar el umbral, nunca en cada scroll.

const attribute = () => document.documentElement.getAttribute(HERO_INTRO_ATTRIBUTE);

describe("isHeroIntro: ¿el hero sigue en su introducción? (BR-125)", () => {
  const end = HERO_SERENA_TIMELINE.navbar;

  it("arriba del todo, mientras la marca se deshace y mientras llega el título, sí", () => {
    expect(isHeroIntro(0)).toBe(true);
    expect(isHeroIntro(HERO_SERENA_TIMELINE.explode[1])).toBe(true);
    expect(isHeroIntro(end - 0.01)).toBe(true);
  });

  it("desde que termina de llegar el título, ya no", () => {
    expect(isHeroIntro(end)).toBe(false);
    expect(isHeroIntro(0.8)).toBe(false);
  });

  it("el umbral es el final de la llegada del título (decisión del usuario, 2026-11-28)", () => {
    expect(end).toBe(HERO_SERENA_TIMELINE.title[1]);
  });
});

describe("useHeroIntroFlag: avisa con un atributo en <html> (BR-125)", () => {
  afterEach(() => {
    document.documentElement.removeAttribute(HERO_INTRO_ATTRIBUTE);
    vi.restoreAllMocks();
  });

  it("CA-14: al montar arriba del todo marca la introducción", () => {
    renderHook(() => useHeroIntroFlag(motionValue(0), true));

    expect(attribute()).toBe("on");
  });

  it("al cruzar el umbral hacia abajo lo quita, y al volver lo pone otra vez", () => {
    const progress = motionValue(0);
    renderHook(() => useHeroIntroFlag(progress, true));

    progress.set(0.6);
    expect(attribute()).toBeNull();

    progress.set(0.1);
    expect(attribute()).toBe("on");
  });

  it("solo escribe al cruzar el umbral, no en cada cambio del scroll", () => {
    const progress = motionValue(0);
    renderHook(() => useHeroIntroFlag(progress, true));
    const set = vi.spyOn(document.documentElement, "setAttribute");
    const remove = vi.spyOn(document.documentElement, "removeAttribute");

    for (const value of [0.05, 0.2, 0.3, 0.4]) progress.set(value);
    expect(set).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();

    for (const value of [0.5, 0.6, 0.7]) progress.set(value);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("criterio 3: al salir de la portada lo quita, para que las barras vuelvan a ser las de siempre", () => {
    const { unmount } = renderHook(() => useHeroIntroFlag(motionValue(0), true));

    unmount();

    expect(attribute()).toBeNull();
  });

  it("criterio 4: con reducir movimiento (sin secuencia) no marca nada: las barras se ven siempre", () => {
    renderHook(() => useHeroIntroFlag(motionValue(0), false));

    expect(attribute()).toBeNull();
  });
});
