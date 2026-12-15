import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { jsxElements, readAllSources, readComponentSources } from "./sourceFiles";

const files = readComponentSources();
const elements = files.flatMap(([file, code]) => jsxElements(code).map((element) => ({ file, ...element })));
const images = elements.filter(({ tag }) => tag === "img" || tag === "motion.img");
// Las fotos del catálogo (BR-144): el <img> lo pone <Photo>, con el ancho y el alto de la foto.
const photos = elements.filter(({ tag }) => tag === "Photo" || tag === "MotionPhoto");

/** Un import de un archivo de imagen, con o sin consulta (`?w=…`). Los SVG de la marca se leen como texto (`?raw`). */
const IMAGE_IMPORT = /from\s+["'][^"']+\.(png|jpe?g|webp|avif|gif)(\?[^"']*)?["']/i;

describe("imágenes del sitio (BR-012)", () => {
  it("encuentra el código de los componentes y sus imágenes", () => {
    expect(files.length).toBeGreaterThan(20);
    expect(photos.length).toBeGreaterThan(5);
  });

  it("RNF-PERF-002: toda <img> declara width y height (evita saltos de diseño)", () => {
    const missing = images.filter(({ attrs }) => !attrs.has("width") || !attrs.has("height")).map(({ file }) => file);

    expect(missing).toEqual([]);
  });

  it("toda <img> y toda foto del catálogo tiene alt", () => {
    const missing = [...images, ...photos].filter(({ attrs }) => !attrs.has("alt")).map(({ file }) => file);

    expect(missing).toEqual([]);
  });
});

describe("las fotos salen solo del catálogo (BR-144, CP-MANT-005)", () => {
  const sources = readAllSources();

  it("ningún archivo importa una imagen fuera de src/assets/photos.ts", () => {
    const offenders = sources.filter(([file, code]) => file !== "assets/photos.ts" && IMAGE_IMPORT.test(code)).map(([file]) => file);

    expect(sources.length).toBeGreaterThan(50);
    expect(offenders).toEqual([]);
  });

  it("el catálogo importa cada original desde src/assets/photos/ y le pide sus anchos", () => {
    const catalog = sources.find(([file]) => file === "assets/photos.ts")?.[1] ?? "";
    const imports = [...catalog.matchAll(/import \w+ from "([^"]+)"/g)].map(([, path]) => path);

    expect(imports.length).toBeGreaterThan(5);
    // Una foto puede pedir otra calidad que la del plugin (las grandes de CTA1 y CTA2, BR-160 y ADR-012)
    const catalogImport = /^\.\/photos\/[\w-]+\/[\w-]+\.(png|jpe?g|webp)\?w=[\d;]+(&quality=\d+)?&as=picture$/;
    expect(imports.filter((path) => !catalogImport.test(path))).toEqual([]);
  });

  it("src/assets solo tiene las carpetas brand/ y photos/ y el código del catálogo: ni optimized/ ni imágenes sueltas", () => {
    const assets = resolve(dirname(fileURLToPath(import.meta.url)), "../assets");

    expect(readdirSync(assets).sort()).toEqual(["brand", "lcpPhotos.ts", "photos", "photos.ts"]);
  });
});
