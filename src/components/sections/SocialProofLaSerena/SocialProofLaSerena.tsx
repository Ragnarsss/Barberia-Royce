import { motion, useReducedMotion } from "framer-motion";
import { Mic, Trophy } from "lucide-react";
import styles from "./SocialProofLaSerena.module.css";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSiteText } from "@/content/useSiteContent";
import { useRefreshLenis } from "@/hooks/useLenisContext";
import { bentoCell, staggerContainer } from "@/config/animations.config";
import { SITE } from "@/config/constants";
import { FEATURED_TESTIMONIAL, LA_SERENA_ARTISTS, type ArtistKind, type LaSerenaArtist } from "@/data/laSerenaArtists";

const KIND_ICON: Record<ArtistKind, typeof Mic> = { music: Mic, sport: Trophy };

/** Ancho que ocupa cada celda: la grande, dos tercios en escritorio; las otras, un tercio (o media pantalla en el celular). */
const SIZES = {
  feature: "(min-width: 1025px) 66vw, 100vw",
  cell: "(min-width: 1025px) 33vw, (min-width: 769px) 33vw, 50vw",
};

/** Foto con su etiqueta: en un computador aparece al pasar el cursor; en una pantalla táctil está siempre a la vista. */
function ArtistPhoto({ artist, feature, onLoad }: { artist: LaSerenaArtist; feature?: boolean; onLoad: () => void }) {
  const Icon = KIND_ICON[artist.kind];
  return (
    <>
      <img
        className={styles.photo}
        src={artist.src}
        srcSet={artist.srcSet}
        sizes={feature ? SIZES.feature : SIZES.cell}
        alt={artist.alt}
        width={artist.width}
        height={artist.height}
        loading="lazy"
        decoding="async"
        // La sección queda cerca de la primera pantalla: sin esto sus fotos compiten con la del hero por la red (LCP).
        fetchPriority="low"
        style={{ objectPosition: artist.position }}
        onLoad={onLoad}
      />
      <figcaption className={`${styles.tag} ${feature ? styles.tagFeature : ""}`}>
        <Icon className={styles.tagIcon} aria-hidden="true" focusable="false" />
        <span className={styles.tagText}>
          <strong className={styles.tagName}>{artist.name}</strong>
          <span className={styles.tagRole}>{artist.role}</span>
        </span>
      </figcaption>
    </>
  );
}

/**
 * «Respaldados por los mejores» de La Serena (BR-142): un bento que ocupa casi toda la pantalla con las fotos de clientes
 * conocidos, y el título y el testimonio en paneles de vidrio sobre la foto grande. Fondo limpio, sin las figuras con
 * parallax de Coquimbo (`SocialProof1`). Mobile-first: en el celular las celdas se apilan; desde 1025 px es el bento.
 */
export function SocialProofLaSerena() {
  const siteText = useSiteText();
  const { ref, controls } = useScrollAnimation({ amount: 0.1 });
  const reducedMotion = useReducedMotion() ?? false;
  const refreshLenis = useRefreshLenis();
  const [featured, ...rest] = LA_SERENA_ARTISTS;
  // Con «reducir movimiento» todo está a la vista desde el principio, sin desvanecerse.
  const reveal = reducedMotion ? {} : { initial: "hidden", animate: controls, variants: bentoCell };

  return (
    <section id="social-proof-1" className={styles.section} aria-labelledby="social-proof-ls-title">
      <motion.div
        ref={ref}
        className={styles.bento}
        initial={reducedMotion ? false : "hidden"}
        animate={reducedMotion ? undefined : controls}
        variants={staggerContainer}
      >
        <motion.figure className={`${styles.cell} ${styles.feature}`} {...reveal}>
          <ArtistPhoto artist={featured} feature onLoad={refreshLenis} />
          <div className={styles.featureContent}>
            <div className={`${styles.glass} ${styles.header}`}>
              <h2 id="social-proof-ls-title" className={styles.title}>
                {siteText("socialproof1.titulo")}
              </h2>
              <p className={styles.subtitle}>{siteText("socialproof1.subtitulo")}</p>
            </div>
            <blockquote className={`${styles.glass} ${styles.quote}`}>
              <p className={styles.quoteText}>
                "Cuando necesito un corte que hable por sí solo, confío en {SITE.name}. Su profesionalismo y atención al
                detalle son inigualables."
              </p>
              <footer className={styles.quoteAuthor}>
                <strong>{FEATURED_TESTIMONIAL.author}</strong>
                <span>{FEATURED_TESTIMONIAL.role}</span>
                <span className={styles.quoteBadge}>{FEATURED_TESTIMONIAL.badge}</span>
              </footer>
            </blockquote>
          </div>
        </motion.figure>

        {rest.map((artist) => (
          <motion.figure key={artist.id} className={`${styles.cell} ${styles[artist.id]}`} {...reveal}>
            <ArtistPhoto artist={artist} onLoad={refreshLenis} />
          </motion.figure>
        ))}
      </motion.div>
    </section>
  );
}
