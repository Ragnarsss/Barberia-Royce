/** Pesos chilenos como los muestra el sitio: `4000` → `$4.000` (RN-01 de HU-CNT-001). */
export function formatClp(amount: number): string {
  return `$${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

/** Un monto en pesos, con o sin puntos: el punto solo separa miles, así que `1.5` o `15.00` no lo son. */
const CLP_AMOUNT = /^\$?(\d+|\d{1,3}(\.\d{3})+)$/;

/** Inversa de `formatClp`: `$15.000` → `15000`. Devuelve `NaN` si no es un monto. */
export function parseClp(text: string): number {
  return CLP_AMOUNT.test(text) ? Number(text.replace(/[$.]/g, "")) : Number.NaN;
}
