import { waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { ROUTES } from "@/config/routes";
import { snapshot } from "@/content/snapshot";
import { BRANCH_LOCATION_ID } from "@/config/branches";
import { notFoundHead } from "@/seo/routeHead";
import { HeadTags, SEOHelmet } from "./SEOHelmet";

// BR-006 (RF-SEO-001, RF-SEO-002) y BR-140: SEOHelmet pinta lo que arma `routeHead` para la ruta. React 19 deja los
// `<script>` en línea donde se renderizan (no los sube al `<head>`): Google acepta JSON-LD en cualquier parte del documento.
const metaContent = (selector: string) => document.head.querySelector(selector)?.getAttribute("content");
const jsonLdBlocks = () => [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent ?? ""));

describe("SEOHelmet", () => {
  it("RF-SEO-001: declara el locale chileno, no el de España, y la imagen con sus medidas", async () => {
    renderWithProviders(<SEOHelmet route="products" />);

    await waitFor(() => expect(metaContent('meta[property="og:locale"]')).toBe("es_CL"));
    expect(metaContent('meta[property="og:title"]')).toBe(ROUTES.products.title);
    expect(metaContent('meta[property="og:image"]')).toMatch(/og-royce\.jpg$/);
    expect(metaContent('meta[property="og:image:width"]')).toBe("1200");
    expect(metaContent('meta[property="og:image:alt"]')).not.toBe("");
  });

  it("RF-SEO-002: /preguntas-frecuentes declara el FAQPage con las preguntas del sitio, sin que la página lo pase", async () => {
    renderWithProviders(<SEOHelmet route="faq" />);

    await waitFor(() => expect(jsonLdBlocks()).toHaveLength(1));
    expect(jsonLdBlocks()[0]["@type"]).toBe("FAQPage");
    expect(jsonLdBlocks()[0].mainEntity).toHaveLength(snapshot.faq.length);
  });

  it("RF-SEO-002: cada portada declara solo la ficha de su sucursal", async () => {
    renderWithProviders(<SEOHelmet route="laSerena" />);

    await waitFor(() => expect(jsonLdBlocks()).toHaveLength(1));
    expect(jsonLdBlocks()[0]["@type"]).toBe("HairSalon");
    expect(jsonLdBlocks()[0]["@id"]).toContain(BRANCH_LOCATION_ID["la-serena"]);
  });

  it("RF-SEO-002: una página sin datos propios no agrega ningún script de datos estructurados", async () => {
    renderWithProviders(<SEOHelmet route="team" />);

    await waitFor(() => expect(document.title).toBe(ROUTES.team.title));
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
  });

  it("RF-SEO-001: la política de privacidad lleva noindex por ser una ruta no indexable, sin pedirlo la página", async () => {
    renderWithProviders(<SEOHelmet route="privacy" />);

    await waitFor(() => expect(metaContent('meta[name="robots"]')).toBe("noindex, follow"));
  });
});

describe("HeadTags (página «no encontrada»)", () => {
  it("BR-140: lleva noindex y no declara canonical ni og:url", async () => {
    renderWithProviders(<HeadTags head={notFoundHead()} />);

    await waitFor(() => expect(metaContent('meta[name="robots"]')).toBe("noindex"));
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
  });
});
