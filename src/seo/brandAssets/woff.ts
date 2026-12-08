import { inflateSync } from "node:zlib";

/**
 * Convierte una fuente WOFF (versión 1) en la fuente original (TTF/OTF), sin dependencias (BR-137).
 *
 * Solo se usa al construir: las imágenes para compartir escriben la dirección con Montserrat, que en el repo existe solo
 * como WOFF/WOFF2 (`@fontsource`), y el motor de texto de `sharp` necesita la fuente sin comprimir. Así el texto no
 * depende de las fuentes instaladas en la máquina que construye (en Vercel puede no haber ninguna).
 *
 * Un WOFF es la misma fuente con cada tabla comprimida por separado con zlib: se descomprime cada tabla y se vuelve a
 * escribir el índice de la fuente (formato `sfnt`), con las tablas alineadas a 4 bytes.
 */
const WOFF_SIGNATURE = 0x774f4646; // «wOFF»
const WOFF_HEADER = 44;
const WOFF_ENTRY = 20;
const SFNT_HEADER = 12;
const SFNT_ENTRY = 16;

export function woffToSfnt(woff: Uint8Array): Uint8Array {
  const input = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  if (woff.byteLength < WOFF_HEADER || input.getUint32(0) !== WOFF_SIGNATURE) {
    throw new Error("[woff] el archivo no es un WOFF (versión 1).");
  }

  const flavor = input.getUint32(4);
  const count = input.getUint16(12);
  const tables = Array.from({ length: count }, (_, index) => {
    const entry = WOFF_HEADER + index * WOFF_ENTRY;
    const offset = input.getUint32(entry + 4);
    const compressed = input.getUint32(entry + 8);
    const length = input.getUint32(entry + 12);
    const raw = woff.subarray(offset, offset + compressed);
    return {
      tag: input.getUint32(entry),
      checksum: input.getUint32(entry + 16),
      // Una tabla que no ganaba nada comprimida viene tal cual (mismo largo).
      data: compressed < length ? new Uint8Array(inflateSync(raw)) : raw,
    };
  });

  const padded = (length: number) => length + ((4 - (length % 4)) % 4);
  const size = tables.reduce((total, table) => total + padded(table.data.length), SFNT_HEADER + count * SFNT_ENTRY);
  const sfnt = new Uint8Array(size);
  const output = new DataView(sfnt.buffer);

  // Índice: tipo de fuente, cantidad de tablas y los tres campos de búsqueda binaria que exige el formato.
  const selector = Math.floor(Math.log2(count));
  const range = 2 ** selector * SFNT_ENTRY;
  output.setUint32(0, flavor);
  output.setUint16(4, count);
  output.setUint16(6, range);
  output.setUint16(8, selector);
  output.setUint16(10, count * SFNT_ENTRY - range);

  let offset = SFNT_HEADER + count * SFNT_ENTRY;
  tables.forEach((table, index) => {
    const record = SFNT_HEADER + index * SFNT_ENTRY;
    output.setUint32(record, table.tag);
    output.setUint32(record + 4, table.checksum);
    output.setUint32(record + 8, offset);
    output.setUint32(record + 12, table.data.length);
    sfnt.set(table.data, offset);
    offset += padded(table.data.length);
  });
  return sfnt;
}
