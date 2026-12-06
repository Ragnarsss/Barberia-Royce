import { afterEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazy, Suspense, type ReactElement } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { renderWithProviders } from "@/test/renderWithProviders";
import { LenisContext } from "@/contexts/lenisContextValue";
import { HERO_COMPLETE_STATE } from "@/components/sections/HeroLaSerena/heroComplete";
import { CurtainOutlet } from "./CurtainOutlet";
import { RouteTransition } from "./RouteTransition";
import { BRANCH_SWITCH_STATE } from "./curtainState";

// BR-018 (HU-EXP-004 CA-43): la cortina tapa el cambio de página y se retira con la página nueva pintada.
// BR-135: el estado vive en <RouteTransition>, así cada render empieza de cero (sin store del módulo).

const curtain = () => document.querySelector('[aria-hidden="true"][data-route-curtain]');

function BranchButton() {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/b", { state: BRANCH_SWITCH_STATE })}>Cambiar sucursal</button>;
}

function Shell() {
  return (
    <>
      <nav>
        <Link to="/a">Ir a A</Link>
        <Link to="/b">Ir a B</Link>
        <Link to="/b" state={HERO_COMPLETE_STATE}>
          Logo a B
        </Link>
        <BranchButton />
      </nav>
      <RouteTransition>
        <main id="main-content" tabIndex={-1}>
          {/* Como RouteErrorBoundary: el Suspense de las páginas está por encima del outlet. */}
          <Suspense fallback={<p>Cargando…</p>}>
            <CurtainOutlet />
          </Suspense>
        </main>
      </RouteTransition>
    </>
  );
}

async function renderSite(pages: Record<string, ReactElement>) {
  return renderWithProviders(
    <LenisContext value={null}>
      <Routes>
        <Route element={<Shell />}>
          {Object.entries(pages).map(([path, element]) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Route>
      </Routes>
    </LenisContext>,
    { route: "/a" },
  );
}

// Margen amplio: cada test espera el ciclo real de la cortina (≥ 1 s) y con la suite completa eso tarda varios segundos.
describe("CurtainOutlet y RouteCurtain (BR-018)", { timeout: 20_000 }, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("criterio 3: en la primera carga no hay cortina", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });

    expect(screen.getByRole("heading", { name: "Página A" })).toBeInTheDocument();
    expect(curtain()).toBeNull();
  });

  it("CA-43: al navegar, la cortina tapa con la página vieja a la vista y se retira con la nueva ya pintada", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });
    // Después del montaje: la primera carga también sube el scroll (BR-135, ScrollToTop dentro de RouteTransition).
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));

    // Mientras tapa: la cortina está y la página vieja sigue; el scroll todavía no se movió.
    expect(curtain()).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Página A" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();

    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });
    expect(screen.getByRole("heading", { name: "Página B" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("criterio 4: al retirarse, el foco queda en el título de la página nueva", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });

    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));

    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });
    expect(screen.getByRole("heading", { name: "Página B" })).toHaveFocus();
  });

  it("criterio 2: con una página que todavía se descarga, la cortina la espera", async () => {
    let resolvePage: () => void = () => {};
    const pending = new Promise<void>((resolve) => (resolvePage = resolve));
    const LazyB = lazy(async () => {
      await pending;
      return { default: () => <h1>Página B</h1> };
    });
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <LazyB /> });

    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(curtain()).not.toBeNull();

    await act(async () => resolvePage());
    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });
    expect(screen.getByRole("heading", { name: "Página B" })).toBeInTheDocument();
  });

  it("CA-43: dura al menos 1 s en total, aunque la página nueva esté lista al instante", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });

    const start = performance.now();
    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 500)));
    expect(curtain()).not.toBeNull();

    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });
    expect(performance.now() - start).toBeGreaterThanOrEqual(950);
  });

  it("una sola vez por ruta: volver a una ruta ya pintada no lleva cortina", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });

    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));
    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });

    // A se pintó en la primera carga y B acaba de pintarse: ir y volver es instantáneo.
    await userEvent.click(screen.getByRole("link", { name: "Ir a A" }));
    expect(screen.getByRole("heading", { name: "Página A" })).toBeInTheDocument();
    expect(curtain()).toBeNull();

    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));
    expect(screen.getByRole("heading", { name: "Página B" })).toBeInTheDocument();
    expect(curtain()).toBeNull();
  });

  it("criterio 3: el cambio de sucursal no lleva esta cortina (ya tiene la suya)", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });

    await userEvent.click(screen.getByRole("button", { name: "Cambiar sucursal" }));

    expect(screen.getByRole("heading", { name: "Página B" })).toBeInTheDocument();
    expect(curtain()).toBeNull();
  });

  it("BR-135: sin cortina (ruta ya vista), el scroll sube al instante", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });
    await userEvent.click(screen.getByRole("link", { name: "Ir a B" }));
    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    await userEvent.click(screen.getByRole("link", { name: "Ir a A" }));

    expect(curtain()).toBeNull();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("BR-135 (BR-128): con el hero completo pedido por el logo, el scroll no vuelve arriba", async () => {
    await renderSite({ "/a": <h1>Página A</h1>, "/b": <h1>Página B</h1> });
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    await userEvent.click(screen.getByRole("link", { name: "Logo a B" }));
    await waitFor(() => expect(curtain()).toBeNull(), { timeout: 3000 });

    expect(screen.getByRole("heading", { name: "Página B" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
