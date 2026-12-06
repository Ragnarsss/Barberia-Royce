import { HeadTags } from "@/components/common/SEOHelmet/SEOHelmet";
import { Link } from "react-router-dom";
import { CalendarCheck, Home } from "lucide-react";
import { notFoundHead } from "@/seo/routeHead";
import { useSiteContent } from "@/content/useSiteContent";
import { useBookingUrl } from "@/branch/useBookingUrl";
import { trackReserve } from "@/analytics/track";
import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  const { business } = useSiteContent();
  const bookingUrl = useBookingUrl();
  return (
    <section className={styles.container} aria-labelledby="not-found-title">
      <HeadTags head={notFoundHead()} />

      <div className={styles.content}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 id="not-found-title" className={styles.title}>
          Esta página no existe
        </h1>
        <p className={styles.description}>
          Puede que el enlace esté mal escrito o que la página se haya movido.
          Vuelve al inicio o reserva tu hora directamente.
        </p>

        <div className={styles.actions}>
          <Link to="/" className={styles.primaryAction}>
            <Home size={20} aria-hidden="true" />
            Volver al inicio
          </Link>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryAction}
            onClick={trackReserve("404")}
          >
            <CalendarCheck size={20} aria-hidden="true" />
            {business.booking.label}
            <span className={styles.srOnly}> (se abre en una pestaña nueva)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
