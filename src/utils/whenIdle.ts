/** Plazo máximo, en ms, que se espera a que el navegador quede libre antes de hacerlo igual. */
const IDLE_TIMEOUT_MS = 3000;
/** Sin `requestIdleCallback` (Safari), el respiro que se da a la carga antes de hacerlo. */
const FALLBACK_DELAY_MS = 1500;

/** Hace `task` cuando el navegador queda libre, para no sumar tareas largas a la carga (TBT). Devuelve cómo cancelarlo. */
export function runWhenIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, FALLBACK_DELAY_MS);
  return () => window.clearTimeout(id);
}
