import { PRERENDERED_ATTR } from "./routeHead";

/**
 * Quita del `<head>` las etiquetas que escribió el build para esta ruta (BR-140). Se llama justo antes de montar React:
 * con React 19, `react-helmet-async` no reemplaza las etiquetas que ya existen, solo agrega las suyas, y sin esto la
 * página quedaría con dos títulos y dos canonical. Los rastreadores sin JavaScript ya leyeron el HTML; con JavaScript,
 * `SEOHelmet` vuelve a poner lo mismo (los dos salen de `routeHead`).
 */
export function clearPrerenderedHead(doc: Document = document): void {
  doc.head.querySelectorAll(`[${PRERENDERED_ATTR}]`).forEach((element) => element.remove());
}
