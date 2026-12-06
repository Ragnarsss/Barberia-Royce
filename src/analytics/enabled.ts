/**
 * ¿Hay alguna analítica configurada? (BR-044, ADR-007)
 *
 * Sin analítica no hay nada que explicar, así que la página de privacidad (un borrador legal que el dueño aún
 * tiene que validar) no se publica ni se enlaza: el sitio sigue siendo "inerte por defecto". Se evalúa al
 * llamarla, no al cargar el módulo, para poder probarla cambiando las variables de entorno. El build le pasa las suyas
 * (BR-140): decide qué páginas escribe con las variables del build, no con las del proceso que lo ejecuta.
 */
export interface AnalyticsEnv {
  readonly VITE_GA_MEASUREMENT_ID?: string;
  readonly VITE_VERCEL_ANALYTICS?: string;
}

export function analyticsEnabled(env: AnalyticsEnv = import.meta.env): boolean {
  return Boolean(env.VITE_GA_MEASUREMENT_ID) || env.VITE_VERCEL_ANALYTICS === "true";
}
