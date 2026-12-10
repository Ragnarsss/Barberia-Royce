import { BRANCH_PATH, DEFAULT_BRANCH, isBranch, type Branch } from "@/config/branches";

/** De dónde salió la sucursal activa: el prefijo de la URL, la elección guardada o el valor por defecto. */
export type BranchSource = "url" | "stored" | "default";

/**
 * La sucursal del primer segmento de la URL (`/la-serena/...`), o `null` si no es una portada con prefijo. Coquimbo no
 * lleva prefijo desde BR-133: su portada es `/`, y `/coquimbo` solo existe para redirigir a ella.
 */
export function branchFromPath(pathname: string): Branch | null {
  const first = pathname.split("/")[1];
  return isBranch(first) && first !== "coquimbo" ? first : null;
}

/** ADR-010: el prefijo de la URL manda; si no hay, la elección guardada; si no hay, Coquimbo. */
export function resolveBranch(pathname: string, stored: Branch | null): { branch: Branch; source: BranchSource } {
  const fromPath = branchFromPath(pathname);
  if (fromPath) return { branch: fromPath, source: "url" };
  if (stored) return { branch: stored, source: "stored" };
  return { branch: DEFAULT_BRANCH, source: "default" };
}

/**
 * A qué portada se va quien entra a `/` con otra sucursal guardada (HU-SUC-001 CA-13): `/la-serena` si guardó La Serena,
 * `null` si se queda. Es la regla con la que `HomePage` redirige (con el estado del provider); la app la usa al arrancar,
 * antes de montar nada, para pedir el código de esa portada sin esperar la redirección (BR-111 punto 3).
 */
export function storedCoverRedirect(pathname: string, stored: Branch | null): string | null {
  if (pathname !== BRANCH_PATH.coquimbo || !stored) return null;
  const target = BRANCH_PATH[stored];
  return target === pathname ? null : target;
}

/**
 * La ruta de la portada de la otra sucursal: `/` ↔ `/la-serena` (BR-133). Una página común (`/servicios`) queda igual: ahí
 * cambia el tema, no la URL.
 */
export function swapBranchInPath(pathname: string, next: Branch): string {
  const isCover = pathname === "/" || branchFromPath(pathname) !== null;
  return isCover ? BRANCH_PATH[next] : pathname;
}
