import { Calendar } from "lucide-react";
import { Photo } from "@/components/common/Photo/Photo";
import { useBookingUrl } from "@/branch/useBookingUrl";
import { trackReserve } from "@/analytics/track";
import { isYes } from "@/content/texts";
import { useSiteText } from "@/content/useSiteContent";
import { PROMISE_PILLARS } from "@/data/promisePillars";
import styles from "./PromiseSection.module.css";

/** En el celular la foto ocupa el 40 % de la fila; entre 769 y 1024 px, 14rem; desde 1025 px, media columna de la lista. */
const PILLAR_SIZES = "(min-width: 1025px) 21rem, (min-width: 769px) 14rem, 40vw";

export interface PromiseSectionProps {
  /** Encuadre que pone cada página sobre la frase: la sucursal en la landing y la marca en `/nosotros`. */
  eyebrow: string;
}

/**
 * Promesa (BR-159, HU-INFO-007, RF-INFO-014): una frase y los pilares que la prueban, cada uno con su foto
 * real del local, y al final el botón de reserva de la sucursal activa. Va como franja en la landing de cada sucursal y en
 * `/nosotros`; cada página pone su encuadre (`eyebrow`). Coquimbo usa por ahora las fotos del local de La Serena
 * (decisión del usuario, 2026-12-14). Los colores son alias de rol, así que toma el tema de cada sucursal.
 *
 * Dirección B, «promesa y pruebas» (decisión del usuario, 2026-12-12): en el celular, la frase arriba y una fila por pilar
 * con la foto a un lado; en escritorio, la frase y el botón quedan fijos (`position: sticky`) mientras pasan los pilares.
 * Los textos y el interruptor de cada pilar salen de la hoja: un pilar con `.activo` distinto de «SI» no se muestra, y sin
 * pilares no hay sección.
 *
 * El corte diagonal con que se descubre cada foto es solo CSS, atado al scroll (`animation-timeline: view()`): no depende de
 * JavaScript ni de un IntersectionObserver. Si el navegador no lo soporta o el visitante pide «reducir movimiento», la foto
 * se ve directamente. La prueba nunca queda oculta.
 */
export function PromiseSection({ eyebrow }: PromiseSectionProps) {
  const text = useSiteText();
  const bookingUrl = useBookingUrl();
  const pillars = PROMISE_PILLARS.filter((pillar) => isYes(text(pillar.active)));

  if (pillars.length === 0) return null;

  return (
    <section className={styles.promise} aria-labelledby="promesa-titulo">
      <div className={styles.inner}>
        <div className={styles.aside}>
          <header className={styles.head}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h2 id="promesa-titulo" className={styles.title}>
              {text("promesa.frase")}
            </h2>
          </header>
          <div className={styles.action}>
            <a className={styles.cta} href={bookingUrl} target="_blank" rel="noopener noreferrer" onClick={trackReserve("promesa")}>
              <Calendar size={20} aria-hidden="true" focusable="false" />
              {text("promesa.boton")}
            </a>
          </div>
        </div>

        <ol className={styles.list}>
          {pillars.map((pillar, index) => (
            <li key={pillar.id} className={styles.pillar}>
              <div className={styles.media}>
                <Photo photo={pillar.photo} sizes={PILLAR_SIZES} alt={pillar.alt} img={{ style: { objectPosition: pillar.position } }} />
              </div>
              <div className={styles.body}>
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.pillarTitle}>{text(pillar.title)}</h3>
                <p className={styles.line}>{text(pillar.line)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
