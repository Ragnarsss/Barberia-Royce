import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import styles from "./Layout.module.css";
import { Navbar } from "../Navbar/Navbar";
import { Footer } from "../Footer/Footer";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar/ScrollProgressBar";
import { SkipLink } from "@/components/common/SkipLink/SkipLink";
import { RouteErrorBoundary } from "@/components/common/ErrorBoundary";
import { PromoGate } from "@/promo/PromoGate";
import { CurtainOutlet } from "@/transition/CurtainOutlet";
import { RouteTransition } from "@/transition/RouteTransition";

// Google Analytics y su aviso de consentimiento solo existen si hay un ID de medición (BR-037).
// Con la variable ausente la condición es constante en el build: ni este código ni el de Google
// llegan al sitio (RNF-PRIV-001).
const gaMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
const AnalyticsRoot = gaMeasurementId
  ? lazy(() => import("@/analytics/AnalyticsRoot").then((m) => ({ default: m.AnalyticsRoot })))
  : null;

export const Layout = () => {
  // `/` es la portada para elegir sucursal (BR-106): sin barra de navegación, que sería elegir dos veces
  const chooser = useLocation().pathname === ROUTES.home.path;

  return (
    <div className={styles.layout}>
      <SkipLink />
      {AnalyticsRoot && gaMeasurementId && (
        <Suspense fallback={null}>
          <AnalyticsRoot measurementId={gaMeasurementId} />
        </Suspense>
      )}
      <ScrollProgressBar />
      {!chooser && <Navbar />}
      {/* Cortina entre rutas (BR-018, BR-135): la página vieja queda a la vista hasta que la cortina tapa. */}
      <RouteTransition>
        <main id="main-content" role="main" tabIndex={-1} className={`${styles.main} ${chooser ? styles.bare : ""}`}>
          <RouteErrorBoundary>
            <CurtainOutlet />
          </RouteErrorBoundary>
        </main>
      </RouteTransition>
      <Footer />
      <PromoGate />
    </div>
  );
};
