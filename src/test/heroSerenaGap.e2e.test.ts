// @vitest-environment node
import { existsSync } from "node:fs";
import process from "node:process";
import puppeteer, { type Browser } from "puppeteer-core";
import { preview, type PreviewServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildToTempDir } from "./buildOutput";

/**
 * Sin tramo en blanco en el hero de La Serena (BR-139, HU-SUC-002 CA-18, CP-SUC-018). jsdom no calcula el layout ni pinta
 * el lienzo, así que se mide en Chrome real: se baja por la sección en pasos chicos y se anota (a) el último punto del
 * scroll en que el lienzo todavía tiene un píxel con opacidad de al menos 10 % y (b) el primero en que la primera línea
 * del título ya asoma por el borde de abajo de la pantalla. La diferencia, en svh, es lo que el visitante recorre mirando
 * una pantalla en blanco. Con 100 px por vuelta de rueda, 10 svh a 900 px de alto es una vuelta. También se anota cuánto
 * queda de las partículas (píxeles visibles, como % del máximo) cuando asoma el título: tiene que entrar con pocas a la
 * vista, no en medio de la explosión.
 */
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const chromePath = CHROME_CANDIDATES.find((candidate) => candidate && existsSync(candidate));

const VIEWPORTS: Array<[number, number]> = [
  [1440, 900],
  [1280, 720],
];
/** Lo más que se acepta de scroll sin nada nuevo a la vista (decisión del usuario, 2026-12-06, BR-139). */
const MAX_BLANK_SVH = 10;
/**
 * Lo más que puede quedar de las partículas (% del máximo visible) cuando asoma el título: el texto entra con pocas
 * partículas a la vista, no en medio de la explosión (decisión del usuario, 2026-12-06, BR-139).
 */
const MAX_REMAINING_PERCENT = 15;
/** Opacidad mínima (de 0 a 255) para contar una partícula como visible: ≈ 10 %. */
const VISIBLE_ALPHA = 26;
/** Avance del hero entre una medición y la siguiente, y hasta dónde se mide (el título termina en 0,44). */
const STEP = 0.002;
const SCAN_END = 0.45;

describe.skipIf(!chromePath)("hero de La Serena: sin tramo en blanco tras las partículas (BR-139, CP-SUC-018)", () => {
  let browser: Browser;
  let server: PreviewServer;
  let baseUrl: string;
  let cleanup: () => void;

  beforeAll(async () => {
    const built = await buildToTempDir({});
    cleanup = built.cleanup;
    server = await preview({ configFile: false, logLevel: "silent", build: { outDir: built.outDir }, preview: { port: 0, host: "127.0.0.1" } });
    baseUrl = server.resolvedUrls?.local[0]?.replace(/\/$/, "") ?? "";
    browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ["--no-sandbox"] });
  }, 180_000);

  afterAll(async () => {
    await browser?.close();
    await server?.close();
    cleanup?.();
  });

  it.each(VIEWPORTS)(`%ix%i: la primera línea del título asoma a lo más ${MAX_BLANK_SVH} svh después de la última partícula`, async (width, height) => {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    // Sin modal de bienvenida ni letrero de entrada: se mide la sección en reposo. La Serena queda elegida.
    await page.evaluateOnNewDocument(() => {
      window.localStorage.setItem("barber-royce:promo-dismissed", "1");
      window.localStorage.setItem("royce:branch", "la-serena");
      window.sessionStorage.setItem("neon-loader-seen", "1");
    });
    await page.goto(`${baseUrl}/la-serena`, { waitUntil: "networkidle0" });
    // La marca termina de dibujarse y las partículas muestrean su contorno antes de medir.
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const measured = await page.evaluate(
      async (step, scanEnd, minAlpha) => {
        const hero = document.querySelector<HTMLElement>('section[aria-labelledby="hero-la-serena-title"]')!;
        const canvas = hero.querySelector<HTMLCanvasElement>("canvas")!;
        const context = canvas.getContext("2d")!;
        const firstPart = hero.querySelector<HTMLElement>("h2 > span")!;
        const top = hero.getBoundingClientRect().top + window.scrollY;
        const range = hero.offsetHeight - window.innerHeight;
        const frames = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
        // Cuántos píxeles del lienzo se ven (opacidad ≥ 10 %): es la «cantidad de partículas» que quedan.
        const visibleParticlePixels = () => {
          const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
          let count = 0;
          for (let index = 3; index < data.length; index += 4) if (data[index] >= minAlpha) count++;
          return count;
        };

        let lastParticle = 0;
        let firstTitle: number | null = null;
        let peakInk = 0;
        let inkAtTitle = 0;
        const inkSeries: Array<[number, number]> = [];
        for (let progress = step; progress <= scanEnd; progress += step) {
          window.scrollTo(0, top + progress * range);
          await frames();
          const ink = visibleParticlePixels();
          if (ink > 0) lastParticle = progress;
          peakInk = Math.max(peakInk, ink);
          inkSeries.push([progress, ink]);
          if (firstTitle === null && firstPart.getBoundingClientRect().top < window.innerHeight) {
            firstTitle = progress;
            inkAtTitle = ink;
          }
        }
        return { lastParticle, firstTitle, inkAtTitle, peakInk, inkSeries, rangeSvh: (range / window.innerHeight) * 100 };
      },
      STEP,
      SCAN_END,
      VISIBLE_ALPHA,
    );
    await page.close();

    expect(measured.lastParticle, "el lienzo nunca mostró una partícula: la medición no sirve").toBeGreaterThan(0);
    expect(measured.firstTitle, "el título nunca asomó en el recorrido medido").not.toBeNull();
    const blankSvh = ((measured.firstTitle! - measured.lastParticle) * measured.rangeSvh);
    const remaining = (measured.inkAtTitle / measured.peakInk) * 100;
    const detail = `${width}x${height}: última partícula en ${measured.lastParticle.toFixed(3)}, título en ${measured.firstTitle!.toFixed(3)}, recorrido ${measured.rangeSvh.toFixed(0)} svh → ${blankSvh.toFixed(1)} svh en blanco (≈ ${((blankSvh / 100) * height / 100).toFixed(1)} vueltas de rueda); al asomar el título queda el ${remaining.toFixed(0)} % de las partículas`;
    // En qué punto del avance queda cada fracción de las partículas, después del punto en que hubo más.
    const peakAt = measured.inkSeries.find(([, ink]) => ink === measured.peakInk)![0];
    const falls = [50, 25, 10, 5].map((percent) => {
      const point = measured.inkSeries.find(([progress, ink]) => progress > peakAt && ink <= (measured.peakInk * percent) / 100);
      return `${percent} %: ${point?.[0].toFixed(3) ?? "—"}`;
    });
    console.info(`${detail}\n  partículas: máximo en ${peakAt.toFixed(3)}; quedan ≤ ${falls.join(", ")}`);

    expect(blankSvh, detail).toBeLessThanOrEqual(MAX_BLANK_SVH);
    expect(remaining, detail).toBeLessThanOrEqual(MAX_REMAINING_PERCENT);
  }, 180_000);
});
