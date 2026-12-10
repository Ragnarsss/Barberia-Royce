import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/renderWithProviders";
import { LA_SERENA, colorOf, ratio } from "@/test/themeTokens";
import { LA_SERENA_ARTISTS } from "@/data/laSerenaArtists";
import { TEXTS } from "@/content/texts";
import { LenisContext } from "@/contexts/lenisContextValue";

const state = vi.hoisted(() => ({ reducedMotion: false }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => state.reducedMotion,
}));

import { SocialProofLaSerena } from "./SocialProofLaSerena";

const renderSection = () =>
  renderWithProviders(
    <LenisContext value={null}>
      <SocialProofLaSerena />
    </LenisContext>,
  );

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "SocialProofLaSerena.module.css"), "utf8");
/** El cuerpo de la primera regla `selector { … }` del módulo. */
const rule = (selector: string) => css.match(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
/** El porcentaje de `color-mix(in srgb, var(--token) N%, transparent)` de una declaración. */
const mix = (body: string, property: string) => {
  const match = body.match(new RegExp(`${property}:\\s*color-mix\\(in srgb, var\\((--[a-z-]+)\\) (\\d+)%, transparent\\)`));
  if (!match) throw new Error(`sin color-mix en ${property}`);
  return { token: match[1], alpha: Number(match[2]) / 100 };
};
const hex = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
const over = (top: string, alpha: number, bottom: string) =>
  `#${hex(top)
    .map((v, i) => Math.round(v * alpha + hex(bottom)[i] * (1 - alpha)).toString(16).padStart(2, "0"))
    .join("")}`;

// BR-142 (HU-SUC-002, HU-EXP-004): «Respaldados por los mejores» de La Serena es un bento con las fotos de clientes
// conocidos, el título y el testimonio en vidrio sobre la foto grande y una etiqueta con nombre e ícono en cada foto.
describe("SocialProofLaSerena (BR-142)", () => {
  // framer-motion mide la vista con IntersectionObserver, que jsdom no trae: uno que nunca avisa basta.
  const observer = globalThis.IntersectionObserver;
  beforeAll(() => {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
  });
  afterAll(() => {
    globalThis.IntersectionObserver = observer;
  });
  beforeEach(() => {
    state.reducedMotion = false;
  });

  it("muestra el título y el subtítulo editables de la sección", () => {
    renderSection();
    expect(screen.getByRole("heading", { level: 2, name: TEXTS["socialproof1.titulo"].default })).toBeInTheDocument();
    expect(screen.getByText(TEXTS["socialproof1.subtitulo"].default)).toBeInTheDocument();
  });

  it("tiene una foto por cliente, cada una con su etiqueta de nombre, oficio e ícono", () => {
    renderSection();
    const figures = screen.getAllByRole("figure");
    expect(figures).toHaveLength(LA_SERENA_ARTISTS.length);
    LA_SERENA_ARTISTS.forEach((artist, index) => {
      const figure = figures[index];
      const caption = figure.querySelector("figcaption")!;
      expect(caption).toHaveTextContent(artist.name);
      expect(caption).toHaveTextContent(artist.role);
      expect(caption.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      // La figura toma su nombre de la etiqueta: un lector de pantalla oye el nombre aunque no se vea sin el cursor.
      expect(within(figure).getByRole("img", { name: artist.alt })).toBeInTheDocument();
    });
  });

  it("las fotos son diferidas y declaran su tamaño (CLS, CP-PERF-002)", () => {
    renderSection();
    for (const img of screen.getAllByRole("img")) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
      expect(img.getAttribute("srcset")).toMatch(/\d+w,/);
    }
  });

  it("el testimonio va en la celda grande, con su autor", () => {
    renderSection();
    const [feature] = screen.getAllByRole("figure");
    expect(within(feature).getByText(/Cuando necesito un corte/)).toBeInTheDocument();
    expect(within(feature).getByText("Cliente hace 5 años")).toBeInTheDocument();
  });

  it("con «reducir movimiento» las celdas no arrancan ocultas", () => {
    state.reducedMotion = true;
    renderSection();
    for (const figure of screen.getAllByRole("figure")) expect(figure.getAttribute("style") ?? "").not.toMatch(/opacity:\s*0/);
  });

  describe("contraste sobre cualquier foto (CP-A11Y-004)", () => {
    const bone = colorOf("--color-bone", LA_SERENA);
    const espresso = colorOf("--color-espresso", LA_SERENA);

    it.each([
      ["negro", "#000000"],
      ["blanco", "#ffffff"],
    ])("el texto espresso sobre el vidrio hueso cumple 4,5:1 con la foto en %s", (_name, photo) => {
      const glass = mix(rule(".glass"), "background-color");
      expect(glass.token).toBe("--color-bone");
      expect(ratio(espresso, over(bone, glass.alpha, photo))).toBeGreaterThanOrEqual(4.5);
    });

    it.each([
      ["negro", "#000000"],
      ["blanco", "#ffffff"],
    ])("el texto hueso de la etiqueta cumple 4,5:1 con la foto en %s", (_name, photo) => {
      const tag = mix(rule(".tag"), "background-color");
      expect(tag.token).toBe("--color-espresso");
      expect(ratio(bone, over(espresso, tag.alpha, photo))).toBeGreaterThanOrEqual(4.5);
    });
  });

  it("es mobile-first: solo cortes con min-width del conjunto cerrado", () => {
    expect(css).not.toMatch(/max-width:\s*\d+px\)/);
    for (const [, width] of css.matchAll(/min-width:\s*(\d+)px/g)) expect(["640", "769", "1025", "1280"]).toContain(width);
  });
});
