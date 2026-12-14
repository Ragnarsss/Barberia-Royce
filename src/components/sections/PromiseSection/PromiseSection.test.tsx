import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { BranchProvider } from "@/branch/BranchProvider";
import { ContentContext } from "@/content/ContentContext";
import { snapshot } from "@/content/snapshot";
import { TEXTS } from "@/content/texts";
import { PROMISE_PILLARS } from "@/data/promisePillars";
import { LA_SERENA_PHOTOS } from "@/data/laSerenaPhotos";
import { AboutPage } from "@/pages/AboutPage";
import type { SiteContent } from "@/content/types";

import { PromiseSection } from "./PromiseSection";

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "PromiseSection.module.css"), "utf8").replace(/\r\n/g, "\n");

/** Textos de la pestaña `textos-la-serena`: así los entrega la hoja (o su respaldo). */
const withSerenaTexts = (texts: Record<string, string>): SiteContent => ({
  ...snapshot,
  textsByBranch: { coquimbo: {}, "la-serena": texts },
});

const renderAt = (ui: React.ReactElement, route: string, content: SiteContent = snapshot) =>
  render(
    <ContentContext value={content}>
      <HelmetProvider context={{}}>
        <MemoryRouter initialEntries={[route]}>
          <BranchProvider>{ui}</BranchProvider>
        </MemoryRouter>
      </HelmetProvider>
    </ContentContext>,
  );

// Las secciones animadas de /nosotros (`whileInView`) necesitan un IntersectionObserver, que jsdom no trae
beforeAll(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterAll(() => vi.unstubAllGlobals());

const pillarTitles = () => within(screen.getByRole("list")).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

// BR-159 (HU-INFO-007, RF-INFO-014, CP-INFO-014): la frase, los pilares con su foto real y el botón de reserva de la sucursal.
describe("PromiseSection (BR-159)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
  });

  it("CA-01 / CP-INFO-014: muestra la frase, los cuatro pilares con foto y el botón de reserva de La Serena", () => {
    renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena");

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(TEXTS["promesa.frase"].default);
    expect(pillarTitles()).toEqual(PROMISE_PILLARS.map((pillar) => TEXTS[pillar.title].default));
    for (const pillar of PROMISE_PILLARS) {
      expect(screen.getByRole("img", { name: pillar.alt })).toHaveAttribute("src", pillar.photo.img.src);
      expect(screen.getByText(TEXTS[pillar.line].default)).toBeInTheDocument();
    }
  });

  it("CA-03: el botón final reserva en La Serena, en otra pestaña", () => {
    renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena");
    const serena = snapshot.locations.find((location) => location.id.includes("serena"));

    const link = screen.getByRole("link", { name: TEXTS["promesa.boton"].default });
    expect(link).toHaveAttribute("href", serena?.bookingUrl ?? snapshot.business.booking.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it.each([
    ["promesa.frase", "Lo que ves\nes lo que llevas."],
    ["promesa.precision.titulo", "Detalle fino"],
  ])("CA-04: cambiar %s en la hoja lo cambia en la página", (key, value) => {
    renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena", withSerenaTexts({ [key]: value }));

    expect(screen.getByText((_, element) => element?.textContent === value && element.children.length === 0)).toBeInTheDocument();
  });

  it("RN-01: un pilar con «NO» en la hoja se retira y los demás se renumeran", () => {
    renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena", withSerenaTexts({ "promesa.premiados.activo": "NO" }));

    expect(pillarTitles()).toEqual(["Higiene total", "Precisión", "Productos profesionales"]);
    expect(screen.queryByRole("img", { name: PROMISE_PILLARS[0].alt })).not.toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.queryByText("04")).not.toBeInTheDocument();
  });

  it("las fotos de los pilares no se repiten en la franja de la misma página (decisión del usuario, 2026-12-12)", () => {
    const strip = new Set(LA_SERENA_PHOTOS.map((entry) => entry.photo));

    expect(PROMISE_PILLARS.filter((pillar) => strip.has(pillar.photo)).map((pillar) => pillar.id)).toEqual([]);
  });

  it("sin pilares activos no hay sección", () => {
    const off = Object.fromEntries(PROMISE_PILLARS.map((pillar) => [pillar.active, "no"]));
    const { container } = renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena", withSerenaTexts(off));

    expect(container).toBeEmptyDOMElement();
  });

  it("CA-05: el corte de entrada solo existe con movimiento permitido y soporte de animación por scroll", () => {
    // La única regla que pone `animation` en la foto está dentro de las dos condiciones; fuera de ellas, la foto no se recorta.
    const guarded = css.match(
      /@supports \(animation-timeline: view\(\)\) \{\s*@media \(prefers-reduced-motion: no-preference\) \{\s*\.media \{([^}]*)\}/,
    )?.[1];

    expect(guarded).toMatch(/animation:\s*diagonal-reveal/);
    expect(css.match(/animation:\s*diagonal-reveal/g)).toHaveLength(1);
    expect(css.replace(/@keyframes diagonal-reveal \{[\s\S]*?\n\}/, "")).not.toMatch(/\n\s*clip-path:/);
  });

  it("CA-05: sin la animación, la foto se ve completa en su cuadro", () => {
    renderAt(<PromiseSection eyebrow="Nuestra promesa" />, "/la-serena");

    for (const pillar of PROMISE_PILLARS) {
      const media = screen.getByRole("img", { name: pillar.alt }).closest("picture")?.parentElement;
      expect(media?.getAttribute("style")).toBeNull();
    }
  });
});

describe("/nosotros con la promesa (BR-159)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
  });

  it("con La Serena, la promesa reemplaza a «¿Por qué elegirnos?»", async () => {
    localStorage.setItem("royce:branch", "la-serena");
    renderAt(<AboutPage />, "/nosotros");

    // La sección se carga aparte (`lazy`), después del primer pintado
    expect(await screen.findByRole("region", { name: /prometemos/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "¿Por Qué Elegirnos?" })).not.toBeInTheDocument();
  });

  it("con Coquimbo también se ve la promesa, con su botón de reserva (decisión del usuario, 2026-12-14)", async () => {
    localStorage.setItem("royce:branch", "coquimbo");
    renderAt(<AboutPage />, "/nosotros");
    const coquimbo = snapshot.locations.find((location) => location.id.includes("coquimbo"));

    expect(await screen.findByRole("region", { name: /prometemos/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: TEXTS["promesa.boton"].default })).toHaveAttribute(
      "href",
      coquimbo?.bookingUrl ?? snapshot.business.booking.url,
    );
    expect(screen.queryByRole("heading", { name: "¿Por Qué Elegirnos?" })).not.toBeInTheDocument();
  });
});
