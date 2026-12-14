import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { BranchProvider } from "@/branch/BranchProvider";
import { renderWithProviders } from "@/test/renderWithProviders";
import { LenisContext } from "@/contexts/lenisContextValue";
import { ROUTES } from "@/config/routes";
// Las secciones de la home de Coquimbo necesitan IntersectionObserver y scroll: aquí solo importa la cabecera de la página.
vi.mock("../components/sections/Benefits/Benefits", () => ({ Benefits: () => null }));
// La variante de Beneficios de La Serena (BR-117) la prueba BenefitsLaSerena.test.tsx.
vi.mock("../components/sections/BenefitsLaSerena/BenefitsLaSerena", () => ({ BenefitsLaSerena: () => null }));
vi.mock("../components/sections/CTA1/CTA1", () => ({ CTA1: () => null }));
vi.mock("../components/sections/CTA2/CTA2", () => ({ CTA2: () => null }));
vi.mock("../components/sections/Features/Features", () => ({ Features: () => null }));
vi.mock("../components/sections/Hero/Hero", () => ({ Hero: () => null }));
// El hero de La Serena es una secuencia atada al scroll (BR-114): lo prueba HeroLaSerena.test.tsx.
vi.mock("../components/sections/HeroLaSerena/HeroLaSerena", () => ({ HeroLaSerena: () => null }));
vi.mock("../components/sections/PromiseSection/PromiseSection", () => ({ PromiseSection: () => null }));
vi.mock("../components/sections/Reviews/Reviews", () => ({ Reviews: () => null }));
vi.mock("../components/sections/SocialProof1/SocialProof1", () => ({ SocialProof1: () => null }));
vi.mock("../components/sections/SocialProofLaSerena/SocialProofLaSerena", () => ({ SocialProofLaSerena: () => null }));
vi.mock("../components/sections/SocialProof2/SocialProof2", () => ({ SocialProof2: () => null }));
vi.mock("@/components/common/BackToTop/BackToTop", () => ({ BackToTop: () => null }));

import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HomePage } from "./HomePage";
import { LaSerenaPage } from "./LaSerenaPage";

// BR-106, BR-133 (RF-SUC-002, RF-SUC-015, RNF-SEO-001): cada portada declara su título, su descripción y los datos
// estructurados de su sucursal; el código de La Serena no viaja con Coquimbo. `/` es la portada de Coquimbo.
const src = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => readFileSync(resolve(src, file), "utf8");

const SCRIPTS = 'script[type="application/ld+json"]';

async function headOf(page: React.ReactElement, title: string) {
  renderWithProviders(<LenisContext value={null}>{page}</LenisContext>);
  await waitFor(() => expect(document.title).toBe(title));
  await waitFor(() => expect(document.querySelectorAll(SCRIPTS).length).toBeGreaterThan(0));
  return { jsonLd: [...document.querySelectorAll(SCRIPTS)].map((script) => script.textContent).join(" ") };
}

describe("portadas (BR-106, BR-133)", () => {
  it("CA-12, CP-SUC-015: `/` usa el título de ROUTES.home y declara solo la sucursal de Coquimbo", async () => {
    const { jsonLd } = await headOf(<HomePage />, ROUTES.home.title);

    expect(jsonLd).toContain("barberia-royce-coquimbo");
    expect(jsonLd).not.toContain("barberia-royce-la-serena");
  });

  it("CA-12: la canonical de `/` es `/` (no `/coquimbo`)", async () => {
    await headOf(<HomePage />, ROUTES.home.title);

    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    expect(canonical?.endsWith("/")).toBe(true);
    expect(canonical).not.toContain("coquimbo");
  });

  it("/la-serena usa su título y declara solo su sucursal", async () => {
    const { jsonLd } = await headOf(<LaSerenaPage />, ROUTES.laSerena.title);

    expect(jsonLd).toContain("barberia-royce-la-serena");
    expect(jsonLd).not.toContain("barberia-royce-coquimbo");
  });

  it("CA-03, HU-SUC-002 CA-07: la portada de La Serena se carga con lazy y ninguna página de Coquimbo la importa", () => {
    // Import dinámico (desde BR-111 pasa por `loadLaSerenaPage`, que también lo adelanta con La Serena guardada) y `lazy`
    expect(read("App.tsx")).toMatch(/import\("\.\/pages\/LaSerenaPage"\)/);
    expect(read("App.tsx")).toMatch(/const LaSerenaPage = lazy\(/);
    expect(read("App.tsx")).not.toMatch(/^import .*LaSerenaPage/m);
    expect(read("pages/HomePage.tsx")).not.toMatch(/HeroLaSerena|LaSerenaPage/);
  });

  it("BR-133: la portada partida ya no es una página (el selector vuelve como modal en BR-134)", () => {
    expect(existsSync(resolve(src, "pages/BranchPickerPage.tsx"))).toBe(false);
  });
});

// HU-SUC-001 CA-13 (decisión del usuario, 2026-11-30): sin elección guardada `/` es la portada de Coquimbo; con La Serena
// guardada, `/` lleva a `/la-serena` antes de pintar la de Coquimbo.
describe("`/` según la sucursal guardada (BR-133)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
  });

  const renderAtRoot = () =>
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={["/"]}>
          <BranchProvider>
            <Routes>
              <Route index element={<HomePage />} />
              <Route path="la-serena" element={<p>portada de La Serena</p>} />
            </Routes>
          </BranchProvider>
        </MemoryRouter>
      </HelmetProvider>,
    );

  it("CA-12: quien nunca eligió ve la portada de Coquimbo en `/`", async () => {
    renderAtRoot();

    await waitFor(() => expect(document.title).toBe(ROUTES.home.title));
    expect(screen.queryByText("portada de La Serena")).toBeNull();
  });

  it("CA-13, CP-SUC-015: quien eligió La Serena pasa directo a `/la-serena`, sin pintar la portada de Coquimbo", () => {
    localStorage.setItem("royce:branch", "la-serena");
    renderAtRoot();

    expect(screen.getByText("portada de La Serena")).toBeInTheDocument();
    expect(document.title).not.toBe(ROUTES.home.title);
  });

  it("CA-13: quien eligió Coquimbo se queda en `/`", async () => {
    localStorage.setItem("royce:branch", "coquimbo");
    renderAtRoot();

    await waitFor(() => expect(document.title).toBe(ROUTES.home.title));
    expect(screen.queryByText("portada de La Serena")).toBeNull();
  });
});
