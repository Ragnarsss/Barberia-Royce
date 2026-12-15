import { describe, expect, it } from "vitest";
import { PHOTOS, type PictureAsset } from "@/assets/photos";
import { LA_SERENA_PHOTOS } from "@/data/laSerenaPhotos";

/**
 * Guarda de nitidez (BR-160, `RNF-PERF-009`, HU-EXP-004 CA-44): la variante mayor de cada foto alcanza el ancho que exige
 * su caja, con el recorte de `object-fit: cover`, por la densidad de la pantalla. Los anchos requeridos se midieron en el
 * build (`CP-PERF-009`); el umbral es 1,0 a 1.440 px con DPR 2 y 0,75 a 390 px con DPR 3. Si alguien baja los anchos de
 * `photos.ts`, la foto vuelve a verse pixelada y este test lo avisa.
 *
 * Fuera de la guarda, con su ticket: los heroes móviles (`BR-162`), `crew` (`BR-161`) y Nico OG (`BR-142`).
 */
const largest = (photo: PictureAsset) => photo.img.w;

describe("fotos nítidas en las portadas (BR-160, CP-PERF-009)", () => {
  it("la franja de La Serena: 0,75 de los 2.090 px que pide una tarjeta a 390 px con DPR 3", () => {
    for (const { photo } of LA_SERENA_PHOTOS) expect(largest(photo)).toBeGreaterThanOrEqual(0.75 * 2090);
  });

  it("CTA1 de La Serena: 1.440 px en retina (caja de 720 px) y 0,75 de 1.588 px en el celular", () => {
    expect(largest(PHOTOS.laSerenaProduct)).toBeGreaterThanOrEqual(1440);
    expect(largest(PHOTOS.laSerenaProduct)).toBeGreaterThanOrEqual(0.75 * 1588);
  });

  it("CTA1 de Coquimbo en escritorio: la foto casi cuadrada en la caja de 720 × 900 pide 1.890 px en retina", () => {
    expect(largest(PHOTOS.modelThreeQuarter)).toBeGreaterThanOrEqual(1890);
  });

  it("CTA2 de La Serena: el recorte ancho cubre 2.856 px en retina y el retrato, 0,75 de 1.620 px en el celular", () => {
    expect(largest(PHOTOS.laSerenaSprayWide)).toBeGreaterThanOrEqual(2856);
    expect(largest(PHOTOS.laSerenaSpray)).toBeGreaterThanOrEqual(0.75 * 1620);
  });
});
