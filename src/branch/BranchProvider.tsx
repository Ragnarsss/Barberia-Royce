import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BRANCH_THEME_COLOR, type Branch } from "@/config/branches";
import { BranchContext } from "./BranchContext";
import { readStoredBranch, writeStoredBranch } from "./branchStorage";
import { branchFromPath, resolveBranch, swapBranchInPath } from "./resolveBranch";
import { withBranchTransition } from "./withBranchTransition";
import { BRANCH_SWITCH_STATE } from "@/transition/curtainState";

/** Tope de espera de la sucursal nueva: si algo impidiera pintarla, la transición no se queda colgada. */
const COMMIT_TIMEOUT_MS = 1000;

/**
 * Decide cuál es la sucursal activa y la deja en `<html data-branch>`, de donde los tokens CSS toman su tema (ADR-010,
 * BR-103). Va dentro del router porque lee la URL y puede navegar.
 */
export function BranchProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [stored, setStored] = useState<Branch | null>(() => branchFromPath(pathname) ?? readStoredBranch());
  const [seenPath, setSeenPath] = useState(pathname);
  const { branch, source } = resolveBranch(pathname, stored);

  // Una portada con prefijo pasa a ser la elección recordada: así `/servicios` la conserva. Se ajusta durante el render
  // (patrón de React para estado derivado de una prop) y se escribe en el navegador en un efecto. Solo cuando la ruta
  // cambia: al volver de `/la-serena` a `/` (BR-133) la elección nueva ya está guardada, y si se readoptara el prefijo
  // mientras la navegación llega, `/` devolvería al visitante a La Serena.
  const fromPath = branchFromPath(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    if (fromPath && fromPath !== stored) setStored(fromPath);
  }
  useEffect(() => {
    if (fromPath) writeStoredBranch(fromPath);
  }, [fromPath]);

  // Quienes esperan que la sucursal nueva esté pintada (la transición de BR-105 toma su captura de «después» entonces).
  const committed = useRef<Array<() => void>>([]);

  // Antes de pintar, para que el tema nunca llegue un cuadro tarde.
  useLayoutEffect(() => {
    document.documentElement.dataset.branch = branch;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BRANCH_THEME_COLOR[branch]);
    committed.current.splice(0).forEach((resolve) => resolve());
  }, [branch]);

  const setBranch = useCallback(
    (next: Branch) => {
      if (next === branch) return;
      withBranchTransition(() => {
        const painted = new Promise<void>((resolve) => {
          committed.current.push(resolve);
          setTimeout(resolve, COMMIT_TIMEOUT_MS);
        });
        // La elección se guarda siempre: desde `/la-serena` a `/` (BR-133) la URL ya no dice cuál es.
        setStored(next);
        writeStoredBranch(next);
        // En una portada (`/` o `/la-serena`) cambiar de sucursal es ir a la portada de la otra; en una página común solo
        // cambia el tema, sin tocar la URL.
        const target = swapBranchInPath(pathname, next);
        // Marca la navegación: ya tiene su cortina, la de rutas no corre (BR-018).
        if (target !== pathname) navigate(target, { state: BRANCH_SWITCH_STATE });
        return painted;
      });
    },
    [branch, pathname, navigate],
  );

  const value = useMemo(() => ({ branch, source, setBranch }), [branch, source, setBranch]);
  return <BranchContext value={value}>{children}</BranchContext>;
}
