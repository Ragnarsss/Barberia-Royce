/**
 * Metadatos de una página (BR-006, BR-140). El contenido de cada ruta (título, descripción, canonical, imagen y datos
 * estructurados) lo arma `routeHead`, la misma función que usa el build para escribir el HTML estático: así lo que lee
 * un buscador sin JavaScript y lo que pinta React no pueden contradecirse.
 */

import { Helmet } from "react-helmet-async";
import type { RouteKey } from "@/config/routes";
import { useSiteContent } from "@/content/useSiteContent";
import { SITE } from "@/config/constants";
import { routeHead, type RouteHead } from "@/seo/routeHead";
import { serializeJsonLd } from "@/seo/structuredData";

/** Las etiquetas de un `<head>` ya armado. También la usa la página «no encontrada», que no es una ruta de `ROUTES`. */
export const HeadTags = ({ head }: { head: RouteHead }) => {
    const { title, description, canonical, robots, image, jsonLd } = head;

    return (
        <Helmet>
            {/* Basic Meta Tags */}
            <title>{title}</title>
            <meta name="description" content={description} />
            {canonical && <link rel="canonical" href={canonical} />}
            {robots && <meta name="robots" content={robots} />}

            {/* Open Graph Meta Tags */}
            <meta property="og:type" content="website" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            {canonical && <meta property="og:url" content={canonical} />}
            <meta property="og:image" content={image.url} />
            <meta property="og:image:width" content={String(image.width)} />
            <meta property="og:image:height" content={String(image.height)} />
            <meta property="og:image:alt" content={image.alt} />
            <meta property="og:site_name" content={SITE.name} />
            <meta property="og:locale" content={SITE.locale} />

            {/* Twitter Card Meta Tags */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image.url} />
            <meta name="twitter:image:alt" content={image.alt} />

            {/* Datos estructurados: un script por objeto (BR-006) */}
            {jsonLd.map((block, index) => (
                <script key={index} type="application/ld+json">
                    {serializeJsonLd(block)}
                </script>
            ))}
        </Helmet>
    );
};

/** Los metadatos de la ruta `route`, con el contenido vigente del sitio (el del build o el que haya dado la hoja). */
export const SEOHelmet = ({ route }: { route: RouteKey }) => {
    const content = useSiteContent();
    return <HeadTags head={routeHead(route, content)} />;
};
