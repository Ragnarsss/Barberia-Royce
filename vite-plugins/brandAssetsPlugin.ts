import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { createServer, type Plugin, type ResolvedConfig } from "vite";
import type { Location } from "../src/types/location.types";

// Forma de lo que se usa de `src/`. No se importan sus tipos: eso arrastraría el código de la app (con alias `@/`) al
// proyecto de TypeScript de Node, igual que en `siteContentPlugin.ts`.
type IconVariant = "favicon" | "any" | "apple" | "maskable";
type Theme = "coquimbo" | "la-serena" | "brand";
interface SourceModules {
  icons: {
    BRAND_ICONS: readonly { file: string; size: number; variant: IconVariant }[];
    FAVICON_ICO_SIZES: readonly number[];
    brandIconSvg(variant: IconVariant): string;
  };
  art: {
    BRAND_MARK_RATIO: number;
    LETTERING_RATIO: number;
    brandMarkSvg(color: string): string;
    letteringSvg(color: string): string;
  };
  ico: { pngsToIco(images: readonly { size: number; png: Uint8Array }[]): Uint8Array };
  woff: { woffToSfnt(woff: Uint8Array): Uint8Array };
  share: {
    SHARE_IMAGE_SIZE: { width: number; height: number };
    shareCards(locations: readonly Location[]): { file: string; theme: Theme; title: string; lines: string[] }[];
  };
  themes: {
    SHARE_CARD_THEMES: Record<Theme, { panel: string; lettering: string; mark: string; title: string; text: string; photo?: string }>;
  };
  locations: { locationsList: Location[] };
}
type Load = (id: string) => Promise<Record<string, unknown>>;

/**
 * Plugin de Vite: los íconos y las imágenes para compartir, generados desde el logo vectorial (BR-137, RF-SEO-004).
 *
 * - **Íconos:** `favicon.svg`, `favicon.ico` (16, 32 y 48 px), `favicon-96x96.png`, `apple-touch-icon.png` y los del
 *   manifest (`any` y `maskable`). El dibujo de cada uno está en `src/seo/brandAssets/brandIcons.ts`.
 * - **Imágenes para compartir** (1200×630): una por sucursal, con su foto, su tema y su dirección, y una de marca. El
 *   texto sale de `shareCards` con las sucursales de `src/data/locationsData.ts` (decisión del usuario, 2026-12-06).
 *
 * Nada se guarda en el repo: el build los escribe en `dist/` y `npm run dev` los sirve desde la memoria. El texto usa
 * Montserrat, la fuente del sitio, desde `@fontsource`: no depende de las fuentes de la máquina que construye.
 */
export function brandAssetsPlugin(): Plugin {
  let config: ResolvedConfig;
  let devAssets: Promise<Map<string, Buffer>> | undefined;

  return {
    name: "brand-assets",

    configResolved(resolved) {
      config = resolved;
    },

    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const name = new URL(request.url ?? "/", "http://localhost").pathname.slice(1);
        if (!/^[\w-]+\.(svg|ico|png|jpg)$/.test(name)) return next();
        devAssets ??= renderBrandAssets(config.root, (id) => server.ssrLoadModule(id));
        devAssets
          .then((assets) => {
            const asset = assets.get(name);
            if (!asset) return next();
            response.setHeader("Content-Type", CONTENT_TYPE[name.split(".").pop()!]);
            response.end(asset);
          })
          .catch(next);
      });
    },

    async generateBundle() {
      if (config.command !== "build") return;
      // Los módulos de `src/` usan el alias `@/` y TypeScript: se cargan con un Vite interno, como en `routeHeadPlugin`.
      const server = await createServer({
        configFile: false,
        root: config.root,
        resolve: { alias: config.resolve.alias },
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: "custom",
        logLevel: "silent",
        optimizeDeps: { noDiscovery: true },
      });
      try {
        const assets = await renderBrandAssets(config.root, (id) => server.ssrLoadModule(id));
        for (const [fileName, source] of assets) this.emitFile({ type: "asset", fileName, source });
        config.logger.info(`[brand-assets] ${assets.size} íconos e imágenes para compartir: ${[...assets.keys()].join(", ")}`);
      } finally {
        await server.close();
      }
    },
  };
}

const CONTENT_TYPE: Record<string, string> = {
  svg: "image/svg+xml",
  ico: "image/x-icon",
  png: "image/png",
  jpg: "image/jpeg",
};

async function loadSources(load: Load): Promise<SourceModules> {
  const [icons, art, ico, woff, share, themes, locations] = await Promise.all([
    load("/src/seo/brandAssets/brandIcons.ts"),
    load("/src/seo/brandAssets/brandArt.ts"),
    load("/src/seo/brandAssets/ico.ts"),
    load("/src/seo/brandAssets/woff.ts"),
    load("/src/seo/shareImages.ts"),
    load("/src/seo/brandAssets/shareCardThemes.ts"),
    load("/src/data/locationsData.ts"),
  ]);
  return { icons, art, ico, woff, share, themes, locations } as unknown as SourceModules;
}

/** Todos los archivos, por nombre. */
export async function renderBrandAssets(root: string, load: Load): Promise<Map<string, Buffer>> {
  const sources = await loadSources(load);
  const fonts = writeFonts(root, sources.woff);
  try {
    return new Map([...(await renderIcons(sources)), ...(await renderShareImages(root, sources, fonts))]);
  } finally {
    rmSync(fonts.dir, { recursive: true, force: true });
  }
}

/**
 * Un SVG en PNG al tamaño dado: se le ponen las medidas para que se dibuje nítido, sin reescalar un raster. Con paleta
 * (BR-144): un ícono de pocos colores pesa de 3 a 5 veces menos y se ve igual. Antes lo hacía un optimizador al final del
 * build; ahora cada archivo se codifica una sola vez, aquí.
 */
const svgToPng = (svg: string, width: number, height: number) =>
  sharp(Buffer.from(svg.replace("<svg ", `<svg width="${width}" height="${height}" `)))
    .png({ palette: true, quality: 80, compressionLevel: 9, effort: 10 })
    .toBuffer();

async function renderIcons({ icons, ico }: SourceModules): Promise<[string, Buffer][]> {
  const pngs = await Promise.all(
    icons.BRAND_ICONS.map(async ({ file, size, variant }) => [file, await svgToPng(icons.brandIconSvg(variant), size, size)] as [string, Buffer]),
  );
  const favicon = icons.brandIconSvg("favicon");
  const icoImages = await Promise.all(icons.FAVICON_ICO_SIZES.map(async (size) => ({ size, png: await svgToPng(favicon, size, size) })));
  return [["favicon.svg", Buffer.from(favicon)], ["favicon.ico", Buffer.from(ico.pngsToIco(icoImages))], ...pngs];
}

interface Fonts {
  dir: string;
  bold: string;
  medium: string;
}

/** Montserrat 700 y 500 como TTF en una carpeta temporal: el motor de texto de `sharp` no lee WOFF. */
function writeFonts(root: string, { woffToSfnt }: SourceModules["woff"]): Fonts {
  const require = createRequire(join(root, "package.json"));
  const dir = mkdtempSync(join(tmpdir(), "royce-fonts-"));
  const font = (weight: number) => {
    const woff = readFileSync(require.resolve(`@fontsource/montserrat/files/montserrat-latin-${weight}-normal.woff`));
    const file = join(dir, `montserrat-${weight}.ttf`);
    writeFileSync(file, woffToSfnt(woff));
    return file;
  };
  return { dir, bold: font(700), medium: font(500) };
}

const escapeMarkup = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Una línea de texto como PNG transparente, con Montserrat del repo (`size` en píxeles). */
const textPng = (text: string, { size, color, weight, fontfile }: { size: number; color: string; weight: "Bold" | "Medium"; fontfile: string }) =>
  sharp({
    text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `Montserrat ${weight} ${size}`,
      fontfile,
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer();

/**
 * Composición de 1200×630. Sucursal: panel de su color a la izquierda con el monograma, el lettering, el nombre y la
 * dirección; la foto del local a la derecha, fundida con el panel. Marca: el monograma grande y el lettering, en dorado.
 */
async function renderShareImages(root: string, { art, share, themes, locations }: SourceModules, fonts: Fonts): Promise<[string, Buffer][]> {
  const { width, height } = share.SHARE_IMAGE_SIZE;
  const cards = share.shareCards(locations.locationsList);

  return Promise.all(
    cards.map(async (card): Promise<[string, Buffer]> => {
      const theme = themes.SHARE_CARD_THEMES[card.theme];
      const layers: OverlayOptions[] = [];
      const left = 72;

      if (theme.photo) {
        const photoLeft = 500;
        const photo = await sharp(resolve(root, theme.photo)).resize(width - photoLeft, height, { fit: "cover" }).toBuffer();
        // Funde la foto con el panel en sus primeros 220 px.
        const fade = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="${height}"><defs><linearGradient id="f"><stop offset="0" stop-color="${theme.panel}"/><stop offset="1" stop-color="${theme.panel}" stop-opacity="0"/></linearGradient></defs><rect width="220" height="${height}" fill="url(#f)"/></svg>`;
        layers.push({ input: photo, left: photoLeft, top: 0 }, { input: Buffer.from(fade), left: photoLeft, top: 0 });

        const markHeight = 72;
        const letteringWidth = 360;
        const letteringHeight = Math.round(letteringWidth / art.LETTERING_RATIO);
        layers.push(
          { input: await svgToPng(art.brandMarkSvg(theme.mark), Math.round(markHeight * art.BRAND_MARK_RATIO), markHeight), left, top: 56 },
          { input: await svgToPng(art.letteringSvg(theme.lettering), letteringWidth, letteringHeight), left, top: 150 },
          { input: await textPng(card.title, { size: 48, color: theme.title, weight: "Bold", fontfile: fonts.bold }), left, top: 395 },
          ...(await Promise.all(
            card.lines.map(async (line, index) => ({
              input: await textPng(line, { size: index === 0 ? 30 : 26, color: theme.text, weight: "Medium", fontfile: fonts.medium }),
              left,
              top: 470 + index * 46,
            })),
          )),
        );
      } else {
        const markHeight = 360;
        const letteringWidth = 560;
        const column = 520;
        layers.push(
          { input: await svgToPng(art.brandMarkSvg(theme.mark), Math.round(markHeight * art.BRAND_MARK_RATIO), markHeight), left: 110, top: (height - markHeight) / 2 },
          { input: await svgToPng(art.letteringSvg(theme.lettering), letteringWidth, Math.round(letteringWidth / art.LETTERING_RATIO)), left: column, top: 90 },
          { input: await textPng(card.title, { size: 44, color: theme.title, weight: "Bold", fontfile: fonts.bold }), left: column, top: 460 },
          ...(await Promise.all(
            card.lines.map(async (line, index) => ({
              input: await textPng(line, { size: 28, color: theme.text, weight: "Medium", fontfile: fonts.medium }),
              left: column,
              top: 525 + index * 40,
            })),
          )),
        );
      }

      const image = await sharp({ create: { width, height, channels: 3, background: theme.panel } })
        .composite(layers)
        .jpeg({ quality: 86, mozjpeg: true })
        .toBuffer();
      return [card.file, image];
    }),
  );
}
