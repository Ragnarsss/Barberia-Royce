import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/constants";
import { snapshot } from "@/content/snapshot";
import { PRERENDER_PLACEHOLDER } from "./routeHead";
import { injectHead, keepRoutePreloads, prerenderPages } from "./prerenderPages";

// BR-140 (RNF-SEO-003): el build escribe un HTML por ruta con su <head>. La lógica vive aquí, como función pura, y el
// plugin de Vite solo la llama: así se prueba sin construir el sitio.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const content = { business: snapshot.business, locations: snapshot.locations, faq: snapshot.faq, services: snapshot.services };
const BASE = `<!doctype html><html><head><meta charset="UTF-8" />${PRERENDER_PLACEHOLDER}<link rel="icon" href="/favicon.svg" /></head><body><div id="root"></div></body></html>`;
const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length;

describe("injectHead", () => {
  it("reemplaza el marcador por las etiquetas y deja el resto del HTML como estaba", () => {
    const html = injectHead(BASE, "<title>Hola</title>");

    expect(html).toContain("<title>Hola</title>");
    expect(html).not.toContain(PRERENDER_PLACEHOLDER);
    expect(html).toContain('<div id="root"></div>');
    expect(html).toContain('<link rel="icon" href="/favicon.svg" />');
  });

  it("falla con un mensaje claro si el HTML no tiene el marcador: sin él, ninguna ruta tendría metadatos propios", () => {
    expect(() => injectHead("<html><head></head></html>", "<title>x</title>")).toThrow(/prerender:head/);
  });

  it("no interpreta los `$` de las etiquetas como patrones de reemplazo (un texto con «$15.000» queda intacto)", () => {
    expect(injectHead(BASE, "<title>Corte desde $&amp; $1 $15.000</title>")).toContain("<title>Corte desde $&amp; $1 $15.000</title>");
  });
});

describe("keepRoutePreloads (BR-111 punto 1: cada ruta precarga solo su propia imagen)", () => {
  // Como en index.html: una precarga en varias líneas, otra en una, una para otra ruta y una común sin marca.
  const HOME_MOBILE = `<link\n      rel="preload"\n      as="image"\n      data-route-preload="home"\n      imagesrcset="/hero_780w.webp 780w"\n    />`;
  const HOME_DESKTOP = `<link rel="preload" as="image" data-route-preload="home" imagesrcset="/hero_842w.webp 842w" />`;
  const LA_SERENA = `<link rel="preload" as="image" data-route-preload="laSerena" href="/branch_la_serena_874w.webp" />`;
  const FONT = `<link rel="preload" as="font" href="/montserrat.woff2" crossorigin />`;
  const HTML = `<head>\n    ${HOME_MOBILE}\n    ${HOME_DESKTOP}\n    ${LA_SERENA}\n    ${FONT}\n</head>`;

  it("la portada de Coquimbo conserva sus dos precargas y pierde la de La Serena", () => {
    const html = keepRoutePreloads(HTML, "home");

    expect(html).toContain(HOME_MOBILE);
    expect(html).toContain(HOME_DESKTOP);
    expect(html).not.toContain("branch_la_serena_874w");
  });

  it("la portada de La Serena conserva la suya y no baja el hero de Coquimbo", () => {
    // Triangulación: otra ruta, otro resultado
    const html = keepRoutePreloads(HTML, "laSerena");

    expect(html).toContain(LA_SERENA);
    expect(html).not.toContain("hero_780w");
    expect(html).not.toContain("hero_842w");
  });

  it("una página común y la 404 no precargan ninguna portada, y lo que no lleva marca queda en todas", () => {
    for (const route of ["services", "notFound"] as const) {
      const html = keepRoutePreloads(HTML, route);
      expect(html, route).not.toContain("data-route-preload");
      expect(html, route).toContain(FONT);
    }
  });

  it("una marca con una ruta que no existe hace fallar el build, en vez de quedar sin precarga en silencio", () => {
    expect(() => keepRoutePreloads(`<link rel="preload" data-route-preload="hom" href="/x.webp" />`, "home")).toThrow(/«hom»/);
  });
});

describe("prerenderPages", () => {
  const pages = prerenderPages({ html: BASE, content, analytics: false });
  const byFile = (fileName: string) => pages.find((page) => page.fileName === fileName);

  it("CA-1: escribe un archivo por ruta: la portada en index.html y las demás con su nombre, sin barra", () => {
    expect(pages.map((page) => page.fileName).sort()).toEqual(
      [
        "404.html",
        "index.html",
        "la-serena.html",
        "nosotros.html",
        "equipo.html",
        "productos.html",
        "servicios.html",
        "ubicacion.html",
        "preguntas-frecuentes.html",
      ].sort(),
    );
  });

  it("no repite ningún archivo", () => {
    const names = pages.map((page) => page.fileName);
    expect(new Set(names).size).toBe(names.length);
  });

  it("CA-1: cada archivo lleva el título y el canonical de su ruta, no los de otra", () => {
    // Triangulación: dos rutas distintas.
    expect(byFile("servicios.html")?.html).toContain(`<title data-prerendered>${ROUTES.services.title}</title>`);
    expect(byFile("servicios.html")?.html).toContain(`href="${SITE.domain}/servicios"`);
    expect(byFile("la-serena.html")?.html).toContain(`<title data-prerendered>${ROUTES.laSerena.title}</title>`);
    expect(byFile("la-serena.html")?.html).toContain(`href="${SITE.domain}/la-serena"`);
    expect(byFile("index.html")?.html).toContain(`href="${SITE.domain}/"`);
  });

  it("CA-3: cada archivo tiene un solo título, una sola description y, salvo el 404, un solo canonical", () => {
    for (const { fileName, html } of pages) {
      expect(count(html, /<title\b/g), fileName).toBe(1);
      expect(count(html, /name="description"/g), fileName).toBe(1);
      expect(count(html, /rel="canonical"/g), fileName).toBe(fileName === "404.html" ? 0 : 1);
      expect(html, fileName).not.toContain(PRERENDER_PLACEHOLDER);
    }
  });

  it("CA-4: la FAQ lleva su FAQPage y la portada de La Serena solo su HairSalon", () => {
    expect(byFile("preguntas-frecuentes.html")?.html).toContain('"@type":"FAQPage"');
    expect(byFile("la-serena.html")?.html).toContain('"@type":"HairSalon"');
    expect(byFile("la-serena.html")?.html).not.toContain('"@type":"FAQPage"');
    expect(byFile("equipo.html")?.html).not.toContain("application/ld+json");
  });

  it("BR-111 punto 1: cada HTML se queda solo con las precargas de su ruta", () => {
    const html = BASE.replace(
      PRERENDER_PLACEHOLDER,
      `${PRERENDER_PLACEHOLDER}<link rel="preload" data-route-preload="home" href="/hero.webp" /><link rel="preload" data-route-preload="laSerena" href="/serena.webp" />`,
    );
    const built = prerenderPages({ html, content, analytics: false });
    const of = (fileName: string) => built.find((page) => page.fileName === fileName)?.html ?? "";

    expect(of("index.html")).toContain("/hero.webp");
    expect(of("index.html")).not.toContain("/serena.webp");
    expect(of("la-serena.html")).toContain("/serena.webp");
    expect(of("la-serena.html")).not.toContain("/hero.webp");
    expect(of("servicios.html")).not.toContain("data-route-preload");
    expect(of("404.html")).not.toContain("data-route-preload");
  });

  it("BR-111 punto 6: el catálogo va en el HTML de /servicios y en ningún otro", () => {
    expect(byFile("servicios.html")?.html).toContain('"@type":"ItemList"');
    expect(byFile("index.html")?.html).not.toContain('"@type":"ItemList"');
    expect(byFile("la-serena.html")?.html).not.toContain('"@type":"ItemList"');
  });

  it("el 404 va con noindex y sin canonical, para que no se indexe una dirección que no existe", () => {
    const html = byFile("404.html")?.html ?? "";
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).not.toContain('rel="canonical"');
  });

  it("sin analítica no hay /privacidad (la ruta no existe en la app) y con analítica sí, con noindex", () => {
    expect(byFile("privacidad.html")).toBeUndefined();

    const withAnalytics = prerenderPages({ html: BASE, content, analytics: true }).find((page) => page.fileName === "privacidad.html");
    expect(withAnalytics?.html).toContain('content="noindex, follow"');
  });

  it("CP-SEO-003: cada URL del sitemap tiene su archivo", () => {
    const urls = [...readFileSync(resolve(root, "public/sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const fileNames = new Set(pages.map((page) => page.fileName));
    for (const url of urls) {
      const path = url.slice(SITE.domain.length);
      expect(fileNames.has(path === "/" ? "index.html" : `${path.slice(1)}.html`), url).toBe(true);
    }
  });
});
