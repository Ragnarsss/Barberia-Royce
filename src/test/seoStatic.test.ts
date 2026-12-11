import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BRANCH_THEME_COLOR } from "@/config/branches";
import { ROUTES } from "@/config/routes";
import { SITE } from "@/config/constants";
import { snapshot } from "@/content/snapshot";
import { PRERENDER_PLACEHOLDER, renderHeadTags, routeHead } from "@/seo/routeHead";
import { BRAND_ICONS } from "@/seo/brandAssets/brandIcons";

// BR-006 (RF-SEO-001, RF-SEO-003, RNF-SEO-002): lo que es un archivo estático se ata a la config con un test.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file: string) => readFileSync(resolve(root, file), "utf8");
const indexHtml = read("index.html");

describe("index.html (RNF-SEO-002)", () => {
  const blocks = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);

  it("el HairSalon y el FAQPage ya no están copiados a mano: los genera la página desde sus datos", () => {
    // Los `provider` del catálogo llevan solo el nombre de la barbería: lo que no puede quedar es la ficha de una sucursal
    expect(indexHtml).not.toContain('"streetAddress"');
    expect(indexHtml).not.toContain('"telephone"');
    expect(indexHtml).not.toContain('"geo"');
    expect(indexHtml).not.toContain('"FAQPage"');
    expect(indexHtml).not.toContain("aggregateRating");
    expect(indexHtml).not.toContain("0.0000000");
    expect(indexHtml).not.toContain("#reservar");
  });

  it("BR-111 punto 6: no queda ningún bloque fijo; el catálogo de servicios lo genera /servicios desde la hoja", () => {
    expect(blocks).toEqual([]);
    expect(indexHtml).not.toContain('"ItemList"');
    expect(indexHtml).not.toContain('"priceCurrency"');
  });

  it("RF-SEO-001: el locale es chileno, y lo escribe routeHead en el HTML de cada ruta (no está fijo aquí)", () => {
    const head = renderHeadTags(routeHead("home", { business: snapshot.business, locations: snapshot.locations, faq: snapshot.faq, services: snapshot.services }));

    expect(head).toContain('property="og:locale" content="es_CL"');
    expect(head).not.toContain("es_ES");
    expect(indexHtml).not.toContain("og:locale");
  });

  it("BR-140: tiene el marcador donde el build pone el <head> de cada ruta, una sola vez", () => {
    expect(indexHtml.split(PRERENDER_PLACEHOLDER)).toHaveLength(2);
  });
});

describe("sitemap.xml y robots.txt (CP-SEO-003)", () => {
  const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const indexable = Object.values(ROUTES).filter((route) => route.indexable !== false);

  it("las URLs del sitemap coinciden con las rutas indexables de ROUTES, ni una más ni una menos", () => {
    expect([...urls].sort()).toEqual(indexable.map((route) => `${SITE.domain}${route.path}`).sort());
  });

  it("incluye las dos rutas que faltaban y no incluye la política de privacidad (noindex)", () => {
    expect(urls).toContain(`${SITE.domain}/nosotros`);
    expect(urls).toContain(`${SITE.domain}/preguntas-frecuentes`);
    expect(urls.some((url) => url.endsWith("/privacidad"))).toBe(false);
  });

  it("robots.txt apunta al sitemap del dominio de producción", () => {
    expect(read("public/robots.txt")).toContain(`Sitemap: ${SITE.domain}/sitemap.xml`);
  });
});

describe("site.webmanifest (RF-SEO-001)", () => {
  const manifest = JSON.parse(read("public/site.webmanifest")) as {
    theme_color: string;
    background_color: string;
    icons: Array<{ src: string; sizes: string; purpose: string }>;
  };
  const colors = read("src/styles/tokens/colors.css");
  const token = (name: string) => colors.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toLowerCase();

  it("BR-137: el tema y el fondo son el oscuro del sitio, el mismo de `theme-color` en index.html", () => {
    const themeColor = indexHtml.match(/<meta name="theme-color" content="(#[0-9a-fA-F]{6})"/)?.[1].toLowerCase();

    expect(themeColor).toBe(BRANCH_THEME_COLOR.coquimbo);
    expect(manifest.theme_color.toLowerCase()).toBe(themeColor);
    expect(manifest.background_color.toLowerCase()).toBe(token("color-primary-500"));
  });

  it("CP-SEO-004: cada ícono es uno de los que genera el build, con la medida y la variante que declara", () => {
    for (const icon of manifest.icons) {
      const generated = BRAND_ICONS.find((item) => `/${item.file}` === icon.src);
      expect(generated, icon.src).toBeDefined();
      expect(icon.sizes).toBe(`${generated!.size}x${generated!.size}`);
      expect(icon.purpose).toBe(generated!.variant === "maskable" ? "maskable" : "any");
    }
  });

  it("CP-SEO-004: hay `any` de 192 y 512 px y un `maskable` en su propio archivo (antes era el mismo, sin zona segura)", () => {
    const any = manifest.icons.filter((icon) => icon.purpose === "any");
    const maskable = manifest.icons.filter((icon) => icon.purpose === "maskable");

    expect(any.map((icon) => icon.sizes).sort()).toEqual(["192x192", "512x512"]);
    expect(maskable).toHaveLength(1);
    expect(any.map((icon) => icon.src)).not.toContain(maskable[0].src);
  });
});

describe("los íconos de index.html (CP-SEO-004, BR-137)", () => {
  const generated = new Set(["/favicon.svg", "/favicon.ico", ...BRAND_ICONS.map((icon) => `/${icon.file}`)]);
  const links = [...indexHtml.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g)].map((match) => match[0]);

  it("cada ícono que nombra lo genera el build, y la medida declarada es la del archivo", () => {
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const link of links) {
      const href = link.match(/href="([^"]+)"/)![1];
      expect(generated.has(href), href).toBe(true);
      const sizes = link.match(/sizes="(\d+)x\d+"/)?.[1];
      const icon = BRAND_ICONS.find((item) => `/${item.file}` === href);
      if (sizes) expect(icon?.size, href).toBe(Number(sizes));
    }
  });

  it("los íconos y las imágenes para compartir ya no están en public/: los escribe el build", () => {
    for (const file of ["favicon.svg", "favicon.ico", "og-image.jpg", "twitter-card.jpg", ...BRAND_ICONS.map((icon) => icon.file)]) {
      expect(existsSync(resolve(root, "public", file)), file).toBe(false);
    }
  });
});

describe("las páginas declaran sus metadatos (CP-SEO-001)", () => {
  it.each(["AboutPage", "FAQPage", "HomePage", "LaSerenaPage", "LocationPage", "PrivacyPage", "ProductsPage", "ServicesPage", "TeamPage"])(
    "%s usa SEOHelmet con su ruta de ROUTES",
    (page) => {
      expect(read(`src/pages/${page}.tsx`)).toMatch(/<SEOHelmet[^>]*route=/);
    },
  );
});

describe("index.html no fija metadatos que dependen de la ruta (BR-106, hallazgo de Lighthouse)", () => {
  // SEOHelmet agrega los suyos y React 19 no reemplaza los estáticos: una canonical fija a «/» queda junto a la de la página
  // y Google ve dos en conflicto en `/coquimbo`, `/la-serena` y el resto.
  const head = read("index.html").replace(/<!--[\s\S]*?-->/g, "");

  it.each([
    ["canonical", /<link[^>]*rel="canonical"/],
    ["og:url", /<meta[^>]*property="og:url"/],
    ["twitter:url", /<meta[^>]*name="twitter:url"/],
    // BR-140: el título, la descripción y la imagen de cada ruta los pone el build (routeHead), no este archivo
    ["título", /<title\b/],
    ["description", /<meta[^>]*name="description"/],
    ["og:title", /<meta[^>]*property="og:title"/],
    ["og:image", /<meta[^>]*property="og:image"/],
    ["twitter:image", /<meta[^>]*name="twitter:image"/],
  ])("no trae %s estático", (_name, pattern) => {
    expect(head).not.toMatch(pattern);
  });
});
