import type Lenis from "lenis";

/**
 * Lleva el scroll arriba y refresca Lenis. Un solo rAF garantiza que el resize ocurre post-paint del nuevo contenido;
 * el setTimeout cubre imágenes o componentes lazy que alteran el layout. Devuelve la limpieza.
 */
export function resetScroll(lenis: Lenis | null): () => void {
    let frameId: number | undefined;
    let resizeTimeoutId: number | undefined;

    if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        frameId = window.requestAnimationFrame(() => {
            lenis.resize();
            resizeTimeoutId = window.setTimeout(() => lenis.resize(), 300);
        });
    } else {
        window.scrollTo(0, 0);
    }

    return () => {
        if (frameId !== undefined) window.cancelAnimationFrame(frameId);
        if (resizeTimeoutId !== undefined) window.clearTimeout(resizeTimeoutId);
    };
}
