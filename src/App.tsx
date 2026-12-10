import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ErrorBoundary } from "react-error-boundary";
import { MotionConfig } from "framer-motion";
import { Layout } from "./components/layout/Layout/Layout";
import { HomePage } from "./pages/HomePage";
import { useCreateLenis } from "./hooks/useCreateLenis";
import { LenisContext } from "./contexts/lenisContextValue";
import { CatastrophicError, reportError } from "./components/common/ErrorBoundary";
import { analyticsEnabled } from "./analytics/enabled";
import { ContentProvider } from "./content/ContentProvider";
import { BranchProvider } from "./branch/BranchProvider";
import { readStoredBranch } from "./branch/branchStorage";
import { storedCoverRedirect } from "./branch/resolveBranch";
import { BRANCH_PATH } from "./config/branches";
import "lenis/dist/lenis.css";
import "./styles/global.css";
import "./styles/variables.css";

// Lazy loading optimizado con code splitting
// La portada de La Serena es otra página y otro trozo de código: con Coquimbo no se descarga (BR-106).
const loadLaSerenaPage = () => import("./pages/LaSerenaPage");
const LaSerenaPage = lazy(() => loadLaSerenaPage().then(m => ({ default: m.LaSerenaPage })));
// Quien guardó La Serena y entra a `/` termina en `/la-serena` (HU-SUC-001 CA-13). Su código se pide ya, en paralelo con el
// arranque, y no recién cuando `HomePage` redirige: acorta la espera bajo la cortina (BR-111 punto 3).
if (storedCoverRedirect(window.location.pathname, readStoredBranch()) === BRANCH_PATH["la-serena"]) void loadLaSerenaPage();
const LocationPage = lazy(() => import("./pages/LocationPage").then(m => ({ default: m.LocationPage })));
const ProductsPage = lazy(() => import("./pages/ProductsPage").then(m => ({ default: m.ProductsPage })));
const ServicesPage = lazy(() => import("./pages/ServicesPage").then(m => ({ default: m.ServicesPage })));
const TeamPage = lazy(() => import("./pages/TeamPage").then(m => ({ default: m.TeamPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then(m => ({ default: m.AboutPage })));
const FAQPage = lazy(() => import("./pages/FAQPage").then(m => ({ default: m.FAQPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage").then(m => ({ default: m.PrivacyPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));

function App() {
  const lenis = useCreateLenis();

  return (
    // Último recurso: errores fuera de las páginas (router, Lenis, layout).
    // Los errores de una página los contiene RouteErrorBoundary dentro del Layout (BR-019).
    <ErrorBoundary fallback={<CatastrophicError />} onError={reportError}>
      <HelmetProvider>
        <ContentProvider>
        {/* Con "reducir movimiento" framer-motion omite las animaciones de transformación (BR-017) */}
        <MotionConfig reducedMotion="user">
          <LenisContext value={lenis}>
            <BrowserRouter>
              <BranchProvider>
              {/* El scroll al cambiar de página lo maneja RouteTransition, dentro del Layout (BR-135). */}
              <Routes>
                <Route path="/" element={<Layout />}>
                  {/* `/` es la portada de Coquimbo, la sucursal principal (ADR-010, enmienda 2026-11-30, BR-133). */}
                  <Route index element={<HomePage />} />
                  {/* La portada de La Serena lleva su prefijo (ADR-010, BR-103). Distingue mayúsculas: /LA-SERENA no es una sucursal. */}
                  <Route path="la-serena" caseSensitive element={<LaSerenaPage />} />
                  {/* El servidor ya redirige `/coquimbo` con un 301 (`vercel.json`); esto cubre el servidor de desarrollo y los enlaces internos viejos. */}
                  <Route path="coquimbo" caseSensitive element={<Navigate to={BRANCH_PATH.coquimbo} replace />} />
                  <Route path="servicios" element={<ServicesPage />} />
                  <Route path="productos" element={<ProductsPage />} />
                  <Route path="equipo" element={<TeamPage />} />
                  <Route path="ubicacion" element={<LocationPage />} />
                  <Route path="nosotros" element={<AboutPage />} />
                  <Route path="preguntas-frecuentes" element={<FAQPage />} />
                  {/* Solo existe si hay analítica configurada: es un borrador legal por validar (BR-044) */}
                  {analyticsEnabled() && <Route path="privacidad" element={<PrivacyPage />} />}
                  {/* Cualquier ruta inexistente (BR-003) */}
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
              </BranchProvider>
            </BrowserRouter>
          </LenisContext>
        </MotionConfig>
        </ContentProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
