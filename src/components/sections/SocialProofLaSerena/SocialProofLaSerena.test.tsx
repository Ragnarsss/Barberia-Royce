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
/** Los cuerpos de todas las reglas `selector { … }` del módulo, juntos. */
const rule = (selector: string) =>
  [...css.matchAll(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`, "g"))].map((m) => m[1]).join("\n");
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

// BR-142 (HU-SUC-002, HU-EXP-004): «Respaldados por los mejores» de La Serena es un bento con recorrido en Z: los textos son
// celdas propias, cada foto lleva su número y su oficio debajo y, encima, una etiqueta con el nombre y un ícono.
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

  it("tiene una foto por cliente: número, nombre y oficio en la leyenda, y la etiqueta con ícono sobre la foto", () => {
    renderSection();
    const figures = screen.getAllByRole("figure");
    expect(figures).toHaveLength(LA_SERENA_ARTISTS.length);
    LA_SERENA_ARTISTS.forEach((artist, index) => {
      const figure = figures[index];
      const caption = figure.querySelector("figcaption")!;
      expect(caption).toHaveTextContent(String(index + 1).padStart(2, "0"));
      // El nombre va en la leyenda para el lector de pantalla, aunque a la vista esté en la etiqueta sobre la foto.
      expect(caption).toHaveTextContent(artist.name);
      expect(caption).toHaveTextContent(artist.role);
      const tag = caption.previousElementSibling!.querySelector("[aria-hidden=\"true\"]")!;
      expect(tag).toHaveTextContent(artist.name);
      expect(tag.querySelector("svg")).not.toBeNull();
      expect(within(figure).getByRole("img", { name: artist.alt })).toBeInTheDocument();
    });
  });

  it("el recorrido en Z sigue el orden del documento: título, 01, 02, cita, 03, 04 y la reserva", () => {
    const { container } = renderSection();
    const order = [...container.querySelectorAll("h2, figure, blockquote, a")].map((el) => el.tagName.toLowerCase());
    expect(order).toEqual(["h2", "figure", "figure", "blockquote", "figure", "figure", "a"]);
  });

  it("termina en «Agenda tu hora», un enlace externo a la reserva", () => {
    renderSection();
    const link = screen.getByRole("link", { name: /agenda tu hora/i });
    expect(link).toHaveAttribute("href", expect.stringMatching(/^https:\/\//));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("las fotos son diferidas y declaran su tamaño (CLS, CP-PERF-002)", () => {
    renderSection();
    for (const img of screen.getAllByRole("img")) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
      expect(img.closest("picture")?.querySelector("source")?.getAttribute("srcset")).toMatch(/\d+w,/);
    }
  });

  it("el testimonio es una celda propia, fuera de las fotos, con su autor", () => {
    renderSection();
    const quote = screen.getByText(/Cuando necesito un corte/).closest("blockquote")!;
    expect(quote.closest("figure")).toBeNull();
    expect(within(quote).getByText("Cliente hace 5 años")).toBeInTheDocument();
  });

  it("con «reducir movimiento» las celdas no arrancan ocultas", () => {
    state.reducedMotion = true;
    renderSection();
    for (const figure of screen.getAllByRole("figure")) expect(figure.getAttribute("style") ?? "").not.toMatch(/opacity:\s*0/);
  });

  describe("contraste sobre cualquier foto (CP-A11Y-004)", () => {
    const bone = colorOf("--color-bone", LA_SERENA);
    const espresso = colorOf("--color-espresso", LA_SERENA);

    it("la cita (hueso sobre espresso) y la reserva (sobre la marca) cumplen 4,5:1", () => {
      expect(rule(".quote")).toMatch(/background-color:\s*var\(--color-espresso\)/);
      expect(ratio(bone, espresso)).toBeGreaterThanOrEqual(4.5);
      expect(rule(".cta")).toMatch(/background-color:\s*var\(--color-brand-primary\)/);
      expect(ratio(colorOf("--color-on-primary", LA_SERENA), colorOf("--color-brand-primary", LA_SERENA))).toBeGreaterThanOrEqual(4.5);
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
