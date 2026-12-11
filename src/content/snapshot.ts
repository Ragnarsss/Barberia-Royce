import { servicesList } from "./snapshot/services";
import { productsList } from "./snapshot/products";
import { teamMembersList } from "./snapshot/team";
import { FAQ_LIST } from "./snapshot/faq";
import { business } from "./snapshot/business";
import { locations } from "./snapshot/locations";
import type { SiteContent } from "./types";

/**
 * Respaldo del contenido (ADR-008, RF-CNT-003): lo que el sitio publica cuando la hoja no está configurada,
 * no responde o es inválida. Los catálogos y los datos del negocio viven en `./snapshot/` (antes `src/data/`); este archivo
 * los reúne. El build nunca lo modifica: lo actualiza el desarrollador cuando el dueño confirma contenido
 * nuevo (se copia el contenido vigente de la hoja a `./snapshot/*.ts`).
 *
 * Es un archivo aparte (BR-141) porque los plugins del build lo cargan por su ruta, sin pasar por el módulo
 * virtual: `siteContentPlugin.ts` para completar lo que la hoja no traiga y `routeHeadPlugin.ts` cuando no hay hoja.
 */
export const snapshot: SiteContent = {
  services: servicesList,
  products: productsList,
  team: teamMembersList,
  faq: FAQ_LIST,
  texts: {},
  textsByBranch: { coquimbo: {}, "la-serena": {} },
  business,
  locations,
};
