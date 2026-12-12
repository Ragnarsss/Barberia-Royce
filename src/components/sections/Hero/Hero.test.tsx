import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { LenisContext } from "@/contexts/lenisContextValue";
import { LETTERING_NAME_PATHS, LETTERING_PREFIX_PATHS } from "@/components/common/BrandLettering/letteringPaths";
import { SITE } from "@/config/constants";
import { TEXTS } from "@/content/texts";
import { renderWithProviders } from "@/test/renderWithProviders";

// BR-050: la marca sale de `SITE` y `hero.lema` es solo el lema. El contenido «de la hoja» cambia en cada prueba.
const state = vi.hoisted(() => ({ texts: {} as Record<string, string>, reducedMotion: false }));
vi.mock("virtual:site-content", async () => {
  const { snapshot } = await import("@/content/snapshot");
  return {
    default: {
      services: [],
      products: [],
      team: [],
      faq: [],
      business: snapshot.business,
      locations: [],
      get texts() {
        return state.texts;
      },
    },
  };
});
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => state.reducedMotion,
}));

import { Hero } from "./Hero";
import { PHOTOS } from "@/assets/photos";
import { HERO_ZOOM, HERO_ZOOM_ORIGIN } from "./heroZoom";

const heroCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "Hero.module.css"), "utf8");
const heroSource = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "Hero.tsx"), "utf8");
const cardTokensCss = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../../styles/tokens/cards.css"), "utf8");

const renderHero = () => {
  renderWithProviders(
    <LenisContext value={null}>
      <Hero />
    </LenisContext>,
  );
  return document.querySelector("h1") as HTMLHeadingElement;
};

/** Lo que lee un lector de pantalla: el texto sin los nodos `aria-hidden`, con los espacios normalizados. */
const accessibleText = (el: HTMLElement) => {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[aria-hidden='true']").forEach((node) => node.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
};

describe("Hero: tipografía de marca (BR-050, HU-EXP-004)", () => {
  beforeAll(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
  });

  beforeEach(() => {
    state.texts = {};
    state.reducedMotion = false;
  });

  it("CA-01: el título contiene la marca (de SITE) antes del lema, en ese orden", () => {
    const h1 = renderHero();

    expect(accessibleText(h1)).toBe(`${SITE.brand.prefix} ${SITE.brand.name} ${TEXTS["hero.lema"].default}`);
  });

  it("CA-01 (BR-122): la marca es el lettering del dueño dibujado, un trazado por letra y fuera del lector de pantalla", () => {
    const h1 = renderHero();

    const lettering = h1.querySelector("svg");
    expect(lettering).toHaveAttribute("aria-hidden", "true");
    expect(lettering?.querySelectorAll("svg > g:not([data-shine]) path")).toHaveLength(LETTERING_PREFIX_PATHS.length + LETTERING_NAME_PATHS.length);
    expect(h1.querySelector("[data-letter]")).toBeNull();
  });

  it("CA-04: el lema de la hoja cambia solo el lema; la marca no depende de la hoja", () => {
    state.texts = { "hero.lema": "Tu lema nuevo" };

    const h1 = renderHero();

    expect(accessibleText(h1)).toBe(`${SITE.brand.prefix} ${SITE.brand.name} Tu lema nuevo`);
  });

  it("CA-04: el valor por defecto del lema no repite la marca", () => {
    const lema = TEXTS["hero.lema"].default.toLowerCase();

    expect(lema).not.toContain(SITE.brand.name.toLowerCase());
    expect(lema).not.toContain(SITE.brand.prefix.toLowerCase());
  });

  it("CA-04: un salto de línea escrito en la hoja se ve como salto en el lema (white-space: pre-line)", () => {
    const rule = heroCss.match(/\n\.tagline\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(rule).toMatch(/white-space:\s*pre-line/);
  });

  it("CA-04: el lema se muestra como está en la hoja, sin forzar mayúsculas en cada palabra", () => {
    const rule = heroCss.match(/\n\.(?:title|tagline)\s*\{([^}]*)\}/g)?.join("") ?? "";

    expect(rule).not.toMatch(/text-transform:\s*capitalize/);
  });

  it("CA-03: con reducir movimiento las letras salen completas, sin estado inicial de animación", () => {
    state.reducedMotion = true;

    const h1 = renderHero();

    for (const path of h1.querySelectorAll("svg path")) expect(path.getAttribute("style") ?? "").not.toMatch(/opacity|transform|stroke-dash/);
    expect(h1.querySelector("[data-shine]")).toBeNull();
  });

  it("CA-01: con movimiento normal, el destello cruza «Royce» (se conserva el de BR-050)", () => {
    const h1 = renderHero();

    expect(h1.querySelector("[data-shine]")).not.toBeNull();
  });

  it("RNF-DATOS-001: el nombre de la marca no está escrito como literal en el componente ni en su CSS", () => {
    const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "Hero.tsx"), "utf8");

    expect(source).not.toMatch(/Royce|Barbería/);
    expect(heroCss).not.toMatch(/Royce|Barbería/);
  });
});

describe("Hero: fondos con profundidad (BR-055, HU-EXP-004 CA-08)", () => {
  const withPointer = (fine: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: fine && query === "(pointer: fine)", media: query, addEventListener() {}, removeEventListener() {} }));

  beforeAll(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
  });

  beforeEach(() => {
    state.texts = {};
    state.reducedMotion = false;
  });

  it("CA-08: con ratón, el haz de luz que sigue al cursor está montado y es decorativo", () => {
    withPointer(true);
    renderHero();

    const spot = document.querySelector("[data-spotlight]");
    expect(spot).not.toBeNull();
    expect(spot?.getAttribute("aria-hidden")).toBe("true");
  });

  it("CA-08: en pantallas táctiles no hay haz", () => {
    withPointer(false);
    renderHero();

    expect(document.querySelector("[data-spotlight]")).toBeNull();
  });

  it("CP-A11Y-003: con reducir movimiento no hay haz aunque haya ratón", () => {
    withPointer(true);
    state.reducedMotion = true;
    renderHero();

    expect(document.querySelector("[data-spotlight]")).toBeNull();
  });

  // BR-061 (2026-10-17, decisión del usuario con el Figma «Resumen Mobile»): en móvil la foto a pantalla completa
  // reemplaza al triángulo de BR-055 como fondo. Sigue sin ser un color plano.
  it("CA-08 / CA-13: en móvil el fondo es la foto a pantalla completa, no un fondo plano", () => {
    // Mobile-first (BR-081, ADR-009): la base del archivo es el móvil; los triángulos aparecen desde 769 px
    const mobile = heroCss;
    const hidden = heroCss.match(/([^{}]*\.leftTriangle[^{}]*)\{\s*display:\s*none;?\s*\}/)?.[1] ?? "";

    expect(hidden).toMatch(/\.leftTriangle\s*(,|$)/m);
    expect(heroCss).toMatch(/@media \(min-width: 769px\)\s*\{\s*\.leftTriangle,[^{]*\{\s*display:\s*block/);
    expect(mobile).toMatch(/\.heroImageSEO\s*\{[^}]*inset:\s*0/);
    expect(mobile).toMatch(/\.heroImageSEO\s*\{[^}]*width:\s*100%/);
    expect(mobile).toMatch(/\.heroImageSEO img\s*\{[^}]*object-fit:\s*cover/);
    // Posición horizontal explícita, ajustada a mano por el usuario (2026-10-17, quedó en 50 %): el rostro del barbero se ve entero.
    expect(mobile).toMatch(/\.heroImageSEO img\s*\{[^}]*object-position:\s*\d{1,3}% top/);
  });

  it("CA-13: en móvil la foto cubre toda la portada, con el velo por CSS y una línea blanca bajo el título", () => {
    const mobile = heroCss;

    expect(mobile).toMatch(/\.heroImageSEO\s*\{[^}]*inset:\s*0/);
    // Desde BR-079 el transform de la foto ya no se anula: el zoom lo pone framer en línea
    expect(mobile).not.toMatch(/transform:\s*none\s*!important/);
    // El velo del Figma (60 % negro) va por CSS y con un token: la foto viene sin velo y se puede cambiar sin tocarlo.
    expect(mobile).toMatch(/\.heroImageSEO::after\s*\{[^}]*color-mix\(in srgb, var\(--color-primary-900\) 60%, transparent\)/);
    expect(mobile).toMatch(/\.title::after\s*\{[^}]*background:\s*var\(--color-brand-white\)/);
  });

  // BR-079 (HU-EXP-004 CA-30): zoom-in marcado de la foto con el scroll, en escritorio y en móvil.
  it("CA-30: el zoom es claro (al menos un 30 %) y más fuerte que el parallax compartido de 1,12", () => {
    expect(HERO_ZOOM.DESKTOP).toBeGreaterThanOrEqual(1.3);
    expect(HERO_ZOOM.MOBILE).toBeGreaterThanOrEqual(1.3);
    expect(HERO_ZOOM.DESKTOP).toBeGreaterThan(1.12);
    // Un acercamiento excesivo pixelaría la foto y sacaría el rostro de cuadro
    expect(HERO_ZOOM.DESKTOP).toBeLessThanOrEqual(1.8);
    expect(HERO_ZOOM.MOBILE).toBeLessThanOrEqual(1.8);
  });

  it("CA-30: el zoom parte del rostro en cada tamaño (un punto de apoyo dentro de la foto)", () => {
    for (const origin of [HERO_ZOOM_ORIGIN.DESKTOP, HERO_ZOOM_ORIGIN.MOBILE]) {
      const [x, y] = origin.split(" ").map((value) => Number.parseFloat(value));
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
  });

  it("CA-30: el zoom usa una capa propia del Hero, con transform y un MotionValue, sin tocar la capa compartida", () => {
    expect(heroSource).toMatch(/useTransform\(scrollYProgress, \[0, 1\], \[1, isWide \? HERO_ZOOM\.DESKTOP : HERO_ZOOM\.MOBILE\]\)/);
    expect(heroSource).toMatch(/scale: zoom/);
    expect(heroSource).not.toMatch(/setState|useState\(.*scroll/i);
  });

  it("CA-30: el parallax vertical solo existe en escritorio, para que en móvil el zoom no deje un hueco arriba", () => {
    expect(heroSource).toMatch(/\.\.\.\(isWide \? \{ y: layers\.foreground\.y \} : \{\}\)/);
  });

  it("CP-A11Y-003: con reducir movimiento no hay zoom: en móvil la foto no recibe ningún estilo de movimiento", () => {
    state.reducedMotion = true;
    renderHero();

    const picture = document.querySelector("picture")!;
    expect(picture.getAttribute("style") ?? "").not.toMatch(/transform|scale/);
  });

  it("CA-13: el Hero ofrece una foto distinta para móvil en el mismo <picture>", () => {
    renderHero();

    // Mobile-first: la fuente de escritorio lleva `media` y va primero; la de móvil no lleva `media`
    const sources = [...document.querySelectorAll("picture source")];
    expect(sources[0].getAttribute("media")).toBe("(min-width: 769px)");
    const srcsets = (selector: string) => [...document.querySelectorAll(selector)].map((source) => source.getAttribute("srcset"));
    expect(srcsets("picture source[media]")).toEqual(Object.values(PHOTOS.modelProfile.sources));
    expect(srcsets("picture source:not([media])")).toEqual(Object.values(PHOTOS.barberAtWork.sources));
  });

  it("BR-093: la foto llena su caja en móvil y en escritorio; en escritorio con `cover` y un punto de enfoque, sin `!important`", () => {
    renderHero();
    expect(document.querySelector("picture img")?.getAttribute("style") ?? "").toMatch(/height:\s*100%/);
    cleanup();

    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(min-width: 769px)", media: query, addEventListener() {}, removeEventListener() {} }));
    try {
      renderHero();
      expect(document.querySelector("picture img")?.getAttribute("style") ?? "").toMatch(/height:\s*100%/);
    } finally {
      vi.stubGlobal("matchMedia", undefined);
    }
    const desktop = heroCss.slice(heroCss.indexOf("@media (min-width: 769px)"));
    expect(desktop).toMatch(/\.heroImageSEO img\s*\{[^}]*object-fit:\s*cover;[^}]*object-position:\s*var\(--hero-photo-focus\)/);
    expect(heroCss).not.toMatch(/!important/);
  });

  it("BR-093: en escritorio la portada mide al menos el alto de la ventana, con tope de 75vw, y nunca corta su contenido", () => {
    const desktop = heroCss.slice(heroCss.indexOf("@media (min-width: 769px)"));
    expect(desktop).toMatch(/--hero-height:\s*min\(100svh, 75vw\)/);
    expect(desktop).toMatch(/\.hero\s*\{[^}]*height:\s*auto;[^}]*min-height:\s*var\(--hero-height\)/);
  });

  it("ADR-002: los triángulos, el grano y el haz no traen colores escritos a mano", () => {
    const layers = heroCss.match(/\/\* ===== CAPAS DE TRIÁNGULOS PARALLAX ===== \*\/([\s\S]*?)@media/)?.[1] ?? "";

    expect(layers.length).toBeGreaterThan(0);
    expect(layers).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
  });
});

describe("Hero: tarjetas de beneficios (BR-056, HU-EXP-004 CA-09)", () => {
  const withScreen = (wide: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: wide && query === "(min-width: 769px)", media: query, addEventListener() {}, removeEventListener() {} }));

  beforeAll(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
  });

  beforeEach(() => {
    state.texts = {};
    state.reducedMotion = false;
  });

  it("CA-09: en escritorio las tres tarjetas tienen profundidad ligada al scroll", () => {
    withScreen(true);
    renderHero();

    const cards = [...document.querySelectorAll("[data-benefit]")];
    expect(cards).toHaveLength(3);
    for (const card of cards) expect(card.getAttribute("data-depth")).toBe("on");
  });

  it("en móvil no hay profundidad: las tarjetas quedan bajo el pliegue y se montarían sobre el texto", () => {
    withScreen(false);
    renderHero();

    for (const card of document.querySelectorAll("[data-benefit]")) expect(card.getAttribute("data-depth")).toBe("off");
  });

  it("CP-A11Y-003: con reducir movimiento no hay profundidad ni luz que barre", () => {
    withScreen(true);
    state.reducedMotion = true;
    renderHero();

    for (const card of document.querySelectorAll("[data-benefit]")) expect(card.getAttribute("data-depth")).toBe("off");
    expect(heroCss).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*\.benefit::after\s*\{\s*display:\s*none/);
  });

  it("la tarjeta tiene las esquinas cortadas y la luz que barre solo existe con ratón", () => {
    // Desde BR-069 el recorte es un token compartido: el Hero lo usa y el token define las esquinas cortadas
    expect(heroCss).toMatch(/\n\.benefit\s*\{[^}]*clip-path:\s*var\(--card-clip\)/);
    expect(cardTokensCss).toMatch(/--card-clip:\s*polygon\(/);
    expect(heroCss).toMatch(/@media \(hover: hover\) and \(pointer: fine\)\s*\{[^@]*\.benefit:hover::after/);
  });

  it("ADR-002: las tarjetas no traen colores escritos a mano ni prometen un clic que no existe", () => {
    const cards = heroCss.match(/\n\.benefit\s*\{[\s\S]*?\n\.heroImage\s*\{/)?.[0] ?? "";

    expect(cards.length).toBeGreaterThan(0);
    expect(cards).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
    expect(cards).not.toMatch(/cursor:\s*pointer/);
  });
});
