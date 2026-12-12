import { BRANCHES, BRANCH_LABEL, type Branch } from "@/config/branches";
import { FixedShape } from "@/components/common/FixedShape/FixedShape";
import { PHOTOS, type PictureAsset } from "@/assets/photos";
import { Photo } from "@/components/common/Photo/Photo";
import { PICKER_FIGURES } from "./pickerFigures";
import styles from "./BranchPicker.module.css";

/** La foto del local de cada mitad. */
const PHOTO = {
  coquimbo: PHOTOS.coquimboSalon,
  "la-serena": PHOTOS.laSerenaSalon,
} as const satisfies Record<Branch, PictureAsset>;

/** El ancho de cada mitad dentro del diálogo (BR-134): en móvil, todo; desde 769 px, la mitad de sus 60rem. */
const PHOTO_SIZES = "(min-width: 769px) 30rem, 100vw";

interface BranchPickerProps {
  /** La sucursal activa: queda marcada y con sus colores. */
  current: Branch;
  onSelect: (branch: Branch) => void;
}

function Half({ branch, current, onSelect }: BranchPickerProps & { branch: Branch }) {
  return (
    <button
      type="button"
      className={`${styles.half} ${styles[branch]}`}
      aria-current={branch === current ? "true" : undefined}
      onClick={() => onSelect(branch)}
    >
      {/* Se pide al abrir el diálogo, sin esperar a que entre en pantalla: el selector se ve completo de inmediato */}
      <Photo photo={PHOTO[branch]} sizes={PHOTO_SIZES} alt="" img={{ className: styles.photo, loading: "eager" }} />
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
