import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { routeCurtain } from "@/config/animations.config";
import { RouteCurtain } from "./RouteCurtain";
import { NEON_SIGN_PATHS, NEON_SIGN_VIEWBOX } from "./neonSign";

const noop = () => {};

// BR-018, decisión del usuario (2026-11-28): la cortina que cruzaba la pantalla mareaba y solo mostraba una tijera.
// Ahora es el letrero de neón sobre la pared de ladrillo y aparece con un fundido, sin desplazarse.
const source = readFileSync(resolve(__dirname, "../assets/brand/neon-name.svg"), "utf8");
const css = readFileSync(resolve(__dirname, "RouteCurtain.module.css"), "utf8");

describe("RouteCurtain (BR-018)", () => {
  it("no marea: sus estados solo cambian la opacidad, nada se desplaza ni se inclina", () => {
    for (const [name, state] of Object.entries(routeCurtain)) {
      expect(Object.keys(state as object), name).toEqual(["opacity"]);
    }
  });

  it("muestra el letrero real: todos los tubos de src/assets/brand/neon-name.svg, con su página", () => {
    const tubes = [...source.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, " ").trim());

    expect(NEON_SIGN_PATHS).toEqual(tubes);
    expect(NEON_SIGN_VIEWBOX).toMatch(/^[\d.]+ [\d.]+ [\d.]+ [\d.]+$/);
  });

  it("CA-43: mientras hay transición dibuja el letrero (halo y tubo) y es decorativa", () => {
    const { container, rerender } = render(<RouteCurtain show={false} onCovered={noop} onHidden={noop} />);
    expect(container.firstChild).toBeNull();

    rerender(<RouteCurtain show onCovered={noop} onHidden={noop} />);

    const curtain = container.querySelector("[data-route-curtain]");
    expect(curtain).toHaveAttribute("aria-hidden", "true");
    expect(curtain?.querySelectorAll("path")).toHaveLength(NEON_SIGN_PATHS.length * 2);
  });

  it("BR-135: avisa al terminar de tapar y, al quitar `show`, se desvanece y avisa al irse", async () => {
    const onCovered = vi.fn();
    const onHidden = vi.fn();
    const { container, rerender } = render(<RouteCurtain show onCovered={onCovered} onHidden={onHidden} />);

    await waitFor(() => expect(onCovered).toHaveBeenCalledTimes(1));
    expect(onHidden).not.toHaveBeenCalled();

    rerender(<RouteCurtain show={false} onCovered={onCovered} onHidden={onHidden} />);

    await waitFor(() => expect(onHidden).toHaveBeenCalledTimes(1));
    expect(container.querySelector("[data-route-curtain]")).toBeNull();
    expect(onCovered).toHaveBeenCalledTimes(1);
  });

  it("la pared es CSS, con los colores de cada sucursal y sin descargar nada", () => {
    expect(css).toMatch(/repeating-linear-gradient/);
    expect(css).toMatch(/var\(--color-wall-brick\)/);
    expect(css).toMatch(/var\(--color-curtain-glow\)/);
    expect(css).not.toMatch(/url\(|#[0-9a-f]{3,6}\b/i);
  });

  it("La Serena: tablones de madera con cuatro cañas de bambú en vez de ladrillo", () => {
    const wall = css.match(/:global\(\[data-branch="la-serena"\]\) \.curtain::before\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(wall).toContain("var(--color-leaf)");
    expect(wall).toContain("var(--color-leaf-deep)");
    expect(wall.match(/var\(--color-leaf\) 38%/g)).toHaveLength(4);
    expect(wall).toMatch(/repeating-linear-gradient\(90deg/);
    expect(wall).not.toMatch(/conic-gradient/);
  });

  it("el letrero está quieto: sin animaciones de parpadeo (se ve en cada navegación)", () => {
    expect(css).not.toMatch(/animation|@keyframes/);
  });
});
