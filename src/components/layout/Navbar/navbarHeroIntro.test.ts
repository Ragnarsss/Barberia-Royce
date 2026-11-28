import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// BR-125 (HU-SUC-002 CA-14, alcance ajustado del 2026-11-28): mientras el hero de La Serena no se asienta, la barra de
// navegación queda escondida arriba y la de progreso se oculta; la barra baja deslizándose cuando llega el título. Lo
// que no se ve en jsdom (CSS con :has y :focus-visible) se fija leyendo los módulos, sin sus comentarios.
const read = (path: string) => readFileSync(resolve(__dirname, path), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const navbar = read("Navbar.module.css");
const progress = read("../../ui/ScrollProgressBar/ScrollProgressBar.module.css");

/** Reglas cuyo selector menciona el atributo de la introducción, con su selector y su cuerpo. */
const introRules = (css: string) =>
  [...css.matchAll(/([^{}]*data-hero-intro[^{}]*)\{([^}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));

describe("barras durante la introducción del hero de La Serena (BR-125)", () => {
  it("CA-14: la barra de navegación entera queda escondida arriba (y baja con su transición, no aparece en su lugar)", () => {
    const hidden = introRules(navbar).find(({ body }) => /transform/.test(body));

    expect(hidden?.selector).toMatch(/\.navbar/);
    expect(hidden?.body).toMatch(/transform:\s*translateY\(-100%\)/);
    expect(navbar).toMatch(/\.navbar\s*\{[^}]*transition:/);
  });

  it("al cargar la portada se esconden en seco: no se las ve subir, solo bajar", () => {
    const hiddenNavbar = introRules(navbar).find(({ body }) => /transform/.test(body));
    const hiddenProgress = introRules(progress).find(({ body }) => /opacity:\s*0/.test(body));

    expect(hiddenNavbar?.body).toMatch(/transition:\s*none/);
    expect(hiddenProgress?.body).toMatch(/transition:\s*none/);
  });

  it("criterio 2: sigue en el orden de tabulación y el teclado la hace bajar", () => {
    for (const { selector, body } of introRules(navbar)) {
      expect(body, selector).not.toMatch(/display:\s*none|visibility:\s*hidden/);
    }
    const hidden = introRules(navbar).find(({ body }) => /transform/.test(body));
    expect(hidden?.selector).toMatch(/:not\(:has\(:focus-visible\)\)/);
  });

  it("CA-14: la barra de progreso también se oculta", () => {
    const rule = introRules(progress).find(({ body }) => /opacity:\s*0/.test(body));

    expect(rule?.selector).toMatch(/\.track/);
    expect(rule?.selector).toMatch(/\.bar/);
  });

  it("criterio 4: con reducir movimiento, la barra de progreso no tiene fundido (y el hero no esconde las barras)", () => {
    const reduced = [...progress.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\}\s*\}/g)].map((m) => m[1]).join("\n");

    expect(reduced).toMatch(/\.track,\s*\.bar\s*\{\s*transition:\s*none/);
  });
});
