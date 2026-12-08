// @vitest-environment node
import { describe, expect, it } from "vitest";
import { pngsToIco } from "./ico";

// BR-137: `favicon.ico` con 16, 32 y 48 px. `sharp` no escribe ICO; un ICO moderno es un índice y los PNG tal cual.
describe("pngsToIco (BR-137)", () => {
  const images = [
    { size: 16, png: Uint8Array.from([1, 2, 3]) },
    { size: 48, png: Uint8Array.from([4, 5, 6, 7, 8]) },
    { size: 256, png: Uint8Array.from([9]) },
  ];
  const ico = Buffer.from(pngsToIco(images));
  const entry = (index: number) => 6 + index * 16;

  it("la cabecera dice ícono (tipo 1) y la cantidad de imágenes", () => {
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
  });

  it("cada entrada declara su medida (256 se escribe 0), 32 bits por píxel y el largo de su PNG", () => {
    expect([0, 1, 2].map((index) => [ico[entry(index)], ico[entry(index) + 1]])).toEqual([
      [16, 16],
      [48, 48],
      [0, 0],
    ]);
    expect([0, 1, 2].map((index) => ico.readUInt16LE(entry(index) + 6))).toEqual([32, 32, 32]);
    expect([0, 1, 2].map((index) => ico.readUInt32LE(entry(index) + 8))).toEqual([3, 5, 1]);
  });

  it("cada PNG está entero donde su entrada dice, uno tras otro después del índice", () => {
    const data = images.map((_, index) => {
      const length = ico.readUInt32LE(entry(index) + 8);
      const offset = ico.readUInt32LE(entry(index) + 12);
      return [...ico.subarray(offset, offset + length)];
    });

    expect(data).toEqual(images.map((image) => [...image.png]));
    expect(ico.readUInt32LE(entry(0) + 12)).toBe(6 + 3 * 16);
    expect(ico.length).toBe(6 + 3 * 16 + 3 + 5 + 1);
  });

  it("rechaza medidas que un ICO no puede declarar", () => {
    expect(() => pngsToIco([{ size: 300, png: Uint8Array.from([1]) }])).toThrow(/256/);
  });
});
