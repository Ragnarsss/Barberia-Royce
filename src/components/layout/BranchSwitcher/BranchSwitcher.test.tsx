import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { BranchProvider } from "@/branch/BranchProvider";
import { LenisContext } from "@/contexts/lenisContextValue";
import { BranchSwitcher } from "./BranchSwitcher";

// BR-134 (HU-SUC-001 CA-14, CA-05, CA-06, CP-SUC-016): un botón con la sucursal activa que abre el selector en un
// diálogo modal. jsdom no tiene View Transitions: el cambio de sucursal es directo.
function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

const renderAt = (route: string, props: Parameters<typeof BranchSwitcher>[0] = {}) =>
  render(
    <LenisContext value={null}>
      <MemoryRouter initialEntries={[route]}>
        <BranchProvider>
          <BranchSwitcher {...props} />
          <Where />
        </BranchProvider>
      </MemoryRouter>
    </LenisContext>,
  );

const trigger = () => screen.getByRole("button", { name: /^Sucursal:/ });
const dialog = () => screen.getByRole("dialog", { name: "Elige tu sucursal" });
const half = (name: string) => within(dialog()).getByRole("button", { name });
const open = () => {
  trigger().focus();
  fireEvent.click(trigger());
};

describe("BranchSwitcher (BR-134)", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.branch;
    document.documentElement.style.overflow = "";
  });

  it("CA-14: el botón dice la sucursal activa y se anuncia como uno que abre un diálogo", () => {
    renderAt("/servicios");

    expect(trigger()).toHaveAccessibleName("Sucursal: Coquimbo");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("CA-14: en La Serena dice La Serena", () => {
    // Triangulación: otra sucursal, otro nombre
    renderAt("/la-serena");

    expect(trigger()).toHaveAccessibleName("Sucursal: La Serena");
  });

  it.each(["/", "/la-serena", "/servicios"])("CA-14: al cargar %s no se abre ningún diálogo", (route) => {
    renderAt(route);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("CA-14, CP-SUC-016: tocar el botón abre el diálogo con las dos sucursales y la activa marcada", () => {
    renderAt("/servicios");

    open();

    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(half("Coquimbo")).toHaveAttribute("aria-current", "true");
    expect(half("La Serena")).not.toHaveAttribute("aria-current");
  });

  it("CA-05: en una página común, elegir la otra cierra el diálogo y cambia el tema sin cambiar la URL", async () => {
    renderAt("/servicios");
    open();

    await act(async () => half("La Serena").click());

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.documentElement.dataset.branch).toBe("la-serena");
    expect(localStorage.getItem("royce:branch")).toBe("la-serena");
    expect(screen.getByTestId("where")).toHaveTextContent("/servicios");
  });

  it("CA-06, BR-133: en / elegir La Serena navega a /la-serena, y desde ahí elegir Coquimbo vuelve a /", async () => {
    renderAt("/");

    open();
    await act(async () => half("La Serena").click());
    expect(screen.getByTestId("where")).toHaveTextContent("/la-serena");

    open();
    await act(async () => half("Coquimbo").click());
    expect(screen.getByTestId("where")).toHaveTextContent(/^\/$/);
    expect(localStorage.getItem("royce:branch")).toBe("coquimbo");
  });

  it("elegir la sucursal activa solo cierra el diálogo", async () => {
    renderAt("/servicios");
    open();

    await act(async () => half("Coquimbo").click());

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("where")).toHaveTextContent("/servicios");
    expect(trigger()).toHaveAccessibleName("Sucursal: Coquimbo");
  });

  it.each([
    ["el botón de cerrar", () => fireEvent.click(within(dialog()).getByRole("button", { name: "Cerrar" }))],
    // Escape en un <dialog> modal llega como el evento `cancel`
    ["Escape", () => fireEvent(dialog(), new Event("cancel", { cancelable: true }))],
    // Un clic en el fondo tiene como destino el propio <dialog>; uno en su contenido, un descendiente
    ["un clic en el fondo", () => fireEvent.click(dialog())],
  ])("CA-14: %s lo cierra y el foco vuelve al botón", (_name, close) => {
    renderAt("/servicios");
    open();

    close();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("un clic dentro del contenido no lo cierra", () => {
    renderAt("/servicios");
    open();

    fireEvent.click(within(dialog()).getByRole("heading", { name: "Elige tu sucursal" }));

    expect(dialog()).toBeInTheDocument();
  });

  it("CA-14: mientras está abierto la página no se desplaza (Lenis detenido), y al cerrar vuelve", () => {
    const lenis = { stop: vi.fn(), start: vi.fn() };
    render(
      <LenisContext value={lenis as never}>
        <MemoryRouter>
          <BranchProvider>
            <BranchSwitcher />
          </BranchProvider>
        </MemoryRouter>
      </LenisContext>,
    );

    open();
    expect(lenis.stop).toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe("hidden");

    fireEvent.click(within(dialog()).getByRole("button", { name: "Cerrar" }));
    expect(lenis.start).toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("avisa a quien lo contiene cuando se elige (el menú móvil se cierra), pero no al cancelar", async () => {
    const onSelect = vi.fn();
    renderAt("/servicios", { onSelect });

    open();
    fireEvent.click(within(dialog()).getByRole("button", { name: "Cerrar" }));
    expect(onSelect).not.toHaveBeenCalled();

    open();
    await act(async () => half("La Serena").click());
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
