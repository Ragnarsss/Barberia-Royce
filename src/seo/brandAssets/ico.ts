/**
 * Arma un `favicon.ico` con varios PNG adentro (BR-137). `sharp` no escribe ICO, pero desde Windows Vista un ICO puede
 * guardar cada medida como un PNG tal cual: basta un índice (cabecera de 6 bytes y una entrada de 16 por imagen) y
 * después los PNG, uno tras otro.
 */
const HEADER = 6;
const ENTRY = 16;
const MAX_SIZE = 256;

export interface IcoImage {
  /** Lado en píxeles; el PNG tiene que ser cuadrado y medir eso. */
  size: number;
  png: Uint8Array;
}

export function pngsToIco(images: readonly IcoImage[]): Uint8Array {
  const tooBig = images.find((image) => image.size < 1 || image.size > MAX_SIZE);
  if (tooBig) throw new Error(`[ico] un ícono de ${tooBig.size} px no cabe en un ICO: la medida va de 1 a ${MAX_SIZE}.`);

  const dataStart = HEADER + images.length * ENTRY;
  const ico = new Uint8Array(dataStart + images.reduce((total, image) => total + image.png.length, 0));
  const view = new DataView(ico.buffer);

  view.setUint16(0, 0, true); // reservado
  view.setUint16(2, 1, true); // 1 = ícono (2 sería cursor)
  view.setUint16(4, images.length, true);

  let offset = dataStart;
  images.forEach((image, index) => {
    const entry = HEADER + index * ENTRY;
    // Ancho y alto en un byte: 256 se escribe 0.
    view.setUint8(entry, image.size % MAX_SIZE);
    view.setUint8(entry + 1, image.size % MAX_SIZE);
    view.setUint8(entry + 2, 0); // sin paleta
    view.setUint8(entry + 3, 0);
    view.setUint16(entry + 4, 1, true); // planos de color
    view.setUint16(entry + 6, 32, true); // bits por píxel
    view.setUint32(entry + 8, image.png.length, true);
    view.setUint32(entry + 12, offset, true);
    ico.set(image.png, offset);
    offset += image.png.length;
  });
  return ico;
}
