import { describe, expect, it } from "vitest";
import { BRANCH_LABEL, BRANCH_LOCATION_ID } from "@/config/branches";
import { SITE } from "@/config/constants";
import { ROUTES, type RouteKey } from "@/config/routes";
import { locationsList } from "@/data/locationsData";
import type { Location } from "@/types/location.types";
import { SHARE_IMAGE_SIZE, shareCards, shareImageFor } from "./shareImages";

// BR-137 (RF-SEO-004, HU-SEO-001 CA-04): tres imágenes para compartir, una por portada de sucursal y una de marca.
describe("shareImageFor (BR-137)", () => {
  it("CA-03: la portada de Coquimbo declara og-coquimbo y la de La Serena, og-la-serena", () => {
    expect(shareImageFor("home").url).toBe(`${SITE.domain}/og-coquimbo.jpg`);
    expect(shareImageFor("laSerena").url).toBe(`${SITE.domain}/og-la-serena.jpg`);
  });

  it.each((Object.keys(ROUTES) as RouteKey[]).filter((key) => key !== "home" && key !== "laSerena"))(
    "CA-03: %s declara la imagen de marca, og-royce",
    (key) => {
      expect(shareImageFor(key).url).toBe(`${SITE.domain}/og-royce.jpg`);
    },
  );

  it("CA-03: la 404 también lleva la de marca", () => {
    expect(shareImageFor("notFound").url).toBe(`${SITE.domain}/og-royce.jpg`);
  });

  it("todas miden 1200×630 y cada una tiene su propio texto alternativo", () => {
    const images = [shareImageFor("home"), shareImageFor("laSerena"), shareImageFor("services")];

    expect(SHARE_IMAGE_SIZE).toEqual({ width: 1200, height: 630 });
    expect(images.map(({ width, height }) => [width, height])).toEqual(images.map(() => [1200, 630]));
    expect(new Set(images.map((image) => image.alt)).size).toBe(3);
    expect(images[1].alt).toContain(BRANCH_LABEL["la-serena"]);
  });
});

describe("shareCards (BR-137)", () => {
  const byFile = (locations: readonly Location[]) => Object.fromEntries(shareCards(locations).map((card) => [card.file, card]));

  it("CA-05 (RNF-DATOS-001): cada imagen de sucursal lleva la dirección y la comuna de locationsData.ts", () => {
    const cards = byFile(locationsList);
    const location = (id: string) => locationsList.find((item) => item.id === id)!;

    expect(cards["og-coquimbo.jpg"].lines).toEqual([location(BRANCH_LOCATION_ID.coquimbo).address, location(BRANCH_LOCATION_ID.coquimbo).city]);
    expect(cards["og-la-serena.jpg"].lines).toEqual([
      location(BRANCH_LOCATION_ID["la-serena"]).address,
      location(BRANCH_LOCATION_ID["la-serena"]).city,
    ]);
  });

  it("CA-05: la dirección sale del dato que recibe, no de un texto fijo", () => {
    const moved = locationsList.map((location) =>
      location.id === BRANCH_LOCATION_ID.coquimbo ? { ...location, address: "Calle Nueva 123", city: "Centro, Coquimbo" } : location,
    );

    expect(byFile(moved)["og-coquimbo.jpg"].lines).toEqual(["Calle Nueva 123", "Centro, Coquimbo"]);
  });

  it("cada sucursal se titula con su nombre y su tema; la de marca nombra las dos sucursales, sin dirección", () => {
    const cards = byFile(locationsList);

    expect(cards["og-coquimbo.jpg"]).toMatchObject({ title: BRANCH_LABEL.coquimbo, theme: "coquimbo" });
    expect(cards["og-la-serena.jpg"]).toMatchObject({ title: BRANCH_LABEL["la-serena"], theme: "la-serena" });
    expect(cards["og-royce.jpg"]).toMatchObject({ title: `${BRANCH_LABEL.coquimbo} · ${BRANCH_LABEL["la-serena"]}`, theme: "brand" });
    expect(cards["og-royce.jpg"].lines).toEqual([new URL(SITE.domain).host]);
  });

  it("si falta una sucursal, falla con un mensaje claro en vez de generar una imagen vacía", () => {
    const withoutLaSerena = locationsList.filter((location) => location.id !== BRANCH_LOCATION_ID["la-serena"]);

    expect(() => shareCards(withoutLaSerena)).toThrow(/barberia-royce-la-serena/);
  });
});
