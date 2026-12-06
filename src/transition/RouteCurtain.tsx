import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ROUTE_CURTAIN_EASE, routeCurtain } from "@/config/animations.config";
import { CURTAIN_TIMING } from "./curtainState";
import { NEON_SIGN_PATHS, NEON_SIGN_VIEWBOX } from "./neonSign";
import styles from "./RouteCurtain.module.css";

interface RouteCurtainProps {
  /** Mientras es `true` la cortina aparece y tapa; al pasar a `false` se desvanece. */
  show: boolean;
  /** Terminó de aparecer: ya tapa la página. */
  onCovered: () => void;
  /** Terminó de desvanecerse. */
  onHidden: () => void;
}

const fade = (ms: number) => ({ duration: ms / 1000, ease: ROUTE_CURTAIN_EASE });

/**
 * Cortina entre rutas (BR-018, HU-EXP-004 CA-43): una versión quieta del loader de entrada, con el letrero ya encendido
 * sobre la pared de ladrillo. Aparece y se desvanece con un fundido, sin desplazarse (decisión del usuario, 2026-11-28),
 * y sin parpadeo: se ve en cada navegación. Tapa la página, no la barra. Es decorativa: `aria-hidden`, sin foco propio.
 * Solo dibuja: cuándo se ve lo decide `useRouteCurtain` (BR-135).
 */
export function RouteCurtain({ show, onCovered, onHidden }: RouteCurtainProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const variants = {
    hidden: { ...routeCurtain.hidden, transition: fade(reducedMotion ? CURTAIN_TIMING.REDUCED_MS : CURTAIN_TIMING.REVEAL_MS) },
    visible: { ...routeCurtain.visible, transition: fade(reducedMotion ? CURTAIN_TIMING.REDUCED_MS : CURTAIN_TIMING.COVER_MS) },
  };

  return (
    <AnimatePresence onExitComplete={onHidden}>
      {show && (
        <motion.div
          key="route-curtain"
          className={styles.curtain}
          data-route-curtain=""
          aria-hidden="true"
          variants={variants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onAnimationComplete={(variant) => variant === "visible" && onCovered()}
        >
          <NeonSign />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NeonSign() {
  return (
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
  );
}
