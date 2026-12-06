import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

/**
 * Sirve una carpeta de `dist/` con el mismo contrato que `vercel.json` (BR-140): `cleanUrls` (`/servicios` sirve
 * `servicios.html`), `trailingSlash: false` (`/servicios/` redirige a `/servicios`) y, si no hay archivo, `404.html` con
 * estado 404. Es una aproximación para probar en Chrome real; el comportamiento de Vercel se verifica en su preview.
 */
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
};

export interface StaticSite {
  baseUrl: string;
  close(): Promise<void>;
}

export function serveStaticSite(outDir: string): Promise<StaticSite> {
  // `resolve` unifica las barras: en Windows, `join` devuelve `\` aunque la carpeta llegue con `/`.
  const root = resolve(outDir);
  const fileFor = (pathname: string): string | undefined => {
    if (pathname === "/") return join(root, "index.html");
    // Sin `..`: nunca sale de la carpeta.
    const relative = normalize(pathname).replace(/^([/\\])+/, "");
    const candidates = extname(relative) ? [relative] : [`${relative}.html`];
    return candidates.map((candidate) => join(root, candidate)).find((path) => path.startsWith(root) && existsSync(path) && statSync(path).isFile());
  };

  const server: Server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    if (pathname.length > 1 && pathname.endsWith("/")) {
      response.writeHead(308, { Location: pathname.replace(/\/+$/, "") }).end();
      return;
    }
    const file = fileFor(pathname);
    const body = readFileSync(file ?? join(root, "404.html"));
    response.writeHead(file ? 200 : 404, { "Content-Type": TYPES[extname(file ?? "404.html")] ?? "application/octet-stream" }).end(body);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () => new Promise<void>((done) => server.close(() => done())),
      });
    });
  });
}
