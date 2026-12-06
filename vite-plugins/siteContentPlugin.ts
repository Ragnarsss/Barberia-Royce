import { join } from "node:path";
import process from "node:process";
import { createServer, loadEnv, type Plugin, type ResolvedConfig } from "vite";
import type { SiteContent, TabReport } from "../src/content/types";
import { fetchSheet, sheetSourceFromEnv, type SheetCsv, type SheetEnv, type SheetSource } from "../src/content/sheetSource";

//TODO: Mejorar legibilidad del codigo

// Forma de lo que se usa de `src/content/resolveContent.ts`. No se importa su tipo: eso arrastraría el
// código de la app (con alias `@/`) al proyecto de TypeScript de Node.
interface ResolverModule {
  resolveContent(sheet: SheetCsv, snapshot: SiteContent): { content: SiteContent; reports: TabReport[] };
  formatReports(reports: TabReport[]): string[];
}

/**
 * Plugin de Vite: el contenido editable del sitio como módulo virtual (BR-040, ADR-008).
 *
 *   import siteContent from "virtual:site-content";
 *
 * - **Sin `CONTENT_SHEET_ID`**: el módulo es el respaldo del repo. No se hace ninguna
 *   petición y el build es idéntico al de siempre.
 * - **Con la hoja configurada**, al construir o al arrancar `npm run dev`: se descargan las pestañas, se validan con
 *   `resolveContent` (el mismo código que prueban los tests) y el resultado queda escrito como datos
 *   en el módulo. El navegador nunca habla con Google Sheets ni recibe el código de validación.
 * - **Nada rompe el build**: si la hoja falla, usa el respaldo de la pestaña afectada y deja el motivo
 *   en el log (HU-CNT-001 CA-02 y CA-03).
 */
const VIRTUAL_ID = "virtual:site-content";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
/** De dónde puede el navegador volver a leer la hoja (BR-047): `SheetSource` o `null` si no hay hoja. */
const SOURCE_ID = "virtual:site-sheet";
const RESOLVED_SOURCE_ID = `\0${SOURCE_ID}`;

/** Lo que este plugin le da a otros plugins del build (`api` de Vite): el contenido ya resuelto, para no leer la hoja dos veces. */
export interface SiteContentApi {
  /** El contenido de la hoja una vez validado; `undefined` si no hay hoja configurada o falló (entonces rige el respaldo). */
  getContent(): SiteContent | undefined;
}

interface Options {
  env?: SheetEnv;
  fetchImpl?: typeof fetch;
}

export function siteContentPlugin({ env, fetchImpl = fetch }: Options = {}): Plugin {
  let config: ResolvedConfig;
  let generated: string | undefined;
  let source: SheetSource | null = null;
  let resolvedContent: SiteContent | undefined;

  /**
   * Las variables salen del sistema (Vercel, el CI) y, en tu máquina, de `.env` / `.env.local` (BR-046).
   * Las del sistema ganan (si no están vacías). En los tests no se lee ningún archivo: tienen que dar lo mismo en cualquier máquina.
   */
  function currentEnv(): SheetEnv {
    if (env) return env;
    const fromFiles = process.env.VITEST ? {} : loadEnv(config.mode, config.root, "");
    const fromSystem = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value));
    return { ...fromFiles, ...fromSystem } as SheetEnv;
  }

  /** `resolveContent` y el respaldo son código de la app (TypeScript con alias `@/`): se cargan con Vite, no con `import`. */
  async function resolveFromSheet(): Promise<string | undefined> {
    const outcome = await fetchSheet(currentEnv(), fetchImpl);
    if (!outcome.configured) return undefined;

    config.logger.info("[contenido] leyendo la hoja de cálculo…");
    for (const problem of outcome.problems) config.logger.warn(`[contenido] ${problem}`);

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
      const { resolveContent, formatReports } = (await server.ssrLoadModule("/src/content/resolveContent.ts")) as unknown as ResolverModule;
      const { snapshot } = (await server.ssrLoadModule("/src/content/snapshot.ts")) as unknown as { snapshot: SiteContent };
      const { content, reports } = resolveContent(outcome.sheet, snapshot);

      for (const line of formatReports(reports)) {
        const isProblem = line.startsWith("  -") || line.startsWith("  !") || line.includes(": respaldo");
        (isProblem ? config.logger.warn : config.logger.info)(`[contenido] ${line}`);
      }
      resolvedContent = content;
      return `export default ${JSON.stringify(content)};`;
    } finally {
      await server.close();
    }
  }

  return {
    name: "site-content",
    api: { getContent: () => resolvedContent } satisfies SiteContentApi,

    configResolved(resolved) {
      config = resolved;
    },

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return id === SOURCE_ID ? RESOLVED_SOURCE_ID : undefined;
    },

    async buildStart() {
      // En desarrollo también se lee la hoja, una vez al arrancar (el contenido nuevo pide reiniciar `npm run dev`).
      // Los tests nunca salen a la red.
      if (config.command !== "build" && process.env.VITEST) return;
      source = sheetSourceFromEnv(currentEnv());
      resolvedContent = undefined;
      try {
        generated = await resolveFromSheet();
      } catch (error) {
        // Última red de seguridad: ningún fallo de la hoja puede detener el build.
        config.logger.warn(`[contenido] se usa el respaldo: ${error instanceof Error ? error.message : String(error)}`);
        generated = undefined;
      }
    },

    load(id) {
      if (id === RESOLVED_SOURCE_ID) return `export default ${JSON.stringify(source)};`;
      if (id !== RESOLVED_ID) return undefined;
      if (generated !== undefined) return generated;
      const snapshotPath = join(config.root, "src/content/snapshot.ts").replaceAll("\\", "/");
      return `import { snapshot } from ${JSON.stringify(snapshotPath)};\nexport default snapshot;`;
    },
  };
}
