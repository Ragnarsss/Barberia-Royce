import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SHARE_CARD_THEMES } from "./shareCardThemes";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const colors = readFileSync(resolve(root, "src/styles/tokens/colors.css"), "utf8");
/** El primer valor hex del token: el de `:root`, no el que redefine cada sucursal. */
const token = (name: string) => colors.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toLowerCase();

// BR-137: las imágenes para compartir usan los colores del sitio; si cambia un token, este test avisa.
describe("SHARE_CARD_THEMES (BR-137)", () => {
  it.each([
    ["coquimbo", "lettering", "color-accent-500"],
    ["coquimbo", "panel", "color-primary-500"],
    ["coquimbo", "text", "color-neutral-100"],
    ["la-serena", "panel", "color-bone"],
    ["la-serena", "lettering", "color-leaf"],
    ["la-serena", "mark", "color-leaf"],
    ["la-serena", "title", "color-espresso"],
    ["la-serena", "text", "color-espresso"],
    ["brand", "panel", "color-primary-500"],
  ] as const)("%s.%s es --%s", (theme, key, name) => {
    expect(token(name)).toBeDefined();
    expect(SHARE_CARD_THEMES[theme][key].toLowerCase()).toBe(token(name));
  });

  it("las fotos de las sucursales existen en el repo", () => {
    for (const theme of Object.values(SHARE_CARD_THEMES)) {
      if (theme.photo) expect(existsSync(resolve(root, theme.photo)), theme.photo).toBe(true);
    }
  });
});
