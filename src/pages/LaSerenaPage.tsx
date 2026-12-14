import { BranchVines } from "@/components/decor/BranchVines";
import { BackToTop } from "@/components/common/BackToTop/BackToTop";
import { SEOHelmet } from "@/components/common/SEOHelmet/SEOHelmet";
import { BenefitsLaSerena } from "../components/sections/BenefitsLaSerena/BenefitsLaSerena";
import { CTA1 } from "../components/sections/CTA1/CTA1";
import { CTA2 } from "../components/sections/CTA2/CTA2";
import { Features } from "../components/sections/Features/Features";
import { Reviews } from "../components/sections/Reviews/Reviews";
import { SocialProofLaSerena } from "../components/sections/SocialProofLaSerena/SocialProofLaSerena";
import { SocialProof2 } from "../components/sections/SocialProof2/SocialProof2";
import { HeroLaSerena } from "../components/sections/HeroLaSerena/HeroLaSerena";
import { lazy, Suspense } from "react";

// La promesa está bajo el pliegue y es un trozo de código aparte, compartido con Coquimbo y /nosotros (BR-159): llega
// después del primer pintado y no retrasa el LCP.
const PromiseSection = lazy(() =>
  import("../components/sections/PromiseSection/PromiseSection").then((m) => ({ default: m.PromiseSection })),
);

/**
 * Portada de La Serena (BR-106): su hero propio y, debajo, las mismas secciones de la home, que ya se ven con el tema de la
 * sucursal activa (BR-104). Las fotos y los textos de esas secciones son los de siempre hasta que haya los de La Serena.
 * Es una página aparte y se carga con `lazy`: con Coquimbo no se descarga.
 */
export function LaSerenaPage() {
  return (
    <>
      <SEOHelmet route="laSerena" />
      <HeroLaSerena />
      <CTA1 />
      <SocialProofLaSerena />
      <BenefitsLaSerena />
      {/* Promesa → pruebas → testimonios (BR-159) */}
      <Suspense fallback={null}>
        <PromiseSection eyebrow="Nuestra promesa" />
      </Suspense>
      <Reviews />
      <BranchVines sides="both">
        <Features />
      </BranchVines>
      <SocialProof2 />
      <CTA2 />
      <BackToTop />
    </>
  );
}
