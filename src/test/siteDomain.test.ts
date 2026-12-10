import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SITE } from "@/config/constants";
import { snapshot } from "@/content/snapshot";
import { renderHeadTags, routeHead } from "@/seo/routeHead";

// BR-130 (RF-SEO-003, RNF-DATOS-001): la URL del sitio vive en `SITE.domain` y todo lo estático se ata a ella.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file: string) => readFileSync(resolve(root, file), "utf8");

const PRODUCTION_DOMAIN = "https://barberiaroyce.cl";
// Dominios que ya no son los del sitio. Se arman por partes para que este archivo no se encuentre a sí mismo.
const RETIRED_DOMAINS = [["royce", "barber.com"].join(""), ["barber-royce", "vercel.app"].join(".")];
const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".css", ".html", ".xml", ".txt", ".json", ".webmanifest", ".svg"]);

function textFiles(dir: string): string[] {
  return readdirSync(resolve(root, dir), { recursive: true, encoding: "utf8" })
    .map((entry) => resolve(root, dir, entry))
    .filter((file) => statSync(file).isFile() && TEXT_EXTENSIONS.has(extname(file)));
}

describe("el dominio del sitio (BR-130)", () => {
  it("CA-02: SITE.domain es el dominio propio, con HTTPS y sin barra final", () => {
    expect(SITE.domain).toBe(PRODUCTION_DOMAIN);
  });

  it("CA-02: og:image y twitter:image de cada HTML cuelgan de SITE.domain (RNF-DATOS-001; BR-140: las escribe routeHead)", () => {
    const head = renderHeadTags(routeHead("home", { business: snapshot.business, locations: snapshot.locations, faq: snapshot.faq, services: snapshot.services }));
    const images = [...head.matchAll(/<meta[^>]*(?:property="og:image"|name="twitter:image")[^>]*content="([^"]+)"/g)].map((match) => match[1]);

    expect(images.length).toBeGreaterThanOrEqual(2);
    for (const image of images) expect(image.startsWith(`${SITE.domain}/`)).toBe(true);
  });

  it("CA-02: sitemap.xml y robots.txt no mezclan dominios: todas sus URLs absolutas son de SITE.domain", () => {
    const urls = [...(read("public/sitemap.xml") + read("public/robots.txt")).matchAll(/https?:\/\/[^\s<"]+/g)]
      .map((match) => match[0])
      .filter((url) => !url.startsWith("http://www.sitemaps.org") && !url.startsWith("http://www.w3.org"));

    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url.startsWith(SITE.domain)).toBe(true);
  });

  it.each(RETIRED_DOMAINS)("CA-01: ningún archivo de src/, public/ ni index.html menciona %s (CP-DATOS-001)", (retired) => {
    const files = [...textFiles("src"), ...textFiles("public"), resolve(root, "index.html")];
    const offenders = files.filter((file) => readFileSync(file, "utf8").includes(retired)).map((file) => relative(root, file));

    expect(offenders).toEqual([]);
  });
});
