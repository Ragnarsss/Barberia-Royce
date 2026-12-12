import { motion } from "framer-motion";
import type { ComponentPropsWithRef, ImgHTMLAttributes } from "react";
import type { PictureAsset } from "@/assets/photos";
import styles from "./Photo.module.css";

/** Otra foto para otro ancho de pantalla (dirección de arte): el hero muestra una foto en el móvil y otra en escritorio. */
export interface PhotoArt {
  media: string;
  photo: PictureAsset;
  sizes: string;
}

export interface PhotoProps extends Omit<ComponentPropsWithRef<"picture">, "children"> {
  /** La foto del catálogo (`PHOTOS` de `src/assets/photos.ts`). */
  photo: PictureAsset;
  /** Ancho con que se muestra la foto, para que el navegador elija la variante (`sizes`). */
  sizes: string;
  /** Texto alternativo; `""` si la foto es decorativa. */
  alt: string;
  /** Fotos para otros anchos. Van antes que la principal: el navegador usa la primera fuente cuyo `media` coincide. */
  art?: readonly PhotoArt[];
  /** La foto del LCP: se pide en seguida y con prioridad alta. Las demás esperan a acercarse a la pantalla. */
  priority?: boolean;
  /** Atributos de la `<img>` (clase, estilo, `onLoad`). Pueden cambiar `loading`, `decoding` o `fetchPriority`. */
  img?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "alt">;
}

/** Una `<source>` por formato, en el orden del catálogo: el primero es el preferido. */
function sourcesOf(photo: PictureAsset, sizes: string, media?: string) {
  return Object.entries(photo.sources).map(([format, srcSet]) => (
    <source key={`${media ?? "base"}-${format}`} media={media} type={`image/${format}`} srcSet={srcSet} sizes={sizes} />
  ));
}

/**
 * Una foto del catálogo como `<picture>` (BR-144): todas las variantes que generó el build, con `width` y `height`
 * (sin saltos al cargar) y la carga según su prioridad. Reemplaza los `<picture>` que cada sección armaba a mano.
 *
 * Sin `className`, el `<picture>` no ocupa una caja propia (`display: contents`): la `<img>` se acomoda en su contenedor
 * como si estuviera sola. Con `className`, el `<picture>` es la caja que se posiciona (el hero, la figura de CTA1).
 */
export function Photo({ photo, sizes, alt, art = [], priority = false, img, className, ...picture }: PhotoProps) {
  return (
    <picture className={className ?? styles.passThrough} {...picture}>
      {art.flatMap((entry) => sourcesOf(entry.photo, entry.sizes, entry.media))}
      {sourcesOf(photo, sizes)}
      <img
        src={photo.img.src}
        width={photo.img.w}
        height={photo.img.h}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "auto" : "async"}
        {...img}
      />
    </picture>
  );
}

/** `<Photo>` con las animaciones de framer-motion en el `<picture>` (parallax, zoom, entrada). */
export const MotionPhoto = motion.create(Photo);
