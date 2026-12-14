/**
 * Textos editables desde la pestaña `textos` de la hoja (BR-042, HU-CNT-002, ADR-008).
 *
 * Cada texto tiene una clave, el texto que se usa si la hoja no lo define (el que estaba escrito en el
 * componente) y un largo máximo, para que un título larguísimo no rompa el diseño. Son **texto plano**: nunca se
 * interpretan como HTML. Un salto de línea en la celda (Alt+Enter) es un salto de línea en la página: los títulos
 * que lo usan llevan `white-space: pre-line` en su CSS.
 *
 * Quedan fuera los textos que mezclan formato dentro de la frase (negritas, enlaces): por ejemplo el subtítulo
 * del Hero y el de `CTA2`.
 */
const TITLE = 120;
const SUBTITLE = 400;

export const TEXTS = {
  // Solo el lema: la marca del hero sale de `SITE.brand` (BR-050).
  "hero.lema": { default: "Profesionalismo, pasión y arte.", max: 60 },

  // Hero cinematográfico de la portada de La Serena (BR-114). La marca grande que estalla en partículas sale de `SITE.brand`.
  "heroserena.titulo": { default: "Tu estilo,\nnuestra pasión.", max: 60 },
  "heroserena.subtitulo": {
    default:
      "En nuestra barbería transformamos tu corte en una expresión personal. Disfruta de un servicio premium y exclusivo, donde la calidad es lo primero.",
    max: 220,
  },
  "heroserena.punto1": { default: "Cortes de cabello que marcan tendencia, con un profesionalismo inigualable.", max: 110 },
  "heroserena.punto2": { default: "Una experiencia sorprendente y premium, diseñada para que te sientas exclusivo.", max: 110 },
  "heroserena.punto3": { default: "Atención personalizada que te asegura un resultado impecable, sin prisas.", max: 110 },

  "cta1.titulo": { default: "Reserva tu\nExperiencia\nPremium Hoy.", max: TITLE },
  "cta1.subtitulo": {
    default: "¿Listo para un cambio que te defina? Agenda tu cita y descubre por qué somos la barbería de elección para quienes buscan lo mejor.",
    max: SUBTITLE,
  },

  "socialproof1.titulo": { default: "Respaldados por los mejores", max: TITLE },
  "socialproof1.subtitulo": {
    default:
      "Sabemos lo importante que es el cuidado e imagen para quienes viven de ella. Desde hace años somos casa de destacados Artistas musicales y Deportistas, quienes nos eligen por nuestro talento y elogian la calidad y profesionalismo de nuestro servicio",
    max: SUBTITLE,
  },

  "benefits.titulo": { default: "Estilo que te acompaña, donde sea que vayas", max: TITLE },

  "reviews.titulo": { default: "Lo Que Dicen Nuestros Clientes", max: TITLE },
  "reviews.subtitulo": { default: "Testimonios reales de quienes confían en nosotros", max: SUBTITLE },

  "features.titulo": { default: "Innovación y Calidad en Cada Detalle.", max: TITLE },
  "features.subtitulo": { default: "Combinamos la tradición con la vanguardia para ofrecerte:", max: SUBTITLE },

  "socialproof2.titulo": { default: "Clientes Felices,\nEstilos Impecables.", max: TITLE },
  "socialproof2.subtitulo": {
    default: "El trabajo realizado y la felicidad en nuestros clientes es el verdadero pago. Tu satisfacción es nuestra mejor carta de presentación.",
    max: SUBTITLE,
  },

  "cta2.titulo": { default: "¿Ya te decidiste a andar con el flow?", max: TITLE },

  // Sección de promesa (BR-159, HU-INFO-007): una frase y cuatro pilares con su foto. Cortos a propósito: la
  // sección se lee en menos de 5 segundos. Cada pilar se retira con su `.activo` en «NO» (solo «SI» lo muestra).
  "promesa.frase": { default: "No te lo prometemos.\nTe lo mostramos.", max: 70 },
  "promesa.boton": { default: "Agenda tu hora", max: 30 },
  "promesa.premiados.activo": { default: "SI", max: 3 },
  "promesa.premiados.titulo": { default: "Premiados", max: 30 },
  "promesa.premiados.linea": { default: "Reconocidos en los Aconcagua Barber Awards.", max: 90 },
  "promesa.higiene.activo": { default: "SI", max: 3 },
  "promesa.higiene.titulo": { default: "Higiene total", max: 30 },
  "promesa.higiene.linea": { default: "Guantes y navaja de un solo uso en cada servicio.", max: 90 },
  "promesa.precision.activo": { default: "SI", max: 3 },
  "promesa.precision.titulo": { default: "Precisión", max: 30 },
  "promesa.precision.linea": { default: "Cada degradado, revisado desde todos los ángulos.", max: 90 },
  "promesa.productos.activo": { default: "SI", max: 3 },
  "promesa.productos.titulo": { default: "Productos profesionales", max: 30 },
  "promesa.productos.linea": { default: "Y un consejo para mantener tu corte en casa.", max: 90 },

  // Modal de bienvenida (BR-100). `promo.activa` es el interruptor: solo «SI» la enciende (ver `src/promo`).
  "promo.activa": { default: "SI", max: 3 },
  "promo.titulo": { default: "Mascarilla facial\ngratis", max: TITLE },
  "promo.frase": { default: "Royce web", max: 30 },
  "promo.condiciones": {
    default: "Con cualquier servicio pagado, en cualquiera de nuestras sucursales. Una por persona.",
    max: SUBTITLE,
  },
} as const satisfies Record<string, { default: string; max: number }>;

export type TextKey = keyof typeof TEXTS;

/** ¿Es una clave que el sitio sabe usar? Una clave desconocida de la hoja (un error de escritura) se ignora con un aviso. */
export const isTextKey = (key: string): key is TextKey => Object.hasOwn(TEXTS, key);

/** Interruptor de la hoja (`promo.activa`, `promesa.*.activo`): solo «SI», con o sin tilde y en cualquier mayúscula, lo enciende. */
export function isYes(value: string): boolean {
  return /^s[ií]$/i.test(value.trim());
}

/** El texto de la hoja si existe; si no, el que trae el código. */
export function textOf(texts: Record<string, string>, key: TextKey): string {
  return texts[key] ?? TEXTS[key].default;
}
