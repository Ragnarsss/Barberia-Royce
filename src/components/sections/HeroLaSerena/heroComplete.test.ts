import { describe, expect, it } from "vitest";
import { HERO_SERENA_TIMELINE } from "@/config/animations.config";
import { HERO_COMPLETE_STATE, heroCompleteScrollY, wantsHeroComplete } from "./heroComplete";

// BR-128 (HU-SUC-002 CA-16, RF-SUC-013): el logo lleva a La Serena con el hero completo. La navegación lleva una marca
// y el hero salta a la posición donde su secuencia ya terminó.

describe("wantsHeroComplete: ¿la navegación pide el hero completo? (BR-128)", () => {
  it("sí, con la marca del logo", () => {
    expect(wantsHeroComplete(HERO_COMPLETE_STATE)).toBe(true);
  });

  it("no, con cualquier otro estado o sin estado", () => {
    expect(wantsHeroComplete(null)).toBe(false);
    expect(wantsHeroComplete(undefined)).toBe(false);
    expect(wantsHeroComplete({ branchSwitch: true })).toBe(false);
    expect(wantsHeroComplete("heroComplete")).toBe(false);
  });
});

describe("heroCompleteScrollY: dónde aterrizar (BR-128)", () => {
  it("el punto es el fin de la secuencia: los carruseles de los costados ya cerrados", () => {
    expect(HERO_SERENA_TIMELINE.complete).toBe(HERO_SERENA_TIMELINE.rails[1]);
  });

  it("CA-16: el inicio de la sección más esa fracción de su recorrido (alto de la sección menos el de la ventana)", () => {
    // Sección de 5.670 px en una ventana de 900: recorre 4.770 px.
    expect(heroCompleteScrollY({ sectionTop: 0, sectionHeight: 5670, viewportHeight: 900 })).toBe(
      Math.round(HERO_SERENA_TIMELINE.complete * 4770),
    );
  });

  it("si la sección no empieza arriba de la página, suma su inicio", () => {
    expect(heroCompleteScrollY({ sectionTop: 120, sectionHeight: 5000, viewportHeight: 1000 })).toBe(
      120 + Math.round(HERO_SERENA_TIMELINE.complete * 4000),
    );
  });

  it("si la sección cabe en la ventana (sin recorrido), se queda en su inicio", () => {
    expect(heroCompleteScrollY({ sectionTop: 40, sectionHeight: 800, viewportHeight: 900 })).toBe(40);
  });
});
