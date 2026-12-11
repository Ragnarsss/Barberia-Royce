import { describe, expect, it } from "vitest";
import { BRANCHES, BRANCH_PATH, DEFAULT_BRANCH, isBranch } from "@/config/branches";
import { branchFromPath, resolveBranch, storedCoverRedirect, swapBranchInPath } from "./resolveBranch";

// BR-103 (ADR-010, RF-SUC-001): la sucursal activa sale del prefijo de la URL, luego de la elección guardada y, si no
// hay ninguna, de Coquimbo. Es lógica pura: se prueba sin React.
describe("branches (BR-103)", () => {
  it("hay dos sucursales y Coquimbo es la de por defecto", () => {
    expect(BRANCHES).toEqual(["coquimbo", "la-serena"]);
    expect(DEFAULT_BRANCH).toBe("coquimbo");
  });

  it("isBranch solo acepta un slug de sucursal", () => {
    expect(isBranch("la-serena")).toBe(true);
    expect(isBranch("coquimbo")).toBe(true);
    expect(isBranch("la-serena-x")).toBe(false);
    expect(isBranch("")).toBe(false);
    expect(isBranch(null)).toBe(false);
    expect(isBranch(undefined)).toBe(false);
  });
});

// BR-133 (ADR-010, enmienda 2026-11-30): la portada de Coquimbo es `/`; solo La Serena lleva prefijo.
describe("branchFromPath (HU-SUC-001 CA-10, CA-12)", () => {
  it.each([
    ["/la-serena", "la-serena"],
    ["/la-serena/", "la-serena"],
    ["/la-serena/algo", "la-serena"],
  ])("%s lleva el prefijo de %s", (pathname, branch) => {
    expect(branchFromPath(pathname)).toBe(branch);
  });

  it.each(["/", "", "/servicios", "/la-serena-x", "/x/la-serena", "/LA-SERENA", "/coquimbo", "/coquimbo/algo"])(
    "%s no lleva prefijo de sucursal (`/coquimbo` redirige a `/`, ya no es una portada)",
    (pathname) => {
      expect(branchFromPath(pathname)).toBeNull();
    },
  );
});

describe("BRANCH_PATH (BR-133, RF-SUC-015)", () => {
  it("la portada de Coquimbo es `/` y la de La Serena `/la-serena`", () => {
    expect(BRANCH_PATH).toEqual({ coquimbo: "/", "la-serena": "/la-serena" });
  });
});

describe("resolveBranch (CP-SUC-001)", () => {
  it("el prefijo de la URL manda aunque haya otra sucursal guardada", () => {
    expect(resolveBranch("/la-serena", "coquimbo")).toEqual({ branch: "la-serena", source: "url" });
  });

  it("sin prefijo usa la elección guardada (CA-03)", () => {
    expect(resolveBranch("/servicios", "la-serena")).toEqual({ branch: "la-serena", source: "stored" });
    expect(resolveBranch("/", "coquimbo")).toEqual({ branch: "coquimbo", source: "stored" });
  });

  it("sin prefijo y sin elección guardada usa Coquimbo (CA-04)", () => {
    expect(resolveBranch("/servicios", null)).toEqual({ branch: "coquimbo", source: "default" });
  });
});

describe("swapBranchInPath (HU-SUC-001 CA-06 actualizada)", () => {
  it("de la portada de Coquimbo (`/`) a la de La Serena", () => {
    expect(swapBranchInPath("/", "la-serena")).toBe("/la-serena");
  });

  it("de la portada de La Serena a la de Coquimbo (`/`)", () => {
    expect(swapBranchInPath("/la-serena", "coquimbo")).toBe("/");
    expect(swapBranchInPath("/la-serena/", "coquimbo")).toBe("/");
  });

  it("elegir la sucursal de la portada en la que ya se está no cambia la ruta", () => {
    expect(swapBranchInPath("/", "coquimbo")).toBe("/");
    expect(swapBranchInPath("/la-serena", "la-serena")).toBe("/la-serena");
  });

  it("una página común no se toca: cambia el tema, no la URL (CA-05)", () => {
    expect(swapBranchInPath("/servicios", "la-serena")).toBe("/servicios");
    expect(swapBranchInPath("/servicios", "coquimbo")).toBe("/servicios");
  });
});

// BR-111 punto 3 (HU-SUC-001 CA-13): quien guardó La Serena y entra a `/` termina en `/la-serena`. La app lo sabe apenas
// arranca, así que puede pedir el código de esa portada sin esperar a que `HomePage` redirija.
describe("storedCoverRedirect (BR-111 punto 3)", () => {
  it("en `/` con La Serena guardada, la portada a la que se va es `/la-serena`", () => {
    expect(storedCoverRedirect("/", "la-serena")).toBe(BRANCH_PATH["la-serena"]);
  });

  it("en `/` con Coquimbo guardado o sin elección, se queda en `/`: no hay nada que adelantar", () => {
    // Triangulación: tres entradas, ninguna redirige
    expect(storedCoverRedirect("/", "coquimbo")).toBeNull();
    expect(storedCoverRedirect("/", null)).toBeNull();
  });

  it("fuera de `/` no redirige nada: `/servicios` solo cambia el tema y `/la-serena` ya es la portada", () => {
    expect(storedCoverRedirect("/servicios", "la-serena")).toBeNull();
    expect(storedCoverRedirect("/la-serena", "la-serena")).toBeNull();
    expect(storedCoverRedirect("/la-serena", "coquimbo")).toBeNull();
  });
});
