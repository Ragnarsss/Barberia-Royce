import { describe, expect, it } from "vitest";
import { BRANCH_PATH } from "./branches";
import { ROUTES, getFooterRoutes, getNavRoutes } from "./routes";

const routes = Object.values(ROUTES);

describe("ROUTES (RF-SEO-001, RF-NAV-001)", () => {
  it("cada ruta tiene un path absoluto y único", () => {
    const paths = routes.map((route) => route.path);

    expect(paths.every((path) => path.startsWith("/"))).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("CP-SEO-001: título y descripción presentes y distintos entre rutas", () => {
    const titles = routes.map((route) => route.title);
    const descriptions = routes.map((route) => route.description);

    expect(titles.every((title) => title.trim().length > 0)).toBe(true);
    expect(descriptions.every((description) => description.trim().length > 0)).toBe(true);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it.each(["location", "about"] as const)(
    "BR-111 punto 4: %s es de las dos sucursales, así que su título y su descripción no nombran solo una",
    (key) => {
      const { title, description } = ROUTES[key];
      for (const text of [title, description]) {
        const coquimbo = text.includes("Coquimbo");
        const laSerena = text.includes("La Serena");
        expect(coquimbo, `«${text}»`).toBe(laSerena);
      }
      // Y, entre las dos, sí dicen dónde está la barbería
      expect(`${title} ${description}`).toContain("La Serena");
    },
  );

  it("navbar y footer se arman solo con las rutas marcadas para cada uno", () => {
    expect(getNavRoutes()).toEqual(routes.filter((route) => route.showInNav));
    expect(getFooterRoutes()).toEqual(routes.filter((route) => route.showInFooter && !route.requiresAnalytics));
    expect(getNavRoutes().some((route) => route.path === "/")).toBe(false);
  });
});

// BR-133 (HU-SUC-001 CA-12, RF-SUC-015): `/` es la portada de Coquimbo; `/coquimbo` ya no es una ruta.
describe("portadas por sucursal (BR-106, BR-133, RF-SUC-002, RF-SUC-015)", () => {
  it("CA-12, CP-SUC-015: `/` es la portada de Coquimbo, con su título y su descripción", () => {
    expect(ROUTES.home.path).toBe(BRANCH_PATH.coquimbo);
    expect(ROUTES.home.title).toContain("Coquimbo");
    expect(ROUTES.home.title).not.toContain("La Serena");
    expect(ROUTES.home.description).toContain("Coquimbo");
    expect(ROUTES.home.description).not.toContain("La Serena");
  });

  it("CP-SUC-015: no hay una ruta `/coquimbo`: el servidor la redirige a `/`", () => {
    expect(ROUTES).not.toHaveProperty("coquimbo");
    expect(routes.some((route) => route.path === "/coquimbo")).toBe(false);
  });

  it("la portada de La Serena vive en su prefijo, nombra su sucursal y no la otra", () => {
    expect(ROUTES.laSerena.path).toBe(BRANCH_PATH["la-serena"]);
    expect(ROUTES.laSerena.title).toContain("La Serena");
    expect(ROUTES.laSerena.title).not.toContain("Coquimbo");
    expect(ROUTES.laSerena.description).toContain("La Serena");
  });

  it("las portadas son indexables; solo `/` va en el footer (con el nombre INICIO) y ninguna en el menú", () => {
    for (const key of ["home", "laSerena"] as const) {
      expect(ROUTES[key].indexable).not.toBe(false);
      expect(ROUTES[key].showInNav).toBe(false);
    }
    expect(ROUTES.home.showInFooter).toBe(true);
    expect(ROUTES.laSerena.showInFooter).toBe(false);
  });
});
