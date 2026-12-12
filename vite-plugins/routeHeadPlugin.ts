import { readFile } from "node:fs/promises";
import path from "node:path";
import { createServer, type Plugin, type ResolvedConfig } from "vite";
import type { SiteContent } from "../src/content/types";
import type { SiteContentApi } from "./siteContentPlugin";

// Forma de lo que se usa de `src/`. No se importan sus tipos: eso arrastraría el código de la app (con alias `@/`) al
// proyecto de TypeScript de Node, igual que en `siteContentPlugin.ts`.
interface PrerenderModule {
  prerenderPages(input: { html: string; content: SiteContent; analytics: boolean }): { fileName: string; html: string }[];
}
interface LcpPreloadModule {
  photoImports(source: string): Record<string, string>;
  pictureSourcesFromModule(code: string, fileName: (reference: string) => string, base: string): Record<string, string>;
  renderLcpPreloads(preloads: readonly { photo: string }[], sourcesOf: (photo: string) => Record<string, string>): string;
  injectLcpPreloads(html: string, links: string): string;
}

/**
 * Plugin de Vite: un HTML por ruta, con su propio `<head>` (BR-140, RNF-SEO-003, ADR-011).
 *
 * Al terminar de armar el bundle toma el `index.html` ya construido (con los nombres con hash de los archivos), reemplaza
 * su marcador `<!-- prerender:head -->` por el `<head>` de cada ruta y escribe un archivo por ruta, más `404.html`. Toda
 * la lógica está en `src/seo/prerenderPages.ts`, que es una función pura con sus tests; el plugin solo la carga, le da el
 * contenido y escribe el resultado.
 *
 * - El contenido es el mismo que ya resolvió `siteContentPlugin` (la hoja o, si no, el respaldo del repo): se descarga
 *   una sola vez y el HTML no puede diferir de lo que muestra la aplicación.
 * - Qué páginas existen (`/privacidad` solo con analítica) se decide con las variables del build, las mismas que ve la
 *   aplicación en `import.meta.env`.
 * - Solo corre al construir: en `npm run dev` los metadatos los pone React.
 * - Antes escribe en `index.html` la precarga de la foto del LCP de cada ruta (BR-144), desde `src/assets/lcpPhotos.ts`
 *   y con los nombres finales de los archivos que generó `vite-imagetools`. Cada precarga lleva su ruta, y el prerender
 *   la deja solo en el HTML de esa ruta.
 */
export function routeHeadPlugin(): Plugin {
  let config: ResolvedConfig;

  return {
    name: "route-head",
    apply: "build",

    configResolved(resolved) {
      config = resolved;
    },

    generateBundle: {
      // Después de `vite:build-html`, que es quien escribe `index.html` en el bundle.
      order: "post",
      async handler(_options, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset") {
          this.error("[prerender] el build no produjo index.html: no hay HTML del que partir.");
        }

        const siteContent = config.plugins.find((plugin) => plugin.name === "site-content")?.api as SiteContentApi | undefined;

        // Los módulos de `src/` usan el alias `@/` y TypeScript: se cargan con un Vite interno, como en `siteContentPlugin`.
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
          const { prerenderPages } = (await server.ssrLoadModule("/src/seo/prerenderPages.ts")) as unknown as PrerenderModule;

          // La precarga del LCP: cada foto de la lista, con los archivos finales del módulo que generó vite-imagetools.
          const lcp = (await server.ssrLoadModule("/src/seo/lcpPreload.ts")) as unknown as LcpPreloadModule;
          const { LCP_PRELOADS } = (await server.ssrLoadModule("/src/assets/lcpPhotos.ts")) as unknown as {
            LCP_PRELOADS: readonly { photo: string }[];
          };
          const imports = lcp.photoImports(await readFile(path.join(config.root, "src/assets/photos.ts"), "utf8"));
          const moduleIds = [...this.getModuleIds()];
          const sourcesOf = (photo: string) => {
            const id = moduleIds.find((moduleId) => moduleId.endsWith(`/src/assets/${imports[photo]}`));
            const code = id ? this.getModuleInfo(id)?.code : undefined;
            if (!imports[photo] || !code) {
              this.error(`[prerender] la foto «${photo}» de lcpPhotos.ts no está en el build: revisa src/assets/photos.ts.`);
            }
            return lcp.pictureSourcesFromModule(code, (reference) => this.getFileName(reference), config.base);
          };
          index.source = lcp.injectLcpPreloads(String(index.source), lcp.renderLcpPreloads(LCP_PRELOADS, sourcesOf));
          const { analyticsEnabled } = (await server.ssrLoadModule("/src/analytics/enabled.ts")) as unknown as {
            analyticsEnabled(env: Record<string, unknown>): boolean;
          };
          const content =
            siteContent?.getContent() ?? ((await server.ssrLoadModule("/src/content/snapshot.ts")) as unknown as { snapshot: SiteContent }).snapshot;

          const pages = prerenderPages({ html: String(index.source), content, analytics: analyticsEnabled(config.env) });
          for (const page of pages) {
            // La portada es el propio `index.html`: se reescribe en lugar de agregar otro archivo.
            if (page.fileName === "index.html") index.source = page.html;
            else this.emitFile({ type: "asset", fileName: page.fileName, source: page.html });
          }
          config.logger.info(`[prerender] ${pages.length} páginas con su <head>: ${pages.map((page) => page.fileName).join(", ")}`);
        } finally {
          await server.close();
        }
      },
    },
  };
}
