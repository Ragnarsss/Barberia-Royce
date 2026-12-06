import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "@/test/renderWithProviders";
import { LenisContext } from "@/contexts/lenisContextValue";
import { Layout } from "./Layout";

// BR-106, BR-133: `/` ya no es la portada para elegir sucursal sino la de Coquimbo: lleva la barra, como todas las páginas.
const renderAt = (route: string) =>
  renderWithProviders(
    <LenisContext value={null}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<p>selector</p>} />
          <Route path="servicios" element={<p>servicios</p>} />
        </Route>
      </Routes>
    </LenisContext>,
    { route },
  );

describe("Layout (BR-106)", () => {
  it("BR-133: en `/` hay barra de navegación (con el control para cambiar de sucursal)", () => {
    renderAt("/");

    expect(screen.getByText("selector")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
  });

  it("en las demás páginas también", () => {
    renderAt("/servicios");

    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
  });
});
