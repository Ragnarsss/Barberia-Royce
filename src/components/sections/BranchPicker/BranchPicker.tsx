import { BRANCHES, BRANCH_LABEL, type Branch } from "@/config/branches";
import { FixedShape } from "@/components/common/FixedShape/FixedShape";
import coquimbo400w from "@/assets/optimized/branch_coquimbo_400w.webp";
import coquimbo697w from "@/assets/optimized/branch_coquimbo_697w.webp";
import laSerena480w from "@/assets/optimized/branch_la_serena_480w.webp";
import laSerena874w from "@/assets/optimized/branch_la_serena_874w.webp";
import { PICKER_FIGURES } from "./pickerFigures";
import styles from "./BranchPicker.module.css";

/** La foto del local de cada mitad, en dos anchos, con el tamaño real de la grande (evita saltos de diseño). */
const PHOTO = {
  coquimbo: { src: coquimbo697w, srcSet: `${coquimbo400w} 400w, ${coquimbo697w} 697w`, width: 697, height: 615 },
  "la-serena": { src: laSerena874w, srcSet: `${laSerena480w} 480w, ${laSerena874w} 874w`, width: 874, height: 583 },
} as const satisfies Record<Branch, { src: string; srcSet: string; width: number; height: number }>;

/** El ancho de cada mitad dentro del diálogo (BR-134): en móvil, todo; desde 769 px, la mitad de sus 60rem. */
const PHOTO_SIZES = "(min-width: 769px) 30rem, 100vw";

interface BranchPickerProps {
  /** La sucursal activa: queda marcada y con sus colores. */
  current: Branch;
  onSelect: (branch: Branch) => void;
}

function Half({ branch, current, onSelect }: BranchPickerProps & { branch: Branch }) {
  const { src, srcSet, width, height } = PHOTO[branch];
  return (
    <button
      type="button"
      className={`${styles.half} ${styles[branch]}`}
      aria-current={branch === current ? "true" : undefined}
      onClick={() => onSelect(branch)}
    >
      <img className={styles.photo} src={src} srcSet={srcSet} sizes={PHOTO_SIZES} width={width} height={height} alt="" decoding="async" />
      <span className={styles.figures} aria-hidden="true">
        {PICKER_FIGURES[branch].map((shape, index) => (
          <span key={index} className={styles.figure}>
            <FixedShape shape={shape} />
          </span>
        ))}
      </span>
      <span className={styles.name}>{BRANCH_LABEL[branch]}</span>
    </button>
  );
}

/**
 * Las dos mitades del selector de sucursal (BR-106, BR-134): una por sucursal, con la foto de su local. Van en escala de
 * grises salvo la activa, y se iluminan con el cursor encima o el foco. Vive dentro del diálogo del botón de la barra.
 */
export function BranchPicker({ current, onSelect }: BranchPickerProps) {
  return (
    <div className={styles.halves}>
      {BRANCHES.map((branch) => (
        <Half key={branch} branch={branch} current={current} onSelect={onSelect} />
      ))}
    </div>
  );
}
