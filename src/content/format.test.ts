import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { formatClp, parseClp } from "./format";

describe("formatClp / parseClp (HU-CNT-001 RN-01)", () => {
  it.each([
    [500, "$500"],
    [4000, "$4.000"],
    [15990, "$15.990"],
    [125000, "$125.000"],
    [1000000, "$1.000.000"],
  ])("%i ↔ %s", (amount, text) => {
    expect(formatClp(amount)).toBe(text);
    expect(parseClp(text)).toBe(amount);
  });

  it("redondea los decimales: el peso chileno no tiene centavos", () => {
    expect(formatClp(4000.4)).toBe("$4.000");
  });

  it.each(["15000", "$15000", "15.000", "$15.000"])("parseClp(%j) acepta el monto con o sin signo y puntos", (text) => {
    expect(parseClp(text)).toBe(15000);
  });

  it.each(["", "abc", "$", "12,5", "-5", "1.5", "15.00", "1.0000", ".500", "1..000"])("parseClp(%j) no es un monto", (text) => {
    expect(parseClp(text)).toBeNaN();
  });

  it("propiedad: leer un precio escrito por formatClp devuelve el mismo monto (BR-174)", () => {
    // El rango pasa del precio máximo de la hoja para que salgan montos con más de un punto.
    fc.assert(
      fc.property(fc.nat({ max: 999_999_999 }), (amount) => {
        expect(parseClp(formatClp(amount))).toBe(amount);
      }),
    );
  });
});
