import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { BRANCH_STORAGE_KEY } from "@/config/branches";
import { BranchProvider } from "./BranchProvider";
import { useBranch } from "./useBranch";

// BR-103 (RF-SUC-001, HU-SUC-001 CA-02 .. CA-06, CA-09): el provider resuelve la sucursal, la deja en <html> y cambia de
// sucursal navegando (portada con prefijo) o solo guardando la elección (página común).
function Probe() {
  const { branch, source, setBranch } = useBranch();
  const { pathname } = useLocation();
  return (
    <div>
      <p data-testid="state">{`${branch}|${source}|${pathname}`}</p>
      <button onClick={() => setBranch("la-serena")}>a-la-serena</button>
      <button onClick={() => setBranch("coquimbo")}>a-coquimbo</button>
    </div>
  );
}

const renderAt = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <BranchProvider>
        <Probe />
      </BranchProvider>
    </MemoryRouter>,
  );
const state = () => screen.getByTestId("state").textContent;
const click = (name: string) => act(() => screen.getByRole("button", { name }).click());

describe("BranchProvider (BR-103)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
  });

  it("sin prefijo ni elección guardada, la sucursal es Coquimbo y queda en <html data-branch> (CA-04)", () => {
    renderAt("/servicios");

    expect(state()).toBe("coquimbo|default|/servicios");
    expect(document.documentElement.dataset.branch).toBe("coquimbo");
  });

  it("sin prefijo usa la elección guardada (CA-03)", () => {
    localStorage.setItem(BRANCH_STORAGE_KEY, "la-serena");

    renderAt("/servicios");

    expect(state()).toBe("la-serena|stored|/servicios");
    expect(document.documentElement.dataset.branch).toBe("la-serena");
  });

  it("el prefijo de la URL manda sobre lo guardado y pasa a ser lo guardado (CA-02)", () => {
    localStorage.setItem(BRANCH_STORAGE_KEY, "coquimbo");

    renderAt("/la-serena");

    expect(state()).toBe("la-serena|url|/la-serena");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBe("la-serena");
  });

  it("en una página común, cambiar de sucursal no navega y guarda la elección (CA-05)", () => {
    renderAt("/servicios");

    click("a-la-serena");

    expect(state()).toBe("la-serena|stored|/servicios");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBe("la-serena");
    expect(document.documentElement.dataset.branch).toBe("la-serena");
  });

  it("BR-133, CA-06: en `/` (la portada de Coquimbo), elegir La Serena navega a `/la-serena`", () => {
    renderAt("/");

    click("a-la-serena");

    expect(state()).toBe("la-serena|url|/la-serena");
    expect(document.documentElement.dataset.branch).toBe("la-serena");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBe("la-serena");
  });

  it("BR-133, CA-06, CP-SUC-015: en `/la-serena`, elegir Coquimbo guarda Coquimbo y navega a `/`", () => {
    renderAt("/la-serena");

    click("a-coquimbo");

    // Guardada: si no, `/` devolvería al visitante a `/la-serena`.
    expect(state()).toBe("coquimbo|stored|/");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBe("coquimbo");
    expect(document.documentElement.dataset.branch).toBe("coquimbo");
  });

  it("BR-133: ir y volver entre las dos portadas deja siempre la última elección", () => {
    renderAt("/");

    click("a-la-serena");
    click("a-coquimbo");
    click("a-la-serena");
    click("a-coquimbo");

    expect(state()).toBe("coquimbo|stored|/");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBe("coquimbo");
  });

  it("BR-133, CA-13: en `/` con La Serena guardada, la sucursal activa es La Serena (la página lleva a su portada)", () => {
    localStorage.setItem(BRANCH_STORAGE_KEY, "la-serena");

    renderAt("/");

    expect(state()).toBe("la-serena|stored|/");
    expect(document.documentElement.dataset.branch).toBe("la-serena");
  });

  it("BR-133: `/coquimbo` ya no es una portada con prefijo (el servidor la redirige a `/`)", () => {
    renderAt("/coquimbo");

    expect(state()).toBe("coquimbo|default|/coquimbo");
    expect(localStorage.getItem(BRANCH_STORAGE_KEY)).toBeNull();
  });

  it("elegir la sucursal que ya está activa no cambia nada", () => {
    renderAt("/");

    click("a-coquimbo");

    expect(state()).toBe("coquimbo|default|/");
  });
});

describe("BranchProvider: color de la barra del navegador (BR-104)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
    document.head.querySelector('meta[name="theme-color"]')?.remove();
  });

  const addMeta = () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#000000";
    document.head.append(meta);
    return meta;
  };

  it("deja en el meta theme-color el fondo de la sucursal activa", () => {
    const meta = addMeta();

    renderAt("/la-serena");

    expect(meta.content).toBe("#f7f3ec");
  });

  it("lo cambia al cambiar de sucursal", () => {
    const meta = addMeta();
    renderAt("/servicios");
    expect(meta.content).toBe("#1a1a1a");

    click("a-la-serena");

    expect(meta.content).toBe("#f7f3ec");
  });

  it("si la página no tiene el meta, no falla", () => {
    expect(() => renderAt("/la-serena")).not.toThrow();
  });
});

describe("BranchProvider con View Transitions (BR-105)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
    vi.unstubAllGlobals();
  });

  it("el cambio corre dentro de la transición y su promesa se resuelve cuando la sucursal nueva ya está en <html>", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    let done: Promise<void> | undefined;
    let themeWhenDone: string | undefined;
    (document as unknown as { startViewTransition: (update: () => Promise<void>) => void }).startViewTransition = (update) => {
      done = update().then(() => {
        themeWhenDone = document.documentElement.dataset.branch;
      });
    };
    renderAt("/servicios");

    await act(async () => {
      screen.getByRole("button", { name: "a-la-serena" }).click();
      await done;
    });

    expect(themeWhenDone).toBe("la-serena");
    expect(state()).toBe("la-serena|stored|/servicios");
  });
});
