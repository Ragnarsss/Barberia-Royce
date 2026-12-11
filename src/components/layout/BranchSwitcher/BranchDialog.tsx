import { useEffect, useId, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { Branch } from "@/config/branches";
import { useBranch } from "@/branch/useBranch";
import { useLenisInstance } from "@/hooks/useLenisContext";
import { BranchPicker } from "@/components/sections/BranchPicker/BranchPicker";
import styles from "./BranchDialog.module.css";

interface BranchDialogProps {
  /** El botón que lo abrió: recibe el foco al cerrarse (Safari no enfoca un botón al tocarlo, así que no basta con el activo). */
  returnFocusTo: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSelect: (branch: Branch) => void;
}

/**
 * El selector de sucursal como diálogo modal (BR-134), con `<dialog>` nativo: `showModal()` deja el resto de la página
 * inerte (el foco no sale) y Escape lo cierra. Mientras está abierto la página no se desplaza. Se monta solo cuando está
 * abierto, así sus fotos no se descargan antes.
 */
export function BranchDialog({ returnFocusTo, onClose, onSelect }: BranchDialogProps) {
  const { branch } = useBranch();
  const lenis = useLenisInstance();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = returnFocusTo.current;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    dialog.showModal();
    lenis?.stop();
    root.style.overflow = "hidden";
    return () => {
      dialog.close();
      lenis?.start();
      root.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [lenis, returnFocusTo]);

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      // Escape: lo cierra React al desmontarlo, para que el estado y el DOM no se separen
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // El fondo es parte del propio <dialog>: un clic en él tiene como destino el diálogo, no su contenido
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.panel} data-lenis-prevent>
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            Elige tu sucursal
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
            <X aria-hidden="true" />
          </button>
        </div>
        <BranchPicker current={branch} onSelect={onSelect} />
      </div>
    </dialog>,
    document.body,
  );
}
