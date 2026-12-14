import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MEDIA } from "@/config/breakpoints";
import { SITE } from "@/config/constants";
import { LenisContext } from "@/contexts/lenisContextValue";
import { renderWithProviders } from "@/test/renderWithProviders";

// BR-058: CTA1 con barras de luz hexagonales, foto enmarcada y botón de reserva; y su deuda técnica saldada.
const state = vi.hoisted(() => ({ reducedMotion: false }));
vi.mock("virtual:site-content", async () => {
  const { snapshot } = await import("@/content/snapshot");
  return { default: { services: [], products: [], team: [], faq: [], business: snapshot.business, locations: [], texts: {} } };
});
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => state.reducedMotion,
}));

import { CTA1 } from "./CTA1";
import { PHOTOS } from "@/assets/photos";
import { CTA_ZOOM, CTA_ZOOM_ORIGIN, CTA_ZOOM_WINDOW } from "./ctaZoom";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "CTA1.module.css"), "utf8");
const source = readFileSync(resolve(here, "CTA1.tsx"), "utf8");
const renderCta = () =>
  renderWithProviders(
    <LenisContext value={null}>
      <CTA1 />
    </LenisContext>,
  );
const tokens = readFileSync(resolve(here, "../../../styles/tokens/colors.css"), "utf8");

describe("CTA1 (BR-058, HU-EXP-004 CA-10)", () => {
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
    state.reducedMotion = false;
  });

  it("CA-10: la foto está dentro de la figura blanca, que la recorta", () => {
    renderCta();

    expect(document.querySelector("[data-figure] picture img")).not.toBeNull();
    // Mobile-first (BR-081): la figura con su recorte es de escritorio (desde 769 px)
    expect(css).toMatch(/@media \(min-width: 769px\)\s*\{[\s\S]*\n {2}\.imageHexagon\s*\{[^}]*clip-path:\s*polygon\(/);
  });

  it("CA-10: detrás de la foto hay rojo de marca sólido, no rojo translúcido sobre blanco", () => {
    // Desde BR-091 es un SVG: el rojo va en el `fill` de su polígono
    const rule = css.match(/\n\.imageHexagonForeground polygon\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(rule).toMatch(/fill:\s*var\(--color-brand-primary\);/);
  });

  it("las barras de luz son decorativas y, con reducir movimiento, aparecen encendidas sin parpadeo", () => {
    state.reducedMotion = true;
    renderCta();

    const bars = document.querySelector("[data-light-bars]");
    expect(bars?.getAttribute("aria-hidden")).toBe("true");
    expect(bars?.getAttribute("style") ?? "").not.toMatch(/opacity/);
  });

  it("sin reducir movimiento, las barras arrancan apagadas para encenderse al entrar la sección", () => {
    renderCta();

    expect(document.querySelector("[data-light-bars]")?.getAttribute("style") ?? "").toMatch(/opacity:\s*0\.15/);
  });

  it("RNF-DATOS-001: el alt de la foto usa el nombre de la config, sin literal en el componente", () => {
    renderCta();

    expect(document.querySelector("[data-figure] img")?.getAttribute("alt")).toContain(SITE.name);
    expect(source).not.toMatch(/Royce|Barbería/);
  });

  it("ADR-002: ningún color escrito a mano en el CSS de CTA1", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
  });

  it("el will-change no es fijo: lo pone .isAnimating solo mientras hay scroll", () => {
    expect(css).not.toMatch(/will-changes*:/);
    expect(source).toMatch(/useLenisScrollActive\(\)\s*\?\s*"isAnimating"/);
  });

  it("sin CSS muerto: reglas que no apuntaban a nada", () => {
    expect(css).not.toMatch(/\.imageWrapper|\.content::before|background-size|background-position/);
  });

  it("el foco del botón principal se dibuja fuera del chaflán, que lo recortaría", () => {
    expect(css).toMatch(/\.magnet:has\(:focus-visible\)\s*\{[^}]*outline:\s*3px solid/);
  });

  it("CP-A11Y-004: el texto blanco sobre el hexágono rojo cumple 4,5:1", () => {
    const hex = (name: string) => tokens.match(new RegExp(`--${name}:\\s*#([0-9a-fA-F]{6})`))?.[1] ?? "";
    const lum = (h: string) => {
      const [r, g, b] = [0, 2, 4].map((i) => {
        const s = Number.parseInt(h.slice(i, i + 2), 16) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (lum(hex("color-brand-white")) + 0.05) / (lum(hex("color-accent-500")) + 0.05);

    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

// BR-061 (HU-EXP-004 CA-13): vista móvil fiel al Figma «CTA 1 Mobile». Solo cambia ≤ 768 px; el escritorio queda igual.
describe("CTA1 en móvil (BR-061, HU-EXP-004 CA-13)", () => {
  // Mobile-first (BR-081, ADR-009): la base del archivo es el móvil y el escritorio se suma desde 769 px
  const mobile = css;
  const rule = (selector: RegExp) => mobile.match(new RegExp(`\\n\\s*${selector.source}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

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

  it("CA-13: la primera frase del subtítulo va en negrita y el texto sigue completo", () => {
    renderCta();

    const subtitle = document.querySelector("p[class*='subtitle']") as HTMLElement;
    expect(subtitle.querySelector("strong")?.textContent).toBe("¿Listo para un cambio que te defina?");
    expect(subtitle.textContent).toMatch(/^¿Listo para un cambio que te defina\? Agenda tu cita/);
  });

  it("CA-13: la negrita es solo de móvil; en escritorio la primera frase pesa como el resto", () => {
    expect(css).toMatch(/@media \(min-width: 769px\)\s*\{[\s\S]*\n {2}\.lead\s*\{[^}]*font-weight:\s*inherit/);
    expect(rule(/\.lead/)).toMatch(/font-weight:\s*700/);
  });

  it("CA-13: en móvil se ocultan los hexágonos y las barras de luz; el fondo es charcoal", () => {
    const hidden = mobile.match(/([^{}]*)\{\s*display:\s*none;?\s*\}/)?.[1] ?? "";

    for (const name of ["textHexagon", "textHexagonBackground", "imageHexagonBackground", "imageHexagonForeground", "lightBars"]) {
      expect(hidden).toMatch(new RegExp(`\\.${name}\\b`));
    }
    expect(css).toMatch(/\n\.cta\s*\{[^}]*background:\s*var\(--color-brand-section-bg\)/);
  });

  it("CA-13: la foto va detrás del texto, a la derecha y sin recorte de figura", () => {
    const figure = rule(/\.imageHexagon/);

    expect(figure).toMatch(/inset:\s*0/);
    expect(figure).toMatch(/clip-path:\s*none/);
    expect(rule(/\.ctaImage/)).toMatch(/right:\s*var\(--cta-photo-right,\s*-\d+%\)/);
    // La Serena corre menos la foto: con -94 % en un celular angosto solo se veían la mano y el producto (BR-159).
    expect(css).toMatch(/:global\(\[data-branch="la-serena"\]\)\s*\.cta\s*\{[^}]*--cta-photo-right:\s*-\d+%/);
    // Sin `max-width: none` la regla global de imágenes la limita al 100 % y el rostro no se agranda.
    expect(rule(/\.ctaImage/)).toMatch(/max-width:\s*none/);
  });

  it("CA-13: sin parallax en móvil la figura no recibe estilo de movimiento; en escritorio sí (BR-081)", () => {
    renderCta();
    expect(document.querySelector("[data-figure]")?.getAttribute("style") ?? "").not.toMatch(/transform/);
    cleanup();

    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === MEDIA.desktop,
      addEventListener() {},
      removeEventListener() {},
    }));
    try {
      renderCta();
      expect(document.querySelector("[data-figure]")?.getAttribute("style") ?? "").toMatch(/transform/);
    } finally {
      vi.stubGlobal("matchMedia", undefined);
    }
  });

  it("CA-13: en móvil la foto es la del Hero de escritorio, en el mismo <picture> y con los mismos archivos", () => {
    renderCta();

    // Mobile-first: la fuente de escritorio lleva `media` y va primero; la de móvil no lleva `media`
    const sources = [...document.querySelectorAll("[data-figure] picture source:not([media])")];
    expect(sources.map((source) => source.getAttribute("srcset"))).toEqual(Object.values(PHOTOS.modelProfile.sources));
  });

  it("CA-13: el texto va alineado a la izquierda, con una línea blanca bajo el título", () => {
    expect(rule(/\.textContent/)).toMatch(/text-align:\s*left/);
    expect(rule(/\.title::after/)).toMatch(/background:\s*var\(--color-brand-white\)/);
  });

  it("CA-13: el botón de reservar sigue siendo blanco con ícono rojo y 'Conocer Servicios' se mantiene", () => {
    renderCta();

    expect(document.querySelector("a[class*='ctaButton'] svg")).not.toBeNull();
    expect(css).toMatch(/\n\.ctaButton svg\s*\{[^}]*color:\s*var\(--color-brand-primary\)/);
    expect(document.body.textContent).toContain("Conocer Servicios");
  });

  it("ADR-002: el bloque móvil no trae colores escritos a mano", () => {
    expect(mobile.length).toBeGreaterThan(0);
    expect(mobile).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
  });
});

// BR-079 (HU-EXP-004 CA-30): zoom-in marcado de la foto con el scroll.
describe("CTA1: zoom-in de la foto con el scroll (BR-079, HU-EXP-004 CA-30)", () => {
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
    state.reducedMotion = false;
  });

  it("CA-30: el zoom es claro (al menos un 30 %) y no tanto que pixele la foto", () => {
    expect(CTA_ZOOM.DESKTOP).toBeGreaterThanOrEqual(1.3);
    expect(CTA_ZOOM.MOBILE).toBeGreaterThanOrEqual(1.3);
    expect(CTA_ZOOM.DESKTOP).toBeLessThanOrEqual(1.8);
    expect(CTA_ZOOM.MOBILE).toBeLessThanOrEqual(1.8);
  });

  it("el zoom ocurre mientras la sección está en pantalla, no antes ni después", () => {
    const [from, to] = CTA_ZOOM_WINDOW;

    expect(from).toBeGreaterThan(0);
    expect(to).toBeLessThan(1);
    expect(to).toBeGreaterThan(from);
  });

  it("el zoom parte del rostro en cada tamaño (un punto de apoyo dentro de la foto)", () => {
    for (const origin of [CTA_ZOOM_ORIGIN.DESKTOP, CTA_ZOOM_ORIGIN.MOBILE]) {
      const [x, y] = origin.split(" ").map((value) => Number.parseFloat(value));
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
  });

  it("CA-30: la foto recibe un `scale` por un MotionValue (sin setState por scroll) y su punto de apoyo", () => {
    expect(source).toMatch(/useTransform\(scrollYProgress, CTA_ZOOM_WINDOW, \[1, isWide \? CTA_ZOOM\.DESKTOP : CTA_ZOOM\.MOBILE\]\)/);
    expect(source).toMatch(/scale: zoom/);
    expect(source).toMatch(/style=\{imageStyle\}/);
  });

  it("CP-A11Y-003: con reducir movimiento la foto no recibe estilo de zoom", () => {
    state.reducedMotion = true;
    renderCta();

    const picture = document.querySelector("[data-figure] picture")!;
    expect(picture.getAttribute("style") ?? "").not.toMatch(/scale/);
  });
});

describe("CTA1: ensamble de los hexágonos (BR-097, HU-EXP-004 CA-39)", () => {
  const desktop = () =>
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === MEDIA.desktop,
      addEventListener() {},
      removeEventListener() {},
    }));

  beforeEach(() => {
    state.reducedMotion = false;
  });

  it("CA-39: en escritorio cada uno de los tres hexágonos del texto lleva su contenedor de ensamble, dentro de la capa de parallax", () => {
    desktop();
    try {
      renderCta();
      const pieces = document.querySelectorAll("[data-shape] > [data-assemble]");
      expect(pieces).toHaveLength(3);
      for (const piece of pieces) {
        expect(piece.querySelector("svg polygon")).not.toBeNull();
        expect(piece.getAttribute("style") ?? "").toMatch(/transform/);
      }
      // El de las barras de luz también se asienta
      expect(document.querySelector("[data-light-bars]")?.getAttribute("style") ?? "").toMatch(/transform/);
    } finally {
      vi.stubGlobal("matchMedia", undefined);
    }
  });

  it("CA-39: el parallax de capa y el ensamble no se pisan: son dos elementos con transform distinto", () => {
    desktop();
    try {
      renderCta();
      const layer = document.querySelector("[data-shape]:has(> [data-assemble])")!;
      expect(layer.getAttribute("style") ?? "").toMatch(/transform/);
      expect(layer.querySelector(":scope > [data-assemble]")).not.toBeNull();
    } finally {
      vi.stubGlobal("matchMedia", undefined);
    }
  });

  it("CP-A11Y-003: con reducir movimiento los hexágonos quedan en su sitio, sin contenedor de ensamble ni barras que bajen", () => {
    state.reducedMotion = true;
    desktop();
    try {
      renderCta();
      expect(document.querySelectorAll("[data-assemble]")).toHaveLength(0);
      expect(document.querySelector("[data-light-bars]")?.getAttribute("style") ?? "").not.toMatch(/transform/);
    } finally {
      vi.stubGlobal("matchMedia", undefined);
    }
  });

  it("móvil: no hay ensamble (las figuras no existen bajo 769 px, y no se suman nodos animados)", () => {
    renderCta();
    expect(document.querySelectorAll("[data-assemble]")).toHaveLength(0);
  });

  it("CA-39: solo transform, con MotionValue ligado al avance de la sección (nunca setState por scroll)", () => {
    expect(source).toMatch(/useTransform\(scrollYProgress, CTA_ASSEMBLE\.WINDOW/);
    expect(source).not.toMatch(/useState/);
    expect(css).not.toMatch(/\.assemble\s*\{[^}]*(top|left|width|height):/);
  });
});
