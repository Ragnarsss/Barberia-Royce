import { useEffect, useEffectEvent } from "react";

/**
 * Temporizador declarativo: llama a `callback` cuando pasan `delay` ms. Con `delay` en `null` está apagado; si cambia
 * `resetKey`, la cuenta vuelve a empezar. Al desmontarse o apagarse no queda vivo. Siempre llama al `callback` más
 * reciente sin reiniciar la cuenta.
 */
export function useTimeout(callback: () => void, delay: number | null, resetKey?: unknown): void {
  const onTimeout = useEffectEvent(callback);

  useEffect(() => {
    if (delay === null) return;
    const id = setTimeout(onTimeout, delay);
    return () => clearTimeout(id);
  }, [delay, resetKey]);
}
