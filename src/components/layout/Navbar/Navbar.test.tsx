import { describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/renderWithProviders";
import { LenisContext } from "@/contexts/lenisContextValue";
import { SITE } from "@/config/constants";
import { BranchContext } from "@/branch/BranchContext";
import type { BranchSource } from "@/branch/resolveBranch";
import type { Branch } from "@/config/branches";
import { Navbar } from "./Navbar";

const renderNavbar = () =>
  renderWithProviders(
    <LenisContext value={null}>
      <Navbar />
    </LenisContext>,
  );

// El menú que controla el botón de la hamburguesa (aria-controls)
const getMobileMenu = () => {
  const button = screen.getByRole("button", { name: /menú/i });
  return document.getElementById(button.getAttribute("aria-controls") ?? "");
};

describe("Navbar: menú móvil (BR-085, RNF-A11Y-002)", () => {
  it("cerrado, el menú es inerte: sus enlaces no reciben foco ni los lee un lector de pantalla", () => {
    renderNavbar();

    expect(getMobileMenu()).toHaveAttribute("inert");
  });

  it("abierto deja de ser inerte, y al cerrarlo de nuevo vuelve a serlo", () => {
    renderNavbar();
    const button = screen.getByRole("button", { name: "Abrir menú" });

    fireEvent.click(button);
    expect(getMobileMenu()).not.toHaveAttribute("inert");

    fireEvent.click(screen.getByRole("button", { name: "Cerrar menú" }));
    expect(getMobileMenu()).toHaveAttribute("inert");
  });

  it("el menú no declara role=menu: sus enlaces no son menuitem y un lector de pantalla lo leería vacío", () => {
    renderNavbar();

    expect(getMobileMenu()).not.toHaveAttribute("role", "menu");
  });

  it("el nombre accesible del logo (SVG) sale de SITE.name (RNF-DATOS-001, BR-115)", () => {
    renderNavbar();

    expect(screen.getByRole("img", { name: SITE.name })).toBeInTheDocument();
  });
});

describe("Navbar: control de sucursal (BR-134, HU-SUC-001 CA-14)", () => {
  it("lo trae dos veces, en la barra y en el menú móvil, y solo uno se muestra según el ancho", () => {
    renderNavbar();

    expect(screen.getAllByRole("button", { name: /^Sucursal:/, hidden: true })).toHaveLength(2);
  });

  it("ninguno abre el selector al cargar", () => {
    renderNavbar();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Navbar: el menú móvil tras elegir sucursal (BR-105, BR-134)", () => {
  it("se cierra al elegir una sucursal desde él", () => {
    renderNavbar();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    expect(getMobileMenu()).not.toHaveAttribute("inert");

    fireEvent.click(getMobileMenu()!.querySelector('[aria-haspopup="dialog"]')!);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "La Serena" }));

    expect(getMobileMenu()).toHaveAttribute("inert");
  });

  // El botón que abrió el diálogo queda dentro del menú, ya inerte: el foco no puede volver a él y se perdería en
  // <body> (WCAG 2.4.3). Va al botón de la hamburguesa, que sigue a la vista.
  it.each(["La Serena", "Coquimbo"])("al elegir %s, el foco vuelve al botón del menú, no se pierde", (name) => {
    renderNavbar();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    fireEvent.click(getMobileMenu()!.querySelector('[aria-haspopup="dialog"]')!);

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name }));

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Abrir menú" }));
  });
});

describe("Navbar: adónde lleva el logo (BR-128, HU-SUC-002 CA-16)", () => {
  const renderWithBranch = (branch: Branch, source: BranchSource) =>
    renderWithProviders(
      <BranchContext value={{ branch, source, setBranch: () => {} }}>
        <LenisContext value={null}>
          <Navbar />
        </LenisContext>
      </BranchContext>,
    );
  const logoHref = () => screen.getByRole("link", { name: "Ir a la página de inicio" }).getAttribute("href");

  it("con La Serena elegida, a su portada (sin pasar por la redirección de /)", () => {
    renderWithBranch("la-serena", "stored");
    expect(logoHref()).toBe("/la-serena");
  });

  it("con Coquimbo elegida, a su portada, que desde BR-133 es /", () => {
    renderWithBranch("coquimbo", "url");
    expect(logoHref()).toBe("/");
  });

  it("sin sucursal elegida, a /, la portada de Coquimbo", () => {
    renderWithBranch("coquimbo", "default");
    expect(logoHref()).toBe("/");
  });
});
