/** Módulo y multiplicador del generador de Lehmer (el «mínimo estándar» de Park y Miller). */
const MODULUS = 2147483647;
const MULTIPLIER = 16807;

/**
 * Un generador de números en [0, 1) que, con la misma semilla, da siempre la misma secuencia. Sirve donde el azar debe
 * poder repetirse (que un cálculo repetido dé el mismo resultado) y en los tests. No es para nada de seguridad.
 */
export function createSeededRandom(seed: number): () => number {
  // El estado nunca puede ser 0 (ni múltiplo del módulo): se quedaría en 0 para siempre.
  let state = Math.abs(Math.trunc(seed)) % MODULUS || 1;
  return () => {
    state = (state * MULTIPLIER) % MODULUS;
    return (state - 1) / (MODULUS - 1);
  };
}
