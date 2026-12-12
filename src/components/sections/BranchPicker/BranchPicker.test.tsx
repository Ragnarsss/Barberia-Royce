import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BranchPicker } from "./BranchPicker";

// BR-106 y BR-134 (HU-SUC-001 CA-14, CP-SUC-016): dos mitades, una por sucursal, con la activa marcada.
const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "BranchPicker.module.css"), "utf8");
const half = (name: string) => screen.getByRole("button", { name });

describe("BranchPicker (BR-106, BR-134)", () => {
  it.each([
    ["coquimbo", "Coquimbo", "La Serena"],
    ["la-serena", "La Serena", "Coquimbo"],
  ] as const)("con %s activa, solo su mitad lleva aria-current", (current, active, other) => {
    render(<BranchPicker current={current} onSelect={() => {}} />);

    expect(half(active)).toHaveAttribute("aria-current", "true");
    expect(half(other)).not.toHaveAttribute("aria-current");
  });

  it("tocar una mitad avisa cuál sucursal se eligió", () => {
    const onSelect = vi.fn();
    render(<BranchPicker current="coquimbo" onSelect={onSelect} />);

    fireEvent.click(half("La Serena"));
    fireEvent.click(half("Coquimbo"));

    expect(onSelect.mock.calls).toEqual([["la-serena"], ["coquimbo"]]);
  });

  it("cada mitad dice solo el nombre de la sucursal, y no mete encabezados dentro de un botón", () => {
    render(<BranchPicker current="coquimbo" onSelect={() => {}} />);

    expect(half("Coquimbo")).toHaveTextContent(/^Coquimbo$/);
    expect(half("La Serena")).toHaveTextContent(/^La Serena$/);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("cada foto es decorativa, con tamaño, dos anchos y su `sizes` (BR-111 punto 6)", () => {
    const { container } = render(<BranchPicker current="coquimbo" onSelect={() => {}} />);

    const photos = container.querySelectorAll("img");
    expect(photos).toHaveLength(2);
    photos.forEach((photo) => {
      expect(photo).toHaveAttribute("alt", "");
      expect(photo).toHaveAttribute("width");
      expect(photo).toHaveAttribute("height");
      const source = photo.closest("picture")?.querySelector("source");
      expect(source?.getAttribute("srcset")?.split(",")).toHaveLength(2);
      expect(source).toHaveAttribute("sizes");
    });
    container.querySelectorAll("svg").forEach((svg) => expect(svg).toHaveAttribute("aria-hidden", "true"));
  });

  it("las fotos van en escala de grises salvo la activa, la del cursor o la del foco", () => {
    expect(css).toMatch(/\.photo\s*\{[^}]*filter:\s*grayscale\(1\)/);
    expect(css).toMatch(/\.half:hover \.photo,\s*\.half:focus-visible \.photo,\s*\.half\[aria-current="true"\] \.photo\s*\{[^}]*filter:\s*none/);
  });
});
