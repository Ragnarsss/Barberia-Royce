import { motion, useTransform } from "framer-motion";
import { Calendar } from "lucide-react";
import styles from "./CTA2.module.css";
import { WhatsAppIcon } from "@/components/icons";
import { PHOTOS, type PictureAsset } from "@/assets/photos";
import { MotionPhoto } from "@/components/common/Photo/Photo";
import { useBranch } from "@/branch/useBranch";
import type { Branch } from "@/config/branches";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useScrollDirection } from "@/hooks/useScrollMotion";
import { useParallaxProgress, useSlowLayer } from "@/hooks/useParallaxLayers";
import { trackReserve, trackWhatsApp } from "@/analytics/track";
import { useSiteContent, useSiteText } from "@/content/useSiteContent";
import { useBookingUrl } from "@/branch/useBookingUrl";
import { scaleIn } from "@/config/animations.config";

/**
 * La foto de fondo de cada sucursal (ADR-010, nivel 2; La Serena desde BR-121). La de La Serena es oscura y lleva la cara
 * arriba: sube el encuadre y usa un velo más denso para que el texto se lea.
 */
const CTA2_PHOTO = {
  coquimbo: {
    photo: PHOTOS.crew,
    position: undefined,
    overlay: styles.overlay,
    alt: "Equipo profesional de barberos de Royce Barbería trabajando en un ambiente moderno y exclusivo",
  },
  "la-serena": {
    photo: PHOTOS.laSerenaSpray,
    position: "center 12%",
    overlay: `${styles.overlay} ${styles.overlayDense}`,
    alt: "Barbero de Royce Barbería La Serena peinando a un cliente con spray",
  },
} as const satisfies Record<Branch, { photo: PictureAsset; position: string | undefined; overlay: string; alt: string }>;

export function CTA2() {
  const { business } = useSiteContent();
  const bookingUrl = useBookingUrl();
  const background = CTA2_PHOTO[useBranch().branch];
  const siteText = useSiteText();
  const { ref, controls } = useScrollAnimation();
  const direction = useScrollDirection();

  const { ref: sectionRef, scrollYProgress } = useParallaxProgress();
  const layers = { slow: useSlowLayer(scrollYProgress) };

  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.15, 1.3]);
  const imageFilter = useTransform(direction, (value) => (value === 1 ? "brightness(1)" : "brightness(0.95)"));

  return (
    <section id="cta-2" ref={sectionRef} className={styles.cta}>
      {/* La foto de fondo (BR-144): el <picture> lleva la escala y el brillo; la <img> lo llena */}
      <MotionPhoto
        className={styles.backgroundPicture}
        style={{
          scale: imageScale,
          filter: imageFilter,
        }}
        photo={background.photo}
        sizes="100vw"
        alt={background.alt}
        img={{ className: styles.backgroundImage, style: { objectPosition: background.position } }}
      />
      <div className={background.overlay}></div>
      <motion.div
        className={styles.content}
        ref={ref}
        initial="hidden"
        animate={controls}
        variants={scaleIn}
        style={{ y: layers.slow.y }}
      >
        <h2 className={styles.title}>{siteText("cta2.titulo")}</h2>
        <p className={styles.subtitle}>
          <strong>Agenda tu hora rápido.</strong> Estamos semanalmente llenando
          agenda a un ritmo increíble, gracias a que nuestros clientes tienen
          <strong> confianza en nuestra calidad.</strong>
        </p>
        <div className={styles.ctaButtons}>
          <a className={styles.ctaButton} href={bookingUrl} target="_blank" rel="noopener noreferrer" onClick={trackReserve("cta2")}>
            <Calendar size={20} />
            Agendar Ahora
          </a>
          <a
            href={business.contact.whatsapp.link}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ctaButtonGhost}
            onClick={trackWhatsApp("cta2")}
          >
            <WhatsAppIcon size={20} />
            Hablemos por WhatsApp
          </a>
        </div>
      </motion.div>
    </section>
  );
}
