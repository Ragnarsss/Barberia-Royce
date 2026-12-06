import { Navigate } from "react-router-dom";
import { BackToTop } from "@/components/common/BackToTop/BackToTop";
import { SEOHelmet } from "@/components/common/SEOHelmet/SEOHelmet";
import { BRANCH_PATH } from "@/config/branches";
import { useBranch } from "@/branch/useBranch";
import { Benefits } from "../components/sections/Benefits/Benefits";
import { CTA1 } from "../components/sections/CTA1/CTA1";
import { CTA2 } from "../components/sections/CTA2/CTA2";
import { Features } from "../components/sections/Features/Features";
import { Hero } from "../components/sections/Hero/Hero";
import { Reviews } from "../components/sections/Reviews/Reviews";
import { SocialProof1 } from "../components/sections/SocialProof1/SocialProof1";
import { SocialProof2 } from "../components/sections/SocialProof2/SocialProof2";

/**
 * `/`: la portada de Coquimbo, la sucursal principal (ADR-010, enmienda 2026-11-30, BR-133). Quien eligió otra sucursal
 * pasa directo a su portada, sin pintar esta ni su tema (HU-SUC-001 CA-13); un buscador no guarda nada y la ve siempre.
 */
export function HomePage() {
  const { branch, source } = useBranch();

  if (source === "stored" && branch !== "coquimbo") return <Navigate to={BRANCH_PATH[branch]} replace />;

  return (
    <>
      <SEOHelmet route="home" />
      <Hero />
      <CTA1 />
      <SocialProof1 />
      <Benefits />
      <Reviews />
      <Features />
      <SocialProof2 />
      <CTA2 />
      <BackToTop />
    </>
  );
}
