import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/constants";
import { snapshot } from "@/content/snapshot";
import { PRERENDER_PLACEHOLDER } from "./routeHead";
import { injectHead, prerenderPages } from "./prerenderPages";

// BR-140 (RNF-SEO-003): el build escribe un HTML por ruta con su <head>. La lógica vive aquí, como función pura, y el
// plugin de Vite solo la llama: así se prueba sin construir el sitio.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const content = { business: snapshot.business, locations: snapshot.locations, faq: snapshot.faq };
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
    expect(byFile("servicios.html")?.html).not.toContain("application/ld+json");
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
