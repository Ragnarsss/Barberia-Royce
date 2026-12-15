# Arquitectura — barber-royce

Fecha: 2026-10-12
Estado: activo. Describe el estado real del código y las decisiones
tomadas. Lo que todavía no se cumple está marcado como **Gap** con su
ticket.

## 1. Qué es

Sitio web de **Royce Barbería** (Coquimbo, Chile). Es una web de captación:
presenta servicios, equipo, productos, ubicación y preguntas frecuentes, y
deriva la reserva a **AgendaPro**. No tiene backend propio, cuentas de
usuario ni formularios que envíen datos.

## 2. Stack

| Área | Tecnología |
|---|---|
| Base | React 19, TypeScript 5.9 (`strict`), Vite 7 con `@vitejs/plugin-react-swc` |
| Rutas y SEO | `react-router-dom` 7 (`BrowserRouter`, rutas lazy), `react-helmet-async` |
| Estilos | CSS Modules + tokens CSS en `src/styles/tokens/` (ADR-002) |
| Animación y scroll | `framer-motion` 12, `lenis` |
| Iconos y fuentes | `lucide-react`, Montserrat self-hosted (`@fontsource/montserrat`) |
| Imágenes | `vite-imagetools` 10 (variantes AVIF y WebP generadas en el build, ADR-012) y `sharp` 0.35 (íconos e imágenes para compartir) |
| Calidad | ESLint 9 (flat config), commitizen. Tests y CI: `BR-029`, `BR-030` |
| Rendimiento | `@lhci/cli` (`lighthouserc.json`), `vite-bundle-visualizer` |
| Hosting | Vercel (ADR-003, `BR-002`) |

Comandos en [`../CLAUDE.md`](../CLAUDE.md).

## 3. Estructura

```
src/
  main.tsx, App.tsx       arranque, providers, <Routes>
  pages/                  una página por ruta + su *.module.css
  components/
    layout/               Layout, Navbar, Footer
    sections/             secciones de página (Hero, CTA1, Location, …)
    common/               ErrorBoundary, SEOHelmet, PageHero, Loading, SkipLink, ScrollToTop
    ui/                   ScrollProgressBar + restos de shadcn (se retiran, BR-023)
    icons/                SVG propios
  config/                 routes.ts, constants.ts, animations.config.ts
  content/                contenido editable (BR-039): CSV, esquemas, resolveContent, respaldo
  analytics/              Vercel Analytics, consentimiento y GA4 (ADR-007)
  contexts/               LenisContext
  hooks/                  Lenis, scroll, parallax
  data/                   contenido estático del negocio
  types/                  tipos
  styles/                 global.css, reset.css, tokens/
  assets/                 photos.ts (catálogo), lcpPhotos.ts, photos/<coquimbo|la-serena|artists>/ (originales) y
                          brand/ (SVG); las variantes AVIF/WebP las genera el build (ADR-012)
vite-plugins/             plugins de Vite: la hoja (BR-040, ADR-008), el <head> de cada ruta (BR-140) y los íconos
                          e imágenes para compartir (BR-137)
public/                   robots.txt, sitemap.xml y manifest (los íconos y las imágenes para compartir los genera el build)
docs/                     documentación del proceso (ver ../CLAUDE.md)
```

Responsabilidad de cada carpeta: [`engineering-guidelines.md`](./engineering-guidelines.md) §2.

### Rutas

`/`, `/servicios`, `/productos`, `/equipo`, `/ubicacion`, `/nosotros`,
`/preguntas-frecuentes`. Todas salvo la home cargan con `lazy()` +
`Suspense`. `src/config/routes.ts` (`ROUTES`) define label, título y
descripción de cada una.

- **Gap:** `<Routes>` en `App.tsx` está escrito a mano y no sale de
  `ROUTES` (`BR-026`).
- **Gap:** no hay ruta comodín ni página 404 (`BR-003`).

## 4. Estilos

- CSS Modules por componente y página (`*.module.css`). Es lo que
  realmente pinta la UI.
- Tokens en `src/styles/tokens/*.css` (colores, tipografía, espaciado,
  sombras, radios, transiciones, breakpoints, z-index), importados desde
  `global.css`.
- El sitio es oscuro. El rojo de marca es `#d52323`.
- **Gap:** hay cuatro fuentes de tokens que se pisan
  (`styles/tokens/`, `styles/variables.css`, `src/index.css` de shadcn,
  `COLORS` en `config/constants.ts`) y unos 120 colores hex escritos a mano
  en los módulos (`BR-021`, `BR-022`).
- **Mobile-first** con un conjunto cerrado de cortes (640, 769, 1025 y 1280
  px; `ADR-009`). Todo el CSS de `src/` ya está migrado (`BR-080` a
  `BR-083`) y `src/styles/breakpoints.test.ts` falla con cualquier
  `max-width` o corte fuera del conjunto.

## 5. Animación y scroll

- **Lenis** da el scroll suave. Se crea en `useCreateLenis()` (llamado en
  `App.tsx`) y se comparte con `LenisContext`.
- **framer-motion** anima entradas y parallax. Las variantes viven en
  `src/config/animations.config.ts`.
- El parallax por capas usa `useScroll` + `useTransform`
  (`useParallaxLayers`).

Reglas (vinculantes desde `BR-014`..`BR-017`):

1. Lo que depende del scroll se expresa como `MotionValue`; nunca un
   `setState` por evento de scroll.
2. Se crean solo los `useTransform` que la sección usa.
3. Entradas con `whileInView` + `viewport={{ once: true }}` y variantes
   compartidas (`fadeUp`, `fadeIn`, `staggerContainer`), patrón tomado de
   RadarOP.
4. `MotionConfig reducedMotion="user"` en la raíz; con
   `prefers-reduced-motion: reduce` no hay parallax ni scroll suave.
5. Nadie lee `window.lenis` (ya no existe): la instancia llega por
   `LenisContext` (`useLenisInstance`).

- La dirección y la velocidad del scroll son `MotionValue`
  (`useScrollDirection`, `useScrollSpeed` en `src/hooks/useScrollMotion.ts`)
  y los estilos se derivan con `useTransform`: el scroll no re-renderiza
  ningún componente (`BR-015`).
- El parallax por capas se arma pidiendo solo las capas que la sección
  usa (`useParallaxProgress` + `useBackgroundLayer`, `useMiddleLayer`,
  `useForegroundLayer`, `useSlowLayer`, `useFastLayer`; `BR-016`).
- Resueltos: `MutationObserver` global, `window.lenis` y fugas
  de listeners (`BR-014`); `prefers-reduced-motion` en JavaScript
  (`BR-017`); re-renders por scroll (`BR-015`).

## 6. Estado

No hay gestor de estado global (ADR-004).

- Estado local con `useState`/`useTransition`: filtros de servicios y
  productos, menú móvil, acordeón de FAQ.
- Único estado compartido: la instancia de Lenis (`LenisContext`).
- Contenido: estático, en `src/data/`.

## 7. Errores

- `react-error-boundary` en dos niveles (`BR-019`):
  - `RouteErrorBoundary` envuelve el `<Outlet />` del `Layout`: cubre
    todas las rutas (incluida la home) con un solo boundary y un
    `Suspense`; navbar y footer siguen funcionando si una página falla;
    se reinicia al cambiar de ruta. Fallback: `PageError` con
    "Reintentar" y "Volver al inicio".
  - Global en `App.tsx` con `CatastrophicError`, para errores fuera de
    las páginas (router, Lenis, layout).
  - Un único `reportError` registra los errores (hoy en consola).
- Recuperación de chunks (`BR-020`, `src/utils/chunkRecovery.ts`): ante
  `vite:preloadError` recarga una vez; si vuelve a fallar en 10 s, el
  error llega al `RouteErrorBoundary`. Depende de que `vercel.json`
  responda 404 a los assets inexistentes (`BR-002`).

## 8. SEO

- `routeHead` arma el `<head>` de cada ruta (título, descripción, OG, Twitter,
  canonical, JSON-LD). `SEOHelmet` lo pone al montar y el build lo escribe en
  un HTML por ruta (`ADR-011`). `index.html` solo trae el marcador y el
  `ItemList` fijo de servicios.
- `public/sitemap.xml` y `public/robots.txt`.
- **Gap:** JSON-LD con país, código postal y coordenadas incorrectos,
  imagen inexistente y FAQ duplicado a mano; sitemap sin `/nosotros` ni
  `/preguntas-frecuentes`; `ProductsPage` sin `SEOHelmet` (`BR-006`).
- **Gap:** el cuerpo de la página sigue armándose en el navegador; el HTML
  completo prerenderizado se midió en `BR-034` y no se adoptó (el `<head>` ya sale por ruta,
  `ADR-011`).

## 9. Decisiones de arquitectura (ADR)

### ADR-001 — Las reservas se derivan a AgendaPro

- **Contexto:** la barbería ya opera su agenda en AgendaPro. Una reserva
  propia exige backend, disponibilidad en tiempo real, notificaciones y
  datos personales.
- **Decisión (2026-10-12, decisión del usuario):** el sitio deriva toda
  reserva a la URL de AgendaPro de la sucursal. No hay reserva propia en el
  despliegue.
- **Por qué:** cero backend que operar y ningún dato personal que proteger.
  El sitio sigue siendo estático.
- **Consecuencia:** no se incorporan TanStack Query, Zustand, axios ni
  react-hook-form/zod. La URL de AgendaPro vive una sola vez en
  `src/config/` (`BR-005`).
- **Disparador para revisar:** si se decide reemplazar AgendaPro, se abre
  un análisis de requerimientos (skill `analisis-requerimientos`) y se
  retoma el patrón de capas de RadarOP (`*.api.ts` → `*.service.ts` →
  `hooks/` → `components/`, TanStack Query para el estado de servidor,
  Zustand solo para UI).

### ADR-002 — CSS Modules + tokens CSS como único sistema de estilos

- **Contexto:** conviven CSS Modules (lo que realmente pinta),
  Tailwind v4 + shadcn instalados pero sin importar (`src/index.css` no se
  carga) y cuatro fuentes de tokens.
- **Decisión (2026-10-12, decisión del usuario):** el sistema único es
  CSS Modules + tokens CSS en `src/styles/tokens/`. Se retiran Tailwind,
  shadcn, `class-variance-authority`, `tailwind-merge`, `tw-animate-css` y
  los componentes `ui/*` basados en ellos.
- **Por qué:** es lo que funciona hoy; conectar Tailwind antes del
  despliegue cambiaría el aspecto de componentes que hoy no lo usan. Menos
  riesgo y menos dependencias.
- **Consecuencia:** los ~10 consumidores de `components/ui/*` pasan a
  componentes base propios con CSS Modules. Radix se mantiene solo donde
  aporta accesibilidad (tabs) (`BR-021`..`BR-023`).
- **Patrones adoptados de RadarOP:** derivar tonos con `color-mix()`
  (hover, foco, selección), `:focus-visible` global con el color de marca.

### ADR-003 — Despliegue en Vercel

- **Decisión (2026-10-12, decisión del usuario):** producción en Vercel,
  desde `master`; un preview por PR.
- **Por qué:** rewrites SPA, cabeceras y caché declarativos en
  `vercel.json`; Brotli y CDN sin configurar; rollback con un clic.
- **Consecuencia:** `vercel.json` es parte del repo (`BR-002`). Se descarta
  la precompresión Brotli en el build (ex `P013`).

### ADR-004 — Sin gestor de estado global

- **Decisión:** `useState` local y contexto solo para Lenis.
- **Por qué:** no hay estado de servidor ni estado compartido entre rutas
  (ADR-001).
- **Disparador para revisar:** el mismo de ADR-001.

### ADR-005 — Manejo de errores proporcional a lo que puede fallar

- **Contexto:** RadarOP tiene una capa de errores tipada (`AppError`,
  catálogo de códigos y mensajes, normalizador de errores HTTP). Aquí no
  hay llamadas de red propias.
- **Decisión:** se adopta `react-error-boundary` con un `PageError` y una
  404 de marca, más la recuperación de chunks. El catálogo `AppError` se
  difiere.
- **Por qué:** regla del "ya observado dos veces"
  (`engineering-guidelines.md` §3): sin red no hay códigos de error que
  catalogar.
- **Disparador para revisar:** la primera llamada de red propia.

### ADR-006 — Proceso como documentación en el repo

- **Decisión (2026-10-12):** backlog, historias de usuario, casos de uso y
  requisitos viven en `docs/` como Markdown, con IDs `BR-NNN`, `HU-*`,
  `CU-*`, `RF-*`/`RNF-*`. La automatización con Claude Code vive en
  `.claude/` (catálogo en `AGENTS.md`).
- **Origen:** proceso de *Segunda Opinión de Build*, recortado para un
  solo repo y un sitio estático.

### ADR-007 — Analítica opt-in: Vercel Analytics y Google Analytics 4 con consentimiento

> **Estado: decidido por defecto el 2026-10-12 con el usuario ausente; por
> confirmar.**

- **Contexto:** el dueño quiere saber cuántas personas visitan el sitio y
  cuántas tocan "Reservar" (HU-MED-001, HU-MED-002). La reserva ocurre en
  AgendaPro, otro dominio, así que solo se puede medir el clic. Google
  Analytics usa cookies y envía datos a Google: en Chile aplica la Ley
  19.628 (y su actualización, Ley 21.719).
- **Decisión:**
  1. **Vercel Analytics** para visitas y rutas: no usa cookies ni
     identifica personas, no necesita aviso.
  2. **GA4** para eventos de conversión, con **Consent Mode v2 en
     `denied`** por defecto: el script de Google ni siquiera se descarga
     hasta que el visitante acepta.
  3. Ambas son **opt-in por variable de entorno** (`VITE_VERCEL_ANALYTICS`,
     `VITE_GA_MEASUREMENT_ID`). Sin variables, el sitio no carga ni muestra
     nada nuevo. Así el código se puede integrar y desplegar sin activar
     nada, y activarlo es un paso manual del usuario.
  4. El aviso de consentimiento solo existe si GA está configurado;
     "Aceptar" y "Rechazar" con el mismo peso; elección guardada y
     revocable desde el footer.
  5. Eventos sin datos personales: `page_view`, `reserve_click`,
     `whatsapp_click`, `phone_click`.
- **Por qué:** minimiza datos y riesgo legal sin renunciar a medir
  conversiones; el opt-in evita errores 404 en consola si Vercel Analytics
  no está habilitado y mantiene Lighthouse limpio.
- **Alternativas descartadas:** solo GA4 (obliga a aviso para medir
  simples visitas); Plausible o Matomo (más privados, pero otra cuenta y
  otro costo); GA4 sin consentimiento (riesgo legal).
- **Consecuencia:** la CSP suma los orígenes de Google solo para GA
  (`script-src`, `connect-src`, `img-src`), sin `unsafe-inline`. Se agrega
  la página `/privacidad` (borrador sin validar legalmente).
  > Enmienda (2026-11-23, `ADR-010`): `script-src` admite además el hash
  > `sha256` del script de arranque de la sucursal (`index.html`). Sigue sin
  > `unsafe-inline` ni `unsafe-eval`.
- **A confirmar con el usuario:** si quiere GA4 además de Vercel Analytics;
  quién valida el texto de privacidad; datos del responsable.

### ADR-008 — Contenido editable: hoja de Google leída al construir, con respaldo versionado

> **Estado: decidido por defecto el 2026-10-12 con el usuario ausente; por
> confirmar.**

- **Contexto:** el dueño quiere actualizar servicios, productos, equipo,
  preguntas y textos sin pedir un cambio de código (HU-CNT-001,
  HU-CNT-002). Hoy el contenido está en `src/data/*.ts`. `ADR-001` fija un
  sitio estático sin backend.
- **Decisión:**
  1. El contenido vive en una **hoja de cálculo de Google**, con una
     pestaña por tipo (`servicios`, `productos`, `equipo`, `preguntas`,
     `textos`), **publicada en la web como CSV**: no se usan claves ni
     cuentas de servicio.
  2. La hoja se lee **en el build** (plugin de Vite), no en el navegador:
     el sitio sigue siendo estático, indexable y rápido, y un visitante
     nunca habla con Google Sheets.
  3. Cada pestaña se **valida** con un esquema. Una pestaña inválida, o una
     hoja caída o sin configurar, **cae a un respaldo versionado** en el
     repo (`snapshot`). El build nunca falla por la hoja y nunca escribe en
     el repo.
  4. Los cambios se **publican** disparando un `deploy hook` de Vercel
     (manual, o automático con un Apps Script al editar).
  5. Los identificadores de la hoja son variables **de build** (`CONTENT_*`,
     sin prefijo `VITE_`), no llegan al navegador.
- **Por qué:** conserva `ADR-001`, el SEO y el rendimiento; sin secretos;
  y un error del dueño en la hoja no rompe producción.
- **Alternativas descartadas:**
  - *Leer la hoja desde el navegador:* contenido tardío (CLS, mal SEO), un
    visitante depende de Google y de su cuota, y expone la hoja.
  - *Google Sheets API con cuenta de servicio:* permitiría una hoja
    privada, pero exige un secreto y más configuración; queda como
    evolución si el dueño quiere la hoja privada.
  - *Un CMS (Sanity, Contentful):* más potente, pero otra herramienta y
    otro costo para un contenido pequeño.
- **Consecuencia:** un cambio tarda lo que tarda un build (1-2 minutos). La
  publicación depende de un `deploy hook`. Se agrega la regla "no editar
  a mano el respaldo ni `src/data` del contenido de la hoja" (`CLAUDE.md`).
- **Disparador para revisar:** hoja privada, más de ~200 filas o varios
  editores con permisos distintos → CMS o Sheets API.
- **A confirmar con el usuario:** pestañas y columnas, si la hoja puede
  ser pública, y quién crea el `deploy hook`.

> **Actualización (2026-10-13, decisión del usuario, `BR-047`):** el dueño
> necesita que un cambio en la hoja se vea **sin volver a desplegar**. Se
> elige leer la hoja **también desde el navegador**, además del build. Cambia
> lo decidido arriba así:
>
> - **Punto 2 (cambia):** el build sigue leyendo la hoja y deja ese contenido
>   en el sitio como punto de partida y respaldo. Cuando la página termina de
>   cargar, el navegador vuelve a pedir el CSV y, si responde, muestra lo que la
>   hoja diga (`ContentProvider`). Sin hoja configurada no hace ninguna petición
>   ni baja el código de lectura (se carga con `import()`).
> - **Punto 3 (se mantiene):** la misma validación corre en el navegador. Una
>   pestaña que no responde o no valida conserva el contenido del build; las
>   demás se actualizan.
> - **Punto 4 (ya no hace falta):** publicar un cambio no requiere `deploy
>   hook`. El `deploy hook` sigue sirviendo para renovar el contenido de
>   fábrica del build.
> - **Punto 5 (cambia):** el identificador y los `gid` llegan al navegador
>   (`virtual:site-sheet`). No son un secreto: quien tenga el enlace de una
>   hoja publicada puede leer esas pestañas. El código y la política de seguridad
>   (`connect-src`: `docs.google.com` y `*.googleusercontent.com`) lo permiten
>   solo para `fetch`.
> - **Costos que se aceptan** (eran las razones de descartar esta opción):
>   el contenido puede cambiar unos instantes después de cargar; el sitio
>   depende de Google solo para *refrescar* (si falla, queda el contenido del
>   build); y **todo lo que esté en una pestaña publicada es público**, incluidas
>   las filas con `activo = NO` y cualquier columna o nota de trabajo.
> - **Retraso esperado:** Google publica en cerca de 1 minuto y la respuesta se
>   cachea 5 minutos, así que un cambio se ve en 5 a 6 minutos.
> - **Por confirmar:** si el texto de privacidad debe mencionar que el
>   navegador consulta a Google al cargar el sitio.

> **Actualización (2026-12-06, decisión del usuario):** se evaluó servir el
> contenido con un Google Apps Script publicado como aplicación web, en lugar
> del CSV publicado, y **se mantiene el CSV**. Apps Script reduciría el retraso
> a segundos y permitiría una hoja privada, pero a cambio responde más lento
> (1 a 3 s, más en frío), no permite caché en el navegador (cada visita ejecuta
> el script y consume cuota), deja código fuera del repo sin tests ni revisión
> y obliga a sumar `script.google.com` a la CSP. Los 5 a 6 minutos de retraso
> no justifican ese costo. **Disparador para revisar:** hoja privada o un
> receptor de datos desde el sitio (`HU-RES-004`, decisión abierta).

### ADR-009 — CSS mobile-first con un conjunto cerrado de cortes

> **Estado: decidido por el usuario el 2026-10-18** (`BR-024`).

- **Contexto:** el sitio se escribió desde escritorio. Hay 31 bloques
  `max-width` de ancho en 32 archivos CSS, con cortes en 640, 767, 768, 968,
  1024, 1200 y 1600 px, y `min-width: 768px` choca con `max-width: 768px`
  justo a 768 px. En TypeScript, las media queries se repiten como texto en
  cinco archivos y una no reacciona al rotar la pantalla. Lo encontró la
  auditoría responsive del 2026-10-18 (`docs/handoff-movil-2026-10-18.md`).
- **Decisión:**
  1. **Mobile-first:** la base de cada módulo es el móvil, sin `@media`, y
     cada corte suma estilos con `min-width`. Nunca `max-width` de ancho.
  2. **Conjunto cerrado:** `640`, `769` (escritorio, el corte principal),
     `1025` y `1280` px de ancho, y `720` px de alto, este último solo junto a
     769 para las escenas fijas.
  3. En CSS, los cortes se escriben como literal (las variables no
     funcionan dentro de `@media`). En TypeScript, salen de `MEDIA`
     (`src/config/breakpoints.ts`) y se leen con `useMediaQuery`.
  4. `src/styles/breakpoints.test.ts` lo hace cumplir (`RNF-MANT-004`).
     Durante la migración (`BR-080` a `BR-083`) llevó una lista de archivos
     pendientes que solo podía achicarse; ya quedó vacía y se quitó.
  5. Lo que solo existe en móvil y no se puede deshacer desde un bloque de
     escritorio (un `!important` sobre un estilo de framer, o reglas que
     pisan las de otra sección) no va en una media query: lo decide el
     componente con `useMediaQuery(MEDIA.…)` y una clase o un estilo que
     solo existen en móvil (`CardCarousel`, `AnimatedGridSection`, `CTA1`,
     `Hero`).
  6. Fuera de la regla: las listas `sizes` de las imágenes, que eligen qué
     archivo descargar, y las media queries de preferencias (`hover`,
     `prefers-reduced-motion`, `print`).
- **Por qué:** el usuario no quiere que la deuda se enrede más. La mayoría de
  las visitas de una barbería llegan desde el celular, y una sola regla con
  su test evita que vuelvan los cortes sueltos.
- **Alternativa descartada (2026-10-18):** cerrar el conjunto de cortes
  sin reescribir lo existente, y escribir mobile-first solo en el código
  nuevo. Era más barata, pero dejaba los dos estilos mezclados por tiempo
  indefinido.

### ADR-010 — Multi-sucursal: sucursal activa por ruta y tema por sucursal

> **Estado: decidido por el usuario el 2026-11-23** (`HU-SUC-001`,
> `HU-SUC-002`; tickets `BR-103` a `BR-108`). Enmendado el 2026-11-30
> (`/` es la portada de Coquimbo; `BR-133`, `BR-134`).

- **Contexto:** el sitio tiene la identidad de Coquimbo (rojo y negro,
  hexágonos). La Serena tiene otra estética (blanco, café tierra, madera,
  plantas, cuadrados de neón). Las dos tienen que vivir en
  `barberiaroyce.cl`, en la misma SPA, con un control para cambiar de una a
  otra. El catálogo es el mismo en las dos sucursales.
- **Decisión:**
  1. **Rutas híbridas.** Las páginas comunes tienen una sola URL sin
     prefijo (`/servicios`, `/productos`, …). Solo las portadas llevan
     prefijo: `/coquimbo` y `/la-serena`, declaradas de forma explícita
     desde `BRANCHES` (no con un `:branch` dinámico), para que un slug
     inválido caiga en el 404. `/` es una portada partida.
  2. **Sucursal activa:** prefijo de la URL > elección guardada
     (`localStorage`, clave `royce:branch`) > Coquimbo. La regla vive en
     una función pura (`src/branch/resolveBranch.ts`) con su test. Una
     URL con prefijo también actualiza la elección guardada.
  3. **`BranchProvider`**, dentro de `<BrowserRouter>`: resuelve la
     sucursal, la escribe en `<html data-branch>` con `useLayoutEffect` y
     expone `{ branch, source, setBranch }` con `useBranch()`. `setBranch`
     navega a la otra portada si la URL tiene prefijo; si no, guarda la
     elección sin navegar. Es un contexto pequeño, no un gestor de estado
     (`ADR-004` sigue vigente).
  4. **El tema lo aplica el CSS, no React.** Los alias de
     `src/styles/tokens/` (`--color-brand-*`, …) se reasignan bajo
     `[data-branch="la-serena"]`. Cambiar de sucursal no vuelve a
     renderizar los componentes que solo cambian de color (`ADR-002`).
  5. **Cuatro niveles para cualquier diferencia entre sucursales**, siempre
     el más bajo que alcance:
     1. Cambia un color, un borde o una sombra → token.
     2. Cambia un dato (puntos de una figura, URL de reserva, imagen,
        texto) → un mapa `Record<Branch, …>` con `satisfies`, que se lee
        con `useBranch()`.
     3. Cambia la estructura de una sección → variante de componente
        (`HERO_VARIANTS[branch]`), cada una cargada con `lazy()`.
     4. Cambia qué secciones hay → composición de página, solo en las
        portadas con prefijo.
     Queda prohibido un `branch === "…" ? … : …` suelto en un componente.
     Un estilo que no es color pero depende de la sucursal se escribe en el
     CSS Module con `:global([data-branch="la-serena"]) .clase`.
  6. **Figuras interpolables:** cada figura tiene la misma cantidad de
     puntos en las dos sucursales (con test), para que framer pueda
     transformar una en otra al cambiar de sucursal.
  7. **Sin destello del otro tema:** un script mínimo en el `<head>` de
     `index.html` fija `data-branch` antes de pintar, con la misma regla que
     el punto 2. La CSP lo permite **solo por su hash** `sha256` en
     `script-src` (sin `'unsafe-inline'`). Un test compara el script con
     `src/config/branches.ts` y recalcula el hash contra `vercel.json`
     (`RNF-PERF-008`, `RNF-SEG-005`).
  8. **Transición:** View Transitions API
     (`document.startViewTransition` + `flushSync`) con una cortina en
     diagonal por `clip-path`. Sin soporte o con `prefers-reduced-motion`,
     el cambio es directo.
  9. **Datos por sucursal:** lo que difiere (hoy, la URL de AgendaPro) va en
     la fila de la sucursal de la pestaña `sucursales` (`ADR-008`); el dato
     global de `negocio` queda como valor por defecto.
- **Por qué:** una sola URL por contenido evita duplicados para Google y
  conserva el posicionamiento de las rutas actuales sin redirecciones. Los
  tokens por atributo son el patrón estándar de temas con variables CSS:
  los componentes no saben que hay sucursales. Y toda la lógica queda en
  tres lugares fáciles de encontrar: los tokens, los mapas por sucursal y
  los selectores de variante.
- **Consecuencia:** un enlace compartido a una página común se ve con la
  sucursal de quien lo abre (o Coquimbo), no con la de quien lo compartió.
  Se acepta porque el contenido es el mismo.
- **Enmienda (2026-11-27, `BR-113`, decisión del usuario):** el tema de La
  Serena también cambia la tipografía de display (Fraunces, solo bajo
  `[data-branch="la-serena"]`) y los radios de botones y tarjetas, siempre
  por token (nivel 1). Su color de marca pasa a ser el verde hoja, con el
  café tierra de apoyo.
- **Enmienda (2026-11-30, `BR-133` y `BR-134`, decisión del usuario):**
  Coquimbo es la sucursal principal. Cambian los puntos 1 y 3:
  - **Punto 1:** `/` deja de ser una portada partida y es la portada de
    Coquimbo. `/coquimbo` redirige con un 301 a `/` (`redirects` de
    `vercel.json`, antes del rewrite de la SPA), así hay una sola URL por
    portada. `/la-serena` sigue igual. Las portadas son `/` y `/la-serena`,
    y el nivel 4 del punto 5 (composición de página) aplica a esas dos.
  - **Punto 2:** la regla se mantiene. `/` no es un prefijo: con La Serena
    guardada, la sucursal activa en `/` es La Serena, y la página `/` lleva
    a `/la-serena` antes de pintar la portada de Coquimbo. Por eso el
    script de arranque no cambia y no hay destello.
  - **Punto 3:** `setBranch` desde `/la-serena` hacia Coquimbo guarda la
    elección y navega a `/`. Si no la guardara, `/` devolvería al visitante
    a `/la-serena`.
  - **Control:** el control con los dos nombres a la vista se reemplaza por
    un botón que abre el selector (las dos mitades) en un `<dialog>` modal.
    El modal nunca se abre solo: un modal que tapa el contenido al llegar
    desde un buscador cuenta como interstitial intrusivo.
  - **Por qué:** `/` es la URL que concentra la búsqueda de marca y los
    enlaces externos. Como portada partida tenía muy poco texto. Como portada
    de Coquimbo, esa autoridad va a la sucursal principal y el visitante ve
    la barbería sin un clic previo. El preload del hero de `index.html`, que
    es el de Coquimbo, pasa a ser el correcto para `/`.
  - **Costo aceptado:** la búsqueda de marca aterriza en Coquimbo; La
    Serena posiciona con `/la-serena` y su ficha de Google Business Profile.
  - **Alternativa descartada (2026-11-30):** mantener la portada partida y
    sumarle texto debajo (`BR-132`). Era más justa con las dos sucursales,
    pero dejaba la home sin contenido arriba y con un clic de más.
- **Alternativas descartadas (2026-11-23):**
  - Todo con prefijo (`/:sucursal/*`) y `canonical` en las páginas comunes:
    duplica URLs y obliga a redirigir las actuales. Se revisa si el
    catálogo pasa a ser distinto por sucursal.
  - Parámetro `?sucursal=`, subdominios o dos apps separadas.
  - `ThemeProvider` de una librería CSS-in-JS, o clases condicionales por
    sucursal en cada componente: contradicen `ADR-002` y acoplan cada
    componente a la lista de sucursales.
  - Script de arranque como archivo aparte en `public/`: suma una petición
    bloqueante en la ruta crítica; el hash con su test cuesta menos.
- **Disparador para revisar:** una tercera sucursal, o un catálogo distinto
  por sucursal.

### ADR-011 — Prerender del `<head>`: un HTML por ruta escrito en el build

> **Estado: decidido por el usuario el 2026-12-06** (`BR-140`, opción A). El HTML completo (opción B) queda como el
> spike `BR-034`. Falta verificar en el preview de Vercel el 404 y las redirecciones de `cleanUrls`.

- **Contexto:** el sitio es una SPA. Vercel devolvía el mismo `index.html` para todas las rutas y los metadatos de cada
  página los ponía `SEOHelmet` al montar React. Google ejecuta JavaScript, pero WhatsApp, Facebook, LinkedIn y otros
  rastreadores no: un enlace a `/la-serena` o a `/servicios` se compartía con el título y la imagen generales, y esa
  imagen trae la dirección de Coquimbo (auditoría SEO del 2026-12-06). Además, cualquier dirección inventada respondía
  200 con la portada, una señal confusa para un buscador.
- **Decisión:**
  1. **Una función arma el `<head>` de cada ruta:** `routeHead(key, content)` en `src/seo/routeHead.ts` (título,
     descripción, canonical, `robots`, imagen y JSON-LD). La usan `SEOHelmet`, al montar, y el build. Como las dos salen
     de ahí, el HTML estático y lo que pinta React no pueden contradecirse (`RNF-SEO-002`).
  2. **El build escribe un archivo por ruta.** `vite-plugins/routeHeadPlugin.ts` toma el `index.html` ya construido,
     reemplaza su marcador `<!-- prerender:head -->` por el `<head>` de cada ruta y emite `servicios.html`,
     `la-serena.html`… (`/` sigue siendo `index.html`), más `404.html` con `noindex`. La lógica es la función pura
     `prerenderPages` (`src/seo/prerenderPages.ts`); el plugin solo la carga con un Vite interno, igual que
     `siteContentPlugin`, y usa el contenido que este ya resolvió (`api.getContent()`): la hoja se lee una vez.
  3. **El cuerpo no cambia.** Todos los archivos son la misma aplicación y cargan el mismo JavaScript; solo cambia el
     `<head>`. No hay hidratación nueva ni código del servidor.
  4. **Sin duplicados al montar.** Las etiquetas del build llevan `data-prerendered` y `main.tsx` las quita justo antes de
     montar React (`clearPrerenderedHead`). Con React 19, `react-helmet-async` no administra las etiquetas que ya existen
     (su `React19Dispatcher` renderiza las suyas y React las sube al `<head>`), así que `data-rh` no habría evitado los
     duplicados.
  5. **404 de verdad.** `vercel.json` ya no reescribe todo a `index.html`: con `cleanUrls: true` y `trailingSlash: false`
     Vercel sirve el archivo de cada ruta en su URL sin extensión ni barra final y, si no hay archivo, `404.html` con
     estado 404. La aplicación muestra ahí su «no encontrada». Un chunk viejo de `/assets` sigue dando 404.
  6. **Qué rutas hay:** las de `ROUTES`; `/privacidad` solo si el build tiene analítica, decidido con
     `analyticsEnabled(config.env)`, las mismas variables que ve la aplicación.
  7. **`ROUTES` con claves tipadas** (`RouteKey`) y la tabla de datos estructurados exhaustiva sobre ellas: al agregar
     una ruta, el proyecto no compila hasta decidir qué declara. Un olvido ya no sale en silencio como una página sin
     datos estructurados.
- **Alternativas descartadas:**
  - **B. HTML completo con el SSR de Vite** (`react-dom/static`, sin cambiar de router): mejoraría el SEO y, quizás, el
    LCP, pero exige que el código corra en el servidor y que el HTML coincida con lo que React arma al hidratar. Hay
    riesgos concretos: los estados `initial="hidden"` de framer-motion, Lenis, el lienzo de partículas y el letrero de
    neón, que dura al menos 2,2 s y puede anular la ganancia. Queda como spike medido: `BR-034`.
  - **C. Modo framework de React Router 7 con `prerender`:** es lo más estándar, pero es una migración (rutas, helmet,
    carga diferida, entradas). Solo se reconsidera si hace falta SSR o *loaders*.
  - **D. Reescribir el `<head>` en el borde** (Vercel Edge Middleware): agrega una pieza que corre en cada visita y no
    ayuda al LCP; lo mismo se logra en el build sin ese costo.
  - **Snapshots con un navegador sin interfaz** (Puppeteer, `prerender.io`): capturarían el letrero, las animaciones a
    medio camino y el lienzo, y son frágiles en CI. **HTML distinto para bots:** Google no lo recomienda.
  - **Migrar a otro framework** (Next.js, Astro): desproporcionado para este sitio.
- **Consecuencias:** `index.html` ya no fija título, descripción, Open Graph ni Twitter Card (un test lo comprueba), y
  `public/sitemap.xml` y los archivos generados cubren las mismas rutas (`prerenderPages.test.ts`). El `ItemList` fijo de
  servicios sigue en todas las páginas (`BR-111`, punto 6). Desde `BR-137`, cada portada declara su propia imagen para
  compartir (`shareImageFor` en `src/seo/shareImages.ts`).
> **Resultado del spike `BR-034` (2026-12-10). Decisión del usuario (2026-12-11): no se adopta B.** B funciona, pero el LCP que mide
> Lighthouse baja menos de un 3 % y la ganancia real queda tapada por el letrero de neón; además aparecen errores de
> hidratación con la sucursal guardada. El prototipo no se fusiona y su rama se borró. Cifras en
> [`registro-construccion.md`](registro-construccion.md#br-034).

- **Disparador para revisar:** que se acorte o se quite el letrero de neón de las portadas (con eso, volver a medir B
  según `BR-034`); que se necesiten
  rutas con parámetros (`/servicios/:id`), que este esquema de un archivo por ruta no cubre; o que Vercel cambie cómo
  sirve `404.html`.

### ADR-012 — Fotos: un original por foto y variantes generadas en el build

> **Estado: decidido por el usuario el 2026-12-11** (`BR-144`, que sube a P1) **e implementado el 2026-12-12.** El
> usuario pidió que las imágenes se manejen «de forma limpia y profesional» antes de que lleguen las fotos de La Serena.

- **Contexto:** `src/assets/` mezclaba originales PNG, los SVG de la marca y una carpeta `optimized/` con WebP que
  `scripts/optimize-images.js` generaba a mano desde una lista fija y que se commiteaban. Los nombres eran de la sección
  donde se usó la foto la primera vez, no de lo que muestra. Cada WebP se codificaba dos veces con pérdida (el script con
  calidad 85 y `vite-plugin-image-optimizer` con 80), cada componente armaba su `<picture>` y la precarga del LCP se
  copiaba a mano en `index.html`.
- **Decisión:**
  1. **Un original por foto**, en `src/assets/photos/<coquimbo | la-serena | artists>/`, nombrado en inglés por lo que
     muestra (`barber-at-work.png`, `salon.png`). Los SVG de la marca, en `src/assets/brand/`.
  2. **Catálogo único:** `src/assets/photos.ts` es el único archivo que importa una imagen. Cada import pide sus anchos
     (`?w=780;1170&as=picture`) y recibe el `<picture>` ya armado (`PHOTOS`).
  3. **Variantes en el build con `vite-imagetools`** (`vite-plugins/photoPipeline.ts`, compartido con `vitest.config.ts`):
     cada variante se codifica una sola vez desde el original, en **AVIF calidad 55** y **WebP calidad 80** de respaldo.
     La herramienta aplica una sola calidad a todos los formatos; el plugin envuelve su paso de codificación para dar a
     cada formato la suya. Las variantes quedan en caché en `node_modules/.cache/imagetools`.
  4. **Componente `<Photo>`** (`src/components/common/Photo/`, y `MotionPhoto` para framer-motion): pone las `<source>`
     de cada formato (y de cada foto de dirección de arte), `width`, `height`, `loading`, `fetchpriority` y
     `decoding`. Sin clase propia, el `<picture>` usa `display: contents` y no cambia el diseño.
  5. **La precarga del LCP sale del catálogo:** `src/assets/lcpPhotos.ts` lista la foto, el `media` y los `sizes` de
     cada ruta; los heroes usan esos mismos `sizes`. `routeHeadPlugin` busca en el build el módulo de cada foto,
     traduce sus marcas `__VITE_ASSET__…__` a los nombres finales y escribe las `<link rel="preload">` en el marcador
     `<!-- lcp-preloads -->` (lógica pura en `src/seo/lcpPreload.ts`). Se precarga el primer formato (AVIF).
  6. **Íconos:** sin el optimizador final, `brandAssetsPlugin` codifica los PNG con paleta. Pesan menos que antes.
- **Prueba de AVIF** (2026-12-12, `sharp`, disimilitud SSIM de ImageMagick contra el original reducido al mismo ancho;
  menos es mejor). Se eligió la calidad AVIF más baja que iguala o mejora a WebP 80 en las cuatro fotos:

  | Foto (ancho) | WebP 80 | AVIF 55 | Diferencia | Disimilitud WebP 80 / AVIF 55 |
  |---|---|---|---|---|
  | `barber-at-work` (780, LCP móvil `/`) | 32,0 KB | 24 KB | −25 % | 610 / 515 |
  | `model-profile` (1060, LCP escritorio `/`) | 118,2 KB | 72 KB | −39 % | 1474 / 716 |
  | `la-serena/salon` (874, LCP móvil `/la-serena`) | 68,1 KB | 40 KB | −41 % | 1069 / 984 |
  | `model-three-quarter` (700, CTA1) | 43,7 KB | 28 KB | −36 % | 1579 / 681 |

  Todas superan el 15 % que pedía el ticket con igual o mejor nitidez. En el build, las 23 variantes AVIF suman 1.027 KB
  contra 1.469 KB de las WebP (−30 %). La conclusión de `BR-011` («el AVIF pesaba más») comparaba AVIF 80 con WebP 80,
  que no es la misma nitidez.
- **Excepción por foto (2026-12-14, `BR-160`, decisión del usuario):** la prueba se hizo con variantes chicas (de 700
  a 1.060 px). En las fotos grandes de fondo, a 1.400 px o más, AVIF 55 lava la textura del pelo y de la piel, y se nota
  junto al original. CTA1 y CTA2 piden `quality=80` en su import (`photos.ts`); el plugin respeta la calidad que pide un
  import. Tope: la variante mayor no pasa de 300 KB (`RNF-PERF-004`), así que el CTA1 de La Serena llega a 1.500 px y el
  recorte ancho del CTA2 de La Serena se queda en 70. Los heroes, que son la foto del LCP, siguen en 55 hasta `BR-162`.
- **Alternativas descartadas:**
  - **Seguir con el script y `optimized/`:** copias generadas a mano que se desactualizan del original.
  - **Un servicio de imágenes** (optimización de Vercel, Cloudinary): una dependencia externa con costo por uso, para unas
    pocas decenas de fotos.
  - **Un plugin propio con `sharp`:** daría los nombres de los archivos sin leer las marcas de Vite, pero es más código
    que mantener que el envoltorio de `vite-imagetools`.
- **Consecuencias:**
  - Agregar una foto es copiar el original a su carpeta y sumar una línea a `photos.ts`. Un test falla si un archivo
    importa una imagen fuera del catálogo o si aparecen imágenes sueltas en `src/assets/` (`imageAttributes.test.ts`).
  - `vite-imagetools` 11 y 12 piden Vite 8: al subir de Vite, se sube también. `sharp` del proyecto va en la misma
    versión que el de `vite-imagetools`: dos versiones en el mismo proceso fallan en Windows (`ERR_DLOPEN_FAILED`).
  - Leer las marcas `__VITE_ASSET__` depende de un formato interno de Vite. Si cambia, el build falla con un mensaje claro
    (no sale sin precarga en silencio) y `lcpPreload.test.ts` lo cubre con un caso copiado de un build real.
  - Los originales de Nico OG, Almighty y Platense se perdieron; sus fuentes son los WebP de 800 px que se servían.
- **Disparador para revisar:** que las fotos pasen de unas decenas a cientos (tiempo de build) o que el sitio necesite
  recortes por ruta que no se puedan pedir con `?w=`.

## 10. Deuda conocida y diferida

| Tema | Estado | Ticket |
|---|---|---|
| Unas 1000 líneas de código muerto (hooks de rendimiento, `ScrollProgressContext`, `SmoothParallax`, `Button` propio, `Services`) | Abierta | `BR-025` |
| Datos del negocio inconsistentes o de ejemplo (teléfono, email, horarios, redes) | Abierta, bloqueada por datos reales | `BR-005` |
| Imágenes de productos y servicios desde Unsplash | Abierta, bloqueada por fotos reales | `BR-008` |
| ~~`asyncCSSPlugin` difería todo el CSS, incluido el crítico~~ | Cerrada: plugin retirado, CSP sin hashes | `BR-013` |
| Prerender del `<head>` por ruta | Implementado, falta verificar en el preview (`ADR-011`) | `BR-140` |
| Prerender del HTML completo (SSG) | Medido, no se adopta (2026-12-11); se revisa si cambia el letrero de neón | `BR-034` |
| Monitoreo de errores | Diferida | backlog §4 |
| Analítica (Vercel Analytics y GA4) | Planificada, por confirmar (`ADR-007`) | `BR-036`..`BR-038`, `BR-044` |
| Contenido editable desde una hoja | Planificada, por confirmar (`ADR-008`) | `BR-039`..`BR-043` |
| CSS escrito desde escritorio (`max-width`) | En migración a mobile-first (`ADR-009`) | `BR-024`, `BR-080`..`BR-083` |

## 11. Dónde ir para…

| Quiero… | Voy a… |
|---|---|
| Cambiar teléfono, horario, redes o la URL de reserva | `src/config/constants.ts` (fuente única, `RNF-DATOS-001`) |
| Cambiar servicios, productos, equipo o preguntas | La hoja de Google (`ADR-008`) y publicar con el `deploy hook`; mientras no esté conectada, el respaldo del repo |
| Activar o desactivar la analítica | Variables `VITE_VERCEL_ANALYTICS` y `VITE_GA_MEASUREMENT_ID` en Vercel (`ADR-007`) |
| Agregar una página | `src/config/routes.ts` + `src/pages/` + su entrada en la tabla `JSON_LD` de `src/seo/routeHead.ts` (si falta, no compila) |
| Cambiar título o descripción de una página | `ROUTES` en `src/config/routes.ts` |
| Agregar un servicio, barbero, producto o pregunta | `src/data/` |
| Cambiar un color, espaciado o radio | `src/styles/tokens/` |
| Agregar o cambiar una foto | Copiar el original a `src/assets/photos/<sucursal>/`, sumarlo a `src/assets/photos.ts` con sus anchos y mostrarlo con `<Photo>`; si es la foto del LCP, también `src/assets/lcpPhotos.ts` (ADR-012) |
| Cambiar los íconos o las imágenes para compartir | `src/seo/brandAssets/` (dibujo y colores) y `src/seo/shareImages.ts` (qué imagen lleva cada ruta); los archivos los escribe `vite-plugins/brandAssetsPlugin.ts` al construir, con la dirección de `src/data/locationsData.ts` |
| Adaptar un componente a otro ancho de pantalla | Base móvil y `@media (min-width: …)` con los cortes de `ADR-009`; en TypeScript, `useMediaQuery(MEDIA.…)` de `src/config/breakpoints.ts` |
| Ajustar una animación de entrada o un parallax | `src/config/animations.config.ts` |
| Hacer que algo se vea distinto en Coquimbo y La Serena | Los cuatro niveles de `ADR-010`: token bajo `[data-branch]`, mapa `Record<Branch, …>`, variante de componente o composición de la portada |
| Cambiar cabeceras, redirecciones o caché | `vercel.json` |
| Proponer trabajo nuevo | skill `nuevo-ticket` o `analisis-requerimientos` |
| Saber si algo ya está decidido | §9 de este documento |
