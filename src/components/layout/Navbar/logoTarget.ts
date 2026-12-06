import { BRANCH_PATH, type Branch } from "@/config/branches";
import type { BranchSource } from "@/branch/resolveBranch";
import { HERO_COMPLETE_STATE } from "@/components/sections/HeroLaSerena/heroComplete";

export interface LogoTarget {
  to: string;
  state: typeof HERO_COMPLETE_STATE | undefined;
}

/**
 * Adónde lleva el logo de la barra (BR-128, HU-SUC-002 CA-16). Con sucursal elegida, directo a su portada, sin pasar por
 * la redirección de `/`; en La Serena, con la marca para aterrizar con el hero completo (Coquimbo no tiene secuencia que
 * saltar). Sin sucursal elegida, a `/` para elegir.
 */
export function logoTarget({ branch, source }: { branch: Branch; source: BranchSource }): LogoTarget {
  if (source === "default") return { to: BRANCH_PATH.coquimbo, state: undefined };
  return { to: BRANCH_PATH[branch], state: branch === "la-serena" ? HERO_COMPLETE_STATE : undefined };
}
