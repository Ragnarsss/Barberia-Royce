import { Fragment, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/config/animations.config";
import { SITE } from "@/config/constants";
import { useSiteText } from "@/content/useSiteContent";
import { BrandLettering } from "@/components/common/BrandLettering/BrandLettering";
import { LA_SERENA_PHOTOS } from "@/data/laSerenaPhotos";
import { LCP_SIZES } from "@/assets/lcpPhotos";
import { Photo } from "@/components/common/Photo/Photo";
import { useLenisReady } from "@/hooks/useLenisContext";
import { useNeonLoaderDone } from "@/loader/neonLoader";
import { useHeroCompleteJump } from "./heroComplete";
import { HERO_SERENA_POINTS } from "./heroPoints";
import { splitTitle } from "./titleParts";
import styles from "./HeroLaSerenaMobile.module.css";

/** La foto del local que hace de fondo: la primera de la lista (hoy hay una sola, BR-121). */
const PHOTO = LA_SERENA_PHOTOS[0];

/**
 * Hero de La Serena en el móvil (BR-138, HU-SUC-002 CA-17, RF-SUC-017). La misma estructura que el de Coquimbo (`Hero.tsx`,
 * BR-061): la foto del local a pantalla completa con un velo, el lettering como `h1`, el título, el subtítulo completo y
 * las tres tarjetas, en una sección de alto normal. Entra cuando sale el letrero de neón, como Coquimbo; con «reducir
 * movimiento», sin animación. No hay secuencia: sin lienzo de partículas, sin carruseles y con las barras siempre a la
 * vista.
 */
export function HeroLaSerenaMobile() {
  const text = useSiteText();
  const reducedMotion = useReducedMotion() ?? false;
  const isLenisReady = useLenisReady();
  const isLoaderDone = useNeonLoaderDone();
  const isReady = (isLenisReady || reducedMotion) && isLoaderDone;
  const sectionRef = useRef<HTMLElement>(null);

  // El logo de la barra trae la marca del hero completo (BR-128): aquí no hay secuencia que saltar, así que va arriba.
  useHeroCompleteJump(sectionRef, false);

  const titleParts = splitTitle(text("heroserena.titulo"));

  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby="hero-la-serena-title">
      {/* La foto queda fuera de la entrada animada: se pinta en cuanto llega, detrás del letrero (es el LCP del móvil). */}
      <div className={styles.photo}>
        {/* La precarga del build pide el mismo archivo (src/assets/lcpPhotos.ts, BR-144) */}
        <Photo photo={PHOTO.photo} sizes={LCP_SIZES.laSerenaMobile} priority alt={`Interior de ${SITE.name} en La Serena`} />
      </div>

      <motion.div
        className={styles.content}
        initial={reducedMotion ? false : "hidden"}
        animate={reducedMotion || isReady ? "visible" : "hidden"}
        variants={staggerContainer}
      >
        <h1 id="hero-la-serena-title" className={styles.brand}>
          <BrandLettering className={styles.lettering} animation={reducedMotion ? "none" : "inherit"} shine={!reducedMotion} />
          <span className="sr-only">
            {SITE.brand.prefix} {SITE.brand.name}
          </span>
          <span className="sr-only"> en La Serena</span>
        </h1>

        <motion.h2 className={styles.title} variants={fadeInUp}>
          {/* Una línea de la hoja por bloque, como en escritorio; el espacio entre ellas es para el lector de pantalla. */}
          {titleParts.map((part, index) => (
            <Fragment key={part}>
              {index > 0 && " "}
              <span className={styles.titlePart}>{part}</span>
            </Fragment>
          ))}
        </motion.h2>

        <motion.p className={styles.subtitle} variants={fadeInUp}>
          {text("heroserena.subtitulo")}
        </motion.p>

        <motion.ul className={styles.cards} variants={staggerContainer}>
          {HERO_SERENA_POINTS.map(({ key, Icon }, index) => (
            <motion.li key={key} className={styles.card} variants={fadeInUp}>
              <span className={styles.cardNumber} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={styles.cardIconWrap}>
                <Icon className={styles.cardIcon} aria-hidden="true" focusable="false" />
              </span>
              <span className={styles.cardText}>{text(key)}</span>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
