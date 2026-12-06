// @vitest-environment node
import process from "node:process";
import puppeteer, { type Browser, type Page } from "puppeteer-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ROUTES, type RouteKey } from "@/config/routes";
import { SITE } from "@/config/constants";
import { buildToTempDir } from "./buildOutput";
import { chromePath } from "./chrome";
import { serveStaticSite, type StaticSite } from "./staticSite";

/**
 * El <head> de cada ruta, de punta a punta (BR-140, HU-SEO-001 CA-01, RNF-SEO-003). Se construye el sitio de verdad y se
 * sirve como lo haría Vercel. Dos cosas que jsdom no puede mostrar:
 *  - lo que lee un rastreador sin JavaScript (el HTML crudo de cada ruta), y
 *  - que, ya con React montado y después de navegar, el <head> no quede con etiquetas repetidas (con React 19,
 *    react-helmet-async no reemplaza las que ya existen: `main.tsx` quita las del build antes de montar).
 */
const ROUTES_TO_CHECK: RouteKey[] = ["home", "laSerena", "services", "faq"];
const ONE_OF_EACH = ["title", 'meta[name="description"]', 'link[rel="canonical"]', 'meta[property="og:title"]', 'meta[property="og:url"]', 'meta[name="twitter:title"]'];

describe.skipIf(!chromePath)("el <head> de cada ruta, en el sitio construido (BR-140)", () => {
  let browser: Browser;
  let site: StaticSite;
  let cleanup: () => void;

  beforeAll(async () => {
    // `SITE_DIST` apunta a un `dist/` ya construido con `npm run build`: en Windows, construir dentro de vitest falla
    // (`vite:html-inline-proxy`, comprobado también en `origin/master`); en el CI, que es Linux, se construye aquí.
    const built = process.env.SITE_DIST ? { outDir: process.env.SITE_DIST, cleanup: () => undefined } : await buildToTempDir({});
    cleanup = built.cleanup;
    site = await serveStaticSite(built.outDir);
    browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ["--no-sandbox"] });
  }, 180_000);

  afterAll(async () => {
    await browser?.close();
    await site?.close();
    cleanup?.();
  });

  /** Sin letrero de entrada ni modal de bienvenida, y sin sucursal guardada (la portada de `/` no redirige). */
  const open = async (path: string): Promise<{ page: Page; status: number }> => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.evaluateOnNewDocument(() => {
      window.localStorage.setItem("barber-royce:promo-dismissed", "1");
      window.sessionStorage.setItem("neon-loader-seen", "1");
    });
    const response = await page.goto(`${site.baseUrl}${path}`, { waitUntil: "networkidle0" });
    // Sin esto, un JavaScript que no cargó dejaría el <head> del build intacto y las comprobaciones pasarían sin probar nada.
    await page.waitForFunction(() => (document.getElementById("root")?.childElementCount ?? 0) > 0, { timeout: 15_000 });
    return { page, status: response?.status() ?? 0 };
  };
  const headCounts = (page: Page) => page.evaluate((selectors) => selectors.map((selector) => document.head.querySelectorAll(selector).length), ONE_OF_EACH);

  it.each(ROUTES_TO_CHECK)("%s: el HTML crudo, sin JavaScript, ya trae el título, la descripción y el canonical de su ruta", async (key) => {
    const html = await (await fetch(`${site.baseUrl}${ROUTES[key].path}`)).text();

    expect(html).toContain(`<title data-prerendered>${ROUTES[key].title}</title>`);
    expect(html).toContain(`name="description" content="${ROUTES[key].description}"`);
    expect(html).toContain(`rel="canonical" href="${SITE.domain}${ROUTES[key].path}"`);
  });

  it.each(ROUTES_TO_CHECK)("%s: con React montado, el <head> tiene una sola de cada etiqueta y ninguna del build", async (key) => {
    const { page, status } = await open(ROUTES[key].path);
    const counts = await headCounts(page);
    const leftover = await page.evaluate(() => document.querySelectorAll("[data-prerendered]").length);
    const title = await page.title();
    await page.close();

    expect(status).toBe(200);
    expect(counts, `cantidad de ${ONE_OF_EACH.join(", ")}`).toEqual(ONE_OF_EACH.map(() => 1));
    expect(leftover).toBe(0);
    expect(title).toBe(ROUTES[key].title);
  }, 60_000);

  it("al navegar entre rutas con la aplicación, el título cambia y el <head> sigue sin repetidos", async () => {
    const { page } = await open(ROUTES.home.path);
    await page.evaluate((path) => document.querySelector<HTMLAnchorElement>(`a[href="${path}"]`)!.click(), ROUTES.services.path);
    await page.waitForFunction((title) => document.title === title, { timeout: 15_000 }, ROUTES.services.title);
    const counts = await headCounts(page);
    const canonical = await page.evaluate(() => document.head.querySelector('link[rel="canonical"]')?.getAttribute("href"));
    await page.close();

    expect(counts).toEqual(ONE_OF_EACH.map(() => 1));
    expect(canonical).toBe(`${SITE.domain}${ROUTES.services.path}`);
  }, 60_000);

  it("una dirección que no existe responde 404, muestra «no encontrada» y no se indexa", async () => {
    const { page, status } = await open("/coquimbo99");
    const heading = await page.evaluate(() => document.querySelector("#not-found-title")?.textContent);
    const robots = await page.evaluate(() => document.head.querySelector('meta[name="robots"]')?.getAttribute("content"));
    const canonical = await page.evaluate(() => document.head.querySelector('link[rel="canonical"]'));
    const counts = await headCounts(page);
    await page.close();

    expect(status).toBe(404);
    expect(heading).toBe("Esta página no existe");
    expect(robots).toBe("noindex");
    expect(canonical).toBeNull();
    expect(counts[0], "un solo <title>").toBe(1);
  }, 60_000);

  it("la barra final redirige y una ruta con barra sigue funcionando", async () => {
    const { page } = await open("/servicios/");
    expect(new URL(page.url()).pathname).toBe("/servicios");
    await page.close();
  }, 60_000);
});
