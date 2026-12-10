import { describe, expect, it } from "vitest";
import { ROUTES, type RouteKey } from "@/config/routes";
import { SITE } from "@/config/constants";
import { BRANCH_LOCATION_ID } from "@/config/branches";
import { snapshot } from "@/content/snapshot";
import { hairSalonJsonLd, faqPageJsonLd, serviceListJsonLd } from "./structuredData";
import { notFoundHead, prerenderedRoutes, renderHeadTags, routeHead, PRERENDERED_ATTR } from "./routeHead";

// BR-140 (RNF-SEO-003, RF-SEO-001, RF-SEO-002): el <head> de cada ruta sale de una sola función, que usan la página
// (SEOHelmet) y el build (routeHeadPlugin). Los casos vienen de los criterios de aceptación de la ficha.
const content = { business: snapshot.business, locations: snapshot.locations, faq: snapshot.faq, services: snapshot.services };
const own = (id: string) => snapshot.locations.filter((location) => location.id === id);

describe("routeHead (BR-140)", () => {
  it("CA-1: cada ruta lleva su título, su descripción y su canonical absoluto, tomados de ROUTES", () => {
    // Triangulación: dos rutas distintas, para que no pueda devolver una constante.
    const services = routeHead("services", content);
    const laSerena = routeHead("laSerena", content);

    expect(services).toMatchObject({
      title: ROUTES.services.title,
      description: ROUTES.services.description,
      canonical: `${SITE.domain}/servicios`,
    });
    expect(laSerena).toMatchObject({
      title: ROUTES.laSerena.title,
      description: ROUTES.laSerena.description,
      canonical: `${SITE.domain}/la-serena`,
    });
  });

  it("CA-1: la portada de Coquimbo es `/`, con el canonical a la raíz y sin barra doble", () => {
    expect(routeHead("home", content).canonical).toBe(`${SITE.domain}/`);
  });

  it("HU-SEO-001 CA-04: la imagen para compartir es una URL absoluta, con medidas y texto alternativo", () => {
    const { image } = routeHead("products", content);

    expect(image.url.startsWith(`${SITE.domain}/`)).toBe(true);
    expect(image.width).toBeGreaterThan(0);
    expect(image.height).toBeGreaterThan(0);
    expect(image.alt).not.toBe("");
  });

  it("CA-4: cada portada declara el HairSalon de su sucursal, igual al que da structuredData", () => {
    const site = { ...SITE };
    expect(routeHead("home", content).jsonLd).toEqual(
      hairSalonJsonLd({ site, business: content.business, locations: own(BRANCH_LOCATION_ID.coquimbo) }),
    );
    expect(routeHead("laSerena", content).jsonLd).toEqual(
      hairSalonJsonLd({ site, business: content.business, locations: own(BRANCH_LOCATION_ID["la-serena"]) }),
    );
  });

  it("CA-4: /ubicacion declara las dos sucursales y /preguntas-frecuentes el FAQPage", () => {
    expect(routeHead("location", content).jsonLd).toHaveLength(snapshot.locations.length);
    expect(routeHead("faq", content).jsonLd).toEqual([faqPageJsonLd(snapshot.faq)]);
  });

  it("BR-111 punto 6: /servicios declara el ItemList de los servicios de la hoja, y ninguna otra ruta lo declara", () => {
    expect(routeHead("services", content).jsonLd).toEqual([serviceListJsonLd({ site: SITE, services: snapshot.services })]);

    const others = (Object.keys(ROUTES) as RouteKey[]).filter((key) => key !== "services");
    for (const key of others) {
      const types = routeHead(key, content).jsonLd.map((block) => (block as { "@type": string })["@type"]);
      expect(types, key).not.toContain("ItemList");
    }
  });

  it("BR-111 punto 6: sin servicios en la hoja, /servicios no declara una lista vacía", () => {
    expect(routeHead("services", { ...content, services: [] }).jsonLd).toEqual([]);
  });

  it("CA-4: sin preguntas no hay FAQPage, y una página sin datos propios no declara JSON-LD", () => {
    expect(routeHead("faq", { ...content, faq: [] }).jsonLd).toEqual([]);
    expect(routeHead("team", content).jsonLd).toEqual([]);
  });

  it("solo las rutas no indexables llevan robots noindex", () => {
    expect(routeHead("privacy", content).robots).toBe("noindex, follow");
    expect(routeHead("services", content).robots).toBeUndefined();
  });

  it("404: noindex, sin canonical (no es una URL que deba indexarse)", () => {
    const head = notFoundHead();
    expect(head.robots).toBe("noindex");
    expect(head.canonical).toBeUndefined();
    expect(head.title).toContain(SITE.name);
  });
});

describe("prerenderedRoutes (BR-140)", () => {
  it("sin analítica no se genera /privacidad: la ruta no existe en la app", () => {
    const paths = prerenderedRoutes({ analytics: false }).map((key) => ROUTES[key].path);
    expect(paths).not.toContain("/privacidad");
    expect(paths).toEqual(expect.arrayContaining(["/", "/la-serena", "/servicios", "/preguntas-frecuentes"]));
  });

  it("con analítica se genera /privacidad", () => {
    expect(prerenderedRoutes({ analytics: true }).map((key) => ROUTES[key].path)).toContain("/privacidad");
  });

  it("no hay dos rutas con el mismo path (cada una es un archivo)", () => {
    const paths = prerenderedRoutes({ analytics: true }).map((key) => ROUTES[key].path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe("renderHeadTags (BR-140)", () => {
  const html = renderHeadTags(routeHead("laSerena", content));
  const tags = html.match(/<(title|meta|link|script)\b[^>]*>/g) ?? [];

  it("CA-1: escribe el título, la descripción, el canonical y og:url de la ruta", () => {
    expect(html).toContain(`<title ${PRERENDERED_ATTR}>${ROUTES.laSerena.title}</title>`);
    expect(html).toContain(`name="description" content="${ROUTES.laSerena.description}"`);
    expect(html).toContain(`rel="canonical" href="${SITE.domain}/la-serena"`);
    expect(html).toContain(`property="og:url" content="${SITE.domain}/la-serena"`);
  });

  it("CA-3: cada etiqueta lleva la marca, para quitarla antes de montar React", () => {
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(tag).toContain(PRERENDERED_ATTR);
  });

  it("CA-3: ninguna meta se repite", () => {
    const keys = [...html.matchAll(/<meta [^>]*?(?:name|property)="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("escapa los atributos: unas comillas en un texto no rompen la etiqueta", () => {
    const head = { ...routeHead("services", content), description: 'Cortes "premium" & <afeitado>' };
    expect(renderHeadTags(head)).toContain('content="Cortes &quot;premium&quot; &amp; &lt;afeitado&gt;"');
  });

  it("el JSON-LD va serializado sin poder cerrar el <script>", () => {
    const head = { ...routeHead("services", content), jsonLd: [{ name: "</script><script>alert(1)</script>" }] };
    const rendered = renderHeadTags(head);
    expect(rendered).not.toContain("</script><script>");
    expect(rendered).toContain('type="application/ld+json"');
  });
});
