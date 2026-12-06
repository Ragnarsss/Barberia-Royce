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
 * La ruta de la portada de la otra sucursal: `/` ↔ `/la-serena` (BR-133). Una página común (`/servicios`) queda igual: ahí
 * cambia el tema, no la URL.
 */
export function swapBranchInPath(pathname: string, next: Branch): string {
  const isCover = pathname === "/" || branchFromPath(pathname) !== null;
  return isCover ? BRANCH_PATH[next] : pathname;
}
