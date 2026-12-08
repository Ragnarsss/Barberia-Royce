// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { woffToSfnt } from "./woff";

// BR-137: las imágenes para compartir escriben la dirección con Montserrat, la fuente del sitio. `@fontsource` solo trae
// WOFF y WOFF2, y el motor de texto de `sharp` necesita la fuente sin comprimir (TTF/OTF).
const require = createRequire(import.meta.url);
const woff = readFileSync(require.resolve("@fontsource/montserrat/files/montserrat-latin-600-normal.woff"));

const tableOffset = (sfnt: Buffer, tag: string) => {
  const count = sfnt.readUInt16BE(4);
  for (let index = 0; index < count; index++) {
    const record = 12 + index * 16;
    if (sfnt.toString("latin1", record, record + 4) === tag) return sfnt.readUInt32BE(record + 8);
  }
  return -1;
};

describe("woffToSfnt (BR-137)", () => {
  const sfnt = Buffer.from(woffToSfnt(woff));

  it("devuelve una fuente con el mismo tipo y la misma cantidad de tablas que el WOFF", () => {
    expect(sfnt.readUInt32BE(0)).toBe(woff.readUInt32BE(4));
    expect(sfnt.readUInt16BE(4)).toBe(woff.readUInt16BE(12));
  });

  it("mide lo que el WOFF dice que mide la fuente original (`totalSfntSize`)", () => {
    expect(sfnt.length).toBe(woff.readUInt32BE(16));
  });

  it("las tablas quedan descomprimidas: `head` trae su número mágico donde debe", () => {
    const head = tableOffset(sfnt, "head");

    expect(head).toBeGreaterThan(0);
    expect(sfnt.readUInt32BE(head + 12)).toBe(0x5f0f3cf5);
  });

  it("rechaza lo que no es WOFF (un WOFF2, por ejemplo)", () => {
    const woff2 = readFileSync(require.resolve("@fontsource/montserrat/files/montserrat-latin-600-normal.woff2"));

    expect(() => woffToSfnt(woff2)).toThrow(/WOFF/);
  });
});
