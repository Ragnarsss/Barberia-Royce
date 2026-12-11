import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Mic, Trophy } from "lucide-react";
import styles from "./SocialProofLaSerena.module.css";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSiteText } from "@/content/useSiteContent";
import { useRefreshLenis } from "@/hooks/useLenisContext";
import { useBookingUrl } from "@/branch/useBookingUrl";
import { trackReserve } from "@/analytics/track";
import { bentoCell, staggerContainer } from "@/config/animations.config";
import { SITE } from "@/config/constants";
import { FEATURED_TESTIMONIAL, LA_SERENA_ARTISTS, type ArtistKind, type LaSerenaArtist } from "@/data/laSerenaArtists";

const KIND_ICON: Record<ArtistKind, typeof Mic> = { music: Mic, sport: Trophy };

/** Ancho de cada foto: la grande, media pantalla en escritorio; las otras, un cuarto (o media pantalla en el celular). */
const SIZES = {
  feature: "(min-width: 769px) 50vw, 100vw",
  cell: "(min-width: 769px) 25vw, 50vw",
};

/** Juntas de la grilla de escritorio que se prolongan hasta el borde: el comienzo de cada fila y columna con contenido. */
const GUIDE_ROWS = [2, 3, 4, 5] as const;
const GUIDE_COLUMNS = [2, 3, 4, 5, 6] as const;

/**
 * Celda con foto: la imagen arriba y, debajo y fuera de ella, su número en el recorrido y el oficio. Sobre la foto, al
 * pasar el cursor, la etiqueta con el nombre y el ícono; en una pantalla táctil, la etiqueta está siempre a la vista.
 */
function ArtistCell({ artist, index, feature, reveal, onLoad }: { artist: LaSerenaArtist; index: number; feature?: boolean; reveal: object; onLoad: () => void }) {
  const Icon = KIND_ICON[artist.kind];
  return (
    <motion.figure className={`${styles.cell} ${styles.photoCell} ${styles[artist.id]}`} {...reveal}>
      <div className={styles.frame}>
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
        <span className={styles.tag} aria-hidden="true">
          <Icon className={styles.tagIcon} focusable="false" />
          <strong className={styles.tagName}>{artist.name}</strong>
        </span>
      </div>
      <figcaption className={styles.caption}>
        <span className={styles.index} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        {/* Para el lector de pantalla, el nombre va aquí: la etiqueta sobre la foto es solo visual. */}
        <span className={styles.srOnly}>{artist.name}, </span>
        <span className={styles.role}>{artist.role}</span>
      </figcaption>
    </motion.figure>
  );
}

/**
 * «Respaldados por los mejores» de La Serena (BR-142, dirección B, decisión del usuario 2026-12-10): un bento del alto de
 * la pantalla con un recorrido en Z: título → foto grande (01) → Nico OG (02) → cita → Almighty (03) y Platense (04) →
 * «Agenda tu hora». Los textos son celdas propias, no van sobre las fotos. El único adorno son las juntas de la grilla,
 * que en escritorio se prolongan con líneas finas hasta el borde de la sección.
 */
export function SocialProofLaSerena() {
  const siteText = useSiteText();
  const bookingUrl = useBookingUrl();
  const { ref, controls } = useScrollAnimation({ amount: 0.1 });
  const reducedMotion = useReducedMotion() ?? false;
  const refreshLenis = useRefreshLenis();
  const [featured, second, ...last] = LA_SERENA_ARTISTS;
  // Con «reducir movimiento» todo está a la vista desde el principio, sin desvanecerse.
  const reveal = reducedMotion ? {} : { variants: bentoCell };

  return (
    <section id="social-proof-1" className={styles.section} aria-labelledby="social-proof-ls-title">
      <motion.div
        ref={ref}
        className={styles.bento}
        initial={reducedMotion ? false : "hidden"}
        animate={reducedMotion ? undefined : controls}
        variants={staggerContainer}
      >
        {GUIDE_ROWS.map((line) => (
          <span key={`h${line}`} className={styles.guideRow} style={{ gridRow: line }} aria-hidden="true" />
        ))}
        {GUIDE_COLUMNS.map((line) => (
          <span key={`v${line}`} className={styles.guideColumn} style={{ gridColumn: line }} aria-hidden="true" />
        ))}

        <motion.div className={`${styles.cell} ${styles.intro}`} {...reveal}>
          <h2 id="social-proof-ls-title" className={styles.title}>
            {siteText("socialproof1.titulo")}
          </h2>
          <p className={styles.subtitle}>{siteText("socialproof1.subtitulo")}</p>
        </motion.div>

        <ArtistCell artist={featured} index={0} feature reveal={reveal} onLoad={refreshLenis} />
        <ArtistCell artist={second} index={1} reveal={reveal} onLoad={refreshLenis} />

        <motion.blockquote className={`${styles.cell} ${styles.quote}`} {...reveal}>
          <p className={styles.quoteText}>
            "Cuando necesito un corte que hable por sí solo, confío en {SITE.name}. Su profesionalismo y atención al detalle son
            inigualables."
          </p>
          <footer className={styles.quoteAuthor}>
            <strong>{FEATURED_TESTIMONIAL.author}</strong>
            <span>{FEATURED_TESTIMONIAL.role}</span>
            <span className={styles.quoteBadge}>{FEATURED_TESTIMONIAL.badge}</span>
          </footer>
        </motion.blockquote>

        {last.map((artist, i) => (
          <ArtistCell key={artist.id} artist={artist} index={i + 2} reveal={reveal} onLoad={refreshLenis} />
        ))}


        <motion.a
          className={`${styles.cell} ${styles.cta}`}
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={trackReserve("prueba-social")}
          {...reveal}
        >
          <span>Agenda tu hora</span>
          <ArrowUpRight className={styles.ctaIcon} aria-hidden="true" focusable="false" />
        </motion.a>
      </motion.div>
    </section>
  );
}
