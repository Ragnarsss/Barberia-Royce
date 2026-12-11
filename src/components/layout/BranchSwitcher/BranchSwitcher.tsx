import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { BRANCH_LABEL, type Branch } from "@/config/branches";
import { useBranch } from "@/branch/useBranch";
import { FixedShape } from "@/components/common/FixedShape/FixedShape";
import { SP2_HEXAGON_BY_BRANCH } from "@/components/sections/SocialProof2/sp2Shapes";
import { BranchDialog } from "./BranchDialog";
import styles from "./BranchSwitcher.module.css";

interface BranchSwitcherProps {
  className?: string;
  /** Con espacio de sobra (el menú móvil): suma el ícono de ubicación y más relleno. En la barra va compacto. */
  roomy?: boolean;
  /** Se llama tras elegir una sucursal en el diálogo (el menú móvil se cierra). */
  onSelect?: () => void;
}

/**
 * Control para cambiar de sucursal (BR-134, HU-SUC-001 CA-14): un botón con la figura del tema y el nombre de la sucursal
 * activa, que abre el selector en un diálogo modal. La figura pasa de hexágono a cuadrado al cambiar (`FixedShape`,
 * RF-SUC-005). El diálogo solo se abre con este botón, nunca solo: un modal al llegar desde un buscador penaliza.
 */
export function BranchSwitcher({ className = "", roomy = false, onSelect }: BranchSwitcherProps) {
  const { branch, setBranch } = useBranch();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  function choose(next: Branch) {
    setOpen(false);
    // `setBranch` no hace nada con la sucursal activa; con la otra, navega entre portadas o solo cambia el tema (BR-133).
    setBranch(next);
    onSelect?.();
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`${styles.trigger} ${roomy ? styles.roomy : ""} ${className}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {roomy && <MapPin className={styles.pin} size={16} aria-hidden="true" />}
        <span className={styles.marker} aria-hidden="true">
          <FixedShape shape={SP2_HEXAGON_BY_BRANCH[branch]} />
        </span>
        <span className={styles.srOnly}>Sucursal:</span>{" "}
        {BRANCH_LABEL[branch]}
      </button>
      {open && <BranchDialog returnFocusTo={trigger} onClose={() => setOpen(false)} onSelect={choose} />}
    </>
  );
}
