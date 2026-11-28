import { motion, useReducedMotion } from "framer-motion";
import { ROUTE_CURTAIN_EASE, routeCurtain } from "@/config/animations.config";
import { CURTAIN_TIMING, dispatchCurtain, useCurtainState } from "./curtainState";
import { NEON_SIGN_PATHS, NEON_SIGN_VIEWBOX } from "./neonSign";
import styles from "./RouteCurtain.module.css";

/** Al desvanecerse la cortina, el foco va al título de la página nueva (o al contenido), sin mover el scroll. */
function focusNewPage() {
  const main = document.getElementById("main-content");
  const heading = main?.querySelector<HTMLElement>("h1");
  const target = heading ?? main;
  if (!target) return;
  if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

/**
 * Cortina entre rutas (BR-018, HU-EXP-004 CA-43): una versión quieta del loader de entrada, con el letrero ya encendido
 * sobre la pared de ladrillo. Aparece y se desvanece con un fundido, sin desplazarse (decisión del usuario, 2026-11-28),
 * y sin parpadeo: se ve en cada navegación. Solo existe mientras hay una transición; tapa la página, no la barra. Es
 * decorativa: `aria-hidden`, sin foco propio.
 */
export function RouteCurtain() {
  const { phase } = useCurtainState();
  const reducedMotion = useReducedMotion() ?? false;
  if (phase === "idle") return null;

  const target = phase === "revealing" ? "revealing" : "covering";
  const ms = reducedMotion ? CURTAIN_TIMING.REDUCED_MS : target === "covering" ? CURTAIN_TIMING.COVER_MS : CURTAIN_TIMING.REVEAL_MS;

  return (
    <motion.div
      className={styles.curtain}
      data-phase={phase}
      aria-hidden="true"
      variants={routeCurtain}
      initial="hidden"
      animate={target}
      transition={{ duration: ms / 1000, ease: ROUTE_CURTAIN_EASE }}
      onAnimationComplete={(definition) => {
        if (definition === "covering") dispatchCurtain({ type: "covered" });
        if (definition === "revealing") {
          dispatchCurtain({ type: "revealed" });
          focusNewPage();
        }
      }}
    >
      <svg className={styles.sign} viewBox={NEON_SIGN_VIEWBOX} focusable="false">
        <g className={styles.halo}>
          {NEON_SIGN_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g className={styles.core}>
          {NEON_SIGN_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
    </motion.div>
  );
}
