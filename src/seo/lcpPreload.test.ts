import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { injectLcpPreloads, LCP_PRELOAD_PLACEHOLDER, photoImports, pictureSourcesFromModule, renderLcpPreloads } from "./lcpPreload";
import { PHOTOS } from "@/assets/photos";
import { LCP_PRELOADS } from "@/assets/lcpPhotos";

// El código que deja `vite-imagetools` en el build para un import `?…&as=picture`: cada archivo es una marca de Vite que
// el build traduce a su nombre final. Copiado de un build real (BR-144).
const MODULE_CODE = `export const sources = {
\tavif: "__VITE_ASSET__CHqYXU$M__ 780w, __VITE_ASSET__CLTkz25g__ 1170w",
\twebp: "__VITE_ASSET__CsrRgNkV__ 780w, __VITE_ASSET__C3BUPybs__ 1170w"
};
export const img = {
\tsrc: "__VITE_ASSET__C3BUPybs__",
\tw: 1170,
\th: 1226
};
export default { sources, img };`;

const FILES: Record<string, string> = {
  CHqYXU$M: "assets/webp/barber-at-work-a1.avif",
  CLTkz25g: "assets/webp/barber-at-work-a2.avif",
  CsrRgNkV: "assets/webp/barber-at-work-w1.webp",
  C3BUPybs: "assets/webp/barber-at-work-w2.webp",
};
const fileName = (reference: string) => {
  const name = FILES[reference];
  if (!name) throw new Error(`referencia desconocida ${reference}`);
  return name;
};

describe("pictureSourcesFromModule: los srcset finales de una foto del catálogo (BR-144)", () => {
  it("traduce cada marca a su archivo, con la base del sitio, y conserva el orden de los formatos", () => {
    const sources = pictureSourcesFromModule(MODULE_CODE, fileName, "/");

    expect(Object.keys(sources)).toEqual(["avif", "webp"]);
    expect(sources.webp).toBe("/assets/webp/barber-at-work-w1.webp 780w, /assets/webp/barber-at-work-w2.webp 1170w");
    expect(sources.avif).toBe("/assets/webp/barber-at-work-a1.avif 780w, /assets/webp/barber-at-work-a2.avif 1170w");
  });

  it("lee también el código minificado que deja el build de producción", () => {
    const minified = 'export const sources={webp:"__VITE_ASSET__CsrRgNkV__ 780w, __VITE_ASSET__C3BUPybs__ 1170w"};export const img={src:"__VITE_ASSET__C3BUPybs__",w:1170,h:1226};';

    expect(pictureSourcesFromModule(minified, fileName, "/")).toEqual({
      webp: "/assets/webp/barber-at-work-w1.webp 780w, /assets/webp/barber-at-work-w2.webp 1170w",
    });
  });

  it("respeta una base distinta de la raíz", () => {
    const sources = pictureSourcesFromModule(MODULE_CODE, fileName, "/sitio/");

    expect(sources.webp.startsWith("/sitio/assets/webp/barber-at-work-w1.webp 780w")).toBe(true);
  });

  it("falla si el módulo no es un `as=picture`: sin fuentes no hay qué precargar", () => {
    expect(() => pictureSourcesFromModule("export default 'x.webp'", fileName, "/")).toThrow(/as=picture/);
  });
});

describe("renderLcpPreloads: una precarga por foto del LCP (BR-144, BR-111)", () => {
  const sourcesOf = (photo: string): Record<string, string> =>
    photo === "barberAtWork"
      ? { webp: "/m-780.webp 780w, /m-1170.webp 1170w" }
      : { avif: "/d-842.avif 842w", webp: "/d-842.webp 842w" };

  it("escribe la ruta, el media, los sizes y el srcset del primer formato, con prioridad alta", () => {
    const html = renderLcpPreloads(
      [{ route: "home", photo: "barberAtWork", media: "not all and (min-width: 769px)", sizes: "100vw" }],
      sourcesOf,
    );

    expect(html).toBe(
      '<link rel="preload" as="image" type="image/webp" fetchpriority="high" data-route-preload="home" ' +
        'media="not all and (min-width: 769px)" imagesrcset="/m-780.webp 780w, /m-1170.webp 1170w" imagesizes="100vw" />',
    );
  });

  it("con AVIF precarga el AVIF: es la fuente que eligen los navegadores que lo aceptan", () => {
    const html = renderLcpPreloads(
      [{ route: "home", photo: "modelProfile", media: "(min-width: 769px)", sizes: "842px" }],
      sourcesOf,
    );

    expect(html).toContain('type="image/avif"');
    expect(html).toContain('imagesrcset="/d-842.avif 842w"');
  });

  it("una línea por precarga, en el orden de la lista", () => {
    const html = renderLcpPreloads(
      [
        { route: "home", photo: "barberAtWork", media: "a", sizes: "100vw" },
        { route: "laSerena", photo: "modelProfile", media: "b", sizes: "50vw" },
      ],
      sourcesOf,
    );

    const lines = html.split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('data-route-preload="home"');
    expect(lines[1]).toContain('data-route-preload="laSerena"');
  });
});

describe("injectLcpPreloads: el marcador de index.html (BR-144)", () => {
  it("reemplaza el marcador por las precargas", () => {
    const html = `<head>\n    ${LCP_PRELOAD_PLACEHOLDER}\n</head>`;

    expect(injectLcpPreloads(html, "<link a />")).toBe("<head>\n    <link a />\n</head>");
  });

  it("falla si index.html no tiene el marcador: la portada quedaría sin precarga", () => {
    expect(() => injectLcpPreloads("<head></head>", "<link a />")).toThrow(LCP_PRELOAD_PLACEHOLDER);
  });
});

describe("photoImports: qué archivo importa cada foto del catálogo (BR-144)", () => {
  it("lee el nombre y la ruta de cada import, con su consulta", () => {
    const source = `import a from "./photos/coquimbo/a.png?w=1;2&as=picture";\nimport bB from "./photos/x/b.webp?w=3&as=picture";`;

    expect(photoImports(source)).toEqual({
      a: "photos/coquimbo/a.png?w=1;2&as=picture",
      bB: "photos/x/b.webp?w=3&as=picture",
    });
  });

  it("encuentra en src/assets/photos.ts cada foto del catálogo y cada foto del LCP", () => {
    const imports = photoImports(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../assets/photos.ts"), "utf8"));

    expect(Object.keys(imports).sort()).toEqual(Object.keys(PHOTOS).sort());
    for (const { photo } of LCP_PRELOADS) expect(imports[photo], photo).toBeDefined();
  });
});

describe("las fotos del LCP y sus heroes (BR-144, BR-111, CP-PERF-001)", () => {
  const read = (relative: string) => readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), relative), "utf8");
  const catalog = photoImports(read("../assets/photos.ts"));

  it("cada hero muestra la foto y los sizes de su precarga: el navegador baja un solo archivo", () => {
    const hero = read("../components/sections/Hero/Hero.tsx");
    const laSerena = read("../components/sections/HeroLaSerena/HeroLaSerenaMobile.tsx");
    const photos = read("../data/laSerenaPhotos.ts");

    expect(hero).toMatch(/photo=\{PHOTOS\.barberAtWork\}\s+sizes=\{LCP_SIZES\.homeMobile\}/);
    expect(hero).toMatch(/media: MEDIA\.desktop, photo: PHOTOS\.modelProfile, sizes: LCP_SIZES\.homeDesktop/);
    expect(laSerena).toMatch(/photo=\{PHOTO\.photo\} sizes=\{LCP_SIZES\.laSerenaMobile\}/);
    expect(photos).toMatch(/LA_SERENA_PHOTOS[^=]*=\s*\[\s*\{\s*photo: PHOTOS\.laSerenaSalon/);
  });

  it("las precargas de una ruta son excluyentes: una para el móvil y otra desde 769 px", () => {
    const home = LCP_PRELOADS.filter(({ route }) => route === "home").map(({ media }) => media);

    expect(home).toEqual(["not all and (min-width: 769px)", "(min-width: 769px)"]);
  });

  it("en /la-serena no se precarga nada de Coquimbo", () => {
    const laSerena = LCP_PRELOADS.filter(({ route }) => route === "laSerena");

    expect(laSerena.length).toBeGreaterThan(0);
    for (const { photo } of laSerena) expect(catalog[photo]).toMatch(/^photos\/la-serena\//);
  });
});
