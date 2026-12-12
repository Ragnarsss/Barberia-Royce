import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BRANCH_THEME_COLOR } from "@/config/branches";
import { BRAND_MARK_PATHS, BRAND_MARK_VIEWBOX } from "@/components/common/BrandMark/brandMarkPaths";
import { BRAND_ICON_COLORS, BRAND_ICONS, ICON_LAYOUT, brandIconSvg } from "./brandIcons";

const logo = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../assets/brand/logo-rb.svg"), "utf8");
const [, , markWidth, markHeight] = BRAND_MARK_VIEWBOX.split(" ").map(Number);

// BR-137 (RF-SEO-004, CP-SEO-004): los íconos salen del monograma vectorial, dorado sobre el fondo oscuro (decisión del usuario).
describe("brandIconSvg (BR-137)", () => {
  it("CP-SEO-004: el favicon son trazados, sin ninguna imagen incrustada, y pesa 10 KB o menos", () => {
    const svg = brandIconSvg("favicon");

    expect(svg).not.toMatch(/<image\b/);
    expect(svg).toContain(BRAND_MARK_PATHS.b);
    expect(svg).toContain(BRAND_MARK_PATHS.r);
    expect(new TextEncoder().encode(svg).length).toBeLessThanOrEqual(10 * 1024);
  });

  it("el dorado es el del archivo del dueño y el fondo, el de la barra del navegador en Coquimbo", () => {
    expect(logo).toContain(`fill="${BRAND_ICON_COLORS.mark}"`);
    expect(BRAND_ICON_COLORS.background).toBe(BRANCH_THEME_COLOR.coquimbo);
    expect(brandIconSvg("favicon")).toContain(`fill="${BRAND_ICON_COLORS.mark}"`);
    expect(brandIconSvg("favicon")).toContain(`fill="${BRAND_ICON_COLORS.background}"`);
  });

  it("CP-SEO-004: el maskable deja el monograma entero dentro de la zona segura (círculo del 80 %)", () => {
    const { mark } = ICON_LAYOUT.maskable;
    const width = (mark * markWidth) / markHeight;

    expect(Math.hypot(width / 2, mark / 2)).toBeLessThanOrEqual(0.4);
  });

  it("el maskable y el de iOS llenan el cuadro (el sistema pone la forma); el favicon y el `any` traen esquinas redondeadas", () => {
    expect(ICON_LAYOUT.maskable.radius).toBe(0);
    expect(ICON_LAYOUT.apple.radius).toBe(0);
    expect(ICON_LAYOUT.favicon.radius).toBeGreaterThan(0);
    expect(ICON_LAYOUT.any.radius).toBeGreaterThan(0);
  });

  it("CP-SEO-004: hay un ícono maskable propio, distinto de los `any`", () => {
    const maskable = BRAND_ICONS.filter((icon) => icon.variant === "maskable");
    const any = BRAND_ICONS.filter((icon) => icon.variant === "any");

    expect(maskable).toHaveLength(1);
    expect(any.map((icon) => icon.size).sort()).toEqual([192, 512]);
    expect(any.map((icon) => icon.file)).not.toContain(maskable[0].file);
  });
});
