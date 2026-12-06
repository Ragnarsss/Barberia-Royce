import { afterEach, describe, expect, it } from "vitest";
import { clearPrerenderedHead } from "./clearPrerenderedHead";
import { PRERENDERED_ATTR } from "./routeHead";

// BR-140 (CA-3): con React 19, react-helmet-async no reemplaza las etiquetas que ya están en el HTML, solo agrega las suyas.
// Antes de montar se quitan las del build; si no, la página tendría dos títulos y dos canonical.
afterEach(() => {
  document.head.innerHTML = "";
});

describe("clearPrerenderedHead", () => {
  it("quita las etiquetas que escribió el build y deja las demás", () => {
    document.head.innerHTML = [
      `<title ${PRERENDERED_ATTR}>Servicios</title>`,
      `<meta ${PRERENDERED_ATTR} name="description" content="x">`,
      `<script ${PRERENDERED_ATTR} type="application/ld+json">{}</script>`,
      `<meta name="viewport" content="width=device-width">`,
      `<link rel="icon" href="/favicon.svg">`,
    ].join("");

    clearPrerenderedHead();

    expect(document.head.querySelectorAll(`[${PRERENDERED_ATTR}]`)).toHaveLength(0);
    expect(document.head.querySelector("title")).toBeNull();
    expect(document.head.querySelector('meta[name="viewport"]')).not.toBeNull();
    expect(document.head.querySelector('link[rel="icon"]')).not.toBeNull();
  });

  it("sin etiquetas del build (npm run dev) no hace nada", () => {
    document.head.innerHTML = `<meta name="viewport" content="width=device-width">`;

    clearPrerenderedHead();

    expect(document.head.children).toHaveLength(1);
  });
});
