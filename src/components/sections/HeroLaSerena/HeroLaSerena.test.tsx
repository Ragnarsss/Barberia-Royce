import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import type Lenis from "lenis";
import { LenisContext } from "@/contexts/lenisContextValue";
import { renderWithProviders } from "@/test/renderWithProviders";
import { SITE } from "@/config/constants";
import { TEXTS } from "@/content/texts";
import { LA_SERENA_PHOTOS } from "@/data/laSerenaPhotos";
import { LETTERING_NAME_PATHS, LETTERING_NAME_TEXT, LETTERING_PREFIX_PATHS, LETTERING_PREFIX_TEXT, LETTERING_VIEWBOX } from "@/components/common/BrandLettering/letteringPaths";
import { MEDIA } from "@/config/breakpoints";

const state = vi.hoisted(() => ({ reducedMotion: false, desktop: true }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => state.reducedMotion,
}));

import { HeroLaSerena } from "./HeroLaSerena";
import { HERO_COMPLETE_STATE } from "./heroComplete";

const renderHero = () =>
  renderWithProviders(
    <LenisContext value={null}>
      <HeroLaSerena />
    </LenisContext>,
  );

/** El hero con un Lenis falso, llegando a `/la-serena` con el estado de navegación dado. */
function renderHeroWithState(navState: unknown) {
  const lenis = { scrollTo: vi.fn(), resize: vi.fn() } as unknown as Lenis;
  render(
    <HelmetProvider context={{}}>
      <MemoryRouter initialEntries={[{ pathname: "/la-serena", state: navState }]}>
        <LenisContext value={lenis}>
          <HeroLaSerena />
        </LenisContext>
      </MemoryRouter>
    </HelmetProvider>,
  );
  return vi.mocked(lenis.scrollTo);
}

/** `matchMedia` de jsdom no existe: el ancho de la pantalla sale de `state.desktop` (BR-138 elige la variante con él). */
const matchMedia = window.matchMedia;
beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: query === MEDIA.desktop && state.desktop,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterAll(() => {
  window.matchMedia = matchMedia;
});

/** Lo que oye un lector de pantalla: el texto sin los nodos `aria-hidden`. */
function audible(container: HTMLElement): string {
  const clone = container.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[aria-hidden='true']").forEach((node) => node.remove());
  return clone.textContent ?? "";
}

// BR-114 (HU-SUC-002 CA-10, RF-SUC-009, CP-SUC-009): marca que estalla, título, subtítulo letra por letra, tarjetas y
// carruseles, todo con el scroll; con «reducir movimiento», todo quieto y completo. Desde BR-138, solo en escritorio.
describe("HeroLaSerena en escritorio (BR-114)", () => {
  const getContext = HTMLCanvasElement.prototype.getContext;
  const animate = Element.prototype.animate;

  beforeAll(() => {
    // jsdom no dibuja en canvas: sin contexto, las partículas no se montan y el resto del hero funciona igual.
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof getContext;
    // framer-motion acelera con la Web Animations API, que jsdom no trae (igual que en Benefits.test.tsx).
    Element.prototype.animate = vi.fn(() => ({
      cancel() {},
      finish() {},
      play() {},
      pause() {},
      commitStyles() {},
      finished: Promise.resolve(),
      currentTime: 0,
      playbackRate: 1,
      onfinish: null,
    })) as unknown as Element["animate"];
  });

  afterAll(() => {
    HTMLCanvasElement.prototype.getContext = getContext;
    Element.prototype.animate = animate;
  });

  beforeEach(() => {
    state.reducedMotion = false;
    state.desktop = true;
  });

  it("CP-SUC-009: la marca de SITE.brand es el único h1, y nombra la sucursal", () => {
    renderHero();

    const [h1, ...others] = screen.getAllByRole("heading", { level: 1 });
    expect(others).toHaveLength(0);
    expect(h1.textContent).toBe(`${SITE.brand.prefix} ${SITE.brand.name} en La Serena`);
  });

  it("la marca grande es el lettering del dueño dibujado (SVG decorativo, un trazado por letra) y dice lo mismo que SITE.brand; el h1 la nombra en texto", () => {
    const { container } = renderHero();

    expect(LETTERING_PREFIX_TEXT).toBe(SITE.brand.prefix);
    expect(LETTERING_NAME_TEXT).toBe(SITE.brand.name);
    const wordmark = container.querySelector("h1 svg[data-particle-path]");
    expect(wordmark).toHaveAttribute("aria-hidden", "true");
    expect(wordmark).toHaveAttribute("viewBox", LETTERING_VIEWBOX);
    // Un trazado por letra: unidos en uno solo, las curvas relativas se arrastran de una letra a la siguiente
    const paths = [...(wordmark?.querySelectorAll("path") ?? [])].map((path) => path.getAttribute("d"));
    expect(paths).toEqual([...LETTERING_PREFIX_PATHS, ...LETTERING_NAME_PATHS]);
    expect(LETTERING_PREFIX_PATHS.length).toBeGreaterThan(0);
    for (const d of paths) expect(d?.length).toBeGreaterThan(30);
  });

  it("CA-10: el neón del techo, abajo y detrás de las tarjetas, es decorativo: cuatro rectángulos y su copia encendida", () => {
    const { container } = renderHero();

    const neon = container.querySelector("svg[class*='neonField']");
    expect(neon).toHaveAttribute("aria-hidden", "true");
    expect(neon?.querySelectorAll("rect")).toHaveLength(8);
  });

  it("cada tarjeta lleva su número (decorativo: el lector oye solo el texto)", () => {
    renderHero();

    const numbers = screen.getAllByRole("listitem").map((item) => item.querySelector("[aria-hidden='true']")?.textContent);
    expect(numbers).toEqual(["01", "02", "03"]);
  });

  it("CA-10: el título, el subtítulo y las tres tarjetas salen de los textos editables (RNF-DATOS-002)", () => {
    const { container } = renderHero();

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(TEXTS["heroserena.titulo"].default.replace("\n", " "));
    const spoken = audible(container);
    for (const key of ["heroserena.punto1", "heroserena.punto2", "heroserena.punto3"] as const) expect(spoken).toContain(TEXTS[key].default);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("CA-10: el subtítulo arranca sin letras escritas, pero el lector de pantalla lo oye entero una sola vez", () => {
    const { container } = renderHero();
    const subtitle = TEXTS["heroserena.subtitulo"].default;

    expect(audible(container).split(subtitle)).toHaveLength(2);
    const typed = container.querySelector("p [aria-hidden='true']:not([class*='Ghost'])");
    expect(typed?.textContent).toBe("");
  });

  it("CA-10: con movimiento hay lienzo de partículas e indicador de scroll, ambos decorativos", () => {
    const { container } = renderHero();

    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("svg rect")?.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("CA-10, RNF-A11Y-003: con «reducir movimiento» no hay partículas ni indicador, y el subtítulo está completo", () => {
    state.reducedMotion = true;
    const { container } = renderHero();

    expect(container.querySelector("canvas")).toBeNull();
    expect(screen.queryByText("Desliza para descubrir")).toBeNull();
    expect(screen.getByText(TEXTS["heroserena.subtitulo"].default).tagName).toBe("P");
    expect(container.querySelector("section")?.className).toMatch(/static/);
  });

  it("los dos carruseles se montan cuando el navegador queda libre, son decorativos y repiten las fotos para dar la vuelta sin salto", async () => {
    const { container } = renderHero();

    // Se montan después de la carga (TBT): al principio no están.
    expect(container.querySelectorAll("[class*='railTrack']")).toHaveLength(0);
    await waitFor(() => expect(container.querySelectorAll("[class*='railTrack']")).toHaveLength(2), { timeout: 3000 });
    const rails = container.querySelectorAll("[class*='railTrack']");
    expect(rails).toHaveLength(2);
    rails.forEach((rail) => {
      expect(rail.closest("[aria-hidden='true']")).not.toBeNull();
      const images = rail.querySelectorAll("img");
      expect(images).toHaveLength(LA_SERENA_PHOTOS.length * 2);
      images.forEach((image) => expect(image).toHaveAttribute("alt", ""));
    });
  });

  it("CA-10: los carruseles entran quietos: sin el aviso de que la zona blanca terminó de estrecharse, el CSS los deja en pausa", () => {
    const { container } = renderHero();
    const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "HeroLaSerena.module.css"), "utf8");

    expect(container.querySelector("[class*='stage']")).not.toHaveAttribute("data-rails-settled", "1");
    expect(css).toMatch(/\.stage:not\(\[data-rails-settled="1"\]\)\s+\.railTrack/);
  });

  it("RNF-A11Y-003: un botón pausa y reanuda las fotos", async () => {
    const { container } = renderHero();
    await waitFor(() => expect(container.querySelectorAll("[class*='railTrack']")).toHaveLength(2), { timeout: 3000 });

    const button = screen.getByRole("button", { name: "Pausar las fotos" });
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Reanudar las fotos" })).toHaveAttribute("aria-pressed", "true");
    container.querySelectorAll("[class*='railTrack']").forEach((rail) => expect(rail.className).toMatch(/paused/));
  });

  it("BR-125 (decisión del usuario, 2026-11-28): el hero no lleva botones de agendar, como el de Coquimbo", () => {
    renderHero();

    expect(screen.queryByRole("link", { name: /agendar/i })).toBeNull();
  });

  it("CLAUDE.md regla 6: nada escucha el evento de scroll ni lee window.lenis; el scroll llega como MotionValue", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    for (const file of ["HeroLaSerena.tsx", "HeroLaSerenaDesktop.tsx", "HeroLaSerenaMobile.tsx", "particles/useBrandParticles.ts", "heroIntroFlag.ts"]) {
      const source = readFileSync(resolve(here, file), "utf8");
      expect(source, file).not.toMatch(/addEventListener\(\s*["']scroll/);
      expect(source, file).not.toMatch(/window\.lenis/);
    }
  });

  it("BR-125, CA-14: en la introducción avisa a las barras, y al salir de la portada deja de avisar", () => {
    const { unmount } = renderHero();
    expect(document.documentElement.getAttribute("data-hero-intro")).toBe("on");

    unmount();
    expect(document.documentElement.hasAttribute("data-hero-intro")).toBe(false);
  });

  it("BR-125: el fondo y las partículas suben a la zona de la barra, sin sacar el recorte del escenario", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const css = readFileSync(resolve(here, "HeroLaSerena.module.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

    // La sección empieza en el borde de la pantalla y las partículas son una capa fija de pantalla completa.
    expect(css).toMatch(/\.hero\s*\{[^}]*margin-top:\s*-80px/);
    expect(css).toMatch(/\.particles\s*\{[^}]*position:\s*sticky[^}]*top:\s*0/);
    // BR-127: `useBrandParticles` supone que lienzo y escenario quedan fijos a la vez (sticky), a 0 y a 80 px: así la
    // distancia entre ellos es la misma en reposo que en mitad de la explosión.
    expect(css).toMatch(/\.stage\s*\{[^}]*position:\s*sticky[^}]*top:\s*80px/);
    // El escenario recorta con overflow: con clip-path, lo que se movía fuera de él sumaba ~0,03 de CLS en Lighthouse.
    expect(css).toMatch(/\.stage\s*\{[^}]*overflow:\s*hidden/);
    expect(css).not.toMatch(/clip-path:\s*inset\(-80px/);
  });

  it("BR-125: las partículas van fuera del escenario, en su propia capa", () => {
    const { container } = renderHero();
    const canvas = container.querySelector("canvas");

    expect(canvas?.parentElement?.tagName).toBe("SECTION");
  });

  it("BR-125, RNF-A11Y-003: con «reducir movimiento» no avisa nada y las barras se ven siempre", () => {
    state.reducedMotion = true;
    renderHero();

    expect(document.documentElement.hasAttribute("data-hero-intro")).toBe(false);
  });

  it("BR-126, CA-15: el título entra por partes, una por línea de la hoja, y el <h2> las trae todas", () => {
    renderHero();
    const h2 = screen.getByRole("heading", { level: 2 });
    const parts = TEXTS["heroserena.titulo"].default.split("\n");

    expect(Array.from(h2.children).map((part) => part.textContent)).toEqual(parts);
    // Con la secuencia, cada parte lleva sus transformaciones atadas al scroll.
    expect((h2.children[0] as HTMLElement).style.transform).toMatch(/scale/);
  });

  it("BR-126, CP-A11Y-003: con «reducir movimiento» el título queda completo y quieto, sin transformaciones", () => {
    state.reducedMotion = true;
    renderHero();
    const h2 = screen.getByRole("heading", { level: 2 });

    expect(h2.textContent).toBe(TEXTS["heroserena.titulo"].default.replace("\n", " "));
    Array.from(h2.children).forEach((part) => expect((part as HTMLElement).style.transform).toBe(""));
  });

  it("BR-128, CA-16: con la marca del logo, salta en seco al final de la secuencia", () => {
    const scrollTo = renderHeroWithState(HERO_COMPLETE_STATE);

    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith(expect.any(Number), { immediate: true, force: true });
  });

  it("BR-128: sin la marca (otra navegación o la carga), no salta", () => {
    expect(renderHeroWithState(undefined)).not.toHaveBeenCalled();
    expect(renderHeroWithState({ branchSwitch: true })).not.toHaveBeenCalled();
  });

  it("BR-128, RNF-A11Y-003: con «reducir movimiento» no hay secuencia que saltar: va arriba (la cortina no lo hace)", () => {
    state.reducedMotion = true;

    expect(renderHeroWithState(HERO_COMPLETE_STATE)).toHaveBeenCalledWith(0, { immediate: true, force: true });
  });
});

// BR-138 (HU-SUC-002 CA-17, RF-SUC-017, CP-SUC-017; decisión del usuario 2026-12-06): por debajo de 769 px, la estructura
// del hero de Coquimbo, todo a la vista al cargar y sin la secuencia.
describe("HeroLaSerena en el móvil (BR-138)", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const mobileCss = readFileSync(resolve(here, "HeroLaSerenaMobile.module.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  beforeEach(() => {
    state.reducedMotion = false;
    state.desktop = false;
  });

  it("CP-SUC-017: no monta el lienzo de partículas, los carruseles, el botón de pausa ni el indicador de scroll", async () => {
    const { container } = renderHero();

    expect(container.querySelector("canvas")).toBeNull();
    expect(screen.queryByText("Desliza para descubrir")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    // Los carruseles del escritorio se montan con el navegador libre: tampoco aparecen después.
    await new Promise((done) => setTimeout(done, 50));
    expect(container.querySelector("[class*='rail']")).toBeNull();
  });

  it("CA-17, CP-SUC-017: al cargar están el título, el subtítulo completo y las tres tarjetas, con los textos de la hoja", () => {
    const { container } = renderHero();

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(TEXTS["heroserena.titulo"].default.replace("\n", " "));
    const subtitle = screen.getByText(TEXTS["heroserena.subtitulo"].default);
    expect(subtitle.tagName).toBe("P");
    expect(subtitle).not.toHaveAttribute("aria-hidden");
    const cards = screen.getAllByRole("listitem");
    expect(cards).toHaveLength(3);
    const spoken = audible(container);
    for (const key of ["heroserena.punto1", "heroserena.punto2", "heroserena.punto3"] as const) expect(spoken).toContain(TEXTS[key].default);
  });

  it("CA-17: el título conserva una línea por cada línea de la hoja, como en escritorio", () => {
    renderHero();
    const h2 = screen.getByRole("heading", { level: 2 });

    expect(Array.from(h2.children).map((part) => part.textContent)).toEqual(TEXTS["heroserena.titulo"].default.split("\n"));
  });

  it("CA-17: el fondo es la foto del local, con carga prioritaria y un texto alternativo", () => {
    const { container } = renderHero();
    const photo = container.querySelector("section img");

    expect(photo).toHaveAttribute("src", LA_SERENA_PHOTOS[0].src);
    expect(photo).toHaveAttribute("loading", "eager");
    expect(photo).toHaveAttribute("fetchpriority", "high");
    expect(photo?.getAttribute("alt")).toMatch(/La Serena/);
  });

  it("CA-17: las barras se ven desde el inicio: no avisa la introducción", () => {
    renderHero();

    expect(document.documentElement.hasAttribute("data-hero-intro")).toBe(false);
  });

  it("CA-17: es una sección de alto normal (una pantalla), sin el escenario alto de la secuencia", () => {
    expect(mobileCss).toMatch(/\.hero\s*\{[^}]*min-height:\s*calc\(100svh - 80px\)/);
    expect(mobileCss).not.toMatch(/\d+svh;/);
    expect(mobileCss).not.toMatch(/position:\s*sticky/);
    expect(mobileCss).not.toMatch(/margin-top:\s*-/);
  });

  it("BR-138, CA-16: con la marca del logo no hay secuencia que saltar: va arriba", () => {
    expect(renderHeroWithState(HERO_COMPLETE_STATE)).toHaveBeenCalledWith(0, { immediate: true, force: true });
  });

  it("BR-138: sin la marca del logo no mueve el scroll", () => {
    expect(renderHeroWithState(undefined)).not.toHaveBeenCalled();
  });

  it("el h1 dice lo mismo en el móvil y en escritorio, y es el único", () => {
    const mobile = renderHero();
    const [mobileH1, ...others] = screen.getAllByRole("heading", { level: 1 });
    expect(others).toHaveLength(0);
    const mobileName = mobileH1.textContent;
    expect(mobileH1.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    mobile.unmount();

    state.desktop = true;
    renderHero();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(mobileName);
    expect(mobileName).toBe(`${SITE.brand.prefix} ${SITE.brand.name} en La Serena`);
  });

  it("RNF-A11Y-003: con «reducir movimiento» se ve igual, sin entrada animada", () => {
    state.reducedMotion = true;
    const { container } = renderHero();

    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    for (const node of container.querySelectorAll<HTMLElement>("[style]")) {
      expect(node.style.opacity, node.outerHTML.slice(0, 60)).not.toBe("0");
      expect(["", "none"]).toContain(node.style.transform);
    }
  });

  // --- Contraste del texto sobre la foto (BR-138 criterio 4, RNF-A11Y-004) ---------------------------------------------
  // `contrast.e2e.test.ts` salta el texto sobre imágenes: aquí se calcula con el peor caso, la foto blanca bajo el velo.
  it("RNF-A11Y-004: el texto claro sobre el velo cumple 4,5:1 aun con la foto blanca detrás", () => {
    const tokens = readFileSync(resolve(here, "../../../styles/tokens/colors.css"), "utf8");
    type Rgb = [number, number, number];
    const token = (name: string): Rgb => {
      const value = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
      if (!value) throw new Error(`token ${name} sin valor hex`);
      return [1, 3, 5].map((i) => Number.parseInt(value.slice(i, i + 2), 16)) as Rgb;
    };
    const luminance = (rgb: Rgb) => {
      const [r, g, b] = rgb.map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: Rgb, b: Rgb) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };

    // El velo es el espresso al porcentaje de --hero-veil, sobre lo que haya en la foto.
    expect(mobileCss).toMatch(/\.photo::after\s*\{[^}]*color-mix\(in srgb, var\(--color-espresso\) var\(--hero-veil\), transparent\)/);
    const veil = Number(mobileCss.match(/--hero-veil:\s*(\d+)%/)?.[1]) / 100;
    expect(veil).toBeGreaterThan(0);
    const espresso = token("color-espresso");
    const whitePhoto: Rgb = [255, 255, 255];
    const backdrop = espresso.map((v, i) => v * veil + whitePhoto[i] * (1 - veil)) as Rgb;

    // Todo el texto sobre la foto (título, subtítulo) usa --color-on-image; las tarjetas son sólidas.
    expect(mobileCss).toMatch(/\.content\s*\{[^}]*color:\s*var\(--color-on-image\)/);
    expect(contrast(token("color-on-image"), backdrop)).toBeGreaterThanOrEqual(4.5);
  });
});
