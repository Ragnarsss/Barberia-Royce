import { BRANCH_THEME_COLOR } from "@/config/branches";
import type { ShareImageTheme } from "../shareImages";
import { BRAND_ICON_COLORS } from "./brandIcons";

/**
 * Colores y foto de cada imagen para compartir (BR-137): el tema de cada sucursal, como lo pinta el sitio. Una imagen no
 * puede leer un token CSS, así que los valores se repiten aquí y `shareCardThemes.test.ts` los compara con
 * `src/styles/tokens/colors.css`. Solo se usa al construir.
 */
export interface ShareCardTheme {
  /** Fondo del panel de texto. */
  panel: string;
  lettering: string;
  mark: string;
  /** Nombre de la sucursal. */
  title: string;
  /** Dirección, comuna o dominio. */
  text: string;
  /** Foto del local, desde la raíz del proyecto; sin foto, la imagen es solo el panel. */
  photo?: string;
}

export const SHARE_CARD_THEMES: Record<ShareImageTheme, ShareCardTheme> = {
  // Coquimbo: fondo oscuro y la marca en rojo, como su portada.
  coquimbo: {
    panel: BRANCH_THEME_COLOR.coquimbo,
    lettering: "#d52323", // --color-accent-500
    mark: BRAND_ICON_COLORS.mark,
    title: "#ffffff",
    text: "#f5f5f5", // --color-neutral-100
    photo: "src/assets/photos/coquimbo/salon.png",
  },
  // La Serena: «taller verde» sobre el hueso (BR-113).
  "la-serena": {
    panel: BRANCH_THEME_COLOR["la-serena"],
    lettering: "#4e6347", // --color-leaf
    mark: "#4e6347", // --color-leaf
    title: "#2b211b", // --color-espresso
    text: "#2b211b", // --color-espresso
    photo: "src/assets/photos/la-serena/salon.png",
  },
  // Marca: el dorado del monograma sobre el fondo oscuro, como los íconos.
  brand: {
    panel: BRAND_ICON_COLORS.background,
    lettering: BRAND_ICON_COLORS.mark,
    mark: BRAND_ICON_COLORS.mark,
    title: "#ffffff",
    text: BRAND_ICON_COLORS.mark,
  },
};
