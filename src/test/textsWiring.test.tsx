import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { LenisContext } from "@/contexts/lenisContextValue";
import { TEXTS, type TextKey } from "@/content/texts";
import { renderWithProviders } from "./renderWithProviders";

// El contenido «de la hoja» cambia en cada prueba: el módulo virtual lee `state.texts` en el momento de renderizar.
const state = vi.hoisted(() => ({ texts: {} as Record<string, string> }));
vi.mock("virtual:site-content", async () => {
  const { snapshot } = await import("@/content/snapshot");
  return {
    default: {
      services: [],
      products: [],
      team: [],
      faq: [],
      business: snapshot.business,
      locations: [],
      get texts() {
        return state.texts;
      },
    },
  };
});

import { Benefits } from "@/components/sections/Benefits/Benefits";
import { CTA1 } from "@/components/sections/CTA1/CTA1";
import { CTA2 } from "@/components/sections/CTA2/CTA2";
import { Features } from "@/components/sections/Features/Features";
import { Hero } from "@/components/sections/Hero/Hero";
import { Reviews } from "@/components/sections/Reviews/Reviews";
import { SocialProof1 } from "@/components/sections/SocialProof1/SocialProof1";
import { SocialProof2 } from "@/components/sections/SocialProof2/SocialProof2";

// Los textos del modal de bienvenida (`promo.*`) no están en la home: los prueban `src/promo/*.test.tsx` (BR-100). Los
// del hero de La Serena (`heroserena.*`) están en su portada: los prueba `HeroLaSerena.test.tsx` (BR-114). Los de la promesa
// (`promesa.*`) los prueba `PromiseSection.test.tsx` (BR-159): sus interruptores `.activo` con un marcador apagarían los pilares.
const keys = (Object.keys(TEXTS) as TextKey[]).filter(
  (key) => !key.startsWith("promo.") && !key.startsWith("heroserena.") && !key.startsWith("promesa."),
);
const marker = (key: string) => `TEXTO-DE-LA-HOJA[${key}]`;
const occurrences = (text: string, part: string) => text.split(part).length - 1;

// La home entera, como la monta HomePage.
const home: ReactElement = (
  <LenisContext value={null}>
    <Hero />
    <CTA1 />
    <SocialProof1 />
    <Benefits />
    <Reviews />
    <Features />
    <SocialProof2 />
    <CTA2 />
  </LenisContext>
);

const render = () => {
  renderWithProviders(home);
  // Lo que lee un lector de pantalla: sin los nodos aria-hidden. Las copias desenfocadas de BR-074 repiten el texto de
  // Beneficios solo para el efecto y no cuentan como una aparición más.
  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[aria-hidden='true']").forEach((node) => node.remove());
  return clone.textContent ?? "";
};

describe("textos editables en la home (BR-042, HU-CNT-002 CA-01 y CA-02)", () => {
  beforeAll(() => {
    // framer-motion usa IntersectionObserver para `whileInView`; jsdom no lo trae.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      },
    );
  });

  beforeEach(() => {
    state.texts = {};
  });

  it("CA-02: sin textos en la hoja, cada texto de la home es el de siempre", () => {
    const page = render();

    for (const key of keys) expect(page, key).toContain(TEXTS[key].default);
  });

  it("CA-01: con un valor para cada clave, cada uno aparece exactamente una vez, en lugar del texto de siempre", () => {
    state.texts = Object.fromEntries(keys.map((key) => [key, marker(key)]));

    const page = render();

    for (const key of keys) {
      expect(occurrences(page, marker(key)), `${key} debe aparecer una vez`).toBe(1);
      expect(page, `${key}: el texto de siempre no debe quedar`).not.toContain(TEXTS[key].default);
    }
  });

  it("cambiar una sola clave no toca a las demás", () => {
    state.texts = { "cta2.titulo": marker("cta2.titulo") };

    const page = render();

    expect(page).toContain(marker("cta2.titulo"));
    for (const key of keys.filter((k) => k !== "cta2.titulo")) expect(page, key).toContain(TEXTS[key].default);
  });

  it("RN-01: un texto con HTML se muestra como texto, no se interpreta", () => {
    state.texts = { "hero.lema": "<img src=x onerror=alert(1)>Hola" };

    const page = render();

    expect(page).toContain("<img src=x onerror=alert(1)>Hola");
    expect(document.querySelector("img[onerror]")).toBeNull();
  });

  it("los títulos de dos líneas conservan el salto de línea de la hoja", () => {
    state.texts = { "hero.lema": "Línea uno\nLínea dos" };

    render();

    // El `<h1>` lleva además la marca (BR-050); el lema es lo último y conserva el salto.
    expect(document.querySelector("h1")?.textContent).toMatch(/Línea uno\nLínea dos$/);
  });
});
