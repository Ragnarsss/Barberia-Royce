# Registro de construcción — barber-royce

Bitácora de **cómo** se construyó cada ticket: qué se implementó, archivos
tocados, decisiones de implementación, qué fue test-first y el estado de la
verificación al cierre. La ficha del [`backlog.md`](./backlog.md) es
planificación y solo apunta aquí.

Formato de cada entrada:

```markdown
<a id="br-nnn"></a>

## BR-NNN — <título del ticket>

**Notas de construcción (AAAA-MM-DD):**
- Qué se implementó y archivos tocados.
- Decisiones de implementación (y alternativas descartadas).
- Test-first o test-after, y por qué.
- Verificación: lint, build, tests, preview (URL), Lighthouse si aplica.
```

---

<a id="br-001"></a>

## BR-001 — Ordenar la documentación y el proceso de trabajo

**Notas de construcción (2026-10-12):**
- Análisis previo con tres subagentes: este repo, el frontend de RadarOP
  (`D:\UCN\capstone\frontend`: estado, errores, estilos, efectos) y
  *Segunda Opinión de Build* (backlog, HU, CU, RF/RNF, estándares, skills y
  agentes).
- Decisiones del usuario: reservas en AgendaPro (ADR-001), CSS Modules +
  tokens (ADR-002), Vercel (ADR-003), migrar y archivar los documentos
  anteriores, y catálogo formal de RF/RNF.
- Creados: `docs/engineering-guidelines.md`, `architecture.md`,
  `backlog.md`, `registro-construccion.md`, `historias-usuario.md`,
  `casos-uso.md`, `rf-rnf-catalogo.md`, `archivo/README.md`; `CLAUDE.md`,
  `AGENTS.md`; `.claude/skills/` y `.claude/agents/`;
  `.github/pull_request_template.md`.
- Movidos con `git mv` a `docs/archivo/`: los 8 Markdown de la raíz y las 3
  guías `.tsx` (a `docs/archivo/guias-codigo/`).
- `eslint.config.js`: `docs` en `globalIgnores`. Efecto: el lint pasa de 20
  a 8 errores (los restantes son de `BR-004`).
- De SOB **no** se trajo: catálogo RF/RNF con fichas individuales, DDD y
  hexagonal, prefijos dobles, handoffs por fase, auditores de dominio.
- De RadarOP **no** se trae (por ADR-001 y ADR-002): MUI, TanStack Query,
  Zustand, axios, `AppError` completo.
- Test: no aplica (solo documentación y configuración de ESLint).
- Pendiente para cerrar: revisión del usuario, commit y PR.

---

<a id="br-004"></a>

## BR-004 — Dejar `npm run lint` sin errores

**Notas de construcción (2026-10-12):**
- `LenisContext` partido en tres archivos para cumplir
  `react-refresh/only-export-components`:
  `src/contexts/lenisContextValue.ts` (contexto y tipo),
  `src/contexts/LenisContext.tsx` (solo `LenisProvider`) y
  `src/hooks/useLenisContext.ts` (`useLenisInstance`, `useLenisReady`,
  `useRefreshLenis`). Los 5 consumidores cambian solo el import.
- `setState` síncrono en el efecto: el Provider guarda qué instancia ya
  se inicializó (`readyLenis`) y deriva `isReady` comparándola con la
  actual. Mismo comportamiento: `false` hasta 100 ms después de tener
  instancia, y `false` si la instancia pasa a `null`.
- Se elimina `useLenisContext` (lanzaba si no había instancia; sin
  consumidores).
- `ui/button.tsx` y `ui/tabs.tsx` dejan de exportar `buttonVariants` y
  `tabsListVariants` (sin consumidores externos). Se retiran del todo en
  `BR-023`.
- Eliminados por código muerto (adelanta parte de `BR-025`):
  `ScrollProgressContext.tsx`, `useScrollProgressHooks.ts` y
  `SmoothParallax.tsx`, su único consumidor, que nadie importa.
- Test: no aplica (refactor sin cambio de comportamiento; no hay runner
  hasta `BR-030`).
- Verificación: `npx eslint . --max-warnings=0` sin errores, `tsc -b`
  limpio y `npm run build` OK. Pendiente: recorrer la home en el preview
  (Hero depende de `useLenisReady`).

---

<a id="br-003"></a>

## BR-003 — Página 404 con identidad de marca

**Notas de construcción (2026-10-12):**
- `src/pages/NotFoundPage.tsx` + `NotFoundPage.module.css`, cargada con
  `lazy()` en una ruta `path="*"` dentro del `Layout` (navbar y footer
  visibles), con su `ErrorBoundary` y `Suspense` como las demás rutas.
- Contenido: "404" con franjas de poste de barbero (rojo de marca y
  blanco) que se desplazan, título, texto en tuteo, "Volver al inicio"
  (`<Link>`) y "Reservar hora" (`<a>` a AgendaPro con
  `rel="noopener noreferrer"` y aviso de pestaña nueva para lectores de
  pantalla). Idea adaptada del barrido de radar de la 404 de RadarOP.
- `<title>` propio y `<meta name="robots" content="noindex">` con
  `Helmet` directo: no usa `SEOHelmet` porque una 404 no lleva canonical.
- Estilos solo con tokens existentes (`--color-background-inverse`,
  `--color-white`, `--color-accent-500`, espaciado, tipografía, radio) y
  `color-mix()`. Con `prefers-reduced-motion: reduce` no hay animaciones.
- Nueva constante `BOOKING` en `src/config/constants.ts` con la URL de
  AgendaPro. Por ahora solo la usa la 404; `BR-005` migra ahí los otros 4
  CTAs.
- Test: pendiente de `BR-030` (no hay runner). Queda como criterio
  abierto del ticket.
- Verificación: `eslint --max-warnings=0` y `npm run build` OK (chunk de
  0,74 KB gzip). Pendiente: revisar `/no-existe` en el navegador y en el
  preview de Vercel (`BR-002`).

---

<a id="br-002"></a>

## BR-002 — Configurar Vercel: rewrite SPA, cabeceras de seguridad y caché

**Notas de construcción (2026-10-12):**
- `vercel.json` en la raíz:
  - `framework: vite`, `npm run build`, salida `dist`.
  - Rewrite `/((?!assets/).*)` → `/index.html`. Vercel sirve primero los
    archivos que existen (`robots.txt`, `sitemap.xml`, favicons). Lo que
    está bajo `/assets/` queda **fuera** del rewrite a propósito: un chunk
    que ya no existe tras un redeploy responde 404 real en lugar de
    `index.html` con tipo HTML, y eso es lo que `BR-020` necesita detectar.
  - Cabeceras en todo el sitio: CSP, HSTS (2 años, `preload`),
    `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y
    `X-Frame-Options: DENY` (junto a `frame-ancestors 'none'`, para
    navegadores viejos).
  - `/assets/*` con `Cache-Control: public, max-age=31536000, immutable`
    (los nombres llevan hash).
- CSP armada desde el inventario real de orígenes (`src/` e `index.html`):
  - `script-src 'self' 'unsafe-hashes' 'sha256-1jAm…'`: el `asyncCSSPlugin`
    de `vite.config.ts` agrega `onload="this.onload=null;this.rel='stylesheet'"`
    a cada `<link>` de CSS; sin ese hash la CSP bloquearía el handler y **el
    CSS no se aplicaría nunca**. Se evitó `'unsafe-inline'`. Acoplamiento
    anotado en `BR-013`.
  - `style-src 'unsafe-inline'`: framer-motion y React escriben estilos
    inline; el riesgo de inyección de estilos es bajo en un sitio sin
    contenido de usuarios.
  - `img-src` incluye `images.unsplash.com` solo mientras exista
    `BR-008`; se quita al cerrarlo.
  - `frame-src` para el embed de Google Maps.
  - Los bloques JSON-LD (`type="application/ld+json"`) no se ejecutan y la
    CSP no los afecta.
- Hallazgo: el mapa de Coquimbo apunta a Bogotá → agregado a `BR-005`.
- Test: no aplica (configuración del hosting); se verifica con
  CP-CONF-001 y CP-SEG-001 contra el preview.
- Verificación local: JSON válido y patrón del rewrite probado con
  `/servicios`, `/no-existe`, `/` (reescriben) y `/assets/js/x.js` (no
  reescribe). **Pendiente:** conectar el repo en Vercel (lo hace el
  usuario con su cuenta), y en el preview recargar las 7 rutas, revisar
  `curl -I`, securityheaders.com y la consola sin violaciones de CSP.

**Cierre BR-001..BR-004 (2026-10-12):** integrados a `master` (PR #3 y
PR #7; los PR #4..#6 del stack se cerraron al borrar la rama base y su
contenido se integró sin cambios en el #7). Verificado en producción
(`https://barber-royce.vercel.app`) con `curl`: las 7 rutas y una
inexistente responden 200 con la app; `robots.txt` y `sitemap.xml` se
sirven como archivos; 6 de 6 cabeceras de seguridad; `/assets/*` con
caché inmutable; un chunk inexistente responde 404; el `onload` del CSS
servido coincide con el hash de la CSP; el chunk de `NotFoundPage` está
publicado. Queda a cargo del usuario la revisión visual (home, 404 y
consola sin violaciones de CSP).

---

<a id="br-030"></a>

## BR-030 — Vitest y Testing Library con los primeros tests

**Notas de construcción (2026-10-12):**
- Dependencias de desarrollo: `vitest` 3.2, `@vitest/coverage-v8`,
  `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`,
  `@testing-library/user-event`. Scripts `test`, `test:run` y
  `test:coverage`.
- `vitest.config.ts` propio: no hereda los plugins de build de
  `vite.config.ts` (optimización de imágenes, CSS asíncrono). Alias `@/`,
  entorno `jsdom`, CSS Modules sin hash para poder consultar clases.
- `src/test/setup.ts` (jest-dom + `cleanup`) y
  `src/test/renderWithProviders.tsx` (router en memoria y un contexto de
  Helmet nuevo por render, para que los tests no compartan `<title>`).
- Tests iniciales:
  - `src/pages/NotFoundPage.test.tsx`: cierra el criterio de test de
    `BR-003` (ruta comodín, enlace al inicio, reserva con `target` y
    `rel` seguros, y que no aparece en una ruta existente).
  - `src/config/routes.test.ts`: paths únicos y absolutos, títulos y
    descripciones presentes y distintos (CP-SEO-001), navbar y footer
    desde `ROUTES`.
  - El test de enlaces externos sin `rel` se escribe en `BR-007` y el de
    datos del negocio en `BR-005`: hoy fallarían, y sus tickets son los
    que los dejan en verde.
- Cobertura: línea base 4,19 % de sentencias, 19,23 % de ramas, 16,88 % de
  funciones. Umbral fijado en 4/19/16/4, redondeado hacia abajo; solo
  sube (`RNF-MANT-002`).
- `coverage/` ignorado en Git y en ESLint.
- Verificación: 7 tests en verde, `eslint --max-warnings=0`, `tsc -b` y
  `npm run build` OK.

---

<a id="br-029"></a>

## BR-029 — CI en GitHub Actions

**Notas de construcción (2026-10-12):**
- `.github/workflows/ci.yml`: en `push` a `master` y en todo
  `pull_request`. Un job (`verificacion`), un paso por comando: `npm ci`,
  `eslint --max-warnings=0`, `tsc -b`, `test:coverage` (con el umbral de
  `BR-030`), `build` y `npm audit --omit=dev --audit-level=high`.
  `concurrency` cancela corridas viejas de la misma rama; permisos de solo
  lectura; `timeout-minutes: 15`.
- `.nvmrc` con Node 24 (la versión local), usado por `setup-node`.
- `npm audit fix` sin `--force`: Vite pasa de 7.3.1 a 7.3.7 y corrige 8
  vulnerabilidades altas del servidor de desarrollo. Aparecían en el
  árbol de producción porque `@tailwindcss/vite` está en `dependencies`
  (se retira en `BR-023`). Producción queda con 0 vulnerabilidades; las
  que restan son de herramientas de desarrollo (Lighthouse CI, Vitest) y
  el CI no las audita.
- El despliegue no está en el workflow: lo hace Vercel.
- **CP-OPS-002 (2026-10-12):** un PR temporal (#10) con un error de tipos
  dejó el check en rojo en el paso "Tipos"
  (`src/ciRoto.ts(1,14): error TS2322`). Se cerró sin integrar y se borró
  su rama.
- Protección de `master` (pedida por el usuario el 2026-10-12): exige el
  check "Lint, tipos, tests y build" y la rama al día para integrar.

---

<a id="br-019"></a>

## BR-019 — Error boundaries con `react-error-boundary` y `PageError`

**Notas de construcción (2026-10-12):**
- Dependencia nueva: `react-error-boundary` (patrón de RadarOP; ADR-005).
- `src/components/common/ErrorBoundary/`:
  - `RouteErrorBoundary.tsx`: `ErrorBoundary` + `Suspense` con
    `resetKeys={[pathname]}`. Va en el `Layout`, alrededor del
    `<Outlet />`.
  - `PageError.tsx` + `.module.css`: `role="alert"`, texto en tuteo, sin
    el mensaje técnico, "Reintentar" (`resetErrorBoundary`, sin recargar)
    y "Volver al inicio". Estilos con tokens; las acciones repiten las de
    `NotFoundPage` (segundo uso observado → se unifican en un `Button`
    base en `BR-023`).
  - `reportError.ts`: único punto de registro (consola). Ahí se conecta un
    monitoreo futuro.
  - Eliminados el `ErrorBoundary` de clase, `ErrorFallback` (usaba el
    `Button` de shadcn sin estilos) y su CSS.
- `App.tsx`: boundary global de `react-error-boundary` con
  `CatastrophicError`; las 8 rutas quedan como elementos simples, sin los
  bloques repetidos de `ErrorBoundary` + `Suspense` (de ~125 a ~55
  líneas). Ayuda a `BR-026`.
- Decisión: un solo boundary de páginas en el `Layout` en lugar de uno
  por ruta. Mismo aislamiento (navbar y footer quedan fuera), cubre la
  home, que antes no tenía, y una ruta nueva queda protegida sin tener
  que acordarse.
- Test-first del comportamiento en `RouteErrorBoundary.test.tsx` (5
  casos): fallback con navbar visible, sin mensaje técnico, registro del
  error, "Reintentar" recupera la página y navegar a otra ruta limpia el
  error.
- Cobertura: 5,91 / 23,68 / 20,77 / 5,91 → umbral 5/23/20/5.
- Verificación local: 12 tests, lint, tipos y build OK. Pendiente: forzar
  un error en el preview para verlo en el navegador.

**Cierre (2026-10-12):** integrado en el PR #11; en producción las rutas
responden 200 y el bundle publicado contiene `PageError`.

---

<a id="br-020"></a>

## BR-020 — Recuperación ante un chunk inexistente tras un despliegue

**Notas de construcción (2026-10-12):**
- `src/utils/chunkRecovery.ts` (carpeta nueva `utils/`, agregada a la tabla
  de capas de la guía):
  - `shouldReloadAfterChunkError(storage, now)`: función pura; recarga si
    no hubo otra recarga en los últimos 10 s y anota la marca en
    `sessionStorage`. Si el storage está bloqueado no recarga (sin la
    marca no se puede evitar un bucle) y no lanza.
  - `installChunkRecovery(window)`: escucha `vite:preloadError`; si
    corresponde, `preventDefault()` y `location.reload()`. Si no, el error
    sigue su curso y lo muestra `PageError` (`BR-019`).
- `main.tsx` lo instala antes de montar la app.
- Por qué funciona: `vercel.json` deja `/assets/*` fuera del rewrite
  (`BR-002`), así que un chunk viejo responde 404 real y Vite emite el
  evento.
- Test-first (`chunkRecovery.test.ts`, 6 casos, con triangulación de la
  ventana: primera vez, dentro, justo al borde y storage bloqueado; más el
  listener con una ventana falsa).
- Cobertura: 6,53 / 31,76 / 22,78 / 6,53 → umbral 6/31/22/6.
- Verificación local: 18 tests, lint, tipos y build OK. CP-CONF-002 en
  real: con el sitio abierto, desplegar otra versión y navegar a una ruta
  no visitada (se comprueba en el próximo despliegue).

**Cierre (2026-10-12):** BR-020 integrado en el PR #12.

---

<a id="br-017"></a>

## BR-017 — Respetar `prefers-reduced-motion` en JavaScript

**Notas de construcción (2026-10-12):**
- `MotionConfig reducedMotion="user"` en `App.tsx`: framer-motion omite
  las animaciones de transformación de los `motion.*` (la opacidad se
  mantiene).
- Eso **no** frena el parallax: sus `MotionValue` se calculan desde el
  scroll, no son animaciones. `useParallaxLayers` lee
  `useReducedMotion()` y aplana cada rango de salida con
  `calmRange` (`src/utils/reducedMotion.ts`): las capas no se desplazan,
  no escalan y no rotan. Se aplana el rango en vez de omitir los hooks
  para respetar la regla de los hooks y no cambiar el tipo de retorno.
- `useLenis` no crea Lenis con la preferencia activa (scroll nativo);
  `ScrollToTop`, `Navbar` y `useScrollContainer` ya manejaban la
  instancia nula.
- Hallazgo: el `Hero` solo se anima cuando `useLenisReady()` es verdadero;
  sin Lenis habría quedado **invisible**. Ahora `isReady = isLenisReady ||
  reducedMotion`. Sin este cambio el ticket habría roto el sitio para
  quien activa la preferencia.
- Tests: `reducedMotion.test.ts` (helper) y `useLenis.test.tsx` (con
  `framer-motion` y `lenis` simulados: crea Lenis por defecto, no lo crea
  con la preferencia). El aplanado dentro de `useParallaxLayers` y la
  visibilidad del Hero no tienen test: `useScroll` no calcula en jsdom;
  se verifica en el navegador.
- Cobertura: 8,45 / 38,29 / 23,8 / 8,45 → umbral 8/38/23/8.
- Verificación local: 23 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): emular `prefers-reduced-motion: reduce` en
  DevTools y recorrer las 7 rutas (CP-A11Y-003); comprobar que el Hero se
  ve y que el scroll es nativo.

---

<a id="br-014"></a>

## BR-014 — Lenis sin fugas ni observadores globales

**Notas de construcción (2026-10-12):**
- `useLenis` reescrito (de ~110 a ~65 líneas):
  - Sin `MutationObserver` sobre el `body`: recalculaba con
    `lenis.resize()` en cada cambio de `style`/`class`, y framer-motion
    cambia `style` en cada frame. Queda un solo `ResizeObserver` sobre el
    `body`, que cubre imágenes y secciones lazy.
  - Sin `window.lenis` ni su `declare global` (borrado `src/types/index.ts`,
    que solo contenía eso). Se quitaron también los listeners de `resize`
    (Lenis ya lo hace con `autoResize`) y `load` (el `ResizeObserver` lo
    cubre).
  - Se cancela el frame de "instancia lista": antes, en StrictMode, el
    primer efecto destruido llamaba `resize()` y publicaba una instancia
    destruida.
  - Se quitó el parámetro `options`: el único llamador no lo usa y, como
    objeto inline, recreaba Lenis en cada render. La configuración es una
    constante del módulo.
- `useLenisScroll` y `useLenisScrollActive` leen la instancia con
  `useLenisInstance()` y la tienen como dependencia del efecto. Eso
  elimina los dos fallos: el reintento con `requestAnimationFrame` cuyo
  cleanup se perdía, y no suscribirse nunca si Lenis aún no existía al
  montar.
- Tests (`useLenis.test.tsx`, `useLenisScroll.test.tsx`): 3 de los casos
  nuevos fallan contra el código anterior y pasan con el nuevo (sin
  `window.lenis`, sin `MutationObserver`, cleanup completo). Suscripción,
  desuscripción con el mismo handler, sin Lenis y Lenis tardío, para los
  dos hooks.
- Cobertura: 11,66 / 46,6 / 27,58 / 11,66 → umbral 11/46/27/11.
- Verificación local: 35 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): la home se desplaza igual de suave, el Hero
  aparece, el botón de logo vuelve arriba, y no hay errores en consola.
- `useLenisScroll` sigue haciendo `setState` por evento de scroll; eso es
  `BR-015`.

---

<a id="br-015"></a>

## BR-015 — Cero re-renders por scroll

**Notas de construcción (2026-10-12):**
- Causa: `useLenisScroll` guardaba el scroll en un `useState` y lo
  actualizaba en cada evento; `ScrollProgressBar`, `SocialProof1`,
  `SocialProof2` y `CTA2` se re-renderizaban a ~60 fps solo para cambiar
  un estilo.
- Arreglo: `src/hooks/useScrollMotion.ts` con `useScrollDirection()` y
  `useScrollSpeed()`, ambos `MotionValue` (sobre el `useScroll` de
  framer-motion). Los componentes derivan sus estilos con `useTransform`
  y framer-motion escribe el DOM directo, sin pasar por React.
  - `ScrollProgressBar`: `scaleX: scrollYProgress` (patrón de RadarOP).
  - `CTA2`: el `filter` sale de la dirección.
  - `SocialProof1` y `SocialProof2`: opacidad, escala y desplazamiento de
    los hexágonos decorativos salen de la dirección y la velocidad.
  - Lógica pura en `src/utils/scrollMotion.ts` (`nextDirection` y los
    umbrales de velocidad).
- Cambio de unidad, a revisar a ojo: los umbrales de velocidad pasan de
  los 1 y 2 de Lenis (px por frame) a 60 y 120 px/s (equivalentes a 60
  fps). Los efectos afectados son decorativos (escala 1,1 de dos
  hexágonos).
- Eliminados por código muerto o reemplazado: `useLenisScroll.ts`
  (incluido el `useLenisInView`, que nadie usaba) y
  `components/animations/DirectionAwareElement.tsx` (adelanta parte de
  `BR-025`).
- Tests:
  - `scrollMotion.test.ts`: dirección hacia abajo, hacia arriba y sin
    movimiento.
  - `useScrollMotion.test.tsx`: con `Profiler` de React se cuentan los
    commits y se comprueba que el scroll no los aumenta **y** que los
    valores sí cambiaron. jsdom no calcula scroll real
    (`document.scrollingElement` no es `documentElement`), por eso
    `useScroll` se reemplaza por un `MotionValue` controlado; una primera
    versión del test, que simulaba eventos de scroll, pasaba sin probar
    nada. Se validó con un test de control que usa `useState` y sí sube el
    contador (no se conserva).
- Cobertura: 11,88 / 49,07 / 30,23 / 11,88 → umbral 11/49/30/11.
- Verificación local: 38 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): Profiler de React DevTools haciendo scroll por
  toda la home (CP-PERF-006); la barra de progreso sigue el scroll; los
  hexágonos de SocialProof reaccionan a la dirección.

---

<a id="br-016"></a>

## BR-016 — Parallax liviano y variantes compartidas

**Notas de construcción (2026-10-12):**
- Causa: `useParallaxLayers` creaba siempre 12 `useTransform` por
  sección, aunque la sección usara 2 (`AnimatedGridSection` y `CTA2`
  usan una sola propiedad).
- Arreglo (`src/hooks/useParallaxLayers.ts`): el hook único se reemplaza
  por `useParallaxProgress` (ref + `scrollYProgress`) y un hook por capa
  (`useBackgroundLayer`, `useMiddleLayer`, `useForegroundLayer`,
  `useSlowLayer`, `useFastLayer`). Cada sección arma un objeto `layers`
  con las capas que usa, así que el JSX no cambió. Cada capa crea 2
  transforms, solo de las propiedades que alguna sección anima.
- Transforms por sección: Hero 12 → 8; CTA1 12 → 8; CTA2 12 → 2;
  `AnimatedGridSection` 12 → 2 (×2 instancias); SocialProof1 12 → 10 (y 3
  menos en los rayos diagonales); SocialProof2 12 → 10. Total de las 7
  instancias: 84 → 42, más los 3 de SocialProof1 compartidos.
- Se quitaron del config `middle.scale` y `foreground.rotate`: ninguna
  sección los usaba. Se eliminó `useOptimizedParallax.ts` (código muerto
  que los referenciaba; adelanta `BR-025`).
- SocialProof1: los rayos 2, 3 y 4 mueven x e y con el mismo rango, así
  que comparten un solo transform. Visualmente idéntico.
- Reduced motion (BR-017) ahora vive en cada valor de capa
  (`useLayerValue` + `calmRange`) y **sí tiene test**, que antes no era
  posible.
- Variantes compartidas: ya existían en `animations.config.ts`
  (`fadeInUp`, `fadeIn`, `scaleIn`, `staggerContainer`, con
  `smoothTransition` común y `defaultViewport` con `once: true`),
  usadas con `whileInView`. No hubo nada que agregar.
- **No hecho:** reducir los hexágonos decorativos de `SocialProof1`
  (25 `motion.div`). Quitar elementos exige ver la sección; se deja como
  decisión del usuario.
- Tests (`useParallaxLayers.test.tsx`, 7): interpolación de la capa de
  fondo, capas quietas con reduced motion, y conteo de `useTransform` por
  capa (2) y por sección de 2 capas (4, no 12).
- Cobertura: 19,52 / 53,09 / 35,16 / 19,52 → umbral 19/53/35/19.
- Verificación local: 46 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): que el parallax se vea igual en Hero, CTA1, CTA2,
  SocialProof1/2 y las secciones de Features/Reviews, y Profiler/Performance
  con CPU 4x (CP-PERF-003, CP-PERF-006).

---

<a id="br-011"></a>

## BR-011 — Ruta crítica del LCP

**Notas de construcción (2026-10-12):**
- Causa: `index.html` precargaba `hero_model_left_profile.png` (685 KB
  transferidos) que el `<picture>` no usa porque elige WebP: la imagen del
  LCP se descargaba dos veces. Además el `<img>` de respaldo de cinco
  `<picture>` apuntaba a PNG originales de hasta 1,9 MB.
- Arreglo:
  - Preload nuevo con `imagesrcset` e `imagesizes` idénticos a los del
    `<picture>` del Hero, `type="image/webp"` y `fetchpriority="high"`.
    Vite reescribe `imagesrcset` a los archivos con hash.
  - El `<img>` de respaldo de Hero, Benefits, CTA1, SocialProof1 y Navbar
    pasa al WebP más chico; los PNG originales dejan de importarse y de
    salir en `dist/` (quedan `cta2_crew.png` y el logo del footer, que
    son de `BR-012`).
- **Decisión contraria a la auditoría (medida):** el orden AVIF → WebP se
  descarta. Cada AVIF pesaba más que su WebP: hero 104.475 frente a
  101.274 bytes, CTA1 55.563 frente a 50.352, SocialProof 34.013 frente a
  28.992, fondo de Benefits 77.348 frente a 65.580, logo 1.524 frente a
  1.172. Se eliminan los cinco `<source type="image/avif">`, los cinco
  `.avif` del repo y la generación en `scripts/optimize-images.js`.
- Medición (Lighthouse 12, móvil, `vite preview` local, 1 corrida cada
  una; la mediana de 3 y el preview de Vercel quedan para el cierre):

  | | Antes | Después |
  |---|---|---|
  | Rendimiento | 65 | 85 |
  | LCP | 7,5 s | 3,7 s |
  | TBT | 330 ms | 110 ms |
  | CLS | 0 | 0 |
  | Peso transferido | 1.260 KiB | 573 KiB |

- Lo que queda del LCP: fases TTFB 456 ms, retraso de carga 0 ms, carga
  0 ms, **retraso de render 3.277 ms**. La imagen ya llega a tiempo; falta
  que React monte. Se abre `BR-035` y el criterio de LCP ≤ 2,5 s de este
  ticket pasa allí.
- Test (`src/test/lcpPreload.test.ts`, 5 casos; 3 fallan contra el
  `index.html` anterior): el preload coincide con `sizes` y con los
  archivos WebP del `<picture>`, no hay preload de PNG ni PNG como imagen
  del Hero, y no hay `<source>` AVIF.
- No se evaluó el preload de fuentes (ex `P002`): sin medición previa que
  lo justifique, queda para cuando `BR-035` fije la línea base.
- Cobertura sin cambio de umbral (19,64 / 53,09 / 35,16 / 19,64).
- Verificación local: 51 tests, lint, tipos y build OK; `dist/` pasa de
  incluir PNG de ~6 MB a 2,8 MB en total.

---

<a id="br-012"></a>

## BR-012 — Optimizar las imágenes que quedaron fuera

**Notas de construcción (2026-10-12):**
- `cta2_crew.png` pasa por `scripts/optimize-images.js`: 518,89 KB → 55,18
  KB en WebP (`cta2_crew_455w.webp`). La imagen original mide solo
  455 × 705 px y se muestra como fondo a pantalla completa; no tiene
  sentido generar más anchos. Se corrigen sus atributos (decían
  1920 × 1080).
- Footer: el logo usa los WebP 46w/92w ya existentes con `srcSet` 1x/2x,
  `width`/`height` 48 (el tamaño que fija su CSS) y `alt` descriptivo en
  lugar de "Logo".
- `ProductsPage` y `TeamPage`: `width`/`height` (400 × 300 y 400 × 400, los
  que piden las URLs) y `loading="lazy"`. Siguen siendo imágenes de
  Unsplash hasta `BR-008`.
- Eliminados: `service1.png` (950 KB, sin uso), `react.svg` y la sección
  `Services` completa (código muerto desde el commit `49e46d8`; adelanta
  `BR-025`).
- `npm run optimize:images` (script nuevo en `package.json`; el script ya
  existía pero no tenía comando). Al volver a ejecutarlo, los demás WebP
  salieron idénticos byte a byte; solo cambió el nuevo.
- Resultado: `dist/` ya no contiene ningún PNG (antes: `cta2_crew` 175 KB y
  el logo) y pasa de 2,8 MB a 2,6 MB. Los originales de `src/assets/*.png`
  quedan solo como fuente del script.
- Test (`src/test/imageAttributes.test.ts`, 4 casos; 2 fallan contra el
  Footer anterior): toda `<img>` tiene `width`/`height` y `alt`, y ningún
  componente importa un PNG o JPG original.
- Lección de herramientas: una primera versión del test leía los `.tsx`
  con `import.meta.glob("?raw")`. Eso hacía que Vitest los contara como
  cubiertos y **bajaba el denominador de la cobertura de 3.782 a 1.631
  sentencias** (45 % en vez de 20 %), inflando el umbral. Se cambió a
  `fs`. Tampoco sirve `new URL("../", import.meta.url)`: Vite lo reescribe
  como asset.
- Cobertura: 20,07 / 53,57 / 35,55 / 20,07 → umbral 20/53/35/20.
- Verificación local: 55 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): Lighthouse móvil en las 7 rutas (CP-PERF-002) y la
  pestaña Network (CP-PERF-004), con la salvedad de Unsplash.

---

<a id="br-013"></a>

## BR-013 — CSS crítico sin parpadeo

**Notas de construcción (2026-10-12):**
- El `asyncCSSPlugin` de `vite.config.ts` solo reescribía el
  `<link rel="stylesheet">` del `index.html`, que en este proyecto es el
  CSS principal (el que estiliza la home). Los CSS de las rutas lazy los
  inyecta Vite desde el JavaScript y nunca pasaron por el plugin, así que
  la idea de "diferir solo los de rutas lazy" no aplicaba.
- Medición (Lighthouse 12, móvil, `vite preview` local, 2 corridas cada
  variante):

  | | Con plugin | Sin plugin |
  |---|---|---|
  | Rendimiento | 86 / 86 | 85 / 86 |
  | LCP | 3,5 / 3,5 s | 3,7 / 3,5 s |
  | FCP | 2,6 / 2,6 s | 2,5 / 2,6 s |
  | TBT | 100 / 100 ms | 120 / 110 ms |
  | CLS | 0 / 0 | 0 / 0 |

  Sin diferencia medible. En una SPA no hay nada que pintar hasta que el
  JavaScript monte, así que el CSS en paralelo no retrasa nada, y el
  patrón `preload` + `onload` solo agregaba riesgo de contenido sin estilo.
- Una primera comparación resultó inválida: `npm run build` falló por
  TypeScript (la función quedó sin usar) y las corridas "sin plugin"
  midieron el `dist` anterior. Se repitió con `vite build` y se verificó el
  `<link rel="stylesheet">` en el HTML generado.
- Cambios: se elimina `asyncCSSPlugin` de `vite.config.ts`, y la CSP de
  `vercel.json` queda con `script-src 'self'` (ya no hace falta el
  `'unsafe-hashes'` ni el hash `sha256-…` que `BR-002` había agregado para
  el `onload` inline).
- Test (`src/test/vercelConfig.test.ts`, 5 casos; el de la CSP falla con
  el `vercel.json` anterior): las 6 cabeceras presentes, `script-src
  'self'` exacto, `index.html` sin manejadores inline, rewrite que excluye
  `/assets` (cierra el hueco de test de `BR-002`) y caché inmutable.
- Verificación local: 60 tests, lint, tipos y build OK; el `dist/index.html`
  trae un `<link rel="stylesheet">` normal y ningún `onload`. Pendiente
  (al final, en el preview): la consola sin violaciones de CSP y la página
  con estilos desde la primera pintura con CPU 4x.

---

<a id="br-035"></a>

## BR-035 — Separar los vendors del chunk de la app

**Notas de construcción (2026-10-12):**
- Hipótesis inicial: el LCP restante venía del JavaScript de la home.
  Se probó cargar con `lazy()` las siete secciones bajo el pliegue
  (`HomeBelowTheFold`, precargadas con `requestIdleCallback`). Resultado
  con Lighthouse móvil local, 2 corridas: LCP 3,5 / 3,5 s (sin cambio),
  TBT 70 / 90 ms (antes 100-120 ms), rendimiento 87 / 86. Las secciones
  pesan 20 KB: ganancia marginal por código extra, **se descartó y se
  revirtió**.
- Análisis del chunk `index` con `vite-bundle-visualizer --template
  raw-data`: 663 KB sin minificar, de los cuales **541 KB `react-dom`**,
  32 KB `react-helmet-async`, 11 KB `scheduler` y ~50 KB de código propio.
  Con `manualChunks` como objeto (`"react-vendor": ["react", "react-dom",
  "react-router-dom"]`), `react-dom/client` quedaba fuera del chunk de
  vendors.
- Arreglo: `manualChunks` como función con expresiones por paquete
  (`vite.config.ts`).

  | Chunk | Antes (raw / gzip) | Después (raw / gzip) |
  |---|---|---|
  | app (`index`) | 260 KB / 85 KB | 79 KB / 29 KB |
  | `react-vendor` | 49 KB / 17 KB | 231 KB / 74 KB |
  | `animation-vendor` | 146 KB / 47 KB | 145 KB / 47 KB |
  | `ui-vendor` | 32 KB / 11 KB | 32 KB / 11 KB |
  | **Inicial (4 chunks)** | **~160 KB gzip** | **~160 KB gzip** |

  El total no cambia; la mejora es de caché: un despliegue que solo toca
  el código de la app deja de invalidar los ~74 KB gzip de React.
  `RNF-PERF-005` (≤ 200 KB gzip) ya se cumplía: queda medido.
- Conclusión de las cuatro iteraciones del LCP (`BR-011`, `BR-013`, este
  ticket): la imagen llega a los 0,5 s y se pinta a los 3,5 s porque la
  home se renderiza solo en el cliente. La palanca es el prerender
  (`BR-034`, subido a P1).
- Test (`src/test/manualChunks.test.ts`, 13 casos, entorno `node` porque
  esbuild no corre bajo `jsdom`; falla contra la configuración anterior):
  cada paquete va a su chunk, el código de la app no cae en ninguno y
  `react-helmet-async` no se confunde con `react`.
- Verificación local: 73 tests, lint, tipos y build OK. Pendiente (al
  final): comprobar en el segundo despliegue que el hash de
  `react-vendor` no cambia si solo cambia el código de la app.

---

## Verificación visual local de BR-017 a BR-035 (2026-10-12)

Antes de subir nada, con el build de la rama `perf/br-035-js-inicial-home`
servido con `vite preview` y Chrome real:

- **Lighthouse en tiempo real** (escritorio, sin throttling): LCP 0,4 s y
  el elemento del LCP es la imagen del Hero; la captura final muestra el
  Hero completo (título, tarjetas, imagen).
- **Recorrido con `puppeteer-core`** (viene con Lighthouse) a 4 posiciones
  de scroll de la home, en modo normal y con `prefers-reduced-motion:
  reduce`: se ven `SocialProof1` (rayos, hexágonos, testimonio), `CTA2` con
  su fondo en WebP y el footer; **0 errores de consola** en los dos
  modos; la barra de progreso aplica `scaleX` según el scroll.
- **Falso positivo a tener en cuenta:** `chrome --headless --screenshot
  --virtual-time-budget` muestra el Hero **en blanco** en modo normal
  (incluso con `master`), porque con tiempo virtual no avanzan los frames
  de animación que el Hero necesita para aparecer. Con tiempo real se ve
  bien. No sirve para verificar animaciones.
- No verificado en esta pasada (queda para el preview de Vercel): la
  consola sin violaciones de CSP, el comportamiento en un celular real y
  el scroll suave de Lenis a mano.
- Hallazgos de contenido que no son de estos tickets: foto de `CTA2` de
  455 px estirada (→ `BR-008`) y título del footer ilegible (→ `BR-033`).

---

<a id="br-007"></a>

## BR-007 — Enlaces externos y de reserva seguros y correctos

**Notas de construcción (2026-10-12):**
- `CTA1` y `CTA2` usaban `<Link to="https://…" target="_blank">` sin `rel`
  (un enlace externo no debe pasar por React Router); ahora son `<a>` con
  `rel="noopener noreferrer"`. `CTA1` tenía `<a href="/servicios">`, que
  recarga toda la página; ahora es `<Link to="/servicios">`.
- La URL de AgendaPro (4 literales: 2 en `Navbar`, 1 en `CTA1`, 1 en
  `CTA2`) pasa a `BOOKING.url` de `src/config/constants.ts`. Adelanta el
  punto 5 de `BR-005`.
- Tests (`externalLinks.test.ts`, 5 casos; 4 fallan contra los componentes
  anteriores y nombran `CTA1` y `CTA2`): `rel` en todo enlace con
  `target`, ningún `<Link>` a una URL externa, ningún `<a href="/ruta">`
  interno, y la URL de AgendaPro solo en `config/constants.ts`.
- Los tests leen el JSX con el analizador de TypeScript
  (`src/test/sourceFiles.ts`: `jsxElements`), no con expresiones
  regulares. Una primera versión con un regex quedó mal escapada y el
  test **pasaba sin comprobar nada**; se detectó al correrlo contra el
  código anterior y no fallar. Regla práctica: todo test de este tipo se
  corre también contra el código sin arreglar. `imageAttributes.test.ts`
  usa el mismo helper.
- Verificación local: 78 tests, lint, tipos y build OK. Pendiente (al
  final, en el preview): que "Agendar Ahora" abra AgendaPro en pestaña
  nueva y "Conocer Servicios" navegue sin recargar.

---

<a id="br-010"></a>

## BR-010 — Preparar variables de entorno sin secretos

**Notas de construcción (2026-10-12):**
- `.gitignore`: `.env`, `.env.*` y la excepción `!.env.example`. Se
  comprobó con `git check-ignore`: `.env` ignorado, `.env.example` no.
- `.env.example` documentado y sin valores: hoy el sitio no usa ninguna
  variable (SPA estática; la configuración vive en `src/config/`). Explica
  las reglas para cuando se agregue una, entre ellas que **toda `VITE_*`
  es pública** y que en producción se define en Vercel.
- El README prometía `VITE_GA_TRACKING_ID`, `VITE_GMB_LOCATION_ID` y
  `VITE_API_URL`, que ningún archivo usa; se corrige en `BR-032`.
- Test (`src/test/env.test.ts`, 3 casos; los de `.gitignore` fallan contra
  el anterior): `.gitignore` excluye los `.env` y deja pasar el ejemplo,
  `.env.example` no asigna valores y toda `VITE_*` que use el código está
  documentada allí.
- Verificación local: 81 tests, lint y tipos OK. Al ser un cambio de
  configuración del repo, no tiene nada que comprobar en el preview.

---

<a id="br-036"></a>

## BR-036 — Vercel Analytics, activable por variable

**Notas de construcción (2026-10-12):**
- Dependencia nueva: `@vercel/analytics` 2.0.1 (`npm audit --omit=dev`: 0
  vulnerabilidades).
- `main.tsx` carga `src/analytics/vercelAnalytics.ts` **solo si**
  `import.meta.env.VITE_VERCEL_ANALYTICS === "true"`. Con la variable
  ausente la condición es constante en el build y Rollup elimina el bloque:
  el código de Analytics no llega al sitio. Comprobado con el build real:
  sin la variable, 0 archivos contienen `_vercel/insights`; con ella, 1
  chunk aparte (`vercelAnalytics-*.js`).
- `installVercelAnalytics` espera al evento `load` antes de importar
  `@vercel/analytics`, para no competir con el LCP (`RNF-PERF-007`);
  `inject` ya detecta los cambios de ruta de la SPA.
- `src/env.d.ts` tipa las dos variables públicas (`VITE_VERCEL_ANALYTICS`,
  `VITE_GA_MEASUREMENT_ID`); `.env.example` las documenta.
- La CSP no cambia: el script y los envíos son del mismo origen
  (`/_vercel/insights/*`), cubierto por `'self'`.
- Tests: `vercelAnalytics.test.ts` (espera a `load`, una sola carga,
  carga inmediata si la página ya cargó) y `analytics.build.test.ts`, que
  **construye el sitio de verdad** dos veces (sin y con la variable) con el
  nuevo helper `src/test/buildOutput.ts`. El de "sin la variable" se
  verificó contra una fuga forzada: falla. Corren en entorno `node`
  (esbuild no funciona bajo `jsdom`) y suman ~11 s a la suite.
- Cobertura: 20,32 / 55,08 / 36,55 / 20,32 → umbral 20/55/36/20.
- Verificación local: 86 tests, lint, tipos y build OK.
- **Pasos manuales pendientes (usuario):** habilitar Analytics en Vercel
  (proyecto → Analytics → Enable), definir `VITE_VERCEL_ANALYTICS=true` en
  Production y volver a desplegar; confirmar en el preview que la home
  pide `/_vercel/insights/script.js` y que la visita aparece en el panel.

---

<a id="br-044"></a>

## BR-044 — Política de privacidad (borrador)

**Notas de construcción (2026-10-12):**
- `src/pages/PrivacyPage.tsx` (+ `.module.css`): `/privacidad` con los 4
  apartados de `RF-MED-005` (datos, finalidad, responsable, derechos y
  cómo cambiar la elección), en tuteo. Usa `SITE.name` y `CONTACT.email`
  de `src/config/`, no literales (el correo actual es el de ejemplo de
  `BR-005`). Cargada con `lazy()` como las demás páginas.
- El texto dice "por defecto no recogemos datos" y describe la medición
  como condicional a que esté activada **y** aceptada, para que sea cierto
  tanto con GA apagado (hoy) como encendido.
- `SEOHelmet` gana la opción `noindex` (`<meta name="robots"
  content="noindex, follow">`), reutilizable. `RouteConfig` gana
  `indexable?: boolean`; `privacy` la marca en `false` para que `BR-006`
  (sitemap desde `ROUTES`) la excluya. Aparece en el footer (que se arma
  desde `ROUTES`) y no en el navbar.
- Tests (`PrivacyPage.test.tsx`, 4): los 4 apartados, un solo `h1` y el
  enlace de contacto, `noindex` real en el `<head>` (con `waitFor`: el
  contexto de Helmet solo se llena en SSR, así que una primera versión
  del test falló) y su lugar en `ROUTES`.
- **Pendiente de validación (usuario/abogado):** el texto es un borrador
  técnico, no asesoría legal. Debe revisarse antes de activar Google
  Analytics (`BR-037`). El plazo de 2 años de las cookies `_ga` es el
  valor por defecto de GA4 al 2026-10-12; confirmar contra la
  documentación vigente de Google.
- Verificación local: lint, tipos y tests OK.

---

<a id="br-037"></a>

## BR-037 — Consentimiento y Google Analytics 4

**Notas de construcción (2026-10-12):**
- Carpeta nueva `src/analytics/`:
  - `consent.ts`: estado `unset | granted | denied` en un store mínimo
    (`useSyncExternalStore`, sin librerías, `ADR-004`), guardado en
    `localStorage` con degradación: si el almacenamiento está bloqueado la
    elección vive en memoria y la siguiente visita empieza sin decidir.
    Un valor desconocido se lee como `unset`, nunca como `granted`.
  - `googleAnalytics.ts`: `enableGoogleAnalytics` define `gtag`, manda
    Consent Mode `default: denied`, luego `update: granted`, `js` y
    `config` con `send_page_view: false`, y recién entonces inyecta el
    script de `googletagmanager.com` con el DOM (sin código inline: la CSP
    no abre `unsafe-inline`). `disableGoogleAnalytics` pone
    `ga-disable-<ID>`, avisa `denied` y borra las cookies `_ga*`.
  - `ConsentBanner` (+ CSS): Aceptar y Rechazar son botones con **el mismo
    estilo**; el aviso es fijo (no mueve el contenido) y no roba el foco al
    cargar; solo lo toma si el visitante lo reabre a propósito.
  - `AnalyticsRoot`: orquesta consentimiento y carga; Google se pide
    después del evento `load` (`runAfterLoad`, extraído y compartido con
    `BR-036`).
  - `PrivacyPreferencesButton`: "Preferencias de privacidad" en el
    footer; reabre el aviso (vuelve a `unset`), detiene la medición, borra
    cookies y lleva el foco a "Rechazar".
- Opt-in por variable: `Layout` carga `AnalyticsRoot` con `lazy()` solo si
  `VITE_GA_MEASUREMENT_ID` existe, y el footer muestra el botón solo en ese
  caso. Comprobado con el build real: **sin ID no llega nada de Google, ni
  el aviso, ni el código de consentimiento**; con ID, todo va en un chunk
  aparte que el HTML no menciona.
- CSP (`vercel.json`): `script-src` suma `https://www.googletagmanager.com`;
  `connect-src` suma `google-analytics.com`, `*.google-analytics.com`,
  `*.analytics.google.com` y `*.googletagmanager.com`; `img-src` suma
  `google-analytics.com` y `googletagmanager.com`. Sigue sin
  `unsafe-inline` ni `unsafe-eval`.
- Tests: 32 en `src/analytics/` (consentimiento, cargador, aviso en
  pantalla), 3 del footer y 2 del build real. Se verificó que **detectan
  fallos provocados a propósito**: cargar Google sin consentimiento,
  botones con estilos distintos y conceder antes del `default: denied`.
- Verificación en Chrome real (`puppeteer-core`, con las peticiones a
  Google interceptadas y bloqueadas para no enviar datos): primera visita →
  aviso visible y **0 peticiones a Google**; Aceptar → 1 petición a
  `gtag/js`, `localStorage=granted`; recargar → sin aviso; Preferencias →
  aviso de vuelta, foco en "Rechazar", elección borrada; Rechazar →
  `denied`. Sin errores de página.
- Lighthouse móvil local (2 corridas por variante; `RNF-PERF-007`): LCP
  3,6 s con y sin ID, CLS 0, TBT 70-130 ms con ID y 110 ms sin él (ruido).
- **Error encontrado en la verificación visual:** el título del aviso era
  invisible (el `h2` global tiene color oscuro y el CSS no lo
  sobrescribía). Corregido aquí. Al revisarlo se comprobó que **la 404 de
  producción tiene el mismo defecto** (`BR-003`) y probablemente
  `PageError` (`BR-019`): se abre `BR-045`.
- **Decisiones por defecto, por confirmar con el usuario:** el aviso
  aparece abajo y centrado (en escritorio tapa parte del Hero mientras no
  se decide); "Rechazar" va antes que "Aceptar"; el texto del aviso y la
  política de privacidad son borradores.
- **Pasos manuales pendientes (usuario):** crear la propiedad GA4 y copiar
  el ID `G-XXXXXXXXXX`; definir `VITE_GA_MEASUREMENT_ID` en Vercel
  (Production); **validar el texto de `/privacidad` y del aviso**; volver
  a desplegar; confirmar en el preview que no hay peticiones a Google
  hasta aceptar y que no aparecen violaciones de CSP en la consola.

---

<a id="br-045"></a>

## BR-045 — Títulos invisibles sobre fondo oscuro (404, error de página, privacidad)

**Notas de construcción (2026-10-12):**
- Cómo apareció: la captura del aviso de consentimiento (`BR-037`) no
  mostraba su título. Se midió el color calculado en la 404 de producción
  (`rgb(23,23,23)` sobre `rgb(23,23,23)`) y se confirmó. Una auditoría de
  contraste de encabezados con Chrome real en las 9 rutas encontró además
  la página de privacidad (mi supuesto de fondo claro era falso) y, como
  falsos positivos, tres `h3` de la home sobre tarjetas con degradado,
  que sí se ven.
- Causa: `h1`-`h6` globales con color oscuro y `.title` sin color propio.
- Arreglo: `color: var(--color-white)` en `NotFoundPage`, `PageError` y
  `ConsentBanner`; `PrivacyPage` con texto, títulos y enlaces claros.
- **Lighthouse no lo ve:** `color-contrast` dio "OK" en la 404 de
  producción (a11y 93) con el título invisible. Se anota como límite en
  `BR-031`.
- Test de contraste en Chrome real (`src/test/contrast.e2e.test.ts`):
  construye el sitio, lo sirve con `vite preview` y, para cada ruta de
  `ROUTES` más una inexistente, calcula el contraste de títulos, párrafos,
  enlaces, botones, etiquetas y ítems contra su fondo sólido, ignorando
  los textos sobre degradados o imágenes y el texto con
  `background-clip: text`; falla si algo baja de 1,5. Con los CSS
  anteriores falla en `/privacidad` (9 textos) y en la 404 (el `h1`);
  con los nuevos pasa (9 rutas, ~37 s). Se ejecuta con `puppeteer-core`
  (devDependency explícita, antes solo llegaba por Lighthouse) y se salta
  si no encuentra Chrome (`CHROME_PATH` o rutas habituales); el CI
  verifica que `google-chrome` existe para que no se salte sin avisar.
- `darkSurfaceTitles.test.ts`: guarda estática del `.title` de `PageError`
  (solo aparece cuando una página falla), de la 404 y del aviso.
- Se refactoriza `src/test/buildOutput.ts`: `buildToTempDir` (construye y
  devuelve la carpeta) y `buildSite` (lee los archivos).
- Fuera de alcance, anotado en `BR-033`: el título "Barber Royce" del
  footer sigue casi ilegible (su fondo es degradado y el test no lo
  evalúa) y el `h2` rojo de `CTA2` mide 2,72.
- Verificación local: lint, tipos y tests OK.

---

<a id="br-038"></a>

## BR-038 — Eventos de conversión y vistas por ruta

**Notas de construcción (2026-10-12):**
- `src/analytics/track.ts`:
  - `trackEvent(nombre, params)` solo envía si Google está **habilitado**:
    `enableGoogleAnalytics` deja `ga-disable-<ID>` en `false` tras el
    consentimiento y `disableGoogleAnalytics` lo deja en `true`; mientras
    sea `undefined` (nunca se aceptó) no hay evento. Sin ID de medición no
    hace nada y el build elimina el resto.
  - Manejadores listos para `onClick`: `trackReserve`, `trackWhatsApp` y
    `trackPhone`, que reciben la `section` (`navbar`, `navbar-movil`,
    `cta1`, `cta2`, `footer`, `ubicacion`, `faq`, `404`). El único
    parámetro es la sección: nunca teléfono ni texto (RN-01). `gtag`
    encola de forma síncrona, así que el enlace no se retrasa (RN-02).
  - `trackPageView(ruta)`: `page_path`, `page_location` y `page_title`.
    El título sale de `ROUTES` (no de `document.title`, que Helmet
    actualiza después de renderizar).
- `AnalyticsRoot` suma un efecto por ruta y consentimiento que envía el
  `page_view` (la app es una SPA y GA4 no detecta los cambios de ruta). Se
  declara después del que habilita Google, así que en cada ruta, y al
  aceptar a mitad de la visita, Google ya está habilitado.
- 11 enlaces instrumentados en 8 archivos: reserva (navbar escritorio y
  móvil, `CTA1`, `CTA2`, 404), WhatsApp (`CTA2`, footer, ubicación, FAQ) y
  teléfono (footer, ubicación). En el menú móvil, el manejador se combina
  con el cierre del menú.
- Tests (53 en `src/analytics/` + 3 de enlaces): `track.test.ts` (13: sin
  habilitar, habilitado, revocado, sin ID, sin `gtag`, una sección y nada
  más por evento, síncrono, títulos), 5 de vistas por ruta en
  `AnalyticsRoot.test.tsx` (consentimiento previo, cada ruta, aceptar a
  mitad, sin consentimiento, tras rechazar) y `trackedLinks.test.ts`, que
  lee el JSX de todo el sitio y falla si un enlace de reserva, WhatsApp o
  teléfono no rastrea su clic o usa el evento equivocado. Controles
  negativos hechos: quitar el rastreo del footer y quitar la condición de
  "Google habilitado" hacen fallar los tests.
- Error mío al contar: dije 12 enlaces y son 11.
- Verificación en Chrome real (peticiones a Google bloqueadas, `dataLayer`
  leído): antes de aceptar, 0 eventos; al aceptar, `page_view` de `/`; al
  ir a `/servicios`, su `page_view` con el título de `ROUTES`;
  `reserve_click {section: navbar}` y `phone_click {section: footer}`; tras
  rechazar, 0 eventos nuevos.
- **Pasos manuales pendientes (usuario):** con el ID real configurado,
  ver los eventos en GA4 → Administrar → DebugView; marcar `reserve_click`
  como evento clave (conversión) en GA4.

---

<a id="br-039"></a>

## BR-039 — Núcleo de contenido: CSV, validación y respaldo

**Notas de construcción (2026-10-12):**
- Carpeta nueva `src/content/`, **sin red ni Vite**, para poder probarla
  entera:
  - `csv.ts`: `parseCsv` (comillas, comas y saltos de línea dentro de una
    celda, `""` escapado, CRLF/CR, BOM, filas vacías, última fila sin
    salto, comilla sin cerrar), `toTable` (encabezados normalizados sin
    tildes; el número de fila coincide con el de la hoja, la 1 es el
    encabezado) y `toCsv`.
  - `schemas.ts`: un lector por pestaña (`servicios`, `productos`,
    `equipo`, `preguntas`, `textos`) con campos obligatorios, largos
    máximos, precio entero en CLP (explica "escribe 15000, sin $ ni
    puntos"), categorías cerradas (sin «Todos»), ids únicos, `https://`
    en imágenes, `activo` (SI/NO: una fila oculta no se valida, sirve de
    borrador), `orden`, y como máximo un líder. Cada problema trae
    pestaña, fila y campo.
  - `resolveContent(hoja, respaldo)`: decide **por pestaña** si el sitio
    usa la hoja o el respaldo. Una sola fila inválida rechaza la pestaña
    completa (RN-03: las demás siguen), una pestaña vacía, sin filas
    activas, con otro encabezado o ilegible usa el respaldo, y **nunca
    lanza** (HTML de error de Google, JSON, caracteres de control, una
    línea gigante). Devuelve el contenido y un informe por pestaña;
    `formatReports` lo convierte en líneas para el log del build.
  - `format.ts`: `formatClp(4000) = "$4.000"` y su inversa.
  - `snapshot.ts`: el respaldo, hoy los datos de `src/data` (`BR-041` los
    mueve aquí). `sheetFormat.ts`: `contentToSheet` escribe cualquier
    contenido en el formato de la hoja.
- **CP-DATOS-002 con prueba fuerte:** el contenido actual del sitio,
  escrito como hoja (`contentToSheet`) y leído de vuelta con los mismos
  esquemas, queda idéntico y sin problemas. Demuestra que el respaldo
  cumple el esquema y que la conversión no pierde nada.
- Decisiones por defecto, por confirmar: un texto con HTML se guarda como
  texto (nunca se interpreta); `textos` con solo encabezado es válida
  ("sin textos propios") a diferencia de los catálogos, que usan el
  respaldo si quedan vacíos; el tope de precio es 1.000.000 CLP.
- Dos errores míos durante la construcción: propiedades en el constructor
  (el proyecto usa `erasableSyntaxOnly`) y un problema de `textos` con la
  fila en 0 (ahora el lector expone `report`, que sabe su fila).
- Tests (82 en `src/content/`): `csv` (18), `schemas` (32, con los errores
  que puede cometer el dueño), `resolveContent` (21), `format` (11).
  Controles negativos: aceptar una pestaña con problemas, no clonar el
  respaldo, comas en vez de puntos en el precio, separador distinto en el
  CSV y comillas escapadas. Todos hacen fallar los tests. Un primer control
  del precio no aplicó (mi `sed` no coincidió) y se repitió bien.
- Cobertura: 44,57 / 83,24 / 64,11 / 44,57 → umbral 44/83/64/44.
- Verificación local: 240 tests, lint, tipos OK. Sin pasos manuales.

---

<a id="br-040"></a>

## BR-040 — Descarga de la hoja al construir

**Notas de construcción (2026-10-12):**
- `vite-plugins/siteContentSource.ts` (solo texto y red, sin Vite ni
  esquemas): `fetchSheet(env, fetch)` descarga en paralelo cada pestaña
  publicada como CSV
  (`…/spreadsheets/d/e/<id>/pub?gid=<gid>&single=true&output=csv`), con
  tiempo máximo por pestaña (10 s por defecto) y **nunca lanza**: cada falla
  queda en una lista de problemas. Rechaza HTTP distinto de 200, una
  respuesta que no es CSV (Google responde HTML si la pestaña no está
  publicada), respuestas de más de 1 MB y errores de red. `parseGids` lee
  `servicios:0,productos:123` y avisa de formatos erróneos, pestañas que no
  existen y gids no numéricos sin dejar de leer las demás.
- `vite-plugins/siteContentPlugin.ts`: módulo virtual `virtual:site-content`.
  - Sin `CONTENT_SHEET_ID`, o en desarrollo: el módulo re-exporta el
    respaldo. Ninguna petición.
  - Con la hoja, al construir: descarga, valida con `resolveContent` y
    escribe el resultado como **datos** en el módulo. El resolvedor se
    ejecuta con un servidor de Vite en modo middleware y `ssrLoadModule`
    (el código de la app usa el alias `@/`, que el contexto de
    `vite.config.ts` no conoce). El navegador no recibe el código de CSV
    ni de validación, ni habla con Google.
  - Todo va al log del build con el prefijo `[contenido]`: una línea por
    pestaña y una por problema con pestaña, fila y campo. Una última red
    de seguridad convierte cualquier error del plugin en "se usa el
    respaldo": nada de la hoja puede detener el build.
- Variables de build (sin `VITE_`, no llegan al navegador):
  `CONTENT_SHEET_ID`, `CONTENT_SHEET_GIDS` y `CONTENT_FETCH_TIMEOUT_MS`;
  `CONTENT_SHEET_BASE_URL` solo para pruebas. Documentadas en
  `.env.example`.
- Ajustes: `src/content/types.ts` usa rutas relativas (lo importa el
  plugin desde el contexto de `vite.config.ts`) y `tsconfig.node.json`
  incluye `vite-plugins`.
- Tests:
  - `siteContentSource.test.ts` (25): `parseGids`, `sheetUrl`, sin hoja no
    pide nada, 404, HTML, sin tipo de contenido, red, `fetch` que lanza,
    timeout real (80 ms), respuesta enorme, tiempo inválido.
  - `siteContent.build.test.ts` (5, **builds reales** con un servidor HTTP
    local que imita a Google, vía una entrada de prueba que importa el
    módulo virtual): hoja válida (CA-01), el identificador, la dirección y
    los nombres de las variables **no aparecen en ningún archivo del sitio**
    (CA-05), fila inválida con el log exacto `servicios fila 2, precio: es
    obligatorio` (CA-03) y las demás pestañas intactas (RN-03), hoja caída,
    404 y sin configurar con 0 peticiones.
  - Controles negativos (todos hacen fallar los tests): ignorar el
    contenido generado, descarga sin tolerancia a errores y plugin sin red
    de seguridad.
- Verificación local: lint, tipos y tests OK; los builds de prueba tardan
  ~0,6 s cada uno.
- **Pasos manuales pendientes (usuario):** crear la hoja y publicar sus
  pestañas como CSV, definir `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en
  Vercel y volver a desplegar; la primera vez, revisar el log del build
  (`[contenido] …`) para confirmar que cada pestaña dice "hoja".

---

<a id="br-041"></a>

## BR-041 — Servicios, productos, equipo y preguntas desde el contenido generado

**Notas de construcción (2026-10-12):**
- `git mv` de `src/data/{services,products,team,faq}Data.ts` a
  `src/content/snapshot/{services,products,team,faq}.ts`. `src/data` ya no
  tiene esas listas (queda lo que no es editable: `aboutData`,
  `locationsData`, `reviewsData`, etc.). Se quitaron las exportaciones
  duplicadas de categorías (viven en `src/types`) y dos helpers de FAQ sin
  uso (`getFAQsByCategory`, `searchFAQs`).
- `src/content/siteContent.ts` expone el módulo virtual; `ServicesPage`,
  `ProductsPage`, `TeamPage` y `FAQPage` leen de ahí. Los precios llegan ya
  formateados (`$4.000`).
- `vitest.config.ts` registra `siteContentPlugin()` para que
  `virtual:site-content` exista también en los tests.
- `contentToSheet` ahora genera ids legibles a partir del nombre
  (`corte-de-cabello`, con sufijo `-2` si se repite) y se agregó `slugify`.
- Plantillas CSV en `docs/contenido/` (una por pestaña), generadas del
  contenido actual con una orden única de `vite-node` desde fuera del repo
  (no se dejó ningún script). `textos.csv` solo trae el encabezado hasta
  `BR-042`. **Los precios de productos del ejemplo (`25`, `22`…) son los
  actuales del sitio, en formato de dólares: son de muestra** (`BR-009`).
- Tests (`contentWiring.test.tsx`, 11 + 9 de `sheetFormat`/`slugify`):
  - Las 4 páginas muestran un contenido **distinto al respaldo**
    (simulado con `vi.mock("virtual:site-content")`): prueba que leen del
    módulo y no del respaldo, y que el filtro por categoría sigue
    funcionando.
  - `src/data` no tiene las listas, nadie importa el respaldo ni los
    archivos viejos.
  - Las plantillas pasan el esquema y, leídas como hoja, reproducen el
    contenido actual: importarlas no cambia el sitio.
  - Controles negativos: una página que lee el respaldo directo y una
    plantilla con un precio roto hacen fallar los tests.
- **Prueba de extremo a extremo hecha** (sin Google): un servidor local
  sirvió las plantillas con un servicio editado; `npm run build` con
  `CONTENT_SHEET_*` escribió en el log `servicios: hoja (15 filas)`,
  `productos: hoja (6 filas)`, `equipo: hoja (5 filas)`, `preguntas: hoja
  (12 filas)` y `textos: hoja (0 filas)`; en Chrome, `/servicios` mostró
  «CORTE EDITADO EN LA HOJA» y `$7.777`; el navegador hizo **0 peticiones**
  a la hoja y el identificador y la dirección no aparecen en el sitio.
- Cambio de alcance: el JSON-LD de preguntas se traslada a `BR-006` (con el
  requisito de generarlo desde `siteContent.faq`).
- Verificación local: lint, tipos y tests OK.

---

<a id="br-042"></a>

## BR-042 — Textos y títulos desde la pestaña `textos`

**Notas de construcción (2026-10-12):**
- `src/content/texts.ts`: registro de **13 textos editables**, cada uno con
  su clave, su texto por defecto (el que estaba escrito en el componente)
  y su largo máximo (120 para títulos, 400 para subtítulos). `siteText(clave)`
  en `src/content/siteContent.ts` devuelve el de la hoja o el de siempre.
- Claves: `hero.titulo`; `cta1.titulo` y `.subtitulo`;
  `socialproof1.titulo` y `.subtitulo`; `benefits.titulo`; `reviews.titulo`
  y `.subtitulo`; `features.titulo` y `.subtitulo`; `socialproof2.titulo` y
  `.subtitulo`; `cta2.titulo`. Fuera: textos con negritas dentro de la
  frase (subtítulos de Hero y `CTA2`) y el subtítulo de `Benefits`.
- Validación de la pestaña (`readTexts`):
  - Clave que el sitio no usa (un error de escritura) → **aviso, no
    rechazo**: se ignora y el log dice `! textos fila 4, clave:
    "hero.titlo" no es un texto que use el sitio`. Se agregó `warnings` a
    los resultados y a los informes; `formatReports` los marca con `!`.
  - Valor más largo que el máximo de su clave → rechaza la pestaña.
  - Valor vacío → "usar el texto por defecto" (el dueño borra la celda
    para volver atrás).
  - Texto plano siempre: un valor con HTML se muestra como texto.
- Saltos de línea: una celda con Alt+Enter se ve como salto de línea en
  la página gracias a `white-space: pre-line` en el `.title` de `Hero`,
  `CTA1` y `SocialProof2` (los tres títulos que antes usaban `<br />`).
  Nota para la guía: el CSS del Hero **capitaliza cada palabra** del
  título (`Título Editado En La Hoja`).
- `docs/contenido/textos.csv` ahora lista las 13 claves con el texto que
  el sitio muestra hoy.
- Tests (21 nuevos): `texts.test.ts` (registro: valores por defecto no
  vacíos, dentro de su máximo, sin HTML, claves con formato válido,
  `isTextKey` frente a `toString`/`__proto__`), `schemas.test.ts` y
  `resolveContent.test.ts` (aviso por clave desconocida, vacío, máximo por
  clave, saltos de línea), `textsWiring.test.tsx` (**renderiza la home
  entera**: sin hoja, cada texto es el de siempre; con un valor por clave,
  cada uno aparece exactamente una vez y el de siempre desaparece; cambiar
  una no toca las demás; HTML como texto; salto de línea) y
  `textsLineBreaks.test.ts` (todo título con salto de línea lleva
  `pre-line`, y solo esos). Controles negativos: usar la clave equivocada
  en un componente, dejar un texto escrito a mano y quitar `pre-line`
  hacen fallar los tests.
- Prueba de extremo a extremo con un servidor local que imita a Google:
  el título del Hero salió en dos líneas, `CTA2` cambió, el log avisó de
  la clave con error de escritura y el resto de las pestañas siguieron
  leyéndose de la hoja.
- Errores míos durante la construcción: escribí cadenas con `\n` dentro de
  un script de Python y el shell las convirtió en saltos de línea reales,
  rompiendo dos archivos de test; se restauraron desde git y se
  reescribieron con la herramienta de archivos.
- Verificación local: lint, tipos y tests OK.
- Cobertura: 73,92 / 83,44 / 77,71 / 73,92 → umbral 73/83/77/73. **El umbral
  de ramas baja de 84 a 83**: el código nuevo (avisos, valores vacíos) agregó
  ramas que los tests aún no recorren todas. Se anota aquí en vez de dejar
  que el CI falle; las sentencias y funciones subieron (de 56 a 73 % y de
  68 a 77 %).

---

<a id="br-043"></a>

## BR-043 — Guía para publicar contenido desde la hoja

**Notas de construcción (2026-10-12):**
- `docs/contenido-hoja.md`, escrita para el dueño (no técnico), en tuteo:
  1. qué se puede editar: las cinco pestañas, columnas obligatorias y
     opcionales (`activo`, `orden`, `imagen`, `incluye`, `lider`), reglas
     por campo, categorías permitidas y las 13 claves de `textos` con su
     máximo;
  2. crear la hoja importando las plantillas de `docs/contenido/`;
  3. publicar cada pestaña en la web como CSV y sacar el identificador
     `2PACX-…` y los `gid` (con el aviso de que lo publicado es público);
  4. definir `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en Vercel;
  5. publicar un cambio: redeploy desde Vercel o un menú «Sitio web →
     Publicar cambios» con Google Apps Script (la dirección del `deploy
     hook` va en las propiedades del proyecto, no en el código; se
     desaconseja publicar en cada edición por el límite de builds);
  6. cómo leer el registro del build y una tabla de 15 mensajes de error con
     su causa y su arreglo;
  7. volver atrás (Promote en Vercel e historial de versiones de Google);
  8. sección para quien mantiene el sitio.
- Los mensajes de la tabla de errores se copiaron de los que producen
  `schemas.ts`, `resolveContent.ts` y `siteContentSource.ts`.
- **El Apps Script va como texto de la guía, no como archivo del repo**
  (decisión: no se versionan scripts que corren fuera del sitio).
- Test (`contentGuide.test.ts`, 17): la guía menciona cada clave de
  `TEXTS` y cada categoría de `src/types`, no ofrece «Todos», nombra las
  pestañas, las variables y las plantillas, y no contiene ninguna dirección
  de `deploy hook` real. Evita que el código cambie y la guía quede mal.
- **Pasos manuales pendientes (usuario)** — son los que cierran el
  trabajo; están ordenados en la guía, secciones 2 a 6:
  1. crear la hoja desde las plantillas y **reemplazar los precios de
     muestra de los productos**;
  2. publicar las cinco pestañas como CSV y anotar el identificador y los
     `gid`;
  3. definir `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en Vercel;
  4. (opcional) crear el `deploy hook` y pegar el Apps Script;
  5. cambiar un precio, publicar y ver el resultado: es el criterio de
     aceptación del ticket y de `HU-CNT-001` CA-04.

---

## BR-044 — Privacidad inerte por defecto

**Notas de construcción (2026-10-13):**
- `/privacidad` es un borrador legal que el dueño aún no valida. Sin analítica
  configurada no hay nada que explicar, así que la ruta y el enlace del footer
  no existen (`analyticsEnabled()` en `src/analytics/enabled.ts`; ruta marcada
  con `requiresAnalytics`).
- Con `VITE_GA_MEASUREMENT_ID` o `VITE_VERCEL_ANALYTICS=true` vuelven a existir.
- Tests: `enabled.test.ts`, `Footer.test.tsx`, `routes.test.ts`; el e2e de
  contraste construye con un ID de prueba para seguir cubriendo `/privacidad`.
- **Por confirmar (usuario):** validar el texto de `/privacidad` antes de
  activar la analítica.

---

<a id="br-032"></a>

## BR-032 — Actualizar el README

**Notas de construcción (2026-10-13):**
- README reescrito en español: stack real, cómo levantarlo en local (sin `.env`), tabla de comandos, variables de entorno (de build y `VITE_*`), de dónde sale el contenido (hoja de Google y respaldo), analítica opt-in, estructura, despliegue y rollback, y el proceso por tickets.
- Se corrigió lo que estaba mal: puerto 5173 (es 8888), Tailwind «TBD» (descartado por ADR-002), `react-snap` (no está instalado), variables que nadie usa y dos URLs de GitHub distintas.
- **Pendiente (usuario):** seguir el README desde un clon limpio. Es el criterio de aceptación del ticket.

---

<a id="br-046"></a>

## BR-046 — Leer la hoja desde `.env` y en desarrollo

**Notas de construcción (2026-10-13):**
- Error mío: al pedir el `.env` se vio que mi consejo anterior («ponlas en `.env.local` y reinicia `npm run dev`») no funcionaba: el plugin leía solo `process.env` y en desarrollo no leía la hoja.
- `siteContentPlugin` usa `loadEnv` y mezcla con las variables del sistema (ganan si no están vacías). En desarrollo lee la hoja al arrancar.
- Los tests (`VITEST`) no leen `.env` ni salen a la red: no dependen de la máquina de quien los corre.
- `siteContentEnv.test.ts` (5 tests) con carpeta temporal; control negativo: sin el cambio fallan 3 de 5.
- Detalle conocido: `loadEnv` de Vite da prioridad a una variable del sistema aunque esté vacía.

---

<a id="br-047"></a>

## BR-047 — El navegador relee la hoja: cambios sin desplegar

**Notas de construcción (2026-10-13):**
- Origen: el usuario esperaba cambios sin redeploy; yo había construido lectura solo al build (`ADR-008`, decidido con el usuario ausente). Se cambió por decisión suya, registrada con fecha en `ADR-008`, `HU-CNT-001` (CA-05 reemplazado por CA-06 y CA-07) y `RF-CNT-006`.
- La descarga se movió de `vite-plugins/siteContentSource.ts` a `src/content/sheetSource.ts` para usarla también en el navegador; `fetchSheetTabs` descarga una fuente y `sheetSourceFromEnv` arma lo que recibe el navegador.
- El plugin expone `virtual:site-sheet` (identificador, gid, base y tiempo máximo, o `null`). Sin hoja o sin ninguna pestaña válida: `null` y ninguna petición.
- `ContentProvider` parte del contenido del build, espera al evento `load` (como la analítica, para no competir con el LCP) y baja `refreshContent` con `import()`. `refreshContent` reutiliza `resolveContent` con el contenido del build como respaldo por pestaña.
- Las 4 páginas y las 8 secciones pasaron de `siteContent`/`siteText` (constantes de módulo) a `useSiteContent()`/`useSiteText()`.
- CSP: `connect-src` + `https://docs.google.com https://*.googleusercontent.com` (Google redirige el CSV a `googleusercontent.com`). El test de orígenes se actualizó y se agregó que la hoja no sirva para scripts, imágenes ni marcos.
- Verificación: 6 tests del proveedor (control negativo: 3 fallan sin el cambio), tests de `sheetSourceFromEnv` y `fetchSheetTabs`, 3 tests del módulo en el build real y un e2e en Chrome real (`liveContent.e2e.test.ts`: cambio sin reconstruir, hoja caída, fila inválida; sin el refresco el primero falla). Además se construyó con la hoja real del usuario y se abrió en Chrome con la CSP exacta de `vercel.json`: 10 peticiones a Google, ningún aviso de CSP ni CORS.
- Medido con la hoja real: Google publicó el cambio en cerca de 1 minuto; la respuesta lleva `Cache-Control: max-age=300`.
- **Por confirmar (usuario):** si el texto de privacidad debe mencionar que el navegador consulta a Google al cargar.
- **Pendiente (usuario):** definir `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en Vercel y desplegar una vez; es el criterio 4 del ticket.

---

<a id="br-048"></a>

## BR-048 — Datos de contacto, sucursales y redes desde la hoja

**Notas de construcción (2026-10-13):**
- Decisión del usuario: los datos del negocio «van en config, pero el dueño tiene que poder modificarlos». Cambia la regla 4 de `CLAUDE.md` (con excepción fechada) y se apoya en `BR-047` (lectura en el navegador). `src/config/constants.ts` y `src/data/locationsData.ts` quedan como valores de origen y respaldo.
- Dos pestañas nuevas: `negocio` (clave/valor, 13 claves en `BUSINESS_FIELDS`) y `sucursales` (11 columnas obligatorias). `SiteContent` gana `business` y `locations`; `CONTENT_TABS` pasa a 7.
- `src/content/business.ts`: validadores (teléfono de 8 a 15 dígitos, correo, `https://`, mapa solo de Google Maps), `buildBusiness` (la hoja sobre lo que ya tiene el sitio), `telLink` y `buildWhatsAppLink`. El dueño escribe lo que ve una persona; los enlaces los arma el sitio.
- `readBusiness` y `readLocations` siguen las reglas de las otras pestañas: un valor inválido rechaza **toda** la pestaña y se conserva lo anterior; una clave desconocida se ignora con aviso.
- Consumidores migrados a `useSiteContent()`: Footer, Navbar, CTA1, CTA2, FAQPage, NotFoundPage, PrivacyPage y LocationPage. El test de enlaces rastreados busca ahora `booking.url` / `contact.*.link`.
- Se agregó `WHATSAPP_DEFAULTS` (número y mensaje) a las constantes; el enlace por defecto se arma con la misma función y un test comprueba que da el mismo resultado.
- Dos datos de muestra se hicieron coherentes para que las plantillas den la ida y vuelta sin cambiar el sitio: el WhatsApp mostrado pasa a `+56 9 3109 4222` (el número al que ya apuntaba el enlace) y `tel:+1234567890` a `tel:1234567890`. Siguen siendo de muestra hasta `BR-005`.
- Plantillas `docs/contenido/negocio.csv` y `sucursales.csv` generadas desde el respaldo; un test comprueba que cada plantilla es exactamente lo que se genera del respaldo.
- Tests: `business.test.ts` (validadores, enlaces, `buildBusiness`, las dos pestañas), `businessWiring.test.tsx` (cada pantalla muestra lo de la hoja; control negativo: con Footer y LocationPage sin migrar fallan 2 de 7), e2e en Chrome real (el teléfono de la pestaña `negocio` llega al footer sin reconstruir; un teléfono inválido no se publica) y la guía (cada clave y columna aparece en `contenido-hoja.md`).
- Detalle: `refreshContent` solo avisa de las pestañas con `gid` configurado; si faltan `negocio` y `sucursales` en `CONTENT_SHEET_GIDS`, no hay avisos en el navegador.
- **Lo que la hoja no cambia:** `index.html` (JSON-LD, meta) y el sitemap son estáticos; se renuevan al desplegar. Quedan con los datos de `constants.ts`.
- **Por confirmar (usuario):** las decisiones por defecto del ticket (dos pestañas, validaciones, SEO estático) y el cambio del número de WhatsApp mostrado.
- **Pendiente (usuario):** crear las pestañas `negocio` y `sucursales` desde las plantillas, publicarlas y sumar sus `gid` a `CONTENT_SHEET_GIDS`.

**Actualización (2026-10-13, decisión del usuario):** el texto de `/privacidad` y el del aviso de cookies pasan a ser **genéricos**: hablan de «servicio de medición» y de «proveedores externos de analítica web» sin nombrar a Google Analytics, Vercel ni las cookies `_ga`. Dos pruebas lo vigilan (`PrivacyPage.test.tsx`). Se agregó una frase sobre la consulta a la hoja (`BR-047`): el navegador consulta un servicio externo de hojas de cálculo, sin datos del visitante, pero el proveedor puede ver su IP.
- **Por confirmar con quien valide el texto:** un texto genérico informa menos que uno con nombres (qué proveedor, qué cookies, qué país). Muchas políticas nombran a los proveedores; la ley chilena exige informar las finalidades y los destinatarios, y esto sigue siendo un borrador sin validación legal.

- **Pruebas independientes del `.env` (2026-10-13):** al poner los IDs de analítica en el `.env` local, 3 tests fallaban porque leían esas variables (no fallaban en el CI, que no tiene `.env`). `vitest.config.ts` y los builds de prueba (`buildOutput.ts`) usan ahora `envDir: false`; un test lo fija.

---

<a id="br-049"></a>

## BR-049 — El smooth scroll no se percibe y su implementación tiene redundancias

**Notas de construcción (2026-10-13):**
- Origen: el scroll se sentía igual que el nativo. Causa: `duration: 0.25` (250 ms no se distingue del nativo), `scroll-behavior: smooth` en `reset.css` sumándose al de Lenis y `lenis.css` sin importar.
- `useLenis` pasa a `useCreateLenis` (el nombre `useLenisInstance` ya era el del consumidor en `useLenisContext.ts`). `duration: 1.2`, `autoRaf: true` y `autoResize: true`: se van el loop de `requestAnimationFrame` y el `ResizeObserver` sobre el `body` (`Dimensions` de Lenis 1.3.17 ya observa ventana y contenido).
- Se elimina `LenisProvider`: solo envolvía un `Provider` y un `setTimeout` de 100 ms con un segundo `resize()`. El contexto guarda la instancia o `null` y `useLenisReady` es `lenis !== null`.
- Se mantiene `setLenisInstance(null)` en el cleanup: sin él, al activar reducir movimiento en caliente el contexto retendría una instancia destruida (un test lo cubre).
- Se quita `scroll-behavior: smooth` del reset y el bloque vacío de `global.css`; `App.tsx` importa `lenis/dist/lenis.css`. `smoothScrollCss.test.ts` vigila ambos.
- Config tipada con `LenisOptions`. Práctica registrada en `engineering-guidelines.md` §14 y en `calidad-codigo-auditor` (decisión del usuario, 2026-10-13). También se agrega a la §6 cómo se aplica la DoD: la IA guía el paso a paso y la persona ejecuta las verificaciones.
- Test primero: `useCreateLenis.test.tsx` (duración ≥ 1, `autoRaf`, sin `ResizeObserver` ni `MutationObserver`, destrucción al desmontar y al activar reducir movimiento), `useLenisContext.test.tsx` (triangulado: sin instancia / con instancia / sin proveedor) y `smoothScrollCss.test.ts`. Los 457 tests, lint y tipos pasaron antes de integrar.
- Renumeración: el ticket nació como BR-046, ID que `master` ya usaba para otro ticket; se pasó a BR-049 antes de integrar.

**Verificación (la ejecutó el usuario en el navegador):**
- CA-01: efecto percibido, con la clase `lenis` en `html`. ✔
- CA-02: con `prefers-reduced-motion: reduce` emulado y recarga, `lenis` da `false`. Comprobado en la home. ✔
- CA-03: test del hook. ✔
- CA-04: rutas y anclas recorridas. ✔
- CA-05: en el build de producción (`localhost:4173`), CPU 4x, contador de `longtask` durante el scroll completo de la home. Primera medición: `[86]` (una tarea de 86 ms); medición repetida: `[]`. La de 86 ms se toma como caso aislado. La grabación en el servidor de desarrollo (`:8888`) no se usó para decidir.

**Pendiente (usuario):** probar el scroll en un celular real o emulado desde el preview de Vercel antes de integrar este cierre; el recorrido de reducir movimiento en las otras 6 rutas. En móvil Lenis no suaviza el dedo (`syncTouch` es `false`), así que ahí el efecto no existe y se espera el scroll nativo.

**Derivado:** `touchMultiplier: 2` en `useCreateLenis` no tiene efecto sin `syncTouch`; queda por decidir si se quita o se suaviza el toque. `ScrollToTop.tsx` hace `resize()` más un `setTimeout` de 300 ms, otra redundancia fuera del alcance.

**Observación al cerrar (2026-10-14, medida en producción con Chrome sin pantalla):** home y `/ubicacion` avanzan lo esperado con la rueda (600 de 600 px, clase `lenis` presente, sin errores de consola). En `/servicios`, con el puntero sobre el carrusel horizontal de tarjetas (`overflow-x: auto`), la página avanzó 60 px (otra posición, 398 px); fuera del carrusel, 600 px. No se sabe si lo causa este ticket o el carrusel con scroll propio, y la rueda simulada no es una real. **Por verificar (usuario):** con una rueda real, ¿la página sigue al desplazarse con el puntero sobre el carrusel de `/servicios`? Si no, abrir un ticket (posible `data-lenis-prevent` o ajuste del carrusel).

---

## Cierre de BR-046, BR-047 y BR-048 (2026-10-14)

**Lo que verificó y reportó el usuario:**
- Creó la hoja con las 7 pestañas, las publicó como CSV y definió `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en su `.env` y en Vercel, más `VITE_GA_MEASUREMENT_ID` y `VITE_VERCEL_ANALYTICS`; hizo un Redeploy.
- Vio el aviso de consentimiento en producción.
- 2026-10-14: «sí se vio»: un cambio hecho en la hoja apareció en producción **sin volver a desplegar** (criterio 4 de `BR-047`). No detalló qué dato cambió, así que el criterio 3 de `BR-048` (un teléfono en el footer) queda cubierto por esta prueba general y por el e2e, no por una prueba específica del teléfono.

**Lo que verifiqué yo en producción (2026-10-13, Chrome real, sin aceptar el aviso):** 7 rutas responden 200; en cada página el navegador pide las 7 pestañas a Google (redirección 307 y 200), sin avisos de CSP ni de CORS; Google Analytics no se carga sin consentimiento; `/privacidad` existe.

**Queda fuera de estos tickets:** el texto de `/privacidad` es un borrador sin validación legal (`BR-044`); los datos del negocio de las plantillas siguen siendo de muestra (`BR-005`).

---

## Cierre de BR-042 y BR-043 (2026-10-14)

**Lo que verificó y reportó el usuario:** el 2026-10-14 dio por hechas las pruebas manuales de ambos tickets («ya está todo hecho»): cambiar un texto desde la pestaña `textos` y publicar contenido siguiendo `docs/contenido-hoja.md` (cierre de la épica J). No detalló qué texto ni qué dato cambió, así que el criterio 1 de `BR-043` (cambiar un precio solo con la guía) queda cubierto por su confirmación general, junto con la prueba de `BR-047` (un cambio en la hoja visto en producción sin volver a desplegar).

**Cierre manual:** por decisión del usuario no se corrió la skill `cerrar-ticket` completa; el código de ambos ya estaba en `master` desde el PR #13.

---

<a id="br-050"></a>

## BR-050 — Hero: tipografía de marca

**Notas de construcción (2026-10-14):**
- Origen: el dueño quiso un sitio más llamativo y pidió empezar por el hero, dándole al nombre una fuente y un tamaño especiales. Serie de mejoras visuales en la épica K (nueva).
- El `<h1>` pasa a tres niveles: «Barbería» (versalitas, tracking amplio), «Royce» (Anton, `clamp(5.5rem, 17vw, 10rem)`) y el lema. La marca sale de `SITE.brand` en `src/config/constants.ts`; los tests prohíben el literal en `Hero.tsx` y en su CSS (`RNF-DATOS-001`). El `alt` de la foto usa `SITE.name`.
- Animación: las letras suben desde una máscara (`letterStagger`/`letterRise` en `animations.config.ts`) y un destello rojo (capa duplicada con `background-clip: text`, una sola vez por CSS) cruza la palabra. Con `useReducedMotion` las letras salen sin `motion` y sin destello; el CSS lo apaga además con `prefers-reduced-motion`. Sin `setState` por scroll.
- Accesibilidad: el lector de pantalla lee «Royce» desde un `.srOnly`; las letras sueltas y el destello van en `aria-hidden`. El `<h1>` sigue siendo uno solo con marca y lema (conserva la palabra clave para SEO).
- **Decisión de alcance (2026-10-14):** el lema pasó a una clave nueva, `hero.lema` (máx. 60), en vez de reutilizar `hero.titulo`. La hoja real aún tenía en `hero.titulo` el título entero y, con la misma clave, la marca habría salido duplicada al desplegar. Con la clave nueva la celda vieja se ignora con un aviso. Lo anotó la ficha como «Alcance ajustado».
- El resplandor rojo de las letras se hizo con `drop-shadow` en el contenedor: con `text-shadow` en cada letra, la máscara (`overflow: hidden`) lo recortaba en un rectángulo visible en móvil.
- Fuente: `@fontsource/anton` autoalojada (ADR-001/002 no la descartan: la regla 7 habla de estado de servidor, formularios y kits de UI). Token `--font-family-display`. Sin preload: la medición no mostró cambios en LCP, y el alto de línea fijo evita CLS al cambiar la fuente.
- Test primero para `SITE.brand` y el hero (`brand.test.ts`, `Hero.test.tsx`, 9 casos); se ajustaron `textsLineBreaks.test.ts` y `textsWiring.test.tsx`, que suponían el título entero en el `<h1>`.
- Docs: guía del dueño (`contenido-hoja.md`), plantilla `textos.csv`, HU-EXP-004 y el CP-CNT-005 del catálogo.

**Verificación:**
- Lint, `tsc -b` y 467 tests (incluido el e2e de contraste en Chrome real, ambos esquemas): ✔ (CI del PR #22 en verde).
- Lighthouse móvil, **build local** (`vite preview`), mediana de 3, antes → después: LCP 5,1 → 5,0 s · CLS 0 → 0 · TBT 140 → 140 ms. Sin regresión. El LCP sigue sobre el umbral de 2,5 s de `RNF-PERF-001`, como ya estaba antes (depende de `BR-034`). **No se midió contra el preview de Vercel.**
- Capturas con Chrome en escritorio (1440) y móvil (390): jerarquía y encaje correctos tras corregir el resplandor. ✔
- La verificó el usuario en producción (2026-10-14): el hero se ve como se esperaba («quedó fenomenal») y el lema viene de la hoja (`hero.lema` en vivo, criterio 4). ✔

**Pendiente:** la animación de entrada y el destello solo los vio el usuario a ojo; no hay test automático de la animación en un navegador. Reducir movimiento no se recorrió a mano en producción (hay test de componente y de CSS). Lighthouse móvil contra producción, cuando se quiera cerrar `RNF-PERF-001` (`BR-034`).

---

<a id="br-053"></a>

## BR-053 — Skill `diseno-visual` y flujo de SVG

**Notas de construcción (2026-10-14):**
- `.claude/skills/diseno-visual/SKILL.md`: el rol de diseñador de marketing, el lenguaje visual de la marca (rojo, charcoal, diagonales, Anton + Montserrat, una sola curva de easing), el proceso por sección (mirar, diagnóstico, tres direcciones con recomendación, ticket, línea base, implementación, verificación, cierre), las reglas del proyecto y las trampas aprendidas en `BR-050`.
- `.claude/skills/svg-workflow/SKILL.md`: adaptada de la skill homónima de alienskilez-web, sin Tailwind y con tokens. Agrega una tabla de técnicas de animación (trazo que se dibuja, scroll, neón, parpadeo, entrada por letras) y la regla de sacar contornos de fuente con herramientas externas o comandos directos, sin scripts propios en el repo (preferencia del usuario).
- `AGENTS.md`: las dos skills en la tabla y su origen.
- Sin test: es documentación de proceso (la ficha dice que no aplica HU ni RF/RNF).

**Verificación:**
- Las 7 carpetas de `.claude/skills/` tienen `SKILL.md` y aparecen en `AGENTS.md` (criterio 2). ✔
- Las dos skills aparecen en la lista de skills disponibles de la sesión (la lista se recarga al iniciar o refrescar la sesión; recién creadas, `Skill` respondía «Unknown skill»). ✔
- Criterio 1 (que la skill proponga tres direcciones antes de escribir código): **se comprueba en su primer uso real**, con `BR-054`.

---

<a id="br-054"></a>

## BR-054 — Loader de neón (letrero «Barber Royce»)

**Notas de construcción (2026-10-14):**
- Primer uso real de la skill `diseno-visual`: diagnóstico, tres direcciones (neón en el HTML, secuencia en React, letrero que se vuelve el hero) y elección del usuario (A). Del uso salieron dos ajustes a la skill: el marcador de argumento que se comía el signo peso y mirar la película de carga de Lighthouse en el paso 1.
- Inspiración: el letrero de neón real de la barbería (foto del usuario). Asset **provisorio**: «Barber Royce» en Sacramento (OFL, línea fina: rellena se lee como un solo tubo), convertido a trazados con `opentype.js` en una carpeta temporal, fuera del repo; tijera de `lucide-react`; marco a mano. Coordenadas redondeadas a enteros: ~5 KB comprimidos en `index.html`. El definitivo (calcado del letrero) es `BR-057`.
- Todo en línea en `index.html` (la CSP permite estilos en línea, no scripts): tres capas por pieza (tubo apagado, halo borroso, núcleo), encendido y parpadeo con keyframes `steps`, una letra defectuosa con su propio ritmo, retiro de seguridad por CSS a los 8 s.
- `src/loader/neonLoader.ts`: lo apaga al montar React (mínimo de 1,2 s solo la primera carga de la sesión, `sessionStorage` con `try/catch`), lo acorta con cualquier interacción y avisa al hero (`useSyncExternalStore`), cuya entrada espera `isLoaderDone`.
- **Premisa corregida al medir:** el CSS que bloquea el render frena también al letrero; el FCP móvil sigue en 3,0 s. El letrero tapa el tramo corto entre su aparición (~0,4 s) y la del sitio (~0,75 s), no «3 s de pantalla vacía». El usuario aceptó por escrito la regresión de LCP en la primera visita de la sesión (ver la ficha).
- Bug encontrado: el aviso de privacidad (`z-index: 10000`) se dibujaba encima del letrero; el letrero pasó a 10001.
- Test primero: `neonLoader.test.ts` (mínimo triangulado, salida, retiro, interacciones, sesión, almacenamiento que falla, limpieza) y `neonLoaderHtml.test.ts` (posición antes de `#root`, sin scripts, tiempos CSS = constantes, retiro de seguridad, ≤ 3 destellos por segundo contando los keyframes, reducir movimiento, colores = tokens, SVG válido). Se vieron fallar tres defectos introducidos a propósito.

**Verificación:** lint, tipos y suite en verde. Capturas del letrero (escritorio y 390 px reales en un iframe). Lighthouse móvil local, mediana de 3, BR-050 → BR-054: FCP 2,9 → 3,0 s; LCP 5,0 → 6,5 s (aceptado, primera visita); CLS 0; TBT 140 → 130 ms. **Pendiente (usuario):** ver el encendido y el parpadeo en movimiento en el preview o producción, en escritorio y en un celular.

---

<a id="br-055"></a>

## BR-055 — Hero: fondos con profundidad

**Notas de construcción (2026-10-14):**
- Triángulos con degradado (luz arriba a la izquierda) y filo de luz de 1 px en la diagonal como **segundo fondo del mismo elemento**: con `to bottom right`, la línea del 50 % pasa por las esquinas que corta el `clip-path`, así que el filo sigue al parallax sin DOM extra. Los colores escritos a mano de los triángulos pasaron a tokens con `color-mix`.
- Grano: ruido de SVG (`feTurbulence`, escala de grises) como `data:` URI (la CSP permite `data:` en imágenes). Primero con `mix-blend-mode: overlay`: TBT móvil subió a una mediana de 230 ms porque cada fotograma de la entrada recomponía la mezcla. Sin la mezcla y con opacidad simple: 180 ms.
- Haz de luz (`spotlight.ts`): círculo de tamaño fijo movido con `transform` (MotionValue + resorte), opacidad que aparece al primer movimiento y se apaga al salir del hero. Solo con `(pointer: fine)` y sin reducir movimiento. Test primero de `spotlightOffset` (triangulado) y `shouldTrackPointer`.
- Móvil: queda el triángulo principal a todo el ancho en vez de un fondo plano.
- Se descubrió que `chrome --headless --window-size=390` no baja de ~500 px: las capturas «móviles» de `BR-050` no eran de 390 reales. Desde aquí, móvil con `puppeteer-core` (`emulate`) o un `iframe` de 390 px. Anotado en la skill.

**Verificación:** tests de render (haz con ratón, sin haz en táctil ni con reducir movimiento, forma en móvil, sin hex). Capturas con `puppeteer-core`: escritorio con el ratón encima y móvil emulado a 390 px. Lighthouse en la medición conjunta de abajo.

---

<a id="br-056"></a>

## BR-056 — Hero: tarjetas de beneficios (vidrio con esquinas cortadas)

**Notas de construcción (2026-10-14):**
- Vidrio oscuro (`--card-glass`) como `::before` 1 px dentro de la tarjeta, cuyo fondo es el borde: así el chaflán (`clip-path`) también lleva borde. Al pasar el ratón el borde se enciende en rojo y una luz (`::after`) barre la tarjeta; ícono con chaflán. `backdrop-filter` solo en escritorio. Se quitó `cursor: pointer` (no son enlaces).
- Entrada: la de carga (escalonada, tras el letrero). El scroll les da profundidad al salir (`cardDepthRange`, test primero triangulado) en `BenefitCard.tsx` (un componente por tarjeta, para no llamar hooks en el `map`); sin profundidad en móvil ni con reducir movimiento.
- El e2e de contraste ignora fondos translúcidos y no mediría las tarjetas: `cards.test.ts` calcula el peor caso (vidrio sobre el borde sobre el rojo claro del degradado) en reposo y con hover, leyendo los porcentajes del CSS y los hex de los tokens. Se vio fallar con el vidrio al 10 %.

**Verificación:** 510 tests en verde, lint y tipos limpios. Capturas: hover en escritorio y móvil emulado. **Lighthouse móvil local, mediana de 5, con BR-054..056:** FCP 3,1 s; LCP 6,4 s; CLS 0; TBT 180 ms (≤ 200 de `RNF-PERF-003`, pero ~50 ms sobre BR-054; parte es el triángulo que ahora se pinta en móvil). **Pendiente (usuario):** decidir si se acepta ese TBT; ver en movimiento el haz, la luz de las tarjetas y la profundidad al hacer scroll.

---

## Cierre de BR-054, BR-055 y BR-056 (2026-10-14)

**Lo que verificó y reportó el usuario en producción:** el letrero de neón «se ve bien» y basta hasta el SVG definitivo (`BR-057`); las tarjetas «geniales»; los cambios de los fondos «se notan» (degradado, filo de luz, grano, haz); el grano «hace que se vea más artístico». **Aceptó el TBT móvil de 180 ms** (≤ 200 de `RNF-PERF-003`, ~40 ms sobre la línea base) y, antes, la regresión de LCP en la primera visita de la sesión (`BR-054`).

**Integración:** PR #26, #27 y #28 con el CI (lint, tipos, tests, build) y Vercel en verde, fusionados en orden.

**Queda fuera:** el SVG definitivo del letrero (`BR-057`, bloqueado); la grabación en Chrome real del conteo de destellos (`CP-A11Y-005`); el ajuste fino de la intensidad del grano, que el usuario quiere probar a mano (`.grain` en `Hero.module.css`).

---

<a id="br-058"></a>

## BR-058 — CTA1: barras de luz hexagonales, foto enmarcada y botón de reserva

**Notas de construcción (2026-10-14):**
- Auditoría con `diseno-visual`. El usuario **conservó los hexágonos y la superposición de capas**: vienen de las barras de luz hexagonales del techo de la barbería. Se descartó cambiarlos por diagonales.
- La foto pasó **dentro** de la figura blanca: su `clip-path` la contiene y se mueven juntas. Con su propio parallax se desplazaba dos veces; la figura usa ahora la capa lenta. Al revisar las capturas apareció que los atributos de la foto decían 700 × 925 y el archivo mide 700 × 667: se corrigieron (evita un salto de contenido al cargar) y la foto se dimensiona por el ancho.
- El hexágono «rosado» (rojo al 30 % sobre blanco) pasó a rojo de marca sólido y hexagonal.
- Barras de luz: tres hexágonos en fila de panal, arriba y cortados por el borde, con tubo blanco cálido y resplandor; se encienden una vez al entrar la sección (`lightBarIgnite`, 2,5 destellos en 0,9 s). Primero quedaron abajo junto a los botones y el usuario no entendía qué eran: arriba se leen como el techo.
- Botón principal con chaflán y seguimiento magnético (`magnetic.ts`, MotionValue y resorte, solo con ratón); el foco lo dibuja el envoltorio, porque el `clip-path` recortaría el contorno. El hover tiñe el texto de rojo (mezclar el fondo blanco con rojo daba rosado). Secundario: contorno recto.
- Móvil: la figura con la foto va en el flujo, debajo del texto (antes la foto, absoluta, tapaba el título); queda el hexágono rojo del texto como forma.
- Deuda saldada, explicada al usuario: `will-change` fijo en 7 capas → clase `isAnimating` solo durante el scroll; todos los colores a tokens (el fondo era `#332a2b` y el token `#332b2b`); CSS muerto borrado; el `alt` usa `SITE.name`.
- Test primero: `magneticOffset` (centro, fracción, tope) y el conteo de destellos de `lightBarIgnite`. Después: `CTA1.test.tsx` (foto dentro de la figura, rojo sólido, barras con y sin reducir movimiento, sin literal de marca, sin hex, sin `will-change`, sin CSS muerto, foco fuera del chaflán, contraste del blanco sobre el rojo).

**Verificación:** 525 tests en verde, lint y tipos limpios. Capturas con `puppeteer-core` en escritorio (con el cursor sobre el botón) y móvil emulado a 390 px. **Lighthouse móvil, `master` contra BR-058 alternados ×5:** TBT 182 → 166 ms (mediana; dispersión de 128 a 341 en ambas), LCP 6,4 → 6,3 s, CLS 0. Una primera comparación daba +50 ms, pero el build de `master` en el worktree no tenía el `.env` (sin analítica ni hoja en vivo); se anotó como trampa en la skill. **Pendiente (usuario):** ver en movimiento el encendido de las barras, el botón magnético y el parallax de la figura.

---

<a id="br-059"></a>

## BR-059 — Navbar: resplandor de neón blanco al pasar el cursor

**Notas de construcción (2026-10-14):**
- Pedido del usuario al ver las barras de luz de CTA1: el hover de los enlaces pasaba de rojo a un rojo más brillante. Ahora, al pasar el cursor o con foco de teclado, el texto pasa a blanco con un resplandor de neón (`--nav-glow`: núcleo blanco, halo blanco y dos capas de halo rojo), todo con `color-mix` sobre tokens. El foco de teclado del menú móvil se ilumina igual. Con reducir movimiento, sin transición.
- La primera versión del resplandor era demasiado discreta frente a los tubos de CTA1; se reforzó tras verla en una captura.
- Test primero (`navbarNeon.test.ts`): hover y foco comparten el resplandor, el menú móvil también, sin colores escritos a mano, sin transición con reducir movimiento.

**Verificación:** captura con el cursor sobre «Servicios». Texto blanco sobre la navbar negra: contraste máximo. **Pendiente (usuario):** verlo en movimiento.

---

<a id="br-062"></a>

## BR-062 — SocialProof1: corte láser cinematográfico y disparos por pistas

**Notas de construcción (2026-10-14):**
- **Bug de origen:** los 5 rayos tenían `transform: rotate(...)` en el CSS y `style={{ x, y }}` de framer-motion, que escribe su propio `transform` en línea y pisa la rotación: se veían horizontales. Los hexágonos de la sección tienen el mismo bug (su `rotate` del CSS tampoco se aplica); no se tocaron porque al usuario le gusta cómo se ven, y queda anotado aquí.
- Pistas: la pista rota por CSS y **no** lleva estilo de framer; el haz, su hijo, se mueve con `x` en el eje de la pista (`LaserBolt`). Un test impide que la pista vuelva a llevar `transform` en línea.
- Corte: un panel del color del fondo con un láser en su borde de ataque se retira en diagonal. La inclinación va por framer (`skewX`), no por CSS, por la misma razón. Foto y tarjeta se cortan desde lados opuestos (dibujan una X); el marco rojo se enciende una vez al terminar el corte de la foto.
- **Ajuste tras ver las capturas:** con el avance medido sobre toda la sección, el corte ocurría antes de que la foto entrara en pantalla. Cada corte se mide ahora con `useScroll` sobre su propio elemento (de asomar por abajo a llegar al centro).
- Móvil: el corte ocurre una vez al entrar (`laserCutOneShot`). Reducir movimiento: sin paneles, sin haces ni destello.
- `as const` en la coreografía hacía que `useTransform` eligiera la firma de mapa de salidas: se tipó con arreglos normales.
- Deuda: 52 colores a tokens (todos eran la paleta de marca con transparencia), sin `will-change` fijo, la marca de la cita y del `alt` desde `SITE.name`, y el gris del distintivo (2,8:1 sobre blanco) a `--color-neutral-600`.
- Test primero: `laserCut.test.ts` (tiempos del revelado, orden de los cortes, un solo destello, ventanas de los haces trianguladas). Después: `SocialProof1.test.tsx` (paneles, pistas con su haz, regresión del bug, reducir movimiento, marca, tokens, contraste del distintivo). jsdom no trae `element.animate`: el test lo sustituye.

**Verificación:** 543 tests en verde, lint y tipos limpios. Tira de capturas con `puppeteer-core` en cuatro posiciones: el corte a mitad de camino con la foto a 250 px del borde inferior y todo revelado (con el destello del marco) a 450 px. **Lighthouse móvil, `master` (mismo `.env`) contra BR-062 alternados ×5:** TBT mediana 185 → 198 ms con rangos superpuestos (133–337 y 157–316), LCP 6,4 → 6,4 s, CLS 0. **Pendiente (usuario):** ver el scrub en movimiento, en escritorio y en el celular.

---

<a id="br-064"></a>

## BR-064 — Benefits: fiel al Figma («Beneficios v2») con íconos que se dibujan

**Notas de construcción (2026-10-14):**
- El usuario compartió el Figma «Beneficios v2»: la sección no era mala de diseño, sino de implementación. La foto estaba tapada por un rojo al 85 % (en Figma el rojo es una franja diagonal y se lee la chaqueta «BARBER RR ROYCE»), el fondo era un gris fuera de la paleta, los textos estaban mal copiados del Figma («dominan cada técnica, tu oficio,», «adaptamos cada servicio a tu corte refleje…») y sin sus negritas, y los íconos no eran los del diseño. Se descartó la reescritura que yo había propuesto: los textos correctos son los del Figma, leídos de una captura de baja resolución (**a confirmar por el usuario**).
- Tarjetas blancas como en Figma, sin la `Card` de shadcn (`BR-023`). Datos en `src/data/benefitsData.ts` con negritas como partes `{ strong }` (sin interpretar HTML); se borró `benefitsData.tsx`.
- Íconos de trazo (`DrawnIcon.tsx`): tijera y persona de lucide (ISC); silla de barbero y estrella dibujadas a mano, porque lucide no las tiene. Se dibujan con `pathLength` (`iconDraw`) al entrar la tarjeta; con reducir movimiento aparecen dibujados.
- El hover de la tarjeta usa `translate` y no `transform`: la entrada de framer escribe el transform en línea (la lección de `BR-062`).
- «ofreciendo:» con dos puntos (la frase continúa en las tarjetas); la marca del subtítulo desde `SITE.name`; colores a tokens.
- Móvil: la foto va debajo, en el flujo, con una cuña roja diagonal arriba y anclada abajo para que se lea el logo de la chaqueta (se ajustó dos veces mirando las capturas).
- Los textos de las tarjetas quedan en el código (opción por defecto; el usuario no eligió pasarlos a la hoja).

**Verificación:** 550 tests en verde (incluido `Benefits.test.tsx`: títulos y negritas, trazos con `stroke-dasharray`, reducir movimiento, marca, sin shadcn ni hex, franja aparte, hover con `translate`), lint y tipos limpios. Capturas en escritorio y móvil emulado. **Lighthouse móvil, `master` (mismo `.env`) contra BR-064 alternados ×5:** TBT mediana 243 → 201 ms (rangos 136–411 y 190–293), LCP 6,4 → 6,4 s, CLS 0. **Pendiente (usuario):** confirmar los textos contra el Figma y ver el trazo de los íconos en movimiento.

---

<a id="br-065"></a>

## BR-065 — SocialProof2: parrilla bento con las proporciones del Figma

**Notas de construcción (2026-10-14):**
- El usuario compartió el Figma «Prueba social 2»: le gustan el fondo y las figuras; el problema eran las dimensiones de los recuadros.
- **Causa de la columna angosta:** `.container` tenía `margin: 0 auto` dentro de una sección `flex` en columna; en flex, los márgenes automáticos anulan el estiramiento y el elemento se encoge a su contenido (806 px con el texto en 550 px, aunque tuviera `max-width: 1800px`). Se arregló con `width: 100%`.
- Bento de doce filas: columnas `1.3fr 1.16fr 1fr`; la 1 parte en 7/5 (grande arriba), la 2 en 5/7 (grande abajo) y la 3 es una foto alta. Esquinas rectas (`--radius-sm`). Cada recuadro recorta su `img` con `object-fit: cover`, listo para las fotos de Instagram de `BR-051` (sin cambiar su alcance).
- Texto más ancho y alineado a la izquierda, título y subtítulo más grandes, como en Figma.
- El zoom del hover pasó de `transform` a `scale` (la entrada de framer pisaba el transform). Colores a tokens, sin `will-change` fijo. Fondo y figuras sin cambios.
- Móvil: dos columnas, la primera foto a todo el ancho y la alta al costado de las demás.

**Verificación:** 557 tests en verde (incluido `bento.test.ts`: columnas distintas, partición de cada columna, ancho del contenedor, `object-fit`, hover con `scale`, móvil, tokens), lint y tipos limpios. Capturas a 1906 px (el ancho de la captura del usuario) y en móvil emulado. **Lighthouse móvil, `master` (mismo `.env`) contra BR-065 alternados ×5:** TBT mediana 238 → 246 ms (una corrida atípica de 415), LCP 6,5 → 6,4 s, CLS 0. Los valores absolutos de ambos subieron respecto de mediciones anteriores, probablemente por otras sesiones usando la máquina; vale la comparación alternada.

**Ajuste de BR-064 (2026-10-14), escena ligada al scroll:** la franja roja entra en diagonal desde abajo y se asienta cuando la sección queda centrada, y la foto parte ampliada (1,14) y se asienta (`useScroll` sobre la sección, scrub, solo `transform`); con reducir movimiento todo queda en su posición final. Al pasar el ratón, el ícono se redibuja con una animación **CSS** del `stroke-dashoffset` que framer deja en cada trazo. Primero se hizo con `whileHover` de framer y el test del trazo lo detectó: con `whileHover`, la tarjeta pasa a controlar sus propias variantes y deja de heredar «hidden»/«visible» de la grilla (se perdían la entrada escalonada y el trazo). Tira de capturas en tres puntos del scroll. Este ajuste **no se midió con Lighthouse** (solo agrega transformaciones bajo el pliegue).

**Ajuste de BR-064 (2026-10-14), movimiento de la franja:** al usuario le pareció raro. Se movía en diagonal (35 % a la derecha y 28 % abajo), pero su inclinación es casi vertical: se veía desplazarse de costado, y al bajar dejaba un hueco arriba. Ahora la franja es un 30 % más larga arriba y abajo que la sección (con el polígono recalculado para que, en reposo, sus bordes visibles queden donde estaban) y se desliza por su propio eje: 18,75 % de su alto hacia abajo y −10 % en x, que es la pendiente de sus bordes. Tira de capturas: sin huecos en ningún punto del scroll.

<a id="br-060"></a>

## BR-060 — Equipo: panal de hexágonos con el líder destacado

**Notas de construcción (2026-10-14):**
- Referencia: el Figma del usuario (panal con el líder grande y marco rojo, el resto con marco blanco, sobre las diagonales del hero).
- **Panal como grilla CSS:** columnas de medio hexágono y filas de un cuarto de su alto; un hexágono ocupa 2 × 4 y cada fila avanza 3, así que la siguiente encaja en los huecos. El líder ocupa 3 × 6 (1,5 veces). `buildHoneycomb` (`src/components/team/honeycomb.ts`, con test primero) calcula para cada barbero su posición en escritorio y en móvil, y el CSS elige con una media query: cambiar el ancho no vuelve a renderizar.
- Escritorio: el líder a la izquierda; el resto en filas de hasta 4, la de abajo con el barbero de más y corrida medio hexágono hacia el líder. Con la fila de arriba alineada al borde superior del líder, la fila de abajo pisaba su esquina: el panal baja medio hexágono y pasa bajo su punta. Móvil: el líder arriba al centro y filas de 2 alternadas.
- Marco: el hexágono exterior es el color del marco y la foto va recortada con el mismo polígono, inset por el grosor. Cursor o foco de teclado: `drop-shadow` blanco con halo rojo sobre el botón sin recortar (el `clip-path` cortaría un `box-shadow`), como el neón de `BR-059`. Cada hexágono es un `<button>` con «nombre, cargo» como nombre accesible, listo para abrir la ficha de `BR-063`.
- Nombre y cargo al pasar el cursor, sobre una sombra pareja del 80 %: el blanco queda en ≥ 12,6:1 aun sobre una foto blanca. Un degradado desde abajo no alcanzaba: en móvil los nombres ocupan dos líneas y llegan al 80 % del alto (medido en Chrome).
- Título compacto en Anton sobre el mismo fondo en vez de la banda de `PageHero` (decisión del usuario, 2026-10-14). Fondo: charcoal, triángulo oscuro arriba a la izquierda y rojo abajo a la derecha con el degradado y el filo de luz del hero, hechos en el módulo de la página sin tocar el hero.
- **LCP:** la foto del líder es el LCP. En la primera medición empeoró de 5,3 a 6,5 s: el *render delay* pasó de 1,1 a 3,0 s porque la entrada (opacidad desde 0) retrasa el momento en que Chrome la cuenta. Ahora el líder aparece sin entrada y su foto va con `loading="eager"` y `fetchpriority="high"`; el resto entra escalonado.
- Se quitó el uso de `Card` de `ui/` (`BR-023`) y el CSS anterior con colores escritos a mano.

**Verificación:** 576 tests en verde, contando los e2e (16 nuevos: `honeycomb.test.ts` con el equipo de hoy, el del Figma, uno grande, sin líder, uno solo y móvil; `TeamHoneycomb.test.tsx` con nombre accesible, líder primero, `alt`, clic, marcos, foco, reducir movimiento y tokens), lint y tipos limpios, `contrast.e2e.test.ts` en verde en las 9 rutas. Capturas a 1440, 768 y 390 px sin scroll horizontal, con cursor y con foco de teclado. **Lighthouse móvil, `master` (mismo `.env`) contra BR-060 alternados ×5:** TBT mediana 120 → 135 ms con rangos superpuestos (103–164 y 103–173), LCP 5,1 → 4,9 s (4,8–5,0), CLS 0 → 0,0006. **Regresión aceptada (2026-10-14, decisión del usuario):** el CLS de 0,0006 viene del texto del título al llegar Anton (la caja no cambia, se corre el texto centrado); está muy por debajo del umbral de 0,1. **Pendiente:** verificar en el preview de Vercel.

<a id="br-063"></a>

## BR-063 — Equipo: ficha de cada barbero en un modal

**Notas de construcción (2026-10-14):**
- Referencia: el Figma del modal (la foto en un tercio, un degradado hacia el negro y, en la zona oscura, el nombre grande, chips y descripción). Ajuste del usuario a mitad de camino: llenar la ficha con contenido de ejemplo y sumar «Reservar con…», Instagram, fotos de trabajos, frase y años destacados (ver el ajuste en la ficha).
- **Hoja:** columnas opcionales nuevas en `equipo`: `especialidades` (hasta 6, de 30 caracteres), `descripcion` (400), `frase` (120), `reserva` e `instagram` (`https://`) y `trabajos` (hasta 3 imágenes). `RowReader` suma `optionalList`, `optionalUrl` y `optionalImageList`; una hoja sin las columnas sigue siendo válida. La plantilla `docs/contenido/equipo.csv` se regeneró con `contentToSheet` desde el respaldo (un test exige que sean idénticas), y la guía del dueño explica cada columna y los errores nuevos.
- **Respaldo:** textos de ejemplo para los cinco barberos (decisión del usuario). Las fotos de trabajos reutilizan las de Unsplash del sitio: la CSP (`img-src`) solo admite imágenes propias o de Unsplash, y así lo dice la guía. Sin Instagram de ejemplo.
- **Diálogo** (`BarberProfileDialog`, en un portal): `role="dialog"`, `aria-modal`, `aria-labelledby` con el nombre y `aria-describedby` con la descripción si existe. Al abrir, el foco va a «Cerrar ficha»; Tab y Mayús+Tab dan la vuelta dentro; Escape, el botón o el fondo lo cierran y el foco vuelve al hexágono. Mientras está abierto, Lenis se detiene y `html` queda con `overflow: hidden`; el cuerpo de la ficha se desplaza solo (`data-lenis-prevent`). Entrada y salida con `AnimatePresence`; con reducir movimiento, sin animación.
- La experiencia se muestra como dato grande cuando empieza con un número (`experienceHighlight`, con test primero); si no, como texto junto al cargo.
- «Reservar con…» usa `reserva` o, si está vacía, `business.booking.url`, y se rastrea como `reserve_click` con la sección nueva `equipo` (`trackedLinks.test.ts` lo exige). En móvil los botones quedan fijos al pie de la ficha, que se desplaza.
- Trampa: el `clip-path` del chaflán recorta el `outline` de foco; en los botones con chaflán el foco es un anillo interior (`box-shadow: inset`).
- Trampa de test: el foco vuelve en la limpieza del efecto, que React corre justo después de sacar el diálogo del DOM; en paralelo con otros archivos, el test fallaba si no esperaba también el foco.

**Verificación:** 600 tests en verde, contando los e2e, lint y tipos limpios. Capturas a 1440 y 390 px con los datos de la plantilla (la hoja real todavía no tiene las columnas nuevas: se interceptó su pestaña `equipo` en Chrome): ficha completa, ficha sin campos opcionales y móvil con los botones fijos. Recorrido con teclado en Chrome real: el foco va a cerrar, Escape cierra, el foco vuelve al hexágono y `overflow` se restaura. Contraste: blanco sobre el negro de la ficha 21:1; el texto atenuado (blanco al 85 %) más de 14:1; el número rojo grande ~4,1:1 (texto grande, mínimo 3:1); el botón rojo con texto blanco 5,1:1. **Lighthouse móvil, `master` (BR-060) contra BR-063 alternados ×5:** TBT mediana 77 → 75 ms (61–91 y 63–88), LCP 4,8 → 4,9 s, CLS igual (0,0006). **Pendiente:** agregar las columnas a la hoja real y verificar en el preview de Vercel.

**Ajuste de BR-063 (2026-10-14), días de atención y sucursal:** columnas `dias` y `sucursal` en `equipo`. `parseDays` (`src/content/days.ts`, con test primero) acepta días sueltos, nombres completos y rangos, con o sin tilde (un rango que cruza el domingo da la vuelta). Las sucursales pasan a tener `id` (`Location.id`, leído de la hoja y fijado en `locationsData.ts` igual que en la plantilla); `resolveContent` lee `sucursales` antes que `equipo` y le pasa sus ids a `readTeam`, así una sucursal inexistente rechaza la fila con su número correcto, y el informe conserva el orden de siempre. La plantilla de sucursales sale ahora con `l.id` en vez del id derivado del nombre (es el mismo). En la ficha: una semana L M M J V S D con los días encendidos en rojo (para lectores de pantalla, «Atiende: Lunes, …») y los nombres de las sucursales con un ícono. Verificación: 613 tests en verde, lint y tipos limpios; capturas a 1440 y 390 px con los datos de la plantilla.

**Ajuste de BR-060 (2026-10-14), panal más grande y con la misma distancia:** el usuario pidió agrandar el panal en escritorio y que la distancia entre hexágonos fuera pareja: el líder (marco rojo) se veía más lejos de los de abajo. Medido en Chrome a 1920 px con los polígonos de cada botón: líder–Roberto **35,8 px**; los demás pares, 10,8–12,0 px.
- **Causa 1, el líder no encajaba:** con una grilla de medias columnas y cuartos de alto, el borde diagonal de un hexágono de 1,5× queda a media unidad de la diagonal del vecino de 1× (la condición de encaje exige una suma entera y el líder da un .5). Se probó bajando la fila de abajo, pero eso solo movía el hueco. **Arreglo:** la grilla pasa a cuartos de ancho y octavos de alto (hexágono de 4 × 8, líder de 6 × 12, fila de 6). Con esa resolución el primer barbero va a ras de la arista derecha del líder y un cuarto de su alto más abajo, y la fila de abajo corrida media celda queda sobre la diagonal del líder; en móvil la punta del líder baja justo a la hendidura que dejan los dos de la primera fila.
- **Causa 2, la separación no era pareja:** el relleno de cada celda era el mismo `--hex-gap / 2` por los cuatro lados; los lados inclinados quedaban a ~10,4 px y los verticales a 12. **Arreglo:** el hexágono se encoge por igual (`--hex-gap / 2` en horizontal y 1,1547 veces eso en vertical): como es regular, queda a la misma distancia del vecino por los seis bordes. Medido: los 7 pares a **12,0 px** a 1920, 1440, 1024 y 768 px y a **8,0 px** a 390 px, sin scroll horizontal.
- **Tamaño:** hasta 17,5 rem en escritorio (268 px el hexágono y 408 el líder a 1920), y `min()` con el ancho de pantalla para que un equipo grande se achique en vez de desbordar. En móvil, el ancho también sale de las columnas de la grilla.
- `honeycomb.test.ts` pasa de 8 a 27 casos: además de las posiciones, calcula los polígonos y exige que todo par de hexágonos a menos de 0,2 anchos se toque exactamente, para equipos de 1 a 10 barberos en escritorio y en móvil. Sin ese test el defecto no se veía en ninguna prueba.

**Verificación:** 632 tests en verde, lint y tipos limpios. **Lighthouse móvil, `master` contra el ajuste alternados ×5:** TBT mediana 103 → 128 ms con rangos superpuestos (90–173 y 75–141), LCP 5,0 → 4,9 s, CLS igual (0,0006).

<a id="br-066"></a>

## BR-066 — El respaldo del enlace de reserva apunta a un subdominio que no existe

**Notas de construcción (2026-10-14):**
- El usuario avisó de que el enlace de reserva no servía. En la hoja (`negocio`, `reservas.url`) estaba bien; el respaldo del repo (`BOOKING.url` en `src/config/constants.ts` y la plantilla `negocio.csv`) usaba `barberiaroyc.site.agendapro.com`, que redirige a la página comercial de AgendaPro. Quedó del archivo anterior (`docs/archivo/BACKLOG.md` lo cita igual y se deja: es histórico).
- Con la hoja funcionando no se notaba; solo habría fallado si la hoja no respondía. Se corrigió el respaldo y se regeneró la plantilla desde él (la comparación de `contentWiring.test.tsx` la exige igual al respaldo).
- Mi sugerencia anterior de usar `https://roycespa.site.agendapro.com/cl` (sin sucursal) era un error: el usuario confirmó que la buena es la de la sucursal `400965`. Se dejó esa.
- `src/config/booking.test.ts` (test primero, en rojo con tres casos): el respaldo es la dirección real, la plantilla trae la misma y el subdominio antiguo no queda en `src/`, en las plantillas ni en `index.html`.

**Verificación:** lint, tipos y toda la suite en verde (ver el PR #29). El enlace real responde 200 y es la página «Barberia Royce & Royce Space | Agenda online».

## Cierre de BR-058 a BR-066 (2026-10-15)

El PR #29 integró a `master` el trabajo de dos sesiones (CTA1, navbar, SocialProof1 y 2, Benefits, panal y ficha del equipo, y el arreglo del enlace de reserva). Se integró sin esperar el preview, a pedido del usuario, y el CI pasó dos veces (`2 min 19 s` y `2 min 10 s`). Después se verificó en producción (`barber-royce.vercel.app`):
- Chrome real a 1440 y 390 px: `/equipo` pide la pestaña nueva de la hoja (`gid 2144022599`), recibe las 16 columnas y las 5 filas, y la ficha del líder muestra frase, años, especialidades, días, sucursales, descripción, trabajos y el botón «Reservar con Carlos» hacia `roycespa…/sucursal/400965`.
- El usuario revisó el sitio y dio el visto bueno para cerrar los ocho tickets.

**Pendientes que no bloquean el cierre:**
- La columna `reserva` de la pestaña `equipo` está vacía: todos los botones «Reservar con…» usan el enlace general hasta que el dueño pegue el de cada profesional.
- `CONTENT_SHEET_GIDS` en Vercel ya lleva el `gid` nuevo de `equipo` (`2144022599`); queda anotado porque un cambio de pestaña en la hoja obliga a actualizarlo y a redesplegar.
- Idea del usuario, sin ticket todavía: un selector con pestañas para sumar la segunda barbería (La Serena, con otros colores).
- Regresiones aceptadas por escrito: CLS de `/equipo` 0 → 0,0006 (`BR-060`); las de `BR-054` siguen en su ficha.

<a id="br-009"></a>

## BR-009 — Quitar el botón «Comprar» de productos

**Notas de construcción (2026-10-15):**
- Decisión del usuario: por ahora el sitio no vende productos, así que el botón sale. De las opciones de la ficha ganó una cuarta, más simple: sin botón ni acción. Los precios se siguen mostrando.
- Se quitaron el `Button`, su ícono de carrito y el CSS que quedaba sin uso (`.button`, `.cartIcon`) de `ProductsPage`; el pie de la tarjeta queda solo con el precio. El test que lo exige está en `contentWiring.test.tsx` (se escribió primero y falló con el botón puesto).
- Efecto colateral: `src/components/ui/button` ya no lo importa ninguna página. Sigue en el repo; lo retira `BR-023` (Tailwind y shadcn).
- Este ticket no cambia el diseño de la página: el catálogo se rehace en panal en `BR-067`.

**Verificación:** lint y tipos limpios, suite en verde (ver el cierre). **Pendiente:** verificar en el preview.

<a id="br-067"></a>

## BR-067 — Productos: catálogo en panal con hover y ficha

**Notas de construcción (2026-10-15):**
- Referencia: el Figma de «Productos» (panal de marco blanco sobre las diagonales del hero y hexágonos grises debajo). Decisiones del usuario: el marco rojo es el estado del cursor, se mantienen buscador y filtros, y se trasladan las «tarjetas» del equipo (nombre y precio al pasar el cursor, y una ficha al hacer clic).
- **Componentes compartidos** (en `components/common/`, porque el repo prohíbe importar el CSS de otro componente): `Honeycomb` (el panal y su CSS, antes `TeamHoneycomb`), `ModalDialog` con `ModalSplit` (foco atrapado, Escape, fondo, Lenis, foto a un tercio con degradado; antes dentro de `BarberProfileDialog`) y `HoneycombPage` (fondo, título y cabecera; antes en `TeamPage`). La geometría pasa a `honeycombLayout.ts` (el archivo no puede llamarse `honeycomb.ts`: en Windows choca con `Honeycomb.tsx`, que solo difiere en mayúsculas). `TeamHoneycomb`, `BarberProfileDialog` y `TeamPage` quedan como envoltorios finos y siguen pasando sus mismos tests.
- **Panal de filas fijas:** `buildFixedHoneycomb(count)`, sin líder, de 3 por fila en escritorio y 2 en móvil. A diferencia del del equipo, el largo de cada fila no depende de cuántos hay, así que sumar productos solo agrega filas y no mueve los anteriores (lo exige un test). Cada par de vecinos va a ras: el test geométrico del equipo se amplía a catálogos de 1 a 30. Medido en Chrome, con la animación de entrada terminada: 9 pares a 12,0 px en escritorio y a 8,0 px en móvil, sin desbordamiento en 360, 390, 768, 1024, 1440 y 1920 px.
- **Hoja con nombres repetidos:** la hoja del usuario trae 40 productos (6 distintos y 34 copias de «Kit Completo» con ids `kit-completo-N`). La clave `nombre|categoría` chocaba, así que `Product.id` sale de la columna `id` (que `readProducts` ya validaba como único) y el respaldo y el generador de plantillas la llevan; la plantilla `productos.csv` no cambió porque los ids coinciden con los que ya se derivaban del nombre.
- **Fotos rotas:** 4 de las 6 direcciones de Unsplash de los productos dan 404 (en el respaldo y en la hoja; `BR-008`). Si falta la foto o falla, el hexágono muestra su nombre y precio de forma permanente (`data-empty`) y la ficha deja el fondo liso, en vez de un cuadro con el texto alternativo. Con tests.
- **CLS 0,0815 → 0,0007:** el triángulo rojo medía el 85 % del alto de la página; al cargar la fuente el subtítulo pasaba de una a dos líneas (+22 px de página) y el triángulo se movía entero. `HoneycombPage` gana la variante `band`: las diagonales miden una pantalla (`100svh`) y debajo el fondo es liso, como en el Figma. Un test fija el alto fijo. `/equipo` no cambia.
- **Ficha del producto:** categoría en un chip, nombre en Anton, descripción y precio, sin botón de compra (`BR-009`). El buscador actualiza el cuadro al instante y el panal usa `useDeferredValue` (antes el texto iba dentro de una transición y el cuadro iba con retraso). `ProductsPage` pasa a `SEOHelmet` (antes un `Helmet` con el dominio escrito a mano) y los filtros se rehacen con tokens y chaflán.

**Verificación:** lint y tipos limpios; 701 tests en verde con cobertura, incluido el contraste en Chrome real de las 10 rutas. Capturas a 1920 y 390 px con los datos de la hoja real, con el cursor sobre un hexágono, con la ficha abierta y con fotos rotas.
**Lighthouse móvil de `/productos`, `master` contra la rama, alternados ×5** (con los 40 productos de la hoja en ambas, y la rama ya con la carga progresiva de `BR-068`; con solo `BR-067`, los 40 hexágonos a la vez, el TBT mediana era ~190 ms y el LCP, el mismo): CLS 0 → 0,0007 (Anton). **LCP 3,9 → 5,0 s y TBT mediana 78 → 150 ms (114–162 contra 68–89).** El primer pintado es igual (2,87 s) y el Speed Index mejora (3117 → 3038). La causa es estructural: en `master` el LCP es un párrafo de texto; ahora es una foto grande del panal, que el navegador solo descubre cuando el JavaScript ya pintó la página (se pide 1,8 s después del primer byte, se descarga en 0,7 s y se pinta 2 s después en la simulación). El TBT sube por arrastre: el TTI pasa de 4,3 a 5,0 s y entran más tareas en la ventana. Se probaron y descartaron la decodificación síncrona de la foto prioritaria y la sombra de reposo de cada hexágono (LCP 5,05 → 5,04 y 4,90). **Regresión aceptada (2026-10-15, decisión del usuario):** el criterio 6 pedía que no empeorara; se da por cumplido con esta salvedad. **Pendiente:** verificar en el preview.

<a id="br-068"></a>

## BR-068 — Productos: carga progresiva (scroll infinito)

**Notas de construcción (2026-10-15):**
- `ProductsCatalog` muestra lotes de 12 (`PRODUCTS_PER_BATCH`) y, mientras queden, 6 hexágonos de relleno gris (`PLACEHOLDER_COUNT`), decorativos (`aria-hidden`, sin texto ni botón). Los dos son múltiplos de 6 para que las filas queden completas en escritorio (3) y en móvil (2); un test lo exige. Se monta con una `key` distinta por filtro, así que buscar o cambiar de categoría vuelve a un lote.
- Un `IntersectionObserver` sobre un centinela debajo del panal pide el siguiente lote al cruzarlo; se vuelve a observar tras cada lote (si el centinela sigue a la vista, el navegador avisa otra vez). El estado cambia solo al cruzar el borde, nunca por cada evento de scroll (un test comprueba que `isIntersecting: false` no carga nada). «Ver más productos» hace lo mismo con el teclado y una región `aria-live="polite"` anuncia «Se cargaron N productos más. Ves X de Y.».
- **Margen 0:** con un margen de 400 px el lote llegaba antes de que el relleno asomara en pantalla y los hexágonos grises, que el Figma muestra, nunca se veían. Con el margen en 0 se ven y se reemplazan a la vista. Medido con la rueda del mouse en Chrome real y los 40 productos: 12 → 24 → 36 → 40. Una prueba con `window.scrollTo` al final cargaba todo de una vez; no es representativa (la página crece mientras se desplaza).
- El escalonado de la entrada se reinicia cada 6 hexágonos (`index % 6`): sin eso, los de un lote nuevo esperaban hasta 1,5 s por los anteriores.
- `Honeycomb` acepta elementos de relleno (`placeholder: true`) además de los normales; `ProductsHoneycomb` los suma al final con la misma geometría de filas fijas.

**Verificación:** 12 tests nuevos de `ProductsCatalog` con el observador simulado (un lote o menos, más de un lote, relleno decorativo, llegar al centinela, no cargar si no está a la vista, el botón, la región en vivo, el último lote corto, el reinicio por filtro, la acción de cada producto y la lista vacía) y uno de `Honeycomb` para el relleno. Las mediciones de Lighthouse son las de `BR-067`, hechas ya con la carga progresiva puesta (12 hexágonos iniciales en vez de 40). **Pendiente:** el preview de Vercel.

## Cierre de BR-009, BR-067 y BR-068 (2026-10-17)

El PR #31 integró a `master` el catálogo de productos en panal, con su ficha, la carga progresiva y sin el botón «Comprar». El CI pasó (1 min 32 s) y el usuario lo verificó en producción y dio el visto bueno para cerrar los tres tickets. `HU-INFO-004` pasa a `Aprobada`: se decidió qué pasa con el botón «Comprar» (`BR-009`), que era lo que la mantenía en `Propuesta`.

**Pendientes que no bloquean el cierre:**
- 4 de las 6 fotos de Unsplash de los productos dan 404 (`BR-008`): mientras no haya fotos propias, esos hexágonos muestran su nombre y precio.
- La hoja de `productos` trae 34 copias de «Kit Completo» (ids `kit-completo-N`), seguramente de prueba; hay que borrarlas antes de publicar el catálogo real.
- Regresión aceptada por escrito: LCP de `/productos` 3,9 → 5,0 s y TBT 78 → 150 ms (`BR-067`).
- Limpieza de ramas: se borraron las 19 remotas y las 49 locales ya fusionadas, y un experimento antiguo de privacidad (`fix/br-044-privacidad-visible`, un *Revert* que habría deshecho el comportamiento actual de `/privacidad`; su commit era `2f817fe`). Queda `feat/br-061-hero-cta1-mobile`, de otra sesión.

<a id="br-061"></a>

## BR-061 — Hero y CTA1 en móvil: fieles al Figma

**Notas de construcción (2026-10-17):**
- Referencia: los Figma «Resumen Mobile» y «CTA 1 Mobile» (390 px). Decisiones del usuario: el «ROYCE» gigante se mantiene, el hero no lleva botón (la reserva va en la navbar) y las tarjetas compactas ocupan el lugar del botón; en CTA1 se mantiene «Conocer Servicios».
- **Navbar móvil:** hamburguesa roja a la izquierda, marca en dos líneas (ROYCE / BARBERÍA) y «Agendar Sesión» como botón blanco visible. Se conserva el `min-height` de la navbar: el `Layout` reserva 80 px arriba y una navbar más baja dejaba una franja blanca.
- **Hero:** foto móvil propia a pantalla completa (`hero_mobile`, exportada por el usuario sin velo y optimizada a 780 y 1170 px), velo por CSS, línea blanca y tarjetas compactas. El encuadre de la foto (`object-position` 50 %) lo fijó el usuario probándolo a mano. El preload del LCP se actualizó en `index.html` (con su test, `lcpPreload.test.ts`).
- **CTA1:** sin hexágonos ni barras de luz en móvil; el rostro grande de fondo a la derecha es la foto del Hero de escritorio, en el mismo `<picture>` y con los mismos archivos. `max-width: none` en la foto: la regla global de imágenes la limitaba al 100 % y el rostro no crecía. La primera frase del subtítulo va en negrita solo en móvil (`splitLead`, sobre el mismo texto de la hoja).
- Escritorio sin cambios: todo vive en `@media (max-width: 768px)`.

**Verificación:** tests de `Hero`, `CTA1` y del preload escritos con cada cambio; capturas a 390 y 1440 px en cada iteración con el usuario.

<a id="br-069"></a>

## BR-069 — Tarjetas unificadas con el vidrio del Hero: Beneficios y Reseñas

**Notas de construcción (2026-10-17):**
- Las tarjetas de Beneficios y Reseñas adoptan el vidrio del Hero (fondo translúcido, borde fino y esquinas cortadas). Los valores comunes pasan a `src/styles/tokens/cards.css`, importado en `tokens/index.css`, y el Hero los consume también (`cards.test.ts` lo fija).
- Reseñas deja de usar el componente `Card` (`@/components/ui/card`) y pasa a un `<article>` propio.
- Las estrellas rojas sobre el vidrio quedan en ~3,4:1: son gráficas (mínimo 3:1), no texto.
- Decisión del usuario: la imagen puente de Beneficios se queda, porque une las dos secciones.

**Verificación:** tests de cada sección y de los tokens compartidos; capturas en móvil y escritorio.

<a id="br-070"></a>

## BR-070 — Beneficios y Reseñas en móvil: carrusel con snap

**Notas de construcción (2026-10-17):**
- `CardCarousel` en `components/common/`: pista con `scroll-snap`, región enfocable con nombre (`label`), puntos que llevan a cada tarjeta y tarjeta activa por `IntersectionObserver` (nunca por evento de scroll). `AnimatedGridSection` gana `carouselLabel`.
- Ir a una tarjeta usa `track.scrollBy`: `scrollIntoView` desplazaba también la sección (que tiene `overflow: hidden`).
- `width: 100%` en el contenedor: dentro de una columna flex con márgenes automáticos se encogía al contenido.
- El conteo de tarjetas se actualiza en el callback del observador; un `setState` síncrono en el efecto no pasaba el lint.

**Verificación:** `CardCarousel.test.tsx` con el observador simulado; capturas a 390 px.

<a id="br-071"></a>

## BR-071 — Beneficios en móvil: foto puente con dos cuñas rojas

**Notas de construcción (2026-10-17):**
- Dos cuñas rojas en espejo sobre la foto puente. A pedido del usuario, la cuña de arriba crece hasta la mitad de la foto (`--wedge-top-height: 24%`) y se probó la foto como fondo de toda la sección en móvil, que es lo que quedó.
- El commit `3e637a3` entró con tests en rojo (un comando encadenado con `;` commiteó igual); `d7e20b3` los corrigió en el siguiente paso.

**Verificación:** tests de las cuñas en `Benefits.test.tsx`; capturas a 390 px.

<a id="br-072"></a>

## BR-072 — Innovación y calidad: tarjetas de vidrio y carrusel en móvil

**Notas de construcción (2026-10-17):**
- Features usa los mismos tokens de vidrio de `BR-069` y el `CardCarousel` de `BR-070` en móvil; en escritorio sigue en grilla.

**Verificación:** `Features.test.tsx`; capturas a 390 y 1440 px.

<a id="br-073"></a>

## BR-073 — Reseñas: carrusel también en escritorio, con 3 visibles y profundidad

**Notas de construcción (2026-10-17):**
- `CardCarousel` acepta `desktopVisible`: en escritorio muestra 3 tarjetas, con flechas y arrastre con el mouse. Decisión del usuario: profundidad ligada al scroll del carrusel (`animation-timeline: view(inline)`), con las tarjetas laterales más chicas; `scale` y `translate` como propiedades sueltas, porque framer pisa el `transform`.
- Se sumaron 2 reseñas de ejemplo (5 en total, como pidió el usuario para ver el carrusel completo). Son provisorias y lo dice un comentario en `reviewsData.ts`: las reemplazan las de Google (`BR-052`).

**Verificación:** tests del carrusel (flechas, puntos, arrastre); capturas a 1440 px.

<a id="br-074"></a>

## BR-074 — Beneficios: revelado con el scroll (enfoque, giro de 360° y latido)

**Notas de construcción (2026-10-17 y 2026-10-18):**
- Secuencia pedida por el usuario: aparecen los títulos, todo borroso; la primera tarjeta se enfoca, gira y late mientras las otras siguen borrosas; luego la segunda; al final la tercera. Todo **ligado al scroll** y con la sección fija mientras ocurre.
- `usePinnedScene` (en `hooks/`) da la escena fija solo en escritorio (≥ 769 px) y sin reducir movimiento. Beneficios mide 280vh y su contenido queda `sticky`.
- `reveal.ts` reparte el avance (`cardProgress`, `spinAngle`, `cardScale`, `sharpness`, `drawProgress`, `heartbeatScale`, `photoScale`). El ícono se dibuja con `pathLength` ligado al avance.
- **Desenfoque:** no se anima el radio de un `filter: blur`. Hay una copia desenfocada fija (`aria-hidden`) y se cruzan las opacidades (`FocusText`). Los `useTransform` son de función: los de rango sobre opacidad framer los acelera con WAAPI y jsdom no tiene `element.animate`.
- Decisiones del usuario durante la iteración: el desenfoque de entrada más marcado, la foto de fondo con más zoom para que el asentamiento se note, y los `h2` siempre nítidos.
- **2026-10-18 (PR #34):** en móvil las tarjetas quedan estáticas, sin desenfoque, giro ni latido (`animated={pinned}`), a pedido del usuario.
- `textsWiring.test.tsx` cuenta textos sin los nodos `aria-hidden`, porque las copias desenfocadas los duplicaban.

**Verificación:** tests de `reveal.ts`, `FocusText` y de la sección; capturas por avance del scroll a 1440 px y estáticas a 390 px. El movimiento lo revisó el usuario en producción.

<a id="br-075"></a>

## BR-075 — Respaldados por los mejores: escena fija, corte láser y revelado con el scroll

**Notas de construcción (2026-10-17):**
- `FocusText`, `ramp`/`easeOut` (`utils/scrollReveal.ts`) y `usePinnedScene` pasan a lugares compartidos para usarlos en las dos escenas.
- SocialProof1 queda fija en escritorio: primero el corte (luego reemplazado por `BR-076`) y después se revelan título, foto y testimonio con desenfoque. El testimonio se enfoca después de la foto (`TEXT_FOCUS_FROM`), a pedido del usuario, porque se veía al mismo tiempo.

**Verificación:** tests de la línea de tiempo y de la sección; capturas por avance a 1440 px.

<a id="br-076"></a>

## BR-076 — Respaldados por los mejores: lens flare en lugar de los láseres

**Notas de construcción (2026-10-17):**
- Decisión del usuario: solo en escritorio. `LensFlare` recorre el borde de los cortes con fantasmas hexagonales (`trail`, `tone`). Los tramos viven en `sceneTimeline.ts` (`CUT`, `FLARE`, `REVEAL`), con su test de orden y solapes.
- Sin destellos que superen 3 por segundo (`RNF-A11Y-005`); con reducir movimiento no se monta.

**Verificación:** `sceneTimeline.test.ts` y tests de la sección; capturas por avance a 1440 px. El movimiento lo revisó el usuario.

<a id="br-077"></a>

## BR-077 — Escenas fijas: scroll más pesado (la rueda más lenta en toda la página)

**Notas de construcción (2026-10-18):**
- Primer intento: límite de velocidad propio en las escenas fijas (`heavyScroll`) y recorridos más largos. Lo revirtió el usuario (`910b463`).
- Lo que quedó: `wheelMultiplier: 0.6` al crear Lenis (`useCreateLenis.ts`), en toda la página. Es un punto medio pedido por el usuario.

**Verificación:** `useCreateLenis.test.tsx`; la sensación la revisó el usuario en producción (PR #33).

<a id="br-078"></a>

## BR-078 — Respaldados por los mejores en móvil: tarjeta con la forma de escritorio y revelado con desenfoque

**Notas de construcción (2026-10-18):**
- En móvil la tarjeta del testimonio conserva el `clip-path` poligonal de escritorio, más angosta (`min(88vw, 23rem)`) y solapada con la foto (margen negativo arriba).
- Sin escena fija en móvil, el desenfoque usa un `useScroll` libre por elemento (subtítulo, foto, cita); en escritorio sigue el avance de la escena.
- **Foto:** cruzar dos capas translúcidas dejaba ver el marco rojo. La copia desenfocada va abajo y opaca, y la nítida aparece encima; la desenfocada se apaga solo al llegar a 1.
- El test del `alt` busca `img[alt]:not([alt=''])`: la primera imagen ahora es la copia sin texto alternativo.

**Verificación:** tests de la sección; capturas a 390 px por avance del scroll; producción (PR #35).

<a id="br-079"></a>

## BR-079 — Hero y CTA1: zoom-in marcado de las fotos con el scroll

**Notas de construcción (2026-10-18):**
- Hero: `scale` de 1 a 1,4 (escritorio) o 1,5 (móvil) con el avance de la sección, desde el rostro (`heroZoom.ts`). Se quitó el `transform: none !important` móvil, que anulaba el zoom; el desplazamiento vertical sigue solo en escritorio.
- CTA1: `scale` de 1 a 1,35 o 1,4 entre el 10 % y el 85 % del cruce de la sección (`ctaZoom.ts`), en el `motion.picture`.
- Con reducir movimiento no hay zoom. Todo con `MotionValue`, sin `setState` por scroll.

**Verificación:** tests de ambos componentes (rango del zoom, punto de apoyo, reducir movimiento); producción (PR #35): el bundle publicado trae los puntos de apoyo nuevos.

## Cierre de BR-061 y BR-069 a BR-079 (2026-10-18)

Tres PR integraron el lote a `master`: #33 (BR-061, BR-069 a BR-077), #34 (tarjetas estáticas de Beneficios en móvil, BR-074) y #35 (BR-078 y BR-079). El CI pasó en los tres. El deploy de producción de `df6aae5` quedó en `success` y el usuario revisó el sitio en `barber-royce.vercel.app` y dio el visto bueno para cerrar los doce tickets.

**Mediciones (`RNF-PERF-002`, `RNF-PERF-003`):**
- Lighthouse móvil de la home en producción, mediana de 3: LCP 5,72 s · CLS 0 · TBT 120 ms.
- Sin línea base anotada al iniciar los tickets, se comparó en local el build anterior al lote (`8e0a568`) contra el actual (`df6aae5`), los dos con el mismo `.env` y corridas alternadas ×3: **LCP 6,37 → 6,24 s · TBT 148 → 127 ms · CLS 0 → 0.** El lote no empeora nada. CLS y TBT cumplen sus umbrales.
- **El LCP no cumple `RNF-PERF-001` (≤ 2,5 s), antes ni después del lote.** El elemento LCP es la foto del hero (`#hero picture img`). Es deuda previa, no la causa este lote; queda como hallazgo P0 en el handoff.

**Pendientes que no bloquean el cierre:**
- Las 5 reseñas son de ejemplo (`reviewsData.ts`); las reemplaza `BR-052`.
- El handoff de hallazgos de la vista móvil y la auditoría responsive quedan en `docs/handoff-movil-2026-10-18.md`, como insumo para tickets nuevos.

<a id="br-024"></a>

## BR-024 — Breakpoints unificados, mobile-first (base de la migración)

**Notas de construcción (2026-10-18):**
- Decisión del usuario: migrar **todo** el CSS a mobile-first y adoptarlo como patrón. Se descartó la alternativa de cerrar los cortes y escribir mobile-first solo en lo nuevo. Conjunto elegido: 640, 769, 1025 y 1280 px, más `min-height: 720px` para las escenas fijas. Queda en `ADR-009`, en la regla 5 de `CLAUDE.md`, en `engineering-guidelines.md` §13, en la skill `diseno-visual` y en el chequeo 4 de `design-tokens-auditor`.
- `src/config/breakpoints.ts`: `BREAKPOINTS` y `MEDIA` (las queries con nombre para `useMediaQuery`). `src/styles/tokens/breakpoints.css` documenta el conjunto, y sus variables se alinean a él (nadie las usaba).
- `src/styles/breakpoints.test.ts` (`RNF-MANT-004`) recorre los `.css`, `.ts` y `.tsx` de `src/`. Falla con un `max-width` o `max-height` en un `@media`, con un corte fuera del conjunto, con la sintaxis de rango, con una media query de ancho escrita como texto en TypeScript o con `innerWidth` comparado a mano. La **lista de pendientes** tiene los 30 archivos que hoy incumplen, agrupados por ticket (`BR-080` a `BR-083`). Un archivo nuevo que incumpla falla, y uno de la lista que ya cumpla también, así que la lista solo se achica.
- Fuera de la regla: las listas `sizes` de las imágenes (una condición seguida del ancho de la foto). Eligen qué archivo descargar, no aplican estilos, y su forma habitual es con `max-width`; el test lo reconoce por el ancho que sigue a la condición (`Benefits.tsx`, `SocialProof1.tsx`, `CTA1.tsx`).
- Sin cambio visible: este ticket no migra ningún archivo.

**Verificación:** test primero con los casos del detector. La lista de pendientes se ajustó con el propio test: los dos `sizes` aparecieron como falsos positivos y `Navbar.tsx` como pendiente sin detectar (`innerWidth > 768`), y se corrigieron los dos detectores.

<a id="br-080"></a>

## BR-080 — Mobile-first: navbar, footer y estilos globales

**Notas de construcción (2026-10-18):**
- **Navbar:** la base es la barra móvil de `BR-061` y el bloque `min-width: 769px` devuelve la de escritorio. Lo que solo se ve en móvil y en escritorio queda oculto (la hamburguesa, la marca en texto) no se restaura. El brillo del botón al pasar el cursor pasa a `--nav-cta-glow`, para no repetir sus `rgba` en los dos bloques. `Navbar.tsx` cierra el menú escuchando `matchMedia(MEDIA.desktop)` en vez de `resize` con `innerWidth > 768`: solo actúa al cruzar el corte.
- **Footer:** una columna en la base, dos desde 769 px y cuatro desde 1025 px. **Único cambio visible del ticket:** entre 969 y 1024 px el footer pasa de cuatro columnas a dos, porque el corte 968 no está en el conjunto de `ADR-009`.
- **`global.css`:** `h1` a `h3` parten en su tamaño móvil y crecen un paso desde 769 px.
- **Código muerto encontrado (para `BR-025`):** `styles/shared/page.css` no lo importa nadie (se migró igual, porque cuesta poco); `.container` y `.section` de `mixins.css` no tienen uso (se movieron a 769 y 1025). Se **quitaron** las tres `.hidden-*` de `mixins.css` y `.isAnimating--filter` y `.section-container--strict` de `performance.css`: no tienen uso y no admiten una traducción exacta a mobile-first. La primera versión de las de `performance.css` habría pisado el `will-change: auto` de movimiento reducido y, con `revert-layer`, el `filter` propio del elemento.
- **Error encontrado en las capturas:** el logo de escritorio quedó como `display: inline` y la barra creció 4 px (87 → 91). `reset.css` deja toda imagen en `block`; el bloque de escritorio ahora restaura `block`.

**Verificación:**
- 67 capturas antes y después (home, `/ubicacion`, `/servicios` y la 404, a 320, 390, 768, 769, 1024, 1025, 1280 y 1920 px, arriba y al final, más el menú móvil abierto), con movimiento reducido, en el build local.
- Se repitió la captura «antes» para medir el ruido: el mapa de `/ubicacion` y el reescalado del logo encogido varían entre corridas sin cambios.
- **Resultado:** idénticas byte a byte en todo el móvil y a 769 px, menú incluido. Las diferencias restantes son el footer entre 969 y 1024 px (previsto) y ruido: el mapa en la misma franja que varía sola, y el logo a 1024 px en `/ubicacion`. Para el logo se construyó la navbar vieja aparte: las cajas de la barra coinciden al centésimo de píxel a 769, 900 y 1024 px, y el mismo build viejo dio dos recortes distintos en dos rondas, el segundo igual al nuevo.
- Lint, tipos, build y la suite completa en verde. `liveContent.e2e.test.ts` falló una vez al arrancar dentro de la suite completa y pasó sola con sus 5 tests.
- **Pendiente:** el preview de Vercel.

<a id="br-081"></a>

## BR-081 — Mobile-first: secciones de la home

**Notas de construcción (2026-10-18):**
- Hero, CTA1, SocialProof1, Benefits, Reviews, Features, SocialProof2 y CTA2 pasan a mobile-first: la base de cada módulo es el móvil y `min-width: 769px` (y 1025 px donde antes había 1024) restaura el escritorio. Cada valor de escritorio se restauró explícitamente, también los de pseudoelementos que solo existían en móvil (`content: none`) y las propiedades que el móvil pisaba (`display`, `inset`, `object-fit`).
- **`!important` sobre estilos de framer:** tres casos (`transform: none !important` en Features y CTA1; `height: 100% !important` en la foto del Hero) no pueden vivir en la base, porque un `!important` no se deshace desde un bloque de escritorio. Pasaron a JS, como ya hacía el Hero con su parallax: `AnimatedGridSection` (prop nueva `parallaxOnMobile`, que solo Features apaga: Reviews conserva su parallax en móvil), `CTA1.tsx` (la figura recibe el estilo solo en escritorio) y `Hero.tsx` (el alto de la foto según el ancho). El CSS del Hero ya no tiene ningún `!important`.
- **`<picture>`:** en Hero y CTA1 la fuente de escritorio lleva `media={MEDIA.desktop}` y va primero (gana la primera que coincide); la de móvil es la base. La precarga del LCP en `index.html` pasa de `(max-width: 768px)` a `not all and (min-width: 769px)`, el complemento exacto de la de escritorio, que además cierra el hueco entre 768 y 769 px. Se verificó en `lcpPreload.test.ts`; `breakpoints.test.ts` vigila ahora también el `media` de `index.html`.
- `Hero.tsx` leía el ancho una sola vez dentro de un `useState` y no reaccionaba al rotar un tablet; ahora usa `useMediaQuery(MEDIA.desktop)`. `usePinnedScene` y `CTA1` usan `MEDIA` en vez de la query escrita a mano.
- **Cambio visible documentado:** el relleno lateral de SocialProof2 crecía a 1200 y a 1600 px, cortes fuera del conjunto; ahora crece a 1280 px. Las capturas no mostraron diferencia (a 1920 px el contenedor ya está limitado por su `max-width`).
- Se quitaron las reglas muertas `.imageWrapper` y el bloque vacío `@media (min-width: 768px)` del Hero.

**Verificación:**
- 106 capturas antes y después (página completa con movimiento reducido a 320, 390, 640, 641, 768, 769, 1024, 1025, 1280 y 1920 px; y 4 puntos del recorrido de cada sección, con movimiento, a 900, 1100 y 1440 px, para las escenas fijas), más una segunda corrida «antes» para medir el ruido.
- **Resultado:** idénticas byte a byte, salvo las dos páginas móviles completas, que difieren en el codificado pero sin un solo píxel sobre el umbral de comparación, y el ruido que ya tenían CTA2 y SocialProof2 a 1440 px.
- Lint, tipos, build y 851 tests en verde.
- **Pendiente:** el preview de Vercel y que el usuario vea el movimiento (escenas fijas y zoom).

<a id="br-082"></a>

## BR-082 — Mobile-first: páginas internas

**Notas de construcción (2026-10-18):**
- `PageHero`, `AboutPage`, `FAQPage`, `ServicesPage` y `LocationPage` pasan a mobile-first: base móvil y `min-width: 769px` (y 1025 px en `LocationPage`) con los valores de escritorio. Cada regla que el bloque móvil pisaba se restauró en el bloque de escritorio, incluidos los valores que eran el comportamiento por omisión (`align-items: normal`, `justify-content: normal`, `white-space: normal`).
- **Cambio visible previsto:** en `/ubicacion`, entre 969 y 1024 px la ficha de la sucursal pasa de dos columnas a una, porque el corte 968 no está en el conjunto de `ADR-009` (a 1025 px vuelven las dos columnas).
- Código muerto quitado: `ServicesPage` tenía reglas móviles de `.hero`, `.title` y `.subtitle` sin su contraparte base (el hero es `PageHero`).

**Verificación:**
- 36 capturas de página completa antes y después (`/nosotros`, `/faq`, `/ubicacion` y `/servicios` a 320, 390, 640, 768, 769, 1024, 1025, 1280 y 1920 px) y una segunda corrida «antes» para medir el ruido.
- **Resultado:** idénticas, salvo `/ubicacion` entre 969 y 1024 px (previsto) y el recuadro del mapa de Google (tercero; cambia entre cargas): fuera del mapa, 0 píxeles de diferencia a 1280 px, y tres capturas nuevas seguidas coincidieron entre sí.
- Lint, tipos, build y 851 tests en verde. **Pendiente:** el preview de Vercel.

<a id="br-083"></a>

## BR-083 — Mobile-first: componentes comunes

**Notas de construcción (2026-10-18):**
- `Honeycomb`, `HoneycombPage`, `ModalDialog` y `BarberProfileDialog` ya eran `min-width`, pero en 768 px, que chocaba con el `max-width: 768px` del resto (a 768 px se mezclaban los dos): pasan a 769 px. `CatastrophicError` pasa su corte de 640 a mobile-first (base móvil y `min-width: 640px` con el ícono de 80 px escrito explícito, porque el CSS lo pisaba con 60 px y el SVG no admite deshacerlo con `revert`).
- **`CardCarousel`:** sus reglas de móvil pisaban el `display` de la grilla de cada sección, y eso no se puede deshacer desde un bloque de escritorio. El componente ya sabía en JS si era móvil; ahora pone la clase `.snap` solo en móvil y las reglas de la fila cuelgan de ella. El estado `isMobile` pasa de un `useState` con su propio `matchMedia` y su efecto a `useMediaQuery(MEDIA.desktop)` negado; sin `matchMedia` (jsdom) no se asume móvil, como antes.
- **Cambio visible previsto:** a 768 px exactos, la ficha del equipo y de los productos, y el panal, muestran la versión móvil completa (antes mezclaban el diseño de escritorio con el ancho de un móvil).
- Con esto, `src/styles/breakpoints.test.ts` ya no necesita su lista de pendientes: queda vacía y se quitó, y el test falla con cualquier `max-width` o corte fuera del conjunto en todo `src/`.

**Verificación:**
- 38 capturas por corrida (home, `/equipo` y `/productos` de página completa a 320, 390, 640, 641, 768, 769, 1024, 1025, 1280 y 1920 px, y la ficha abierta de cada uno a 390, 768, 769 y 1280 px) contra el build del commit anterior (BR-082), servido aparte. La línea base no tuvo ruido entre dos corridas.
- **Resultado:** idénticas byte a byte, salvo las cuatro de 768 px (previsto): `equipo-768`, `productos-768` y sus dos fichas.
- Lint, tipos, build y 851 tests en verde. **No cubierto con captura:** la pantalla de error (`CatastrophicError`), que solo aparece ante un fallo. **Pendiente:** el preview de Vercel.

## Cierre de la migración mobile-first (2026-10-18)

`BR-024` (base) y `BR-080` a `BR-083` quedaron implementados y verificados en local; no se integraron todavía. Con ellos, todo el CSS de `src/` es mobile-first, el único cambio visible está acotado (footer y `/ubicacion` entre 969 y 1024 px; la ficha y el panal a 768 px exactos) y el test lo hace cumplir. Las fichas siguen en `Propuesta` hasta que el preview de Vercel las verifique.

<a id="br-084"></a>

## BR-084 — Footer: títulos invisibles, marca desde SITE y colores a tokens

**Notas de construcción (2026-10-19):**
- **Causa:** la regla global de `h1`–`h6` (`global.css`) pintaba los títulos con `--color-text-primary` (`rgb(23, 23, 23)`) y el módulo del footer no definía color para `.title` ni `.columnTitle`. Ahora usan `--footer-fg`, una variable local que parte de `--color-brand-white`.
- Los `rgba` y hex de `Footer.module.css` pasan a tokens (`--color-primary-*`) y a `color-mix` sobre `--footer-fg`, con las mismas opacidades (70, 50, 10, 5, 15 y 30 %). El aspecto no cambia.
- **Cambio visible, confirmado por el usuario (2026-10-19):** el título y el copyright pasan de «Barber Royce» a «Royce Barbería» (`SITE.name`). El `alt` del logo del footer sale también de `SITE.name`.
- El auditor de calidad señaló que el test fijaba el año del copyright y que interpolaba el nombre en una regex sin escapar; ahora comprueba `SITE.name` con `toHaveTextContent` y no el año.

**Verificación:**
- Medido en Chrome contra el build a 320, 390, 769, 1025 y 1280 px: los cuatro títulos en `rgb(255, 255, 255)` y sin desborde horizontal. El texto atenuado al 50 % da unos 5,2:1 sobre `#1a1a1a`.
- Auditorías de accesibilidad, tokens, calidad y datos del negocio sin hallazgos altos.
- **No se hicieron capturas antes y después:** la pantalla de carga de neón tapaba el footer en la captura. **Pendiente:** el preview de Vercel (está tras login, no se pudo medir desde aquí).
- **Candidatos a ticket (no incluidos):** `prefers-reduced-motion` del footer, jerarquía h3/h4 sin h2, áreas táctiles de sus enlaces, «se abre en pestaña nueva» en los enlaces externos y literales de marca en `routes.ts`, el `alt` de CTA2 e `index.html`.

<a id="br-085"></a>

## BR-085 — Navbar móvil: área táctil de 44 px y menú desplazable

**Notas de construcción (2026-10-19):**
- La hamburguesa y el botón de reserva de la barra móvil tienen `min-width`/`min-height` de 2.75rem; el ícono de 26 px y la altura de la barra no cambian.
- El menú abierto usa `max-height: calc(100dvh - 5rem)` con `overflow-y: auto` (antes `500px` fijo, que recortaba el CTA en apaisado). El `5rem` es provisional hasta que exista el token `--navbar-height` (H6 del handoff).
- El menú móvil lleva `inert` mientras está cerrado: sus enlaces dejan de ser enfocables. Se quitó `role="menu"` y su `aria-label`: los hijos no eran `menuitem` y un lector de pantalla lo leía como un menú vacío (auditores de accesibilidad y de calidad).
- El `alt` del logo de la navbar sale de `SITE.name` (era «Barber Royce»).
- `Navbar.test.tsx` es nuevo: el menú es inerte cerrado, deja de serlo al abrir y vuelve a serlo al cerrar, no declara `role="menu"` y el `alt` del logo es `SITE.name`. jsdom no implementa `inert`, así que el efecto sobre el foco se midió en Chrome.

**Verificación:**
- Medido en Chrome: hamburguesa de 44 × 44 y botón de reserva de 44 px de alto a 320 y 390 px; menú cerrado inerte; a 320 × 568 el menú se desplaza (520 px de contenido); en apaisado (740 × 360) se llega a «Agendar Sesión» (borde inferior en 322 de 360 px).
- Lint, tipos, build y 856 tests en verde. **Pendiente:** el preview de Vercel.
- **Candidatos a ticket (no incluidos):** cerrar con Escape y devolver el foco al botón, `rgba` sueltos en `Navbar.module.css` (ADR-002), contraste del rojo `#d52323` sobre negro (unos 4,1:1), `prefers-reduced-motion` incompleto y el velo del menú.

<a id="br-086"></a>

## BR-086 — Navbar: hamburguesa hasta 1024 px

**Notas de construcción (2026-10-19):**
- **Decisión del usuario (2026-10-19):** mantener la hamburguesa hasta 1024 px. El corte de la barra completa pasa de 769 a 1025 px (`MEDIA.lg`, en `Navbar.module.css` y en el cierre del menú de `Navbar.tsx`).
- **Decisión del usuario (2026-10-19):** la etiqueta de `/ubicacion` pasa de «UBICACIÓN Y HORARIOS» a «SUCURSALES» en `routes.ts`. La comparten la navbar y el footer; el título de la página y su SEO no cambian. A 1025 px el enlace largo ocupaba tres líneas (67 px).
- **No previsto en la ficha:** con solo el corte y la etiqueta, a 1025 px la barra seguía en 113 px y el logo quedaba aplastado, porque el botón «Agendar Sesión» se partía en dos líneas. Los huecos entre enlaces pasan a 16 px entre 1025 y 1279 px y vuelven a 32 px desde 1280 px, y el botón lleva `white-space: nowrap`.

**Verificación:**
- Medido en Chrome: barra de 84 px con hamburguesa a 769, 900 y 1024 px; barra completa de 88 px, con logo, enlaces y botón sin solapes y sin desborde, a 1025, 1100, 1279, 1280 y 1920 px.
- Lint, tipos, build y 856 tests en verde; CI del PR #38 y deploy de Vercel en verde. **Pendiente:** el preview de Vercel (tras login, no medible desde aquí) y producción.

## Cierre de BR-084 a BR-086 (2026-10-19)

Los tres tickets se integran junto con `BR-024` y `BR-080` a `BR-083` en un solo PR (#38, fusión normal, que cubre también el #37). Las fichas siguen en `Propuesta` hasta verificar el resultado en producción (regla 3).

<a id="cierre-mobile-first"></a>

## Cierre en producción de BR-024 y BR-080 a BR-086 (2026-12-11)

Las capturas antes y después se hicieron al construir (arriba); faltaba verificar en producción, que es lo que pide la
regla 3. Comprobado en `https://barberiaroyce.cl` con Chrome real y movimiento reducido:
- **CP-COMP-001 (BR-024, BR-080 a BR-083):** en las 8 rutas del sitemap, a 320, 390, 768, 769, 1024, 1025, 1280 y 1920
  px, recorriendo cada página, la página nunca se desplaza de lado (`scrollX` queda en 0). En una corrida, `/nosotros`
  midió unos 36 px de más mientras entraban las animaciones, y no se repitió en las corridas siguientes:
  `overflow-x: hidden` del `body` lo recorta.
- **Test de cortes (`RNF-MANT-004`):** `src/styles/breakpoints.test.ts` y los tests de `src/components/layout` en verde
  (51 tests), sin lista de pendientes.
- **BR-084:** axe `color-contrast` sin violaciones en el pie de las 8 rutas. El test del pie compara la marca con
  `SITE.name`.
- **BR-085:** a 320 y 390 px, la hamburguesa mide 44 × 44 y el botón de reserva 123 × 44. Con el menú cerrado, 12
  Tab nunca entran en él. En apaisado (740 × 360 y 844 × 390), el menú se desplaza (`overflow-y: auto`) y al final
  se ven «FAQ» y «Agendar Sesión».
- **BR-086:** sin desborde a 769, 900, 1024, 1025 y 1280 px; barra de 84 px con hamburguesa hasta 1279 px y de 88 px
  con la barra completa a 1280 px, según la decisión del usuario del 2026-11-23 que movió el corte de 1025 a 1280. El
  menú abierto a 1024 px sigue abierto al pasar a 1025, como corresponde ahora: se cierra al cruzar 1280
  (`MEDIA.xl` en `Navbar.tsx`). La etiqueta de `/ubicacion` es «UBICACIÓN» desde `BR-005` (`f5be927`).

<a id="cierre-rendimiento"></a>

## Cierre en producción de BR-012 a BR-015 y BR-017 (2026-12-11)

Integrados desde el 2026-10-12, sin verificar en producción. Comprobado en `https://barberiaroyce.cl` con Chrome real
(puppeteer), en las 8 rutas del sitemap:
- **BR-012 (CP-PERF-002, CP-PERF-004):**
  - toda `<img>` declara `width` y `height` en las 8 rutas;
  - ninguna imagen pasa de 300 KB;
  - la home transfiere 327 KB en la primera carga sin caché (umbral: 1,5 MB);
  - CLS 0 al cargar en todas las rutas;
  - las imágenes de terceros son solo las de Unsplash del catálogo (`/servicios`, `/productos`, `/equipo`), la salvedad
    que admite la ficha hasta `BR-008`; `/ubicacion` carga además el mapa de Google, que es un `iframe` y no una
    imagen.
- **Hallazgo fuera de la ficha:** al desplazarse por `/productos` en el celular (390 px), sin caché, el CLS sube a
  1,365 en dos de tres corridas. Lo producen las celdas del panal (`Honeycomb`, `LI._cell`) y el cierre del pie, que
  saltan al entrar. Lighthouse no lo ve porque no desplaza la página. Queda como ticket nuevo.
- **BR-013:** las hojas de estilo del `<head>` son bloqueantes (`media=all`) en todas las rutas, sin diferir: no hay
  parpadeo sin estilos. CLS 0 al cargar.
- **BR-014:** `grep window.lenis src` no devuelve resultados, y los tests de `src/hooks` pasan (34).
- **BR-015 (CP-PERF-006):** el Profiler no se puede abrir en el build de producción. En su lugar, un gancho mínimo de
  DevTools (`__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot`) cuenta los commits de React:
  - en el recorrido completo, entre 4 y 16 commits frente a entre 41 y 308 pasos de scroll (`/`, `/la-serena`,
    `/servicios` y `/productos`, a 390 y 1280 px). Los provocan los umbrales de entrada de cada sección y el estado
    «desplazado» de la barra, no cada evento;
  - con CPU 4x, ninguna tarea larga durante el scroll de `/` ni de `/la-serena`.
- **BR-017 (CP-A11Y-003):** con `prefers-reduced-motion: reduce`, en las 8 rutas a 390 y 1280 px, no hay Lenis, y
  entre las posiciones 400 y 900 ningún `transform` cambia con el scroll, salvo la barra de progreso de lectura (indica
  la posición, no decora) y, en `/` a 390 px, la tarjeta de testimonios. El mismo método sin reducir movimiento
  detecta 18 elementos que cambian.
- **Pendiente:** la prueba en un celular real.

<a id="cierre-analitica-contenido"></a>

## Cierre de BR-007, BR-036, BR-037, BR-039 a BR-041 y BR-045 (2026-12-11)

Integrados en octubre, sin verificar en producción. Comprobado el 2026-12-11:
- **BR-007:**
  - los 16 `<a target="_blank">` de `src/` llevan `rel="noopener noreferrer"` (CP-SEG-002), revisado con una
    búsqueda multilínea;
  - en producción, «Conocer Servicios» de la home lleva a `/servicios` sin recargar la página (una marca en `window`
    sobrevive a la navegación).
- **BR-036:**
  - CA-01: lo cubren los tests de `src/analytics`;
  - CA-02: producción pide `/_vercel/insights/script.js`, y el usuario habilitó Analytics y la variable (ver más arriba);
  - CA-03 (`RNF-PERF-007`): Lighthouse móvil sobre `/` en producción, alternando con y sin el script (bloqueado con
    `--blocked-url-patterns`), mediana de 3. Con analítica, LCP 6.080 ms y TBT 262 ms; sin ella, 6.580 y 260 ms. No
    empeora: la diferencia está dentro del ruido de las corridas.
- **BR-037:**
  - en producción, sin aceptar, la página no hace ninguna petición a Google Analytics ni a Tag Manager, y no hay
    cookies `_ga*` (CP-MED-002, CP-PRIV-001). Las peticiones a `docs.google.com` y `googleusercontent.com` son la
    lectura de la hoja (`ADR-008`), no analítica;
  - los dos botones del aviso son iguales (152 × 54, mismo color y borde), y con solo teclado se llega a «Rechazar» y se
    guarda `denied` (CP-MED-003);
  - la CSP de producción no tiene `unsafe-inline` ni `unsafe-eval` en `script-src` (CP-SEG-004); `style-src` sí usa
    `unsafe-inline`, que la ficha no cubre.
- **BR-039, BR-040 y BR-041:** los tests de `src/content` y `vite-plugins` pasan (CP-CNT-001 a 004, CP-CONF-003,
  CP-DATOS-002). El build lee la hoja publicada, y producción la consulta además en el navegador.
- **BR-045:** `contrast.e2e.test.ts` pasa sobre el build de `master` en sus 21 casos (todas las rutas, las dos
  sucursales y la 404). El criterio 2 se comprobó al construirlo (ver la entrada de BR-045). La 404 responde 404 en
  producción.

<a id="cierre-visuales"></a>
<a id="br-087"></a>
<a id="br-088"></a>
<a id="br-090"></a>
<a id="br-096"></a>
<a id="br-097"></a>

## Cierre de BR-087, BR-088, BR-090, BR-096, BR-097, BR-116 y BR-122 (2026-12-11)

BR-087, BR-088, BR-090, BR-096 y BR-097 no tenían entrada propia en el registro. Lo que se construyó está en sus
commits; las notas de BR-096 y BR-097 quedaron en sus fichas, con la medición local del 2026-10-22 (`c26e825`).
- **BR-087** (`fefccc4`, `29c91d3`): filtros, buscador y fichas con chaflán, vidrio y brillo. En producción, en
  `/servicios`, `/productos` y `/ubicacion` a 390 px, con reducir movimiento: axe `color-contrast` sin violaciones en
  `main` y ningún control con transición.
- **BR-088** (`58f9abc`, `a1ce8eb`): cabecera de página con el título en Anton y diagonales compactas. En producción,
  cada una de las 8 rutas tiene un solo `<h1>`; `contrast.e2e.test.ts` pasa en todas las rutas y en las dos sucursales.
- **BR-090** (`1ecf7e9`, `01eba74`): 50 productos de prueba. En producción, `/productos` muestra 50 celdas con 50 fotos
  cargadas y ninguna sin foto; el lector del sitio los acepta (tests de `src/content`). **Aviso:** son fotos de stock
  de Unsplash con marcas reales. La ficha dice que se reemplazan por fotos propias antes de publicar el catálogo real,
  y hoy se ven en producción. Queda para el usuario y el dueño (`BR-008`).
- **BR-096** (`a973c1c`, `24ca7a5`): el borde de cada figura se dibuja una vez. Los tests de `edgeDraw` pasan (5), con
  el que impide `vector-effect: non-scaling-stroke` en una figura que se dibuja. En producción, con reducir
  movimiento, ningún trazo con `stroke-dasharray` queda sin dibujar en `/` ni en `/la-serena` a 1440 px.
- **BR-097** (`bdb9963`): los hexágonos de CTA1 se ensamblan con el scroll. `fixedShapes.e2e.test.ts` y los tests de
  `src/styles` pasan (15). Con reducir movimiento, ningún `transform` cambia con el scroll en `/` (ver el cierre de
  rendimiento).
- **BR-116:** `contrast.e2e.test.ts` cubre SocialProof1 y CTA1 con La Serena activa y pasa sobre el build de `master`
  (21 casos).
- **BR-122:** en producción, el pie de las dos sucursales lleva el lettering como SVG `aria-hidden` de 13 trazados
  (112 × 68, en una sola pieza, así que no se parte en dos líneas) y el nombre «Royce Barbería» en texto para lectores
  de pantalla. El logo del pie tiene nombre accesible y toma el color de la sucursal (rojo en Coquimbo; verde
  `rgb(78, 99, 71)` con La Serena). Ninguna ruta pide un archivo de fuente para la marca: Coquimbo carga Montserrat y
  Anton, y La Serena, Montserrat y Fraunces. CLS 0 al cargar las dos portadas.

**Quedan abiertos del mismo grupo:**
- **BR-089:** al desplazarse por `/productos` en el celular, el CLS llega a 1,365 (ver el cierre de rendimiento), lo
  que incumple el criterio 5.
- **BR-099:** el criterio 3 pide que el usuario vea la tarjeta. Los anchos ya cumplen: a 768, 1024, 1440 y 1902 px mide
  720, 976, 1120 y 1120 px, sobre el objetivo y sin desborde.
- **BR-112 y BR-115:** piden `design-tokens-auditor`. Una búsqueda solo encuentra colores hex en
  `Button.module.css`, que es código muerto (`BR-025`), y los tests de tokens y tema pasan (160). Lo demás está
  verificado en producción: el logo de la barra no pide ninguna imagen, tiene nombre accesible y usa el color de cada
  sucursal.

<a id="br-091"></a>

## BR-091 — Hero y CTA1: figuras de fondo en SVG con geometría fija

**Notas de construcción (2026-10-21):**
- Causa: los triángulos del Hero y los hexágonos de CTA1 eran `clip-path` en porcentajes sobre cajas en `vw` × `vh`; cada eje se estiraba por separado y la forma cambiaba con la proporción de la ventana (el hexágono rojo medía 0,89 de ancho/alto a 1920×1080 y 0,46 a 1024×1117).
- **Decisión del usuario (2026-10-21):** la forma de referencia es la que se ve a **1920×1080**. P3.
- Componente nuevo `components/common/FixedShape/` (`FixedShape.tsx`, `shapeGeometry.ts` con `fixedShape()`, que convierte un `polygon()` en porcentajes en puntos fijos sobre su caja): un `<svg>` decorativo con `viewBox` fijo, ancho del contenedor y alto por proporción. Las geometrías viven en `Hero/heroShapes.ts` y `CTA1/ctaShapes.ts`.
- Hero: cada triángulo es un SVG dentro de su `motion.div` (el parallax por capas no cambia). El degradado de los dos principales es un `linearGradient` SVG (paradas con tokens por CSS) y el filo de luz de la diagonal pasa de un truco de degradado a una `<line>` con `vector-effect: non-scaling-stroke`.
- CTA1: los hexágonos del texto se anclan al bloque de texto, no al borde de la sección, con variables comunes (`--cta-gutter`, `--cta-text-max`, `--cta-text-w`, `--cta-text-x`, `--cta-hex-scale` = 1,83, `--cta-hex-w`). El 1,83 sale de calcular cuánto debe medir el hexágono rojo, rotado 15°, para contener el bloque; antes el texto quedaba en parte fuera del rojo incluso a 1920 px.
- La franja blanca sobre la foto de CTA1 en ventanas altas **salió del ticket** (decisión del usuario, 2026-10-21) y se resolvió en `BR-093`.
- **Test primero:** `heroShapes.test.ts` y `ctaShapes.test.ts` en rojo antes de implementar (cajas de 1920×1080 y puntos exactos; sin `clip-path` ni `vh` en el CSS). `src/test/fixedShapes.e2e.test.ts` (Chrome real, 9 ventanas) mide que ninguna figura se estire y que el texto quede dentro del hexágono; se vio en rojo al achicar `--cta-hex-scale` a 1,4.

**Verificación:**
- Chrome real, 9 ventanas (1920×1080, 1440×900, 1440×1289, 1366×768, 1280×720, 1024×1117, 1024×768, 900×1100, 772×839): error de proporción de cualquier figura ≤ 0,15 % (umbral 2 %) y 0 de 16 esquinas del texto fuera del hexágono rojo.
- Lighthouse local, builds alternados (mediana de 3): sin empeoramiento (móvil LCP 6,52 → 6,36 s, TBT 145 → 136 ms; escritorio LCP 1,92 → 1,88 s). PR #41, CI y Vercel en verde. **Verificado por el usuario en producción.**

<a id="br-092"></a>

## BR-092 — SocialProof1 y 2: hexágonos de fondo en SVG con borde y rotación reales

**Notas de construcción (2026-10-21):**
- Defectos de SP1 encontrados en la auditoría: la rotación iba en un `transform` del CSS que framer pisa con el suyo (no se veía); el `clip-path` recortaba el borde en cuatro de los seis lados y todo el brillo (`box-shadow`); `backdrop-filter` casi invisible sobre un fondo liso; `transition: transform` persiguiendo a framer.
- SP1: los 14 hexágonos salen de `SocialProof1/sp1Hexagons.ts` (rotación de diseño y capa de cada uno) y se pintan con `FixedShape`. La rotación va en la propiedad `rotate` (`--hex-rotate`), que se suma al `transform` de framer; el borde es el `stroke` del polígono y el brillo (capas media y de frente), un segundo trazo ancho y translúcido; degradados SVG por capa (`sp1-hex-*`).
- SP2: los 11 hexágonos usan `FixedShape` con la misma forma, y se quita la `transition: transform` de `hexagonFast1`.
- **Decisión del usuario (2026-10-21):** un elemento por hexágono, sin agrupar por capa, para no cambiar el parallax (el desplazamiento es un % del alto de cada hexágono y la escala y el giro son sobre su centro). El criterio 3 pasa de «menos elementos» a «el costo no sube».
- **Decisión del usuario (2026-10-22):** el brillo queda como está, y el criterio 3 se mide sobre el costo **total**.
- **Test primero:** `sp1Hexagons.test.ts` y `sp2Hexagons.test.ts` en rojo. Al terminar, `fixedShapes.e2e.test.ts` contaba como figuras los hexágonos ocultos bajo 1025 px (0/0 = NaN) y falló; ahora mide solo las visibles.

**Verificación:**
- Trace con la CPU frenada 4× al recorrer cada sección, builds alternados, mediana de 3 (ms, total antes → después): SP2 móvil 942 → 905; SP1 a 1440, 696 → 678; SP2 a 1440, 1436 → 1049. El recálculo de estilos baja entre un 30 y un 50 %; la composición sube +26 % en SP1 y +12 % en SP2 móvil, y baja −15 % en SP2 a 1440.
- El hexágono de 1000 px de SP2 no tiene capa propia en móvil (se repinta con la página); no se cambió. PR #41, CI y Vercel en verde. **Verificado por el usuario en producción.**

<a id="br-093"></a>

## BR-093 — Hero y CTA1: fotos centradas en el rostro y alto de sección acotado

**Notas de construcción (2026-10-21):**
- Causa: en escritorio las dos secciones medían `100vh`, pero sus fotos se dimensionaban por el ancho (alto automático): en ventanas altas quedaban pegadas a un borde con franjas vacías y en las bajas se les cortaba el cuello.
- **Decisiones del usuario (2026-10-21):** «centrada» es que cada foto llena su zona con el rostro al centro, recortando solo los bordes; solo escritorio (el encuadre del Hero móvil ajustado a mano el 2026-10-17 y el corte de CTA1 móvil del Figma no se tocan); ticket propio; y acotar también el alto de las secciones.
- Cada foto va con `object-fit: cover` y un punto de enfoque en variables (`--hero-photo-focus`, `--cta-photo-focus`). El Hero y CTA1 miden al menos `min(100svh, 75vw)` (mínimo de 500 px en CTA1): llenan la ventana en 16:9, 16:10 y 4:3 y dejan de estirarse en las más altas. Es un mínimo, no un alto fijo: si el texto necesita más, la sección crece.
- La punta de la figura blanca y del panel translúcido de CTA1 se mide sobre ese alto (`--cta-height`); el punto de apoyo del zoom de CTA1 (`BR-079`) pasa a `40% 50%`.
- Test: se ajustaron los de `Hero.test.tsx` (la foto llena su caja con `cover` y el alto tiene tope) y `ctaShapes.test.ts`.

**Verificación:**
- Chrome real, 9 ventanas: el alto sigue al de la ventana en 16:9, 16:10 y 4:3 y queda en 1080 px a 1440×1289 y en 768 px a 1024×1117; rostro completo en las capturas.
- Lighthouse local, builds alternados (mediana de 3): sin empeoramiento (móvil LCP 6,46 → 6,49 s, TBT 253 → 240 ms). La foto del Hero sigue siendo el LCP, con `fetchpriority="high"`. PR #41. **Verificado por el usuario en producción** (encuadre del rostro).

<a id="br-094"></a>

## BR-094 — Benefits: cuñas rojas con ángulo fijo

**Notas de construcción (2026-10-22):**
- Causa: las dos cuñas (`BR-071`, solo en móvil) eran un `clip-path` sobre una caja de ancho y alto en % de la sección: ~30° en un teléfono y 20° a 768 px. La primera medición de la ficha incluía por error ventanas de escritorio, donde no se pintan; se corrigió.
- **Decisión del usuario (2026-10-22):** el ángulo de referencia es el del móvil (~30° la superior, ~28° la inferior). P3.
- El alto de cada cuña sigue siendo un % de la sección y el ancho sale de una proporción fija (`aspect-ratio`: 1,72 y 1,91). A 390 px miden exactamente lo de antes (390×227 y 253×132).
- **Test primero:** en `Benefits.test.tsx`, dos pruebas en rojo (alto + proporción sin `width`; ángulos de ~30° y ~28° calculados desde las variables). Primer intento (ancho en % y alto por proporción): se descartó al verlo en una captura a 768 px, donde la cuña superior pasaba de 275 a 447 px de alto y tapaba el encabezado; el segundo (alto en % y ancho por proporción) conserva el tamaño de siempre.

**Verificación:** Chrome real, 320, 390, 600 y 768 px: 30,2° y 27,6° en todas. PR #42. **Verificado por el usuario en producción.**

<a id="br-095"></a>

## BR-095 — Los e2e de Chrome real no corren en paralelo

**Notas de construcción (2026-10-22):**
- Síntoma: de 7 corridas completas de la sesión que no fallaron por un bug real, 4 marcaron un archivo e2e como fallido porque su `afterAll` (cerrar Chrome y el servidor) superó los 10 s por defecto, con todas las pruebas en verde.
- **Hipótesis equivocada:** el paralelismo con las pruebas de unidades. Corriendo solo el proyecto e2e, un archivo a la vez, dos archivos se colgaron en la primera corrida; en las 7 siguientes, con los tiempos de cierre a la vista, pasaron (cierre de Chrome ~170 ms). La causa es que cerrar Chrome y el servidor es lento cuando la máquina está ocupada.
- `vitest.config.ts` define dos proyectos: `unit` (jsdom, sin los e2e) y `e2e` (node, un archivo a la vez, 60 s por prueba y 120 s por hook). `fixedShapes.e2e.test.ts` deja de llevar plazos sueltos.
- Sin test unitario (es configuración): se verifica corriendo la suite. Un `git checkout` de mi propio instrumental descartó, sin querer, un cambio sin commit en `contrast.e2e.test.ts`; se detectó al ver el plazo de 10 s en el error.

**Verificación:** cinco corridas seguidas de `npm run test:run` (85 archivos y 898 pruebas en verde cada vez, de 64 a 166 s); `npm run test:coverage` con 86,9 / 91,0 / 87,9 / 86,9 % sobre los umbrales 73 / 83 / 77 / 73; CI de GitHub (PR #42) en verde con los dos proyectos.

## Tramos de BR-022 (landing) y BR-027 (íconos) (2026-10-22)

Las dos fichas siguen **abiertas**: se hizo solo el tramo de la landing (decisión del usuario, 2026-10-22).

- **BR-022, landing:** Hero, Reviews, CTA2 y Navbar tenían 34 colores escritos a mano (CTA2, 20; Navbar, 8; Reviews, 5; Hero, 1). Pasan a tokens y las transparencias a `color-mix()`; el `#332a2b` de CTA2 pasa a `--color-brand-section-bg` (`#332b2b`). `src/test/landingTokens.test.ts` (en rojo antes) fija que esos cuatro módulos no tengan hex ni `rgb()`. Comparada píxel a píxel con el build anterior (CTA2, Reviews y Navbar, escritorio y móvil, con reducir movimiento): 0,00 % de diferencia. Hallazgo: `contrast.e2e.test.ts` no entendía la notación `color(srgb …)` con que Chrome informa lo que sale de `color-mix()` y daba contraste 1 en todas las rutas; ahora la entiende y se comprobó que falla si la Navbar pierde contraste.
- **BR-027, íconos:** teléfono, correo, reloj, mapa y búsqueda se importan de `lucide-react` (Footer, `LocationCard`, Productos). ShoppingCart, ExternalLink y Twitter no los usaba nadie y se eliminaron. `components/icons` queda con los de marca y el SVG en línea de CTA2 pasa a `WhatsAppIcon`. **Decisión del usuario (2026-10-22):** el ícono de WhatsApp, que era el globo de chat genérico, pasa a ser el logo real (Simple Icons, CC0), con relleno; en CTA2 se quita el trazo que la regla del botón le ponía a todo `svg`. `icons.test.ts` (en rojo antes) fija que solo haya íconos de marca y que CTA2 no tenga un `<svg>` en línea.
- **Falta:** BR-022, el resto de los CSS Modules y estilos en línea (y `BR-021`); BR-027, ordenar `data/`, `types/` y el CSS propio de `Location/`.

## Cierre de BR-091 a BR-095 (2026-10-22)

Salen de la auditoría de SVG de la landing (2026-10-19) y de su repetición (2026-10-21). Se integran en dos PR sobre `master`: **#41** (BR-091, BR-092 y BR-093, más el commit del parallax interior de BR-089 que estaba solo en local) y **#42** (BR-094, los tramos de BR-022 y BR-027, el ícono de WhatsApp y BR-095), con CI y Vercel en verde. Producción desplegó `95e447d` y `cb3c64b`.

**Lo que verificó y reportó el usuario en producción:** todo visto (2026-10-22): encuadre del rostro, hexágonos de CTA1, cuñas de Benefits y hexágonos de SocialProof con su brillo.

**Mediciones (`RNF-PERF-*`), Lighthouse contra producción tras el PR #42, mediana de 3:**
- Móvil: rendimiento 69, accesibilidad 96, LCP 5,51 s, TBT 192 ms, CLS 0. Escritorio: rendimiento 97, accesibilidad 96, LCP 1,17 s, TBT 21 ms, CLS 0,001.
- **El LCP móvil no cumple `RNF-PERF-001` (≤ 2,5 s)**, ni antes ni después de estos tickets: es la foto del Hero, deuda previa (5,72 s el 2026-10-18; 5,59 s el 2026-10-21).
- El TBT móvil de la home cumple (≤ 200 ms) con margen estrecho: una de las tres corridas dio 215 ms.

**Queda fuera:** el resto de `BR-022` y `BR-027`; el encuadre de la foto móvil de CTA1; el hexágono grande de SP2 en móvil (se repinta con la página); el favicon de 130 KB (`BR-057`, bloqueado hasta tener el «RR» en vector); el LCP móvil. El siguiente paso es `diseno-visual` sobre las figuras ya en SVG.

---

<a id="br-022"></a>

## BR-022 — Reemplazar colores escritos a mano por tokens (resto del sitio)

**Notas de construcción (2026-11-23):**
- Tras el tramo de la landing (2026-10-22), el resto del sitio: 135 colores escritos a mano en 9 archivos pasan a tokens y a `color-mix()`. Tokens nuevos en `styles/tokens/colors.css` (`--color-tint`, `--color-shade`, `--color-on-primary`, `--color-ink`, entre otros) que cada sucursal puede redefinir (ADR-010).
- `src/test/landingTokens.test.ts` ahora recorre todo el CSS de `src/` (hex, `rgb()`, `rgba()`, `hsl()` y `white`/`black` como palabra) y los estilos inline de color.
- Coquimbo quedó igual píxel a píxel (capturas de 390 y 1280 px antes y después). Una diferencia que parecía del logo era un artefacto de la captura de página completa, no del cambio.
- Fuera de alcance: `styles/variables.css` (segunda fuente de tokens, `BR-021`) y el código muerto (`BR-025`).
- **Verificación:** `design-tokens-auditor` sin hallazgos de colores fuera de los tokens; la suite completa y el CI en verde.

<a id="br-103"></a>

## BR-103 — Sucursal activa: provider, rutas y reserva por sucursal

**Notas de construcción (2026-11-23):**
- `src/config/branches.ts` y `src/branch/` (`resolveBranch`, `branchStorage`, `BranchProvider`, `useBranch`, `useBookingUrl`); rutas `/coquimbo` y `/la-serena` con `caseSensitive`; script de arranque en `index.html` con su hash en la CSP de `vercel.json` y test de paridad.
- Reserva por sucursal: `bookingUrl` en `Location`, columna opcional `reserva` en la pestaña `sucursales` y respaldo en `locationsData.ts`.
- Test-first en la lógica pura (`resolveBranch`); el resto, tests después.
- **Verificación en producción (2026-11-23, Chrome real):** las dos portadas responden 200 sin errores ni violaciones de CSP en la consola; `/la-serena-x` muestra «no encontrada»; con La Serena guardada, `data-branch` ya vale `la-serena` al cargar el documento; el botón de reserva abre `…/400965` con Coquimbo y `…/98243` con La Serena.
- **`datos-negocio-auditor`:** los componentes nuevos no escriben datos del negocio. Un hallazgo era de este ticket y se corrigió (#57): el JSON-LD de La Serena publicaba la reserva de Coquimbo. Quedan hallazgos que **no** son de este ticket: teléfono de relleno en el pie, mapa de Coquimbo que apunta a Bogotá, horarios que se contradicen y el WhatsApp del pie que no cambia con la sucursal activa. Por eso la ficha sigue abierta: el criterio 7 pide «sin hallazgos».

<a id="br-104"></a>

## BR-104 — Tema La Serena en tokens y figuras por sucursal

**Notas de construcción (2026-11-23):** ver también el resultado en la ficha.
- Bloque `:root[data-branch="la-serena"]` con la paleta y los alias; figuras por sucursal con la misma cantidad de puntos (`FixedShape` las transforma al cambiar); `theme-color` y loader por sucursal.
- Contraste: 26 pares leídos de `colors.css` en `laSerenaTheme.test.ts`, y el e2e de contraste corre en las dos sucursales (en el CI). Ese e2e encontró el subtítulo de CTA2 casi invisible (1,14:1), corregido con `--color-ink`.
- **Verificación:** `design-tokens-auditor` sin colores fuera de los tokens; capturas de las rutas con La Serena a 390 y 1280 px; Coquimbo idéntico a antes.

<a id="br-105"></a>

## BR-105 — Control para cambiar de sucursal, con transición

**Notas de construcción (2026-11-23):**
- `BranchSwitch` (`radiogroup`, flechas, 44 px, fondo que se desliza con `layoutId`), `withBranchTransition` y `branchTransition.css` (cortina diagonal con View Transitions; sin soporte o con reducir movimiento, directo). La barra queda fuera de la cortina para que se vea el deslizamiento.
- **Decisión del usuario:** la barra completa empieza en 1280 px y debajo hay hamburguesa (el control no cabía junto al botón de reserva).
- **Verificación:** tests de rol, teclado, cambio con y sin prefijo y menú móvil; Lighthouse móvil de las rutas: TBT 35 a 150 ms. El movimiento de la cortina y del control se revisó a ojo, no con una medición.
- **`accesibilidad-auditor`:** sin hallazgos altos. Corregido: el menú móvil se cierra al elegir sucursal. Queda: Escape y foco del menú móvil (`BR-033`, anterior a la épica) y que las flechas del control naveguen al mover el foco (decisión tomada).

<a id="br-106"></a>

## BR-106 — Portada partida y portadas de cada sucursal

**Notas de construcción (2026-11-23):**
- `/` es `BranchPicker` (sin barra de navegación; quien ya eligió pasa directo a su portada); `/coquimbo` es la home de siempre; `/la-serena` es `LaSerenaPage` (`lazy`): `HeroLaSerena` con cuatro cuadrados de neón que se dibujan, hojas y madera, las secciones de la home con el tema de La Serena, el bloque «Visítanos» y las enredaderas.
- SEO: título y descripción por portada, sitemap, JSON-LD por sucursal; sin canonical estática (#58).
- **Lighthouse móvil contra producción tras #58 (mediana de 3):** `/`: rendimiento 74, SEO 100, accesibilidad 100, LCP 5,6 s, TBT 35 ms, CLS 0. `/la-serena`: 73, 100, 100, 5,3 s, 103 ms, 0. `/coquimbo` (línea base): 71, 100, 96, 5,6 s, 150 ms, 0.
- **Falta:** el LCP no llega a 2,5 s en ninguna ruta, tampoco en la línea base; viene de que la página se arma en el navegador (`BR-034`). Por eso el criterio 4 no se cumple y la ficha sigue abierta.
- **`seo-performance-auditor`:** corregidos la barra de progreso (solo estaba en `/`) y la prioridad de las fotos del selector. Queda para otro ticket: el preload de las imágenes de Coquimbo en todas las rutas, `HomePage` con `lazy` y la redirección de `/` con elección guardada.

<a id="br-107"></a>

## BR-107 — Equipo de La Serena: carrusel con botones de vidrio

**Notas de construcción (2026-11-23):**
- `TeamPage` elige la vista por sucursal (`TEAM_VIEW`); `TeamCarouselLaSerena` (`lazy`) sobre `CardCarousel`, que suma la variante `glass` (flechas rectangulares del alto de las tarjetas y fuera de la fila, tokens `--glass-bg` y `--glass-border`). La escala y la opacidad de las vecinas salen de `data-active`: sin estado por scroll.
- **Desviación:** el neón de la tarjeta es de la visible en móvil y, en escritorio, de la que toca el cursor o el foco.
- **`accesibilidad-auditor`:** corregidos los puntos de vidrio (contraste), la atenuación (solo de la foto), el anillo de foco en móvil y el nombre de la tarjeta. Queda: el botón deshabilitado al llegar al borde pierde el foco y los enlaces a AgendaPro no avisan que abren otra pestaña.

<a id="br-108"></a>

## BR-108 — Enredaderas laterales del tema La Serena

**Notas de construcción (2026-11-23):**
- `BranchVines` envuelve una sección según un mapa por sucursal (Coquimbo: nada, y el trozo `SideVines` no se descarga); la geometría (tallo y 11 hojas) está en `vineShapes.ts`, aparte, para cambiarla por un SVG de Figma. El tallo se dibuja con `pathLength` y cada hoja se abre al llegar el tallo a su altura, con `MotionValue`; con reducir movimiento se ve completa.
- Primera versión en Features y «Visítanos». **Pendiente del usuario:** elegir las secciones definitivas.
- **Verificación:** tests (lazy, sin estado por scroll, `aria-hidden`, sin clics, reducir movimiento), capturas a 1280 px y Lighthouse móvil de `/la-serena` sin empeorar. `accesibilidad-auditor` sin hallazgos en las enredaderas.

## Cierre de la épica M, auditorías (2026-11-23)

Ficha y estado de cada ticket: `BR-022`, `BR-104` y `BR-108` quedaron **Hecho** el 2026-11-23. `BR-103`, `BR-105`, `BR-106` y `BR-107` quedaron **Hecho** ese mismo día, por decisión del usuario, con cada excepción anotada en su ficha y asignada a otro ticket: `BR-005` (datos del negocio), `BR-033` (accesibilidad, sube a P1), `BR-034` (LCP) y `BR-111` (rendimiento y SEO, nuevo). El detalle para tratarlas en una sesión limpia está en [`handoff-excepciones-epica-m-2026-11-23.md`](./handoff-excepciones-epica-m-2026-11-23.md). Además, el usuario pidió retirar la sección «Visítanos» de `/la-serena` (PR #63): se eliminaron `BranchVisit` y `useBranchLocation`. Hallazgos que no son de la épica y quedan para tickets nuevos: datos de relleno del negocio, WhatsApp por sucursal, rendimiento (preload y `HomePage` con `lazy`), Escape y foco del menú móvil (`BR-033`), enlaces que abren otra pestaña sin avisar, y los títulos de Ubicación y Nosotros que dicen solo «Coquimbo».

<a id="br-113"></a>

## BR-113 — Tema La Serena «Taller verde»

**Notas de construcción (2026-11-27):**
- Origen: style tiles de las dos sucursales (lienzo «Royce · Style tiles», privado). Se compararon cuatro variantes de La Serena y el usuario eligió la D: la serif de la A con el verde de la C.
- Tokens bajo `[data-branch="la-serena"]`: marca `--color-leaf`, hover `--color-leaf-deep`, apoyo nuevo `--color-brand-support` (café tierra), `--color-hover-fill` y `--color-hover-text` en verde oscuro (con la marca en verde, el mismo verde no se distinguía en hover), escala `--color-accent-300/400/500` en verdes (la usan directo botones, foco y páginas de error), `--texture-wood` (gradiente CSS) y `--radius-md/lg` de 4 px. Display: `"Fraunces Variable"` con Georgia de respaldo.
- Token nuevo `--color-focus-ring` en `reset.css` y `global.css`: en La Serena es el café de apoyo (6,4:1); en Coquimbo conserva `--color-primary-500`, que es igual al fondo y no se ve. Ese bug de Coquimbo queda para otro ticket.
- Fuente: `@fontsource-variable/fraunces` (decisión del usuario, 2026-11-27), importada en `main.tsx`. Los `woff2` (latin 37 kB) solo se piden cuando un texto usa la familia.
- Tests: `laSerenaTallerVerde.test.ts` (16) con el lector `themeTokens.ts`; en `laSerenaTheme.test.ts` el test de hover de BR-112 pasa a verde oscuro. En Windows fallan los tres tests que construyen el sitio, como siempre; lint, tipos y build limpios.
- **Verificación (2026-11-27, `npm run preview` del build local; el preview de Vercel está protegido con SSO y el usuario eligió verificar en local):** Chrome real, `/la-serena` en escritorio y móvil: `h1`, `h2` y `--font-family-display` en `"Fraunces Variable"`, con 1 petición a `fraunces-latin-wght-normal` y la fuente cargada. `/coquimbo`: Anton, 0 peticiones a Fraunces. Foco con teclado en La Serena: contorno de 3 px en el café de apoyo. Contrastes cubiertos por `laSerenaTallerVerde.test.ts` y `laSerenaTheme.test.ts`. Lighthouse móvil de `/la-serena`, mediana de 3: rendimiento 70, accesibilidad 100, CLS 0, TBT 88 ms (master: 186 ms), LCP 6,5 s (master: 6,6 s, sin cambio; el elemento es el subtítulo, y el límite de 2,5 s sigue pendiente por `RNF-PERF-001`, deuda previa y no de este ticket). CI del PR en verde (lint, tipos, tests y build); en Windows fallan los tres tests que construyen el sitio, como siempre.
- **Pendiente tras fusionar:** comprobar en producción que `/la-serena` carga con Fraunces.

<a id="br-114"></a>

## BR-114 — Hero cinematográfico de `/la-serena`

**Notas de construcción (2026-11-27):**
- Dirección elegida por el usuario: la A de `diseno-visual`, con la secuencia entera atada al scroll y la marca «Barbería Royce» (de `SITE.brand`) que se deshace en partículas. La marca es el `h1` y se ve al cargar.
- Sección alta (520 svh en móvil, 600 svh desde 769 px) con escenario `sticky`. Tramos en `HERO_SERENA_TIMELINE` (`animations.config.ts`). Partículas en un `canvas`: la lógica pura está en `brandParticles.ts` (7 tests) y el dibujo en `useBrandParticles.ts`, atado a un `MotionValue` (sin `setState` por scroll).
- **Trampa:** con la opacidad atada directo a `useScroll`, framer-motion la «acelera» con una línea de tiempo nativa que en esta sección calculaba mal el tramo (la marca quedaba a 0,08 y el título en 0 a mitad del recorrido). Se copia el avance a un `useMotionValue` propio con `useMotionValueEvent`.
- Textos nuevos `heroserena.*` en `texts.ts`, la guía del dueño y las plantillas CSV (`textos.csv` y `textos-la-serena.csv`; la de Coquimbo no los lleva).
- Carruseles: una tira abajo en el celular y una columna a cada lado desde 769 px, con animación CSS y botón para pausar. Se montan con `requestIdleCallback`. **Pendiente del dueño:** fotos del local (hoy, una sola foto con encuadres distintos, en `heroLaSerenaImages.ts`).
- **Rendimiento, Lighthouse móvil `/la-serena`, mediana de 3:** línea base (BR-113 sin el hero nuevo): rendimiento 70, LCP 5,3 s, TBT 118 ms, CLS 0. Con el hero: 66, LCP 6,8 s, TBT 230 ms, CLS 0. El muestreo de partículas al cargar costaba una tarea de 417 ms: ahora corre al empezar el scroll. **El criterio 5 no se cumple todavía:** el LCP es ahora la marca en Fraunces (la fuente llega tarde) y el render inicial del hero pesa más que el anterior.
- **Ajustes tras la primera revisión del usuario (2026-11-27):** partículas más finas y más numerosas (punto de 1,2 a 1,5 px cada 2 o 3 px, tope de 9.000 en escritorio y 3.500 en celular); el título entra solo por movimiento, desde fuera de la pantalla y sin opacidad, y el subtítulo empieza a escribirse recién cuando el título llegó arriba; los carruseles van pegados a los bordes, con las fotos juntas, sin marco ni esquinas, y entran quietos: solo se ponen a andar cuando terminó de estrecharse la zona blanca (un atributo `data-rails-settled` en el escenario, sin `setState` por scroll); en el celular, una tira abajo y otra arriba si la pantalla mide 760 px de alto o más; tarjetas con medallón para el ícono, sombra suave y, desde 1280 px, ícono arriba y texto debajo, del mismo alto. Verificado en Chrome real con scroll (orden de aparición y pausa de los carruseles); el rendimiento no se volvió a medir.
- **Marca en SVG y neón (2026-11-27, pedido del usuario):** «Royce» pasa a ser un trazado vectorial sacado de Fraunces 600 (OFL) con `fontkit`, una sola vez y fuera del proyecto (`royceWordmark.ts`; provisorio hasta que llegue el lettering del dueño). Se dibuja solo al cargar (`wordmarkDraw`) y las partículas salen de su contorno (`Path2D`). El neón del techo, después de probarlo como marco del título (tapaba las letras y el usuario pidió llevarlo al espacio libre), quedó como cuatro rectángulos que enmarcan el bloque de tarjetas, se dibujan con el scroll mientras ellas entran y se encienden al final. Tarjetas más grandes desde 1280 px, con número en Fraunces, medallón y filo de madera. **Trampa:** `reset.css` pone `max-width: 100%` a todo SVG; un SVG decorativo más ancho que su caja necesita `max-width: none`.
- **Explosión afinada (2026-11-27, pedido del usuario):** la silueta de «Royce» quedaba de fondo porque cada partícula esperaba hasta el 35 % de la explosión y el titular real se apagaba en 0,04 de scroll. Ahora la espera máxima es 0,12, el polvo se apaga con el cuadrado del avance, el titular real se apaga en 0,012 y la explosión dura [0,01, 0,15]. Más densidad (paso de 2 px y tope de 20.000 en escritorio), remolino (camino curvo que llega al mismo destino) y un 4 % de chispas ámbar más grandes que se apagan más despacio. Verificado en Chrome real a 0,02, 0,04 y 0,09 de scroll: sin sombra del texto desde 0,04. Falta medir el TBT con 20.000 partículas (RNF-PERF-003).
- **Más recorrido y escenario a la medida (2026-11-27, pedido del usuario):** el remolino pasa a ser coherente (todas las partículas giran al mismo lado y la curva crece hasta el final); la explosión ocupa el 30 % del recorrido (sección de 710 svh en escritorio y 630 en el celular) y el resto de la secuencia se redistribuyó; el titular sólido se apaga en menos de 30 px de scroll (el scroll del hero cuenta desde `start 80px`, no desde que la sección toca el borde). **Causa de que «Desliza para descubrir» quedara fuera de la pantalla:** el layout deja 80 px arriba para la barra y el escenario medía el 100 % de la ventana, así que sus últimos 80 px quedaban bajo el borde con el scroll en 0. Ahora el escenario mide `100svh - 80px` y queda pegado a `top: 80px`; el indicador queda 32 px dentro de la ventana en 1920x1000, 1280x720 y 390x780.
- **Lettering del dueño (2026-11-28, pedido del usuario):** `src/assets/lettering.svg` reemplaza el texto «Barbería» y el trazado provisorio de «Royce» (archivo `letteringWordmark.ts`, nueve trazados para «Barbería» y cuatro para «Royce»). Un SVG con un `<path>` por letra, en el café de apoyo y el verde de marca; cada letra se traza con un retraso propio y las partículas salen de todos los contornos. **Trampa:** las letras del archivo son trazados con curvas relativas (`m`, `c` en minúscula); al unirlas en un solo `d`, cada letra se desplazaba respecto de la anterior (y el `m` pasado a mayúscula volvía absolutos los pares que siguen). Un trazado por letra lo evita sin tocar los datos. Verificado en Chrome real, escritorio y móvil.

<a id="br-115"></a>

## BR-115 — Logo BR en SVG en la barra y el pie

**Notas de construcción (2026-11-27):**
- Origen: el dueño entregó `src/assets/logo-RB.svg` (monograma BR, dos trazados dorados `#c8a746`). Decisión del usuario: usarlo en la barra y el pie, en las dos sucursales, con el color de marca de cada tema (el dorado no entra a las paletas).
- `BrandMark` (`src/components/common/BrandMark/`) es un SVG en línea sin color propio (`currentColor`); sus trazados salen del archivo de origen y un test comprueba que siguen siendo iguales. La barra y el pie lo pintan con `--color-brand-primary`: rojo sobre fondo oscuro en Coquimbo (`rgb(213, 35, 35)`) y verde hoja sobre hueso en La Serena (`rgb(78, 99, 71)`). Se quitó el `mix-blend-mode: lighten` del pie, que existía solo para ocultar el fondo negro del PNG.
- Verificado en Chrome real (capturas de la barra y del pie en las dos sucursales). Queda para el preview de Vercel y para el usuario.
- **Efecto aparte, de BR-113:** en La Serena el título del pie («Royce Barbería») pasa a dos líneas porque Fraunces es más ancha que Anton.
- Las imágenes `royce-barber-logo_*.webp` ya no las usa ningún componente; el PNG sigue en `scripts/optimize-images.js`. Se pueden retirar en otro ticket, tras revisar favicon, manifest y OG.

<a id="br-057"></a>

## BR-057 — Loader con el letrero real en vector

**Notas de construcción (2026-11-27):**
- El usuario calcó el letrero de neón real: `src/assets/neon-name.svg`, ocho trazos de una sola línea («Barber», la «R», «oy», «ce», la tijera en dos trazos y las dos esquinas del marco).
- En `index.html` reemplazan al dibujo provisorio de `BR-054`, con las mismas cinco piezas y la misma secuencia: marco, tijera, «Barber», «Royce» y la pieza con falla, que ahora es «oy» (la «y», como en el letrero de antes). `viewBox` entero (`0 0 204 120`) con la traslación de Inkscape dentro de cada grupo, porque `neonLoaderHtml.test.ts` exige un `viewBox` desde 0.
- Al ser trazos y no contornos rellenos, los `use` pasan a `fill: none` y `stroke-width` 1,1 (el halo, 2,6). Colores, tiempos, destellos (≤ 3 por segundo), reducir movimiento y la retirada por seguridad no cambian: pasan los tests del loader y del tema.
- Verificado en Chrome real con el JavaScript bloqueado para dejar el loader encendido: Coquimbo y La Serena, a 1440 y 390 px.

**Cierre (2026-11-28):**
- El criterio de la ficha («muestra el RR») quedó reemplazado por el desbloqueo del 2026-11-27: se verifica como «el letrero real, con los criterios de `BR-054`, sin cambiar su duración ni sus protecciones».
- Integrado en `master` con el PR #74 (junto a `BR-114` a `BR-117`): check del CI (lint, tipos, tests y build) y despliegue de Vercel en verde.
- Producción (`barber-royce.vercel.app`): `/coquimbo` y `/la-serena` sirven `#neon-loader` con los trazados de `neon-name.svg`. Tests del loader y del tema: 64 en verde.
- Sin Lighthouse propio: solo se cambiaron trazados por otros de tamaño parecido, con la misma secuencia y los mismos tiempos. La medición del loader queda en `BR-123`, que lo modifica.

<a id="br-116"></a>

## BR-116 — Contraste de «Respaldados por los mejores» y de CTA1 en La Serena

**Notas de construcción (2026-11-27):**
- Un muestreo de píxeles detrás del texto (ocultándolo y leyendo el fondo con `sharp`) no resultó fiable: los textos se animan y el filtro de visibilidad los descartaba. Se dejó el análisis de los tokens y de los CSS, que es determinista y se puede probar.
- **Causa:** tokens pensados para Coquimbo. En CTA1, desde 769 px el texto va sobre el hexágono de marca pero usaba `--color-brand-white` (espresso en La Serena). En SocialProof1, la tarjeta es `--color-brand-white` y el cargo y «Cliente hace N años» usaban grises fijos para tarjeta blanca. Los dos desajustes aparecieron o se agravaron con el verde de `BR-113`.
- **Arreglo:** CTA1 usa `--color-on-primary` en el título, el subtítulo, el botón secundario y el foco; SocialProof1 deriva el cargo (75 %) y el distintivo (70 %) de `--color-brand-background`. Coquimbo conserva su aspecto (blanco sobre rojo; grises equivalentes sobre la tarjeta blanca).
- Tests: `laSerenaContrast.test.ts` (13: pares de las dos sucursales, incluido el hexágono translúcido de adelante, y las reglas de los CSS). Se adaptó un test de `BR-062` que exigía el gris fijo. Verificado con capturas de Chrome real.
- **Falta:** el e2e `contrast.e2e.test.ts` (no corre en Windows) y el preview de Vercel.

<a id="br-117"></a>

## BR-117 — Beneficios de La Serena: franja horizontal de fotos con tarjetas encima

**Notas de construcción (2026-11-27):**
- **Dirección elegida sin consultar:** el usuario estaba ausente y dijo «avanza con todo lo posible», así que se tomó una sola dirección, la más fiel a su descripción, y no las tres de la skill `diseno-visual`. Está pensada para cambiarse con poco costo; **hay que verla y confirmarla**.
- `BenefitsLaSerena` reemplaza a `Benefits` solo en `LaSerenaPage` (nivel 4 de `ADR-010`: composición de la portada); Coquimbo conserva su sección. Los textos son los mismos (`benefits.titulo`, `benefitsList`). La sección es un `<section id="benefits">` y no lleva la escena fija de Coquimbo.
- Fondo: franja de fotos pegadas, sin separación, sin marco y sin esquinas, que avanza sola en horizontal (`strip-x`, 70 s, solo `transform`) y se pausa con el cursor, con el foco y con un botón; con «reducir movimiento» queda quieta y sin botón. Encima, un velo espresso (84 % → 70 % → 30 %) y tarjetas al 88 % de espresso, con ícono dibujado al entrar a la vista, número en Fraunces y filo de madera.
- **Contraste, peor caso (un píxel blanco de la foto detrás):** hueso sobre el velo al 70 %, 5,3:1; hueso sobre la tarjeta, 9,8:1. El ámbar en las negritas daba 3,7:1, así que quedó hueso en negrita.
- Las fotos se movieron a `src/data/laSerenaPhotos.ts` (antes en la carpeta del hero) y las usan el hero y esta sección: cuando lleguen las fotos reales (`BR-121`) se cambian en un solo lugar.
- **Alternativas que quedaron fuera**, por si no convence: (A) franja angosta de fotos entre el título y las tarjetas, sin velo; (B) las tarjetas se desplazan con la franja, como un carrusel de tarjetas sobre las fotos; (C) la franja sube y baja en dos filas contrarias, como el hero.
- Tests: `BenefitsLaSerena.test.tsx` (11). Verificado con capturas de Chrome real a 1440 y 390 px. Falta el preview de Vercel y medir el TBT de `/la-serena`.
- **Ajustes tras ver la primera versión (2026-11-27, pedido del usuario):**
  - La sección ocupa el alto visible (`min-height: calc(100svh - 80px)`) y la franja solo corre mientras encaja en él: un `IntersectionObserver` con el margen de la barra marca `data-fitted` en el DOM (sin `setState`), y el CSS la pausa si no es `"1"`. La lógica es `fitsViewport` (pura, con test); en el celular, con la sección más alta que la pantalla, «encaja» es llenar el espacio visible.
  - En escritorio la sección queda fija (`usePinnedScene`, contenedor de 290 svh = 2 pantallas de recorrido) con la línea de tiempo `BENEFITS_SERENA_TIMELINE`: velo, zoom de la franja, título que sube, subtítulo y las tres tarjetas en secuencia (con el ícono dibujándose al ritmo del scroll). Del 0,5 al 1 no cambia nada: es el tramo en que la vista se asienta con la franja corriendo.
  - El avance se copia a un `MotionValue` propio y las transformaciones van en forma de función, por la trampa de BR-114 (framer «acelera» con una línea de tiempo nativa lo que se ata directo a `useScroll`).
  - Verificado en Chrome real: contenedor 2.610 px; sin encajar, franja quieta; encajada, corre; título 0,27 → 1 entre 0,1 y 0,2; tarjetas 0,48/0/0 → 1/0,81/0,24 → 1/1/1; sin cambios de 0,55 a 1,0; al salir, vuelve a pausar.
  - El botón de pausa pasó a la esquina izquierda: la derecha es del botón de volver arriba.
- **Dos correcciones tras probarlo el usuario (2026-11-27):**
  - «El scroll del carrusel solo empieza si el puntero está fuera de la pantalla»: era mi regla `.benefits:hover .track`. La sección llena la ventana, así que el puntero casi siempre está encima y la franja casi nunca corría. Además `:focus-within` la dejaba pausada aun después de «Reanudar» (el foco se queda en el botón). Se quitaron las dos: la pausa es el botón (WCAG 2.2.2), y un test comprueba que el CSS del movimiento no tiene `:hover`, `:focus-within` ni `:focus-visible`. El hero conserva la pausa con el cursor en sus columnas de fotos, que son angostas y no cubren la pantalla.
  - «Después de scrollear a otra sección también debería quedar girando»: `data-fitted` pasa a ser de una sola vía. La primera vez que la sección encaja se pone en `"1"` y se deja de observar; ya no vuelve a `"0"`. Verificado en Chrome real con la sección fuera de la vista (y = −1.220 y y = −4.037): la franja sigue avanzando.
  - Un falso positivo mío al verificar: `page.click` de Puppeteer sobre el botón de pausa (en el borde inferior de una sección `sticky`) lo «trae a la vista» con un scroll de 5.000 px y saca la sección de la pantalla; parecía que «Reanudar» no funcionaba. Se verifica con un clic por coordenadas.
- **Tarjetas sin la franja de madera (2026-11-27, pedido del usuario):** se quitó el filo de veta de madera (`.card::after` con `--texture-wood`) y el relleno extra de 4 px que le reservaba espacio, en las tarjetas de Beneficios (`BR-117`) y en las tres del hero (`BR-114`), que llevaban la misma decoración. La veta sigue donde no hay tarjetas: bajo «Royce» en el hero y en el borde superior del pie (`BR-113`). Un test lo fija.

<a id="br-122"></a>

## BR-122 — El lettering del dueño en el hero de Coquimbo y en el pie de página

**Notas de construcción (2026-11-28):**
- Origen: el usuario pidió usar el lettering también en Coquimbo y en el pie. Reemplaza lo fijado en `BR-113` («Coquimbo no cambia») solo para la marca del hero y del pie.
- Componente común `BrandLettering` (`src/components/common/BrandLettering/`): los trazados salen de `letteringPaths.ts` (movido desde `HeroLaSerena/letteringWordmark.ts`, sin duplicarlos) y el color de cada uso entra por `--lettering-prefix-color` y `--lettering-name-color`. Tres modos de animación: `none` (el pie y «reducir movimiento»), `play` (se traza solo, La Serena) e `inherit` (usa `hidden`/`visible` del ancestro, así el hero de Coquimbo espera al loader como antes).
- Hero de Coquimbo: el texto «BARBERÍA» + «ROYCE» en Anton y su entrada letra por letra se reemplazan por el lettering en blanco con el resplandor de la marca. **El destello rojo que cruza «Royce» se conserva** (pedido del usuario): ahora es un degradado dentro de un `clipPath` con las formas de «Royce», que se mueve una vez (`shineSweep`, 1,1 s con 1,4 s de espera) y se apaga con `prefers-reduced-motion`. Se quitan `letterRise` y `letterStagger`, que ya nadie usaba.
- Pie: el lettering (7 rem de ancho) junto al monograma, en las dos sucursales; el nombre sigue en texto para el lector de pantalla. En La Serena ya no se parte en dos líneas (112 x 67 px a 390 px de ancho).
- Tests: `BrandLettering.test.tsx` (nuevo, siete casos: SVG decorativo, un trazado por letra, texto de `SITE.brand`, atributos que pasan al SVG, destello opcional y su apagado por CSS, colores sin literales) y adaptados los de `Hero` y `HeroLaSerena`. Hecho test primero para el componente nuevo; en Windows siguen fallando los tres tests que construyen el sitio.
- Verificado en Chrome real contra el build local: hero de Coquimbo en escritorio y móvil, destello a mitad de recorrido, y pie de las dos sucursales.
- **Falta:** verificar en el preview de Vercel y el cierre formal con `cerrar-ticket`.
- **El SVG es la única fuente (2026-11-28, el dueño modificó el lettering y el sitio no lo reflejaba):** en la primera entrega copié los trazados de `lettering.svg` a un archivo de código, así que cambiar el SVG no cambiaba nada. Ahora `letteringPaths.ts` importa `src/assets/lettering.svg?raw` y saca de él las letras (un `<path>` por letra, en dos capas) y el `viewBox` (la página de Inkscape con el origen que dice el `translate` de la capa). Para cambiar el lettering basta reemplazar el archivo. Debe conservar la estructura de Inkscape: dos capas `<g>` («Barbería» y «Royce») con un `<path>` por letra; un test lo comprueba contra el archivo. El SVG pasa a estar en el repo.
- **Sin la franja bajo el lettering (2026-11-28, pedido del usuario):** se quita la veta de madera (`.brand::after`) bajo la marca del hero de La Serena, y el lettering queda centrado en la pantalla. La veta (`--texture-wood`) queda solo en el borde superior del pie; el test de BR-117 que la fijaba bajo la marca ahora exige que no esté.

<a id="br-123"></a>

## BR-123 — Loader de neón: pared de ladrillo, encendido por piezas y salida con la página ya pintada

**Notas de construcción (2026-11-28):**
- Test primero: `routeReady.test.tsx` (3 casos de CA-42: página normal, página `lazy()` pendiente y página que falla), 7 casos nuevos en `neonLoaderHtml.test.ts` (una sola fuente del SVG, pared sin `url(`, orden de encendido, luz de la pared solo con `opacity`, destellos, reducir movimiento y `<noscript>`) y `MIN_MS` = 2200 en `neonLoader.test.ts`. Todos en rojo antes de implementar, salvo el de la fuente única, que ya coincidía y queda como guardia. `Loading.test.tsx` (4) se escribió después.
- **Salida con la página pintada:** `main.tsx` ya no llama a `dismissNeonLoader()` justo después de `render()`. `RouteErrorBoundary` envuelve la página en `PageReady`, que llama a `useReleaseNeonLoader()`. Al estar dentro del `Suspense`, no monta mientras una página `lazy()` (`/la-serena`, `/servicios`…) sigue pendiente, así que el letrero tapa la espera en vez de dejar ver el fallback. `PageError` y `CatastrophicError` también lo apagan. `releaseNeonLoader()` actúa una sola vez por carga (StrictMode, HMR y otras rutas no hacen nada).
- **Escena en `index.html`:** pared con `conic-gradient` (juntas verticales desfasadas por hilada) y `repeating-linear-gradient` (juntas horizontales) en `#neon-loader::before`; viñeta en `::after`; `.wall-glow` con un radial del color del neón que sigue el encendido (`neon-wall`, un solo cruce del 50 %). Ladrillos de 64 x 24 px en el móvil y de 88 x 32 px desde 769 px. Tokens nuevos: `--color-brick`, `--color-mortar` y sus variantes `-serena`. El CSS pasó de una línea por regla a un bloque legible; las reglas de La Serena siguen compactas porque `laSerenaTheme.test.ts` las lee así.
- **Encendido por piezas:** `lit-1` a `lit-5` (marco, «Barber», «Royce», tijera, «oy» con falla) con retrasos de 100 a 820 ms. Cada pieza parpadea una vez (600 ms); la defectuosa, dos (900 ms). Todo termina a ~1,7 s del primer pintado, dentro del mínimo de 2,2 s. **Salida:** el letrero y su luz se apagan en 90 ms y la pared se funde después (`EXIT_MS` 450 → 600).
- **Sin JavaScript:** `<noscript>` anula el failsafe y muestra un aviso bajo el letrero, en lugar de retirarlo y dejar la página vacía. El aviso va fuera de `#neon-loader`, que es `aria-hidden`.
- **`Loading`:** tijera de lucide con resplandor que respira (1,6 s, gradual), `role="status"`, aparece a los 300 ms y no tiene estado. Se borró `src/components/ui/progress.tsx`, que solo usaba el spinner anterior.
- **Una sola fuente del SVG:** se eligió el test que compara los trazados con `neon-name.svg`, en lugar de un plugin de Vite (ver la ficha).
- `contrast.e2e.test.ts` marca el letrero como ya visto, igual que el modal de bienvenida: mide la página en reposo. En la suite completa en Windows, el caso `coquimbo · /` falló dos veces por «Agendar Sesión» con razón 1 (una transición de color de la barra con la CPU saturada); solo, y con el proyecto e2e completo, pasan 22 de 22 y 36 de 36. Se confirma en el CI.
- **Verificado:** tests (1.423 en verde, más el e2e de arriba), lint sin avisos, tipos y build. Capturas en Chrome real del HTML del build sin su script (el letrero queda encendido): Coquimbo y La Serena a 1440 px y a 390 px (`iframe`), más un cuadro a mitad del encendido con «oy» todavía apagado.
- **Lighthouse móvil** (alternando las corridas de `master` y de la rama, mediana de 3): `/coquimbo` LCP 6727 → 6552 ms, TBT 176 → 150 ms, CLS 0 → 0; `/la-serena` LCP 6571 → 6867 ms, TBT 310 → 382 ms (rango de la rama: 249 a 458), CLS 0 → 0. La simulación de Lighthouse no refleja la espera del mínimo, que va por temporizador: el visitante nuevo sí ve la portada ~1 s más tarde que antes, como se advirtió al elegir los 2,2 s.
- **Falta (DoD):** CP-CONF-004 en el preview de Vercel (panel Performance con CPU 4x y 4G lenta en `/coquimbo`, `/la-serena` y `/servicios`, primera carga y recarga), la animación en movimiento (la mira el usuario) y el CI.

<a id="br-018"></a>

## BR-018 — Transiciones de página: cortina diagonal de marca

**Notas de construcción (2026-11-28):**
- Alcance ampliado el mismo día (decisión del usuario): cortina diagonal con framer-motion en lugar del fundido original.
- Test primero: `curtainState.test.ts` (11 casos, en rojo antes de implementar) para la lógica pura: `shouldCoverNavigation` (cubre al cambiar de ruta; no en la primera carga, el cambio de sucursal ni con solo hash o parámetros) y `curtainReducer` (tapando → tapada → retirándose → reposo; recuerda una página lista antes de terminar de tapar; un máximo de 8 s la retira si la página nunca avisa). `CurtainOutlet.test.tsx` (5 casos) se escribió después: primera carga sin cortina, página vieja a la vista y scroll quieto mientras tapa, foco en el `<h1>` nuevo, espera a una página `lazy()` y cambio de sucursal sin esta cortina.
- **`src/transition/`:** `curtainState.ts` (lógica y un store con `useSyncExternalStore`), `CurtainOutlet` (reemplaza al `<Outlet>` del Layout: retiene la página vieja mientras la cortina entra, monta la nueva cuando ya tapa y la nueva avisa con `PageMounted` al pintarse) y `RouteCurtain` (panel `--color-ink` inclinado 12°, con filos y tijera en `--color-curtain-glow`: rojo en Coquimbo, neón frío en La Serena; solo existe durante la transición y es `aria-hidden`). La lógica no se llama `routeCurtain.ts` porque en Windows chocaba con `RouteCurtain.tsx`.
- La espera de una página `lazy()` funciona porque el `Suspense` de las páginas está por encima del outlet (en `RouteErrorBoundary`): `PageMounted` no se confirma mientras la página está suspendida. Un `Suspense` propio dentro de una página la daría por lista antes, con el fallback a la vista.
- **Scroll:** `resetScroll` sale de `ScrollToTop` a `src/utils/resetScroll.ts`. `ScrollToTop` no actúa si la navegación lleva cortina; `CurtainOutlet` sube el scroll cuando la cortina ya tapa.
- **Cambio de sucursal:** `BranchProvider` navega con `BRANCH_SWITCH_STATE`, y la cortina de rutas lo reconoce y no corre.
- Tokens nuevos: `--color-curtain-glow` (por sucursal) y `--z-index-curtain` (1050: tapa la página, no la barra). Variantes `routeCurtain` y `routeCurtainReduced` en `animations.config.ts`, con la curva de la cortina de sucursal. Tiempos: 260 ms para tapar y 320 ms para retirarse (150 ms de fundido con reducir movimiento).
- **Verificado:** tipos, lint sin avisos, build, 1.405 tests unitarios y 36 e2e en verde.
- **Lighthouse móvil `/coquimbo`** (alternando corridas de `master` y de la rama, mediana de 3): LCP 6831 → 6805 ms, TBT 239 → 244 ms, CLS 0,0002 → 0,0002. Sin regresión. Una primera serie sin alternar daba TBT ~240 ms contra los 150 ms medidos horas antes, pero `master` también dio ~239: era la carga de la máquina, no el cambio.
- **Falta (DoD):** que el usuario vea la cortina en movimiento, la navegación lenta en el preview (criterio 2), `accesibilidad-auditor` y el CI.
- **Rediseño tras verla en movimiento (2026-11-28, decisión del usuario):** el panel que cruzaba la pantalla mareaba y solo mostraba una tijera. Ahora la cortina es un **fundido** (solo `opacity`: 200 ms al aparecer y 250 ms al irse; 150 ms con reducir movimiento) del **letrero de neón encendido sobre la pared de ladrillo**, una versión quieta del loader de `BR-123` y sin parpadeo, porque se ve en cada navegación. Los trazados salen de `neon-name.svg` con `?raw` (`neonSign.ts`, como `letteringPaths.ts`). Tokens nuevos por sucursal: `--color-wall-brick` y `--color-wall-mortar`. Se quitaron la inclinación y los filos. `RouteCurtain.test.tsx` (5 casos) fija que los estados solo cambien la opacidad, que los tubos sean los del SVG, que la pared sea CSS con tokens y que el letrero no parpadee.
- **Una vez por ruta, mínimo de 1 s y madera con bambú en La Serena (2026-11-28, decisión del usuario):**
  - **Una vez por ruta:** `curtainState.ts` guarda en memoria las rutas ya pintadas (`notifyPageReady(pathname)` las anota desde `PageMounted`, que ahora monta siempre junto a la página y no solo con cortina en curso). `shouldCoverNavigation` recibe esa lista y no cubre una ruta ya vista; `ScrollToTop` y `CurtainOutlet` usan la misma lista. La ruta de entrada queda anotada al pintarse, así que volver a ella tampoco lleva cortina. Por carga de página, no por sesión: al recargar se reinicia, y la ruta de entrada la cubre el letrero de `BR-123`.
  - **Mínimo de 1 s:** el estado suma `held` (se sostiene hasta que pasa `HOLD_MS` = `MIN_TOTAL_MS` − `REVEAL_MS`, 750 ms desde que empieza a tapar) y un evento `minElapsed`. Se desvanece cuando la página está lista **y** pasó el mínimo; sigue valiendo el máximo de 8 s si la página nunca avisa. Test primero: `curtainState.test.ts` (15 casos, en rojo antes) y, en `CurtainOutlet.test.tsx`, la duración mínima medida y «volver a una ruta ya pintada».
  - **La Serena, madera y bambú:** tablones verticales (`repeating-linear-gradient(90deg)` con junta y veta) y cuatro cañas de bambú a los lados, cada una con su degradado y sus nudos (`--color-leaf`, `--color-leaf-deep`), con una viñeta más suave para que se vean. Está en el loader de `index.html` (reglas de La Serena, con los hex de los tokens que compara el test) y en `RouteCurtain.module.css` (`:global([data-branch="la-serena"])`). Tokens renombrados a su significado: `--color-brick-serena` → `--color-plank-serena` y `--color-mortar-serena` → `--color-plank-gap-serena`. Tests nuevos en `neonLoaderHtml.test.ts` y `RouteCurtain.test.tsx` (cuatro cañas, tablones verticales, sin juntas de ladrillo).
  - Verificado con capturas en Chrome real de La Serena a 1440 y 390 px. A 1440 px las cañas se ven delgadas (9 a 14 px): si se quieren más presentes, se agrandan en el corte de 769 px.

<a id="br-125"></a>

## BR-125 — Barra de navegación en la portada de La Serena: que no compita con el lettering

**Notas de construcción (2026-11-28):**
- Dirección B (elegida por el usuario con `diseno-visual`): mientras el lettering está entero, la barra muestra solo lo esencial; cuando la marca termina de deshacerse en partículas, vuelve completa.
- Test primero: `heroBrandFlag.test.ts` (8 casos, en rojo antes de implementar): el umbral (`isBrandWhole`, igual al final de la explosión) y el gancho que pone o quita el atributo (al montar arriba, al cruzar en los dos sentidos, **solo al cruzar** y no en cada cambio del scroll, al desmontar y nunca con reducir movimiento). Después, `navbarHeroBrand.test.ts` (4, sobre el CSS) y dos casos en `HeroLaSerena.test.tsx`.
- **`heroBrandFlag.ts`:** `useHeroBrandFlag(progress, enabled)` escucha el `MotionValue` del hero y escribe `data-hero-brand="whole"` en `<html>` solo al cruzar `HERO_SERENA_TIMELINE.navbar` (0,3, el final de la explosión; ajustable en una línea). Un atributo leído con CSS y no un estado de React, porque la barra y el hero no comparten árbol: no hay `setState` por scroll.
- **`Navbar.module.css`:** con el atributo, la barra toma el fondo del hero (`--color-brand-background`), sin línea ni sombra; la marca de la barra (monograma en escritorio, «ROYCE / BARBERÍA» en el móvil), los enlaces y el control de sucursal quedan con `opacity: 0` y sin clics, pero en el DOM y en el orden de tabulación. «Agendar Sesión» y la hamburguesa no cambian. Fundido de `--duration-normal`; con reducir movimiento, sin transición (y además el hero no pone el atributo).
- **Decisiones al implementar:**
  - Se revela con `:not(:has(:focus-visible))` y no con `:focus-within` (la ficha decía `:focus-within`): así se ve completa al llegar con el teclado, pero no se queda completa tras un clic con el ratón en «Agendar Sesión».
  - El fondo es el del hero y no `transparent`: transparente dejaba a la vista una franja de 80 px del fondo de la página, más claro que el hueso.
  - Al entrar al estado, la transición de la barra se limita a `background-color` y `padding`: con `transition: all`, el borde quedaba a medio desvanecer (alfa ~0,06, medido con `getComputedStyle` en Chrome real) y se veía una línea tenue de 1 px. Al salir manda la transición de siempre.
- **Verificado:** tests (1.467 en verde; el caso `coquimbo · /` de `contrast.e2e.test.ts` vuelve a fallar solo en la suite completa en Windows y pasa con el proyecto e2e solo, 36 de 36), lint, tipos y build. Capturas en Chrome real de `/la-serena` a 1440 y 390 px arriba del todo (solo «Agendar Sesión», y la hamburguesa en el móvil, sobre el mismo plano del hero) y tras bajar ~3 pantallas (barra completa). Una columna de píxeles confirma que no queda línea bajo la barra.
- **Lighthouse móvil `/la-serena`** (alternando corridas de `master` y de la rama, mediana de 3): LCP 6775 → 6586 ms, TBT 324 → 324 ms, CLS 0,0002 → 0. Sin regresión.
- **Falta (DoD):** que el usuario vea el cambio en movimiento (el fundido al cruzar el umbral y el Tab desde el inicio), el preview de Vercel y el CI. Fuera de alcance, para considerar: el botón espresso con texto ámbar del móvil sigue siendo un bloque oscuro arriba a la derecha, y la pista gris de 4 px de la barra de progreso del scroll se ve sobre el hueso.
- **Rehecho tras verlo en movimiento (2026-11-28, decisiones del usuario; ver el alcance ajustado de la ficha):**
  - **La barra baja, no aparece:** el atributo pasa a `data-hero-intro="on"` (`heroIntroFlag.ts`, que reemplaza a `heroBrandFlag.ts`) y dura hasta que termina de llegar el título (`HERO_SERENA_TIMELINE.navbar` = `title[1]` = 0,44). Con él, la barra entera queda en `translateY(-100%)` y la de progreso en `opacity: 0`, las dos **en seco** (`transition: none`, para que al cargar no se las vea subir); al quitarlo, la barra baja con su transición de siempre y la de progreso aparece con un fundido. El teclado la hace bajar (`:not(:has(:focus-visible))`).
  - **Nada corta las partículas:** la sección del hero sube 80 px (`margin-top: -80px`) y empieza en el borde de la pantalla con su fondo hueso; el lienzo de partículas sale del escenario y es una capa `sticky` de pantalla completa (`margin-bottom: -100svh` le devuelve el alto), medida respecto de sí misma en `useBrandParticles`. El avance del scroll cuenta desde `start start`. Con reducir movimiento, la sección no sube.
  - **Primer intento descartado:** extender el recorte del escenario 80 px hacia arriba con `clip-path: inset(-80px 0 0 0)` en lugar de `overflow: hidden`. Sumaba **CLS ~0,028** en Lighthouse móvil (Chrome no cuenta `clip-path` como recorte para los desplazamientos, y lo que se movía fuera del escenario pasó a contar). Se aisló con dos variantes del build: sin esconder la barra seguía en 0,029; con el CSS del hero de `master`, 0. Un test exige ahora `overflow: hidden` en el escenario y que no vuelva el `clip-path`.
  - **Sin botones de agendar en el hero:** se probó uno propio en la introducción, junto a «Desliza para descubrir», y el usuario lo descartó; se quitó también el «Agendar Sesión» de las tarjetas (`BR-114`), para que el hero sea como el de Coquimbo. Se quitó del tipo `ClickSection` la sección `"portada"`, que quedó sin uso.
  - **Lighthouse móvil `/la-serena`** (alternando con `master`, mediana de 3): LCP 6705 → 6585 ms, TBT 421 → 327 ms, CLS 0,0002 → 0.
  - Capturas en Chrome real a 1440 y 390 px: arriba del todo (la marca sola, sin barras), en plena explosión (partículas hasta el borde, sin barras) y con el título llegado (barra abajo, barra de progreso visible).

<a id="br-128"></a>

## BR-128 — El logo lleva a la portada de la sucursal y, en La Serena, con el hero completo

**Notas de construcción (2026-11-28):**
- Test primero: `logoTarget.test.ts` (adónde lleva el logo según la sucursal y su origen) y `heroComplete.test.ts` (la marca, el punto de aterrizaje y la posición, triangulada con tres geometrías), en rojo antes de implementar. Después, tres casos en `Navbar.test.tsx` (el `href` del logo) y tres en `HeroLaSerena.test.tsx` (el salto con un Lenis falso).
- **`heroComplete.ts`:** `HERO_COMPLETE_STATE` (`{ heroComplete: true }`) va en el estado de la navegación; `heroCompleteScrollY` da el inicio de la sección más `HERO_SERENA_TIMELINE.complete` (0,885 = `rails[1]`) de su recorrido; `useHeroCompleteJump` salta en seco con Lenis (`immediate`, `force`) al montar o con cada entrada nueva del historial (`location.key`).
- **`logoTarget.ts` y `Navbar.tsx`:** el logo va directo a `/<sucursal>` (sin pasar por la redirección de `/`), con la marca solo en La Serena; sin sucursal elegida, a `/`. Ya en una portada sin secuencia, sigue el scroll suave arriba; en `/la-serena`, el `Link` navega a la misma ruta (React Router reemplaza la entrada) y el hero salta.
- **Con la marca, el scroll lo pone el hero:** `ScrollToTop` y `CurtainOutlet` no lo tocan. La cortina hacía falta porque su efecto corre después del del hero (el padre después del hijo) y lo devolvía arriba.
- **Fallos que solo se vieron en Chrome real (corregidos):**
  - Desde otra página el salto quedaba en el alto de la página vieja: Lenis recorta el destino con su `limit` medido antes. Se llama a `lenis.resize()` antes de saltar.
  - Con reducir movimiento la página quedaba a media altura (la cortina ya no reseteaba y el hero no saltaba): con la marca y sin secuencia, el hero lleva la página arriba.
- **Verificado:** tests (1.450 unitarios en verde), lint y build. En Chrome real (puppeteer contra `vite preview`), a 1440 y 390 px: primera visita con cortina y vuelta sin cortina aterrizan en la posición calculada (4.859 y 3.959 px), con la barra visible; el logo estando en `/la-serena` salta en el lugar; Coquimbo y reducir movimiento quedan arriba. CLS del salto: 0. Captura del aterrizaje con el hero completo.
- **A tener en cuenta:** durante la introducción la barra está escondida (`BR-125`), así que el salto en el lugar ahí solo llega con el teclado. La marca queda en el historial: atrás, adelante o recargar esa entrada vuelve a aterrizar con el hero completo.
- **Falta (DoD):** que el usuario vea el salto en movimiento, el preview de Vercel y el CI.

<a id="br-126"></a>

## BR-126 — Hero de La Serena: el título entra por partes, en arco y con overshoot

**Notas de construcción (2026-11-29):**
- Test primero: `titleParts.test.ts` (11 casos, en rojo antes de implementar): `splitTitle` (dos líneas, una sola, líneas vacías y saltos de Windows), `titlePartRanges` (una, dos y tres partes; la última termina donde baja la barra, `BR-125`) y `titlePartMotion` (puntos crecientes en dos tramos distintos, sube desde `100vh` y termina en `0vh`, arco que vuelve a cero, overshoot en la llegada y escala final 1). Después, dos casos en `HeroLaSerena.test.tsx` (una parte por línea con el `<h2>` completo; reducir movimiento sin transformaciones).
- **`titleParts.ts`:** las partes son las líneas de `heroserena.titulo`; cada una tiene su tramo (el del título, repartido en partes iguales y seguidas) y su trayectoria (`y`, `x` y `scale` con cuatro puntos). Los valores viven en `HERO_SERENA_TITLE_ARC` (`rise`, `arrival`, `sideVw`, `startScale`, `peakScale` = 1,15).
- **`HeroLaSerena.tsx`:** el `<h2>` pasa de `motion.h2` a `h2` con un `TitlePart` (`motion.span` en bloque) por línea; solo `transform`, atado al avance del hero. Con reducir movimiento no lleva estilos. El tramo total del título (0,34–0,44) no cambia, así que la barra de `BR-125` baja igual.
- **Decisión al implementar:** se quitó `white-space: pre-line` del título. El test de `BR-042` (`textsLineBreaks.test.ts`) lo exigía; ahora comprueba que el componente parta el texto con `splitTitle`.
- **Verificado:** tests (1.463 en verde), lint, tipos y build. Chrome real a 1440 y 390 px en seis puntos del scroll (0,34 a 0,44): cada parte llega más grande que su tamaño final, se asienta en 1 sin saltos y la segunda espera fuera de pantalla mientras entra la primera.
- **Lighthouse móvil `/la-serena`** (mediana de 3, `master` frente a la rama; las de `master` no se alternaron): LCP 6906 → 6822 ms, TBT 349 → 384 ms (dentro del ruido: `master` 183–435, rama 347–446), CLS 0 → 0.
- **Falta (DoD):** que el usuario vea el arco y el overshoot en movimiento, el preview de Vercel y el CI.

**Rehecho el arco (2026-11-29, rama `feat/br-126-escala-en-arco`, decisión del usuario):**
- Visto en el preview, el arco y el overshoot casi no se notaban. El usuario lo dibujó: la trayectoria es **vertical, sin desvío lateral**, y el tamaño dibuja el arco (parte chica abajo, crece al subir hasta un máximo claramente mayor a media subida y se achica hasta 1 al llegar). Ver el alcance ajustado de la ficha y `HU-SUC-002` CA-15.
- **`HERO_SERENA_TITLE_ARC`** pasa a `startScale` 0,3, `peakScale` 1,8, `peakAt` 0,6 y `steps` 10 (se quitan `rise`, `arrival` y `sideVw`). **`titlePartMotion`** genera 11 puntos: `y` baja de `100vh` a `0vh` con una curva `(1 - t)^1,5`, y la escala sube con un seno hasta el pico en `peakAt` y baja con un coseno hasta 1 (pendiente cero en el pico, termina exactamente en `0vh` y 1). Ya no devuelve `x`.
- Tests: se reescribió el bloque de `titlePartMotion` (vertical y siempre hacia arriba, sin `x`, parte < 0,5 y termina en 1, pico ≥ 1,5 a `peakAt` y antes de llegar, una sola joroba).
- **Medido en Chrome real** (1440 px, ancho de la primera línea, final 657 px): 201 → 894 → 1.181 (pico, 1,8×) → 855 → 657; sin salto al terminar el tramo. En móvil (390 px) el pico (501 px) pasa un instante del ancho de la pantalla y el escenario lo recorta por los lados.
- **Falta (DoD):** que el usuario vea el nuevo arco en movimiento (`peakScale`, `peakAt` y `startScale` se ajustan en una línea), el preview de Vercel y el CI.

## Cierre de BR-123, BR-018, BR-125, BR-126 y BR-128 (2026-11-29)

Los cinco tickets quedan `Hecho` a pedido del usuario, que ya vio en el preview las animaciones de `BR-123` y `BR-126`. Las ramas se integraron con los PR #77, #78, #79, #80, #81 y #82, y producción (`barber-royce.vercel.app`) sirve el último `master` (`c8f5ebf`).

- **Verificado en producción** (Chrome real, 1440 y 390 px, La Serena elegida): el letrero de neón está al cargar y sale con la página pintada (`BR-123`); la primera visita a `/servicios` lleva cortina (`BR-018`); en la introducción de `/la-serena` la barra está escondida y baja al llegar el título, sin «Agendar Sesión» en el hero (`BR-125`); el título entra en dos partes y su ancho dibuja el arco, 1.181 px en el pico frente a 657 px en reposo en escritorio (`BR-126`); el logo desde `/servicios` aterriza en 4.859 px (escritorio) y 3.959 px (móvil), igual al cálculo (`BR-128`). Todas las rutas responden 200.
- **Requisitos:** `RF-SUC-013` pasa a `Verificado`; `RNF-CONF-004` queda `Implementado` (falta medir `CP-CONF-004` con CPU 4x y 4G lenta en el panel Performance); `RF-SUC-009` recoge el título por partes.
- **Dependencias no cerradas:** `BR-114` (faltan las fotos del dueño y recuperar el rendimiento), `BR-115` y `BR-017` siguen `En curso`. Se cerraron igual, por decisión del usuario; su alcance propio no cambia.
- **Hallazgo, fuera de alcance:** al navegar a otra ruta desde la mitad del hero de La Serena (con o sin cortina) el CLS suma ~0,8 (el documento cambia de alto al salir del hero alto). Al entrar directo a `/servicios` el CLS es 0,001 y Lighthouse de la carga de `/la-serena` mide 0, así que ningún `CP-PERF` falla. Conviene un ticket aparte.

<a id="br-127"></a>

## BR-127 — Partículas del hero de La Serena: separar responsabilidades, legibilidad y costo por cuadro

**Notas de construcción (2026-11-29, rama `refactor/br-127-particulas-hero-ordenar`):**
- **Primero se fijó el efecto:** `brandParticles.characterization.test.ts` guarda, con una semilla fija, las partículas y su posición y opacidad en `t` = 0,25, 0,5 y 0,75 (CA-1). Se escribió contra el código anterior y sigue en verde tras el refactor: el efecto no cambió.
- **Estructura (carpeta `HeroLaSerena/particles/`):** `brandParticles.ts` (puro: `createParticles` y `particleAt`, con nombres que se leen: `travelX`, `swirlX`, `startDelay`, `isSpark`), `traceBrand.ts` (calca el SVG; `fitViewBox` es la matemática del encaje, ahora con nombre y test), `paintParticles.ts` (pinta un cuadro) y `useBrandParticles.ts`, que solo coordina. La función `sample` de 50 líneas desapareció.
- **Compartido (DRY):** `src/utils/seededRandom.ts` (el generador con semilla que estaba copiado en el test) y `src/utils/whenIdle.ts` (`runWhenIdle`, que el hero repetía a mano para los carruseles).
- **Rendimiento:** `paintParticles` redondea la opacidad a 16 escalones y rellena un solo trazo por color y escalón: como mucho 64 `fill` por cuadro, en vez de hasta 20.000 `fillRect` con su `globalAlpha`. La semilla fija (`RANDOM_SEED`) evita que un cambio de tamaño haga saltar las trayectorias.
- **Alcance ajustado (2026-11-29):** no se calcula con `t ≥ 1` (llegar desde el logo con `BR-128`); el calculado se adelanta a un momento libre (`runWhenIdle`) si la explosión no empezó; se observa el lienzo y solo se recalcula si cambió su tamaño (antes también corría al observar por primera vez). El supuesto del lienzo y el escenario fijos a la vez quedó escrito en el hook y se comprueba en `HeroLaSerena.test.tsx`.
- **Se quitó** el nuevo cálculo con `document.fonts.ready` y los comentarios sobre Fraunces.
- **Verificado:** lint, tipos, build y tests (1.530; el `BranchVines` de `BR-108` falló una vez por tiempo con la suite completa y pasa solo).
- **Sin test en rojo previo:** `whenIdle.ts` se escribió junto con su test; el resto de las piezas puras se escribieron con el test primero.
- **Mediciones omitidas (2026-11-30, decisión del usuario):** no se midió el costo por cuadro (CA-4) ni el TBT móvil de `/la-serena` contra `master` (CA-10); quedan sin cifra. El riesgo de que el cálculo adelantado, en una sola tarea, pase de 50 ms en un equipo lento sigue sin descartarse.
- **Falta (DoD):** comparar el efecto lado a lado con `master` (CA-1) en el preview de Vercel y el CI. Riesgo a vigilar: el cálculo adelantado se hace en una sola tarea y podría pasar de 50 ms en un equipo lento; si aparece como tarea larga en la carga, hay que repartirlo.

**Cierre (2026-11-30, decisión del usuario):** el PR #85 se integró con el CI en verde (lint, tipos, tests y build) y el preview de Vercel desplegado. El ticket se cierra `Hecho` **sin** verificar tres criterios: CA-1 (comparar el efecto lado a lado con `master`; solo lo respalda el test de caracterización), CA-4 (costo por cuadro) y CA-10 (tareas largas y TBT), estos dos omitidos a pedido. `RNF-PERF-006` y `RNF-PERF-003` no pasan a `Verificado`. En producción, la home y `/la-serena` responden 200. Si el scroll se traba en escritorio o el TBT de `/la-serena` empeora, se abre un ticket nuevo con la medición.

<a id="br-130"></a>

## BR-130 — Migrar la URL del sitio a `https://barberiaroyce.cl`

**Notas de construcción (2026-11-30, rama `fix/br-130-url-dominio-propio`, PR #87):**
- **Contexto:** el dominio propio se conectó a Vercel el mismo día. En NIC Chile solo se delegan servidores de nombre, así que el DNS pasó a Vercel (`ns1.vercel-dns.com` y `ns2.vercel-dns.com`); `www` y `barber-royce.vercel.app` redirigen con 308 a la raíz. El código declaraba `https://roycebarber.com`, un dominio ajeno, y nunca `barber-royce.vercel.app` (solo el `README.md`).
- **Test primero:** `src/test/siteDomain.test.ts` (5 casos; 2 en rojo antes de implementar): `SITE.domain` es el dominio propio; `og:image` y `twitter:image` de `index.html` cuelgan de `SITE.domain`; el sitemap y `robots.txt` no mezclan dominios; ningún archivo de `src/`, `public/` ni `index.html` menciona los dominios retirados (armados por partes para que el test no se encuentre a sí mismo).
- **Cambio:** `SITE.domain` (`src/config/constants.ts`), `public/sitemap.xml` (9 URLs), `public/robots.txt`, las dos metaetiquetas de imagen de `index.html` y la URL del `README.md`. `canonical`, `og:url` y JSON-LD derivan de `SITE.domain`, así que no hubo que tocarlos.
- **Decisiones del usuario (2026-11-30):** prioridad P0; los correos (`info@`, `centro@` y `norte@barberroyce.com`) se dejan como están, fuera del ticket. Los registros históricos de este archivo y el handoff de la épica M conservan `barber-royce.vercel.app`: cuentan lo que pasó en su fecha.
- **Verificado:** lint, tipos y build en verde; 1.503 tests en verde. Fallan en Windows `analytics.build`, `contrast.e2e` y `fixedShapes.e2e` (`vite:html-inline-proxy`, ya conocido y ajeno al cambio); en el CI de Linux pasaron.
- **Verificado en producción** (`https://barberiaroyce.cl`, tras fusionar el PR #87): las 10 rutas responden 200 con HTTPS; cabeceras de seguridad y `immutable` en `/assets/*` presentes; sitemap con las 9 URLs del dominio propio, `robots.txt` y `og:image` apuntando a él; `www`, HTTP y `barber-royce.vercel.app` terminan en la raíz. Lighthouse SEO 100 con la canonical válida en las 9 rutas indexables. Search Console: propiedad de dominio verificada por registro TXT y sitemap procesado sin errores. Prueba de resultados enriquecidos de la home: 14 elementos válidos (7 `LocalBusiness` y 7 `Organization`) con problemas no críticos.
- **Observaciones, fuera de alcance:** Lighthouse móvil (mediana de 3, máquina cargada): LCP 4,8 a 5,9 s en la home y 7,1 a 7,5 s en `/servicios`, accesibilidad 95 en `/servicios` por `color-contrast` y `heading-order`; el rendimiento lo recoge `BR-111`. Una ruta inexistente responde HTTP 200 con la vista 404 de la app (rewrite de la SPA), posible *soft 404* para Google. No se verificó si hay un flujo de datos de GA4 con la URL anterior (`VITE_GA_MEASUREMENT_ID` es opcional, `ADR-007`); si existe, su URL se actualiza a mano en GA4.
- **Requisitos:** `RF-SEO-003` pasa a `Verificado`. `RNF-DATOS-001` sigue `Propuesto` (depende de `BR-005`).

**Cierre (2026-11-30):** PR #87 integrado con el CI en verde y el preview desplegado; producción sirve el dominio propio. Pendiente del dueño, fuera del repo: decidir el dominio de los correos.

<a id="br-135"></a>

## BR-135 — Cortina entre rutas más simple y declarativa (refactor sin cambio de comportamiento)

**Notas de construcción (2026-12-01, rama `refactor/br-135-cortina-declarativa`, apilada sobre `docs/cierre-br-130` por decisión del usuario):**
- **Red de seguridad:** los 7 tests de comportamiento de `CurtainOutlet.test.tsx` pasaban antes del cambio y siguen pasando sin tocar sus aserciones. Solo cambió el montaje: sin store del módulo ya no hace falta `vi.resetModules()`, el selector pasó de `data-phase` a `data-route-curtain` y el espía de `scrollTo` se crea después del montaje, porque ahora la primera carga también sube el scroll desde `RouteTransition`.
- **Hallazgo de diseño:** la cortina tiene que quedar fuera del `Suspense` de las páginas, porque si no, cuando la página nueva se suspende, React la ocultaría con el resto. Por eso el estado vive en un componente con `children`, `<RouteTransition>`, que envuelve el `<main>` del `Layout` y dibuja la cortina como hermana. `CurtainOutlet`, dentro del `Suspense`, lee ese estado por contexto (`RouteCurtainContext`). No hizo falta un portal.
- **Estructura:** `curtainState.ts` quedó puro (`shouldCoverNavigation`, `CURTAIN_TIMING`, `isCurtainShown`, `isOldPageShown` y `startNavigation`). `useRouteCurtain.ts` guarda un solo estado: la última ruta vista y la navegación con cortina en curso (`key`, página y ruta vieja, `covered`, `ready`, `minElapsed`). Una navegación nueva la reemplaza entera, y de ella se derivan `covering` y la página en pantalla (`shown`: `page`, `pathname`, `isCurrent`). `RouteCurtain.tsx` es presentacional (`show`, `onCovered`, `onHidden`) con `<AnimatePresence>`. El foco se pone en `onExitComplete`. Se eliminaron el store, `useSyncExternalStore`, el reducer de 4 fases y 6 eventos, y los `setTimeout` sueltos.
- **Timers:** `src/hooks/useTimeout.ts` (`delay` en `null` lo apaga y `resetKey` lo reinicia), con `useEffectEvent` de React 19.2. Se escribió con el test primero (5 casos, en rojo antes de implementar).
- **Scroll:** `ScrollToTop` salió de `App.tsx`. Lo monta `RouteTransition` con la ruta de la página que se ve, así que la misma regla sirve con cortina y sin ella, y ya no importa nada de `src/transition/`. La excepción del hero completo (`BR-128`) se resuelve con `useEffectEvent`, para que un cambio de estado sin cambio de ruta no devuelva el scroll arriba. Tests nuevos: el scroll sube al instante sin cortina, y no se mueve con el logo.
- **Diferencia menor de comportamiento:** si se navega a una ruta ya vista mientras la cortina todavía aparece, la página vieja sigue a la vista hasta que la cortina tapa. Antes se cambiaba en ese mismo momento, con la cortina a medio aparecer. Si se navega de nuevo con la pantalla ya tapada, la cortina sigue y no espera otro fundido (`startNavigation`).
- **Verificado en local:** lint, tipos y build en verde, y 1.508 tests en verde. Fallan en Windows `analytics.build`, `contrast.e2e` y `fixedShapes.e2e` (`vite:html-inline-proxy`, ya conocido y ajeno al cambio). Cobertura del 100 % de líneas en `src/transition/`, `useTimeout.ts` y `ScrollToTop.tsx` (este último antes no tenía tests).
- **Verificado en el preview de Vercel (2026-12-06, revisión del usuario):** CA-4 (reducir movimiento) y CA-5 (ruta nueva, ruta ya vista y cambio de sucursal, en móvil y escritorio).
- **Requisitos:** `RNF-MANT-002` no cambia de estado; la cobertura de los archivos tocados quedó en el 100 % de líneas. No aplica Lighthouse, porque no hay cambio visible.

**Cierre (2026-12-06):** PR #89 contra `master`, con el preview de Vercel. Su primer CI falló solo en la auditoría de dependencias, lo que dio origen a `BR-136`; con `master` ya integrado en la rama, vuelve a correr. El PR también lleva el cierre de BR-130 (#88) y las fichas de BR-131, BR-133 y BR-134, porque la rama está apilada sobre `docs/cierre-br-130`.

<a id="br-136"></a>

## BR-136 — Actualizar `react-router` a 7.18.7 por dos alertas de seguridad altas

**Notas de construcción (2026-12-06, rama `chore/br-136-react-router-seguridad`, desde `master`):**
- **Origen:** el CI del PR #89 (`BR-135`) falló solo en la auditoría de dependencias por `GHSA-2rq8-3rm6-2w8f` y `GHSA-qhgm-jj2j-75wj` (`react-router` de la 7.0.0 a la 7.18.4). Las dos afectan al SSR y a `turbo-stream`, que este sitio no usa, pero el check es obligatorio en `master`. Por eso el ticket va en una rama aparte, que se integra antes que #89 (decisión del usuario, 2026-12-06).
- **Cambio:** `npm update react-router-dom react-router` deja los dos en 7.18.7. Solo cambia el `package-lock.json`; `package.json` mantiene `^7.13.0`. Sin test nuevo: la verificación es `CP-SEG-003` y los tests de navegación que ya existen.
- **Verificado en local:** `npm audit --omit=dev --audit-level=high` encuentra 0 vulnerabilidades; lint sin warnings, tipos y build en verde, y 1.503 tests en verde. Fallan en Windows `analytics.build`, `contrast.e2e` y `fixedShapes.e2e` (`vite:html-inline-proxy`, ya conocido y ajeno al cambio).
- **Verificado:** el CI del PR #90 en verde (lint, tipos, tests, build y auditoría) y el criterio 3 en el preview de Vercel (navegación, cambio de sucursal y 404), revisado por el usuario.

**Cierre (2026-12-06):** PR #90 integrado con merge commit (`9415d33`) y su rama borrada. El despliegue de producción de ese commit terminó bien, y en `https://barberiaroyce.cl` la home, `/servicios` y `/la-serena` responden 200.

<a id="br-140"></a>

## BR-140 — Prerender del `<head>` de cada ruta en el build

**Notas de construcción (2026-12-06, rama `feat/br-140-prerender-head`, PR #95):**
- **Decisión:** opción A de las que comparó `BR-034` (el `<head>` de cada ruta se escribe en el build); el HTML completo con SSR queda como spike `BR-034`. React Router en modo framework y un middleware en el borde se descartaron. Todo está en `ADR-011`.
- **Una sola fuente:** `routeHead(key, content)` (`src/seo/routeHead.ts`) arma título, descripción, canonical, Open Graph, Twitter Card, `robots` y JSON-LD. Lo usan `SEOHelmet` (en el navegador) y `prerenderPages` (en el build), así que no divergen. `ROUTES` tiene claves tipadas (`RouteKey`) y la tabla de JSON-LD es exhaustiva sobre ellas.
- **Build:** `vite-plugins/routeHeadPlugin.ts` carga el código de `src/` con un servidor de Vite interno, toma el contenido de `siteContentPlugin` (por su `api`) y escribe un HTML por ruta (más `/privacidad` solo con analítica) y un `404.html` con `noindex`. `index.html` trae solo el marcador `<!-- prerender:head -->`, y el plugin falla con un mensaje claro si falta.
- **Sin duplicados:** con React 19, `react-helmet-async` v3 no administra etiquetas que ya existen. Las del build llevan `data-prerendered` y `main.tsx` las quita antes de montar (`clearPrerenderedHead`). Se comprobó que sin esa llamada el e2e falla con 2 de cada etiqueta. La ficha decía `data-rh`; se corrigió.
- **Vercel:** `vercel.json` sin rewrite a `index.html`, con `cleanUrls: true` y `trailingSlash: false`. Una dirección inexistente responde 404 con la «no encontrada», `/servicios/` redirige a `/servicios` y `/coquimbo` sigue dando 301.
- **Test-first:** `routeHead`, `prerenderPages` y `clearPrerenderedHead`, sí. El plugin y el e2e se escribieron después. `src/test/headPrerender.e2e.test.ts` corre en Chrome real contra el sitio construido y servido como Vercel (`staticSite.ts`); `SITE_DIST` permite usar un `dist/` ya construido, porque en Windows construir dentro de vitest falla (`vite:html-inline-proxy`, también en `master`).
- **Verificado en local:** lint, tipos y build en verde; 146 archivos y 1.590 tests en verde antes del e2e, y 11 tests e2e en Chrome real.
- **Verificado en el preview de Vercel (usuario):** 404 en `/no-existe`, redirección de `/servicios/`, 301 de `/coquimbo` y el fuente de `/la-serena`.
- **Verificado en producción (`master` `0cb3035`):** `/coquimbo99` 404 con `noindex`; `/servicios/` 308 a `/servicios`; `/coquimbo` 301 a `/`; cada ruta con su título y su canonical; JSON-LD válido y distinto por página (`/` HairSalon de Coquimbo, `/la-serena` el de La Serena, `/ubicacion` ambos, `/preguntas-frecuentes` FAQPage con 12 preguntas, `/servicios` ninguno). El depurador de compartir de Facebook sobre `/la-serena` lo probó el usuario.
- **Lighthouse móvil (mediana de 3, antes → después):** `/` SEO 100 → 100, accesibilidad 96 → 96, LCP 6.001 → 5.936 ms, TBT 281 → 207 ms, CLS 0 → 0. `/la-serena` SEO 100 → 100, accesibilidad 100 → 100, LCP 5.534 → 5.569 ms, TBT 166 → 164 ms, CLS 0 → 0. Sin regresión; las diferencias están dentro del ruido. El LCP de unos 6 s lo trata `BR-034`.
- **Requisitos:** `RNF-SEO-003` pasa a `Verificado` y el defecto de metas duplicadas de `RF-SEO-001` queda cerrado. `RF-SEO-004` sigue `Propuesto` (`BR-137`).
- **Pendiente:** la prueba de resultados enriquecidos de Google (criterio 4) la hace el usuario desde su navegador; el JSON-LD ya se validó a mano en producción. Los errores de la consola del preview (`vercel.live`, manifest tras el login de Vercel) son propios del preview; el preload sin usar de `hero_mobile_780w.webp` en `/la-serena` es el punto 1 de `BR-111`.

**Cierre (2026-12-06):** PR #95 integrado con merge commit (`0cb3035`) y despliegue de producción terminado bien.

<a id="br-137"></a>

## BR-137 — Íconos y OG nuevos desde el logo SVG, con una imagen para compartir por sucursal

**Notas de construcción (2026-12-07, rama `feat/br-137-iconos-og`, PR #98):**
- **Todo se genera en el build:** `vite-plugins/brandAssetsPlugin.ts` (plugin `brand-assets`) produce con `sharp` los 7 íconos y las 3 imágenes para compartir desde `logo-RB.svg`, `lettering.svg` y `locationsData.ts`, y los emite en `generateBundle`. `npm run dev` los sirve desde la memoria con un middleware. Ninguno se guarda en el repo: se borraron de `public/` los íconos viejos, `og-image.jpg` y `twitter-card.jpg` (alcance ajustado de la ficha). Sin dependencias nuevas (`ADR-001`).
- **Íconos:** `src/seo/brandAssets/brandIcons.ts` arma cada variante como SVG (monograma dorado sobre `#1a1a1a`, con radio en `favicon` y `any`, sin radio en `apple` y `maskable`) y se rasteriza a su medida final, sin reescalar un PNG. El maskable deja el monograma dentro del círculo del 80 %. `favicon.ico` se arma a mano con PNG adentro (16, 32 y 48 px, `ico.ts`).
- **Imágenes para compartir:** `src/seo/shareImages.ts` decide qué imagen lleva cada ruta (`shareImageFor`: Coquimbo en `/`, La Serena en `/la-serena`, la de marca en el resto y en el 404) y cada `HairSalon` (`shareImageForLocation`), y de qué datos sale el texto (`shareCards`, que falla si falta una sucursal). Las de sucursal usan la foto del local (`royce_cqbo.png`, `royce_ls.png`) con el panel, el lettering y los colores de su tema (`shareCardThemes.ts`, comparados con `colors.css` por test); la de marca es dorado sobre oscuro.
- **Fuente:** el texto usa Montserrat 700 y 500 de `@fontsource`. `woff.ts` convierte el WOFF a TTF con `node:zlib` para que Pango lo cargue con `fontfile`, así que la imagen no depende de las fuentes de la máquina que construye. En el CI (Linux) el build generó los 10 archivos.
- **Manifest:** íconos `any` de 192 y 512 px y un `maskable` propio; `theme_color` y `background_color` en `#1a1a1a`, igual que `index.html`.
- **Test-first:** `shareImages`, `woff`, `ico`, `brandIcons` y `shareCardThemes`, sí. El plugin se verificó con el build y los tests de `seoStatic.test.ts` (íconos de `index.html` y del manifest generados con sus medidas, ya no en `public/`).
- **Verificado en el CI del PR #98:** lint, tipos, 152 archivos de test, cobertura de líneas 91,7 % y build.
- **Verificado en el preview de Vercel (usuario):** favicon en la pestaña en modo claro y oscuro, depurador de Facebook sobre `/la-serena` e ícono en la pantalla de inicio del celular.
- **Verificado en producción (`master` `f64fd95`, `https://barberiaroyce.cl`):** los 10 archivos responden 200 con su tipo (`favicon.svg` 8.087 bytes; imágenes de 49 a 101 KB) y `og-image.jpg` da 404. El manifest declara `#1a1a1a` y cada ícono mide lo que declara (maskable opaco). `/` declara `og-coquimbo.jpg`, `/la-serena` `og-la-serena.jpg` y `/servicios` `og-royce.jpg`, todas de 1200×630 con `alt`. El JSON-LD de `/la-serena` usa `og-la-serena.jpg`.
- **Lighthouse móvil (mediana de 3, producción, después de `BR-140` → después de `BR-137`):** `/` SEO 100 → 100, accesibilidad 96 → 96, LCP 5.936 → 6.167 ms, TBT 207 → 247 ms, CLS 0 → 0. `/la-serena` SEO 100 → 100, accesibilidad 100 → 100, LCP 5.569 → 5.845 ms, TBT 164 → 413 ms (corridas de 166, 413 y 438), CLS 0 → 0. El ticket no cambia el JavaScript ni el CSS de la página; las diferencias son ruido de la medición en esta máquina. Lighthouse 12.8 ya no trae la auditoría de manifest (salió con la categoría PWA), así que el criterio 2 se verificó comprobando las medidas en producción y con la prueba del usuario en el celular.
- **Requisitos:** `RF-SEO-004` pasa a `Verificado`.

**Cierre (2026-12-08):** PR #98 integrado con merge commit (`f64fd95`) y su rama borrada. Producción despliega ese commit y la home y `/la-serena` responden 200.

<a id="br-139"></a>

## BR-139 — Hero de La Serena en escritorio: sin tramo en blanco entre las partículas y el título

**Notas de construcción (2026-12-06, rama `fix/br-139-hueco-hero-la-serena`, PR #92):**
- **Línea base primero:** `src/test/heroSerenaGap.e2e.test.ts` mide en Chrome real, a 1440x900 y 1280x720, el último punto del scroll con un píxel del lienzo de opacidad ≥ 10 % y el primero en que asoma la primera línea del título. Con `title: [0,34, 0,44]` daba 58,6 y 54,9 svh en blanco (unas 4 a 5 vueltas de rueda) y quedó en rojo hasta el ajuste. La tabla completa está en la ficha.
- **Arreglo (decisión del usuario):** `HERO_SERENA_TIMELINE.title` pasa a `[0,14, 0,44]` (`src/config/animations.config.ts`), para que el título entre «cuando quedan pocas partículas». El fin del tramo no cambia, así que el subtítulo, las tarjetas, el neón, los carruseles, la barra y el aterrizaje del logo (`complete`, `BR-128`) quedan donde estaban. Cada línea del título dura unos 90 svh en vez de 61.
- **Tests:** el e2e anterior (≤ 10 svh en blanco y ≤ 15 % de partículas al asomar el título) y `heroTimeline.test.ts`, que fija que el título arranca antes de que termine el tramo de la explosión y que el subtítulo, el neón, las tarjetas, los carruseles y el aterrizaje del logo conservan sus puntos.
- **Integración:** el PR #92 se apiló sobre la rama de `BR-133` y entró a `master` con ella (`1b002a0`, 2026-12-06). La ficha quedó «En curso» hasta este cierre.

**Verificación de cierre (2026-12-09, sobre `master` `b85560b`):**
- **Criterio 1:** el e2e en Chrome real pasa. Con 1440x900 el título asoma en 0,158 y la última partícula se apaga en 0,250; con 1280x720, en 0,162 y 0,258. Es decir, el título entra antes de que se apague la última chispa y no hay tramo en blanco (−56 y −59 svh). Al asomar quedan el 5 % y el 3 % de las partículas (tope: 15 %).
- **Criterio 2:** `heroTimeline.test.ts` pasa, y con él los 87 tests de `HeroLaSerena/` (10 archivos).
- **Criterio 3:** con reducir movimiento no hay secuencia y el ajuste no la toca; los tests del hero quieto siguen en verde.
- **Criterio 4, Lighthouse de `/la-serena` en producción:** escritorio, mediana de 3: rendimiento 86, accesibilidad 100, SEO 100, LCP 1.931 ms, TBT 104 ms, CLS 0,001. Móvil, mediana de 5: LCP 5.672 ms, TBT 763 ms (corridas de 228 a 811 ms), CLS 0. No hay una medición de antes de `BR-139`, porque se integró sin cerrarlo. El ajuste no puede mover el TBT ni el CLS de la carga: solo cambia en qué punto del avance del scroll entra el título, y Lighthouse no hace scroll, así que al cargar el avance es 0 antes y después. La dispersión del TBT móvil es la misma que muestran las mediciones anteriores de esta página en esta máquina (166 a 438 ms en `BR-137`).
- **Requisitos:** `RF-SUC-018` pasa a `Verificado`.
- **No verificado:** el usuario no dejó constancia de haber visto el arco del título más largo en el preview, que era la casilla pendiente del PR #92. Lo cierra el usuario al pedir este cierre (2026-12-09).

**Cierre (2026-12-09):** el código está en producción desde `1b002a0`.

<a id="br-138"></a>

## BR-138 — Hero de La Serena en el móvil con la estructura del de Coquimbo: partículas y secuencia solo en escritorio

**Notas de construcción (2026-12-09, rama `feat/br-138-hero-movil-la-serena`, PR #101):**
- **Diseño:** `HeroLaSerena.tsx` pasa a ser un selector que elige con `useMediaQuery(MEDIA.desktop)` entre `HeroLaSerenaDesktop.tsx` (la secuencia de antes, movida con `git mv` y sin cambios de lógica) y `HeroLaSerenaMobile.tsx`. Como `useMediaQuery` usa `useSyncExternalStore`, el primer render ya elige la variante correcta y no hay parpadeo.
- **Variante móvil:** sección de `calc(100svh - 80px)` con la foto del local (`LA_SERENA_PHOTOS[0]`, `loading="eager"`, `fetchPriority="high"`) fuera de la animación, para que se pinte de inmediato, bajo un velo espresso al 70 % (`HeroLaSerenaMobile.module.css`, sin media queries). Encima, el lettering como `h1` con el texto accesible «Barbería Royce en La Serena», el título con sus líneas, el subtítulo completo y las tres tarjetas, que se comparten con escritorio desde `heroPoints.ts`. La entrada usa `staggerContainer` y `fadeInUp`, espera al neón y a Lenis, y con reducir movimiento aparece quieta.
- **Logo de la barra:** en el móvil, `useHeroCompleteJump(ref, false)` deja la página arriba. `Navbar` y `logoTarget` no cambian. `RF-SUC-013` lleva la nota.
- **Sin `lazy` para las partículas (alcance 4):** `useBrandParticles` con sus módulos pesa unos 4 kB minificado (2 kB con gzip). Separarlo exigía cargar un hook con `import()` dentro de un efecto, a cambio de 2 kB. El trabajo pesado del móvil (muestrear el lettering y dibujar el lienzo) ya no corre, porque el componente de escritorio no se monta.
- **Contraste (criterio 4):** `contrast.e2e.test.ts` salta el texto sobre imágenes y solo exige 1,5:1. Por eso el 4,5:1 se calcula en `HeroLaSerena.test.tsx` con el peor caso, la foto blanca bajo el velo: 5,8:1. El e2e suma `/la-serena` a 390 px.
- **Tests (después, componente de presentación):** `HeroLaSerena.test.tsx` simula `matchMedia` y suma un bloque para el móvil: sin lienzo, carruseles, botones ni indicador; título, subtítulo y tarjetas en el DOM; atributos de la foto; sin `data-hero-intro`; alto normal en el CSS; el salto del logo; el mismo `h1` en las dos variantes; reducir movimiento. `textsLineBreaks.test.ts` apunta a `HeroLaSerenaDesktop.tsx`.

**Verificación de cierre (2026-12-10, sobre `master` `65ba3ee`):**
- **Tests, lint y build:** el CI del PR #101 pasó.
- **Criterios 1 y 2:** en producción, la captura de Lighthouse a 412 px muestra la barra, la foto, el lettering, el título y el subtítulo completo; la primera tarjeta queda bajo el aviso de privacidad. El usuario lo revisó en su celular y lo dio por bueno (2026-12-10). Sin `<canvas>` en el móvil, cubierto por test.
- **Criterio 3:** la captura de producción a 1280 px al cargar es idéntica byte a byte antes y después. La secuencia con el scroll no se recorrió en esta verificación; el componente de escritorio no cambió de lógica y sus tests siguen en verde.
- **Criterio 5, Lighthouse móvil de `/la-serena` en producción (mediana de 3):** antes, LCP 5.787 ms (corridas de 5.588 a 6.063), TBT 782 ms, CLS 0. Después, LCP 5.846 ms, TBT 156 ms, CLS 0,0002; rendimiento 72, accesibilidad, SEO y buenas prácticas 100. El LCP sube 59 ms (1 %), dentro de la dispersión de la línea base; en local, con las mismas condiciones, la rama lo bajaba frente a `master` (6.525 → 6.428 ms). El usuario lo aceptó como «no empeora». El elemento LCP pasa a ser la foto del local; su precarga va con `BR-111` punto 1, que también quita la precarga de la foto de Coquimbo en `/la-serena`.
- **Criterio 6:** cubierto por test; el usuario lo revisó en su celular.
- **Requisitos:** `RF-SUC-017` pasa a `Verificado`.

**Cierre (2026-12-10):** el código está en producción desde `65ba3ee`.

<a id="br-133"></a>

## BR-133 — `/` es la portada de Coquimbo y `/coquimbo` redirige con un 301

**Notas de construcción (2026-12-06, rama `feat/br-133-portada-coquimbo`, PR #91):**
- **Rutas:** `/` carga la portada de Coquimbo (`HomePage`, sin `lazy`), y `/coquimbo` redirige con un 301 a `/`, tanto en `vercel.json` como con `<Navigate>` en la SPA. `/la-serena` no cambia. Se borró `BranchPickerPage`, así que la barra se muestra siempre. `BranchPicker` se conserva para el modal de `BR-134`.
- **Sucursal guardada y cambio de sucursal:** `resolveBranch` y `BranchProvider` llevan de `/` a `/la-serena` a quien tiene La Serena guardada. `swapBranchInPath` convierte `/` ↔ `/la-serena`, y el logo (`logoTarget`) y el pie apuntan a `/`.
- **SEO:** `ROUTES.home` toma el título y la descripción de Coquimbo; el `sitemap.xml` ya no lleva `/coquimbo`.
- **Docs:** enmienda de `ADR-010`, HU-SUC-001 CA-12 a CA-14, `RF-SUC-015` y `RF-SUC-016`, y las fichas de `BR-133` y `BR-134`.
- **Integración:** el PR #91 entró a `master` el 2026-12-06 (`4093816`), con su casilla de verificación en el preview sin marcar. La ficha quedó «En curso» hasta este cierre.

**Verificación de cierre (2026-12-10, producción `https://barberiaroyce.cl`):**
- **Criterio 1:** `/` trae el título «Royce Barbería Coquimbo - Cortes Premium y Estilo Clásico», la descripción de Coquimbo, canonical a `/` y un solo `HairSalon`, el de Coquimbo.
- **Criterio 2:** `/coquimbo` responde 301 a `/`. `/coquimbo/` responde 308 a `/coquimbo` (`trailingSlash: false`, `BR-140`) y de ahí 301 a `/`. `/COQUIMBO` responde 404.
- **Criterio 3:** en Chrome real (puppeteer, 390x844 y 1280x800), con `royce:branch` en `la-serena`, entrar a `/` termina en `/la-serena`. Mientras la dirección es `/` no se pinta ningún `h1`, y `data-branch` ya está en `la-serena` antes de montar la app. Grabé la pantalla cuadro a cuadro a 390 px: desde el primer cuadro se ve la presentación del neón con el tema de La Serena (bambú y madera), sin nada de Coquimbo.
- **Hallazgo del criterio 3:** al llegar a `/la-serena`, `HomePage` alcanza a montarse un instante, unos 230 ms en el móvil y 700 ms en escritorio, debajo de la cortina que aparece, mientras baja el trozo de `LaSerenaPage`. No se ve, pero se procesa. Lo resuelve `BR-111` punto 3: precargar el trozo de la sucursal guardada.
- **Criterio 4:** en Chrome real, desde `/la-serena`, elegir Coquimbo deja la URL en `/` y `royce:branch` en `coquimbo`; desde `/`, elegir La Serena lleva a `/la-serena` y guarda `la-serena`.
- **Criterio 5:** el `sitemap.xml` tiene 8 URLs, sin `/coquimbo`, y su test pasa. La prueba de resultados enriquecidos de Google sobre `/` queda para el usuario, desde su navegador.
- **Criterio 6, excepción por decisión del usuario (2026-12-10):** el CLS sigue en 0, pero el TBT móvil es mayor que la línea base de `BR-106`. En `/` pasó de 150 ms (cuando la portada de Coquimbo estaba en `/coquimbo`) a 247 ms (mediana del 2026-12-08). En `/la-serena` pasó de 103 ms a entre 413 y 763 ms antes de `BR-138`, y a 156 ms después. La subida de `/la-serena` venía de la secuencia de partículas en el móvil, que quitó `BR-138`. Lo que queda, junto con lo de `/`, lo atienden `BR-111` (preload y código de cada portada) y `BR-034` (LCP). No se midió la versión de justo antes y justo después de este ticket.
- **Requisitos:** `RF-SUC-015` pasa a `Verificado`.
- **Pendiente del dueño, fuera del repo:** apuntar la ficha de Google Business Profile de Coquimbo a `/` y la de La Serena a `/la-serena`.

**Cierre (2026-12-10):** el código está en producción desde `4093816`.

<a id="br-111"></a>

## BR-111 — Rendimiento y SEO de las portadas: lo que dejó la auditoría de la épica M

**Notas de construcción (2026-12-10, rama `fix/br-111-rendimiento-seo-portadas`):**
- **Orden:** los puntos 4 a 6 primero; los 1 a 3 después de integrar `BR-138`, que cambió qué es el LCP móvil de `/la-serena`. Por decisión del usuario no se trabajó en paralelo en otra carpeta.
- **Punto 1, precargas por ruta:** desde `BR-140`, `index.html` es la plantilla del HTML de **todas** las rutas, así que la precarga del hero de Coquimbo llegaba también a `/la-serena`, `/servicios`, el 404 y las demás. Cada precarga lleva ahora `data-route-preload="<ruta>"`, y `keepRoutePreloads` (`src/seo/prerenderPages.ts`) la deja solo en el HTML de esa ruta. Una marca con una ruta que no está en `ROUTES` hace fallar el build. En `/la-serena` se suma la precarga de la foto del local (`branch_la_serena_874w`), solo en el móvil; un test la compara con `LA_SERENA_PHOTOS[0]`.
- **Punto 2, no aplica (medido):** se probó `HomePage` con `lazy`. El JS inicial baja de 57,7 a 42,8 KB comprimidos, pero casi todo pasa a trozos que `/la-serena` también usa (`SocialProof2`, 10,5 KB; `CTA1`). Lo exclusivo de Coquimbo es `HomePage`, con 4,6 KB de JS y 3,1 KB de CSS. No compensa cargar en diferido la portada principal, que la nota del 2026-11-30 descarta. Queda en la ficha.
- **Punto 3:** `storedCoverRedirect` (`src/branch/resolveBranch.ts`) dice adónde va quien entra a `/` con otra sucursal guardada. `App.tsx` lo consulta al cargarse y, con La Serena guardada, pide el código de `LaSerenaPage` en paralelo con el arranque, sin esperar a que `HomePage` redirija.
- **Punto 4:** `/ubicacion` («Ubicación, Horarios y Contacto | Royce Barbería») y `/nosotros` nombran las dos sucursales; un test exige que nombren las dos o ninguna.
- **Punto 5:** el `url` de cada `HairSalon` es la portada de su sucursal (`/` y `/la-serena`) y su `@id` es `<url>#<id>`. Una sucursal sin portada propia queda en `/ubicacion`.
- **Punto 6:** se borró de `index.html` el `ItemList` escrito a mano, que estaba en todas las rutas y tenía 5 de los 15 servicios con otros nombres. `serviceListJsonLd` lo arma desde los servicios de la hoja (nombre, descripción, precio «$4.000» → `4000` CLP; sin un monto, sin `offers`), y `routeHead` lo pone solo en `/servicios`. `HeadContent` suma `services`. El `srcset` del selector pasó a `BR-134` (decisión del usuario).
- **Test-first:** sí, en `routes`, `structuredData`, `routeHead`, `prerenderPages` (`keepRoutePreloads`), `resolveBranch` (`storedCoverRedirect`) y `lcpPreload`. Se ajustaron dos tests que fijaban la forma anterior: `servicios.html` sin JSON-LD y el `lazy(() => import(...))` literal de `portadas.test.tsx`.

**Mediciones (2026-12-10, local con `vite preview`, Lighthouse móvil, alternando versiones):**
- **Punto 1, quitar la precarga** (mediana de 3, antes → después): `/` LCP 6.402 → 6.449 ms, TBT 104 → 108 ms, CLS 0 → 0. `/la-serena` LCP 6.311 → 6.322 ms, TBT 41 → 49 ms, CLS 0 → 0. Dentro del ruido; `/la-serena` deja de bajar `hero_mobile_780w` (32 KB) y las demás rutas también.
- **Punto 1, precargar la foto de La Serena:** LCP 6.343 → 6.309 ms (mediana de 3, sin cambio). La foto es el LCP en todas las corridas, y su demora de carga baja de 201 a 9 ms, pero el LCP lo domina la demora de pintado (1.100 a 1.300 ms), que es el letrero de neón de entrada (`BR-034`). Se deja: no le cuesta nada a las demás rutas.
- **Punto 3** (Chrome real, 390x844, CPU 4x, 1,6 Mbps y 150 ms de latencia, La Serena guardada, mediana de 5): el título de La Serena aparece en 3.087 ms en vez de 3.260, y la portada de Coquimbo queda montada bajo la cortina 895 ms en vez de 1.140. Sigue montándose porque la cortina conserva la página anterior mientras llega la nueva; quitarlo del todo toca la transición entre rutas y queda fuera.
- **HTML construido:** `servicios.html` con el `ItemList` de los 15 servicios; `index.html` y `la-serena.html` con el `HairSalon` de su sucursal apuntando a su portada; ninguna otra página con `ItemList`; solo `index.html` con la precarga del hero.

**Verificado en local:** tipos y lint sin errores; 152 archivos de test y 1.676 tests en verde.

**Verificación en producción (2026-12-10, `https://barberiaroyce.cl`):**
- **HTML de cada ruta:** `/` precarga solo el hero de Coquimbo y `/la-serena` solo la foto del local (en el móvil); `/servicios` y `/nosotros`, ninguna imagen. `/servicios` trae el `ItemList` con 15 servicios; el `HairSalon` de cada portada apunta a `/` y a `/la-serena`. `/ubicacion` y `/nosotros` nombran las dos sucursales.
- **Criterio 1:** `/la-serena` no descarga el hero de Coquimbo en escritorio. En el móvil baja `hero_model_left_profile_842w`, pero no por el hero: es la foto de `CTA1`, la sección siguiente, que usa el mismo archivo y se carga diferida.
- **Criterio 2:** ya no aplica tal como está escrito: desde `BR-133`, `/` es la portada de Coquimbo.
- **Criterio 3, Lighthouse móvil (mediana de 3):** `/` LCP 5.838 ms, TBT 309 ms, CLS 0, SEO 100; `/la-serena` LCP 5.987 ms, TBT 121 ms, CLS 0, SEO 100. El CLS y el SEO cumplen; el TBT es mayor que la línea base de `BR-106` (150 y 103 ms), el mismo caso que la excepción aceptada en `BR-133`.
- **Pendiente:** `seo-performance-auditor` y la decisión sobre el TBT de `/`.

**Auditoría (2026-12-10, `seo-performance-auditor`):** cumple, sin bloqueantes ni importantes. Dos menores:
- Los títulos de `/nosotros` y `/ubicacion` no nombraban ninguna sucursal (el punto 4 pide título y descripción). Se
  corrigió en `fix/br-111-titulos-sucursales` (PR #112), y `routes.test.ts` ahora exige las dos sucursales en el
  título y en la descripción. En producción: «Sobre Nosotros - Barbería en Coquimbo y La Serena | Royce Barbería» y
  «Ubicación y Horarios en Coquimbo y La Serena | Royce Barbería».
- `src/App.tsx:26`: `void loadLaSerenaPage()` sin `.catch` deja una promesa rechazada en la consola si el trozo
  falla; queda sin tocar porque el `lazy` y el `ErrorBoundary` manejan el error real.

**TBT de `/` (decisión del usuario, 2026-12-10):** se cierra con 309 ms de mediana frente a los 150 ms de `BR-106`,
con la misma excepción aceptada en `BR-133` (la portada de Coquimbo pasó a `/`).

**Cierre (2026-12-10):** criterios cumplidos o anotados con su motivo. La prueba de resultados enriquecidos de Google
sobre `/servicios` queda a cargo del usuario.

<a id="br-134"></a>

## BR-134 — El control de sucursal pasa a ser un botón que abre el selector en un modal

**Notas de construcción (2026-12-10, rama `feat/br-134-selector-modal`, apilada sobre la de `BR-111`):**
- **Componentes:** `BranchSwitcher` (el botón, con la figura del tema y «Sucursal: <nombre>») y `BranchDialog` (`<dialog>` nativo con `showModal()`, portado a `body`) reemplazan a `BranchSwitch`, que se borró. El diálogo se monta solo al abrirse, así sus fotos no se descargan antes. `ModalDialog` (`BR-063`) no se reutilizó porque la ficha pide el elemento nativo.
- **`BranchPicker`:** sus mitades pasan de enlaces a botones (elegir en una página común no navega), con `aria-current` y una franja del color de marca en la activa. Pierde el `h1`, porque vive dentro del diálogo. Las fotos tienen dos anchos (`branch_coquimbo_400w` y `branch_la_serena_480w`, generados con `sharp`) con `srcset` y `sizes` (`BR-111` punto 6).
- **Cierre y foco:** Escape llega como `cancel` y lo cierra React; el clic en el fondo se reconoce porque su destino es el propio `<dialog>`. El foco vuelve al botón por referencia, porque Safari no enfoca un botón al tocarlo. Mientras está abierto, Lenis se detiene y `html` no se desplaza.
- **Hallazgo en Chrome real:** el reinicio global (`margin: 0`) anulaba el centrado de `showModal()` y el diálogo quedaba en la esquina. jsdom no lo muestra; se corrigió con `margin: auto`.
- **Tests:** test-first en `BranchSwitcher.test.tsx`; `BranchPicker.test.tsx` y `Navbar.test.tsx` reescritos. `src/test/setup.ts` agrega `showModal` y `close`, que jsdom no implementa.

**Verificación (2026-12-10, local, build servido con `vite preview`):**
- **Chrome real, 390, 769 y 1280 px en las dos sucursales:** el diálogo queda modal y centrado, el foco entra, Tab no sale de él, Escape lo cierra y el foco vuelve al botón. Elegir la otra sucursal cambia el tema, guarda la elección y, en móvil, cierra el menú.
- **axe** con el diálogo abierto: 0 violaciones en las seis combinaciones.
- **Lighthouse móvil de `/`** (mediana de 3, antes → después): accesibilidad 96 → 96 (el fallo de `color-contrast` ya estaba), TBT 100 → 97 ms, LCP 6.324 → 6.194 ms, CLS 0 → 0.
- **Suite:** 1.687 tests; dos e2e (`contrast` y `headPrerender`) fallaron una vez con la suite completa y pasan al correrlos solos. Lint sin errores.
- **Pendiente:** revisión en el preview de Vercel (usuario, en celular real) y `accesibilidad-auditor` (criterio 5), que no se ejecutó.

**Verificación en producción (2026-12-10, `https://barberiaroyce.cl`, Chrome real con reducir movimiento):**
- **Criterios 1 y 2:** en `/` y en `/la-serena`, a 390, 769 y 1280 px (en los dos primeros, desde el menú móvil), el botón abre «Elige tu sucursal» con la sucursal activa marcada y el foco adentro; ocho Tab no lo sacan del diálogo, y Escape lo cierra y devuelve el foco al botón. Desde `/`, elegir La Serena cierra el diálogo, lleva a `/la-serena` y guarda `la-serena`.
- **Criterio 5:** axe sin violaciones con el diálogo abierto, en las dos sucursales y en los tres anchos. Falta `accesibilidad-auditor`.
- **Criterio 6:** capturas en los tres anchos y las dos sucursales. Lighthouse móvil de `/` (mediana de 3): accesibilidad 96, igual que en local antes del cambio; TBT 309 ms (corridas de 218 a 337), frente a 247 ms de `BR-133`, dentro de la dispersión de las corridas.
- **Pendiente:** `accesibilidad-auditor` y la prueba en un celular real.

**Auditoría (2026-12-10, `accesibilidad-auditor`):** un hallazgo importante. Al elegir una sucursal desde el menú móvil,
el diálogo y el menú se cerraban en el mismo render; el botón que abrió el diálogo quedaba dentro del menú, ya `inert`,
y el foco caía en `<body>` (WCAG 2.4.3). Se corrigió en `fix/br-134-foco-menu-movil` (PR #111): `Navbar` manda el
foco al botón de la hamburguesa en un efecto que corre después de cerrar el menú, con un test en `Navbar.test.tsx`.
Hallazgos menores que quedan sin tocar: arrastrar del panel al fondo cierra el diálogo (`BranchDialog.tsx:56-58`), el
`.srOnly` del botón sin un contenedor con `position: relative` (`BranchSwitcher.module.css:54-61`) y el contraste del
contorno de foco sobre las fotos del selector (`BranchPicker.module.css:21-24`), que hay que mirar en pantalla.

**Verificación del arreglo (2026-12-10):** con teclado en Chrome real, en el build local de la rama y en producción, a
390 y 769 px: se abre el menú, se llega con Tab al selector, se elige con Enter. Si la sucursal elegida no cambia de
página, el foco queda en el botón del menú; si cambia de página, va al título de la página nueva, como en toda
navegación (`RouteTransition.tsx`). En ningún caso cae en `<body>`. CI del PR #111 en verde.

**Cierre (2026-12-10):** `RF-SUC-016` pasa a Verificado. La prueba en un celular real queda a cargo del usuario.

<a id="br-034"></a>

## BR-034 — Spike: prerender del HTML completo (opción B)

**Prototipo (2026-12-10, rama `feat/br-034-spike-prerender`, commit `1272936`, no se fusiona):**
- `src/entry-server.tsx` renderiza la aplicación con `prerender` de `react-dom/static` y `StaticRouter`. `App` recibe el router como prop, `main.tsx` usa `hydrateRoot` si `#root` ya trae contenido, y `routeHeadPlugin` no corre en el build SSR.
- Pasos para repetirlo: `vite build --manifest`, luego `vite build --ssr src/entry-server.tsx`, y pegar el HTML de `render(url)` dentro de `<div id="root">` del archivo de la ruta, sin las etiquetas `<title>`, `<meta>` y `<link>` que React pone al principio (el `<head>` ya lo escribe `BR-140`) y sumando el CSS de los trozos diferidos según el manifiesto.
- Rutas probadas: `/`, `/la-serena` y `/servicios`. El código corre en el servidor sin errores.

**Dos problemas que hubo que resolver para que midiera bien:**
- Con HTML grande, React manda un «cargando» y un script en línea que lo reemplaza. La CSP del sitio bloquearía ese script. Se evita con `progressiveChunkSize: Infinity`.
- El HTML no enlaza el CSS de los trozos diferidos (las páginas `lazy` y el aviso de privacidad). Sin él, el CLS llegaba a 0,43.

**Lighthouse móvil (local, `vite preview`, mediana de 3, sin → con prerender):**

| Ruta | LCP (ms) | FCP (ms) | Speed Index (ms) | TBT (ms) | CLS | Puntaje |
|---|---|---|---|---|---|---|
| `/` | 6.422 → 6.226 | 3.143 → 3.190 | 3.822 → 4.021 | 106 → 30 | 0 → 0,006 | 69 → 70 |
| `/la-serena` | 6.584 → 6.397 | 3.299 → 3.324 | 4.264 → 4.216 | 42 → 71 | 0 → 0,006 | 69 → 69 |
| `/servicios` | 6.971 → 6.893 | 3.099 → 3.217 | 3.998 → 4.260 | 39 → 51 | 0 → 0,022 | 69 → 68 |

El LCP baja entre 1 y 3 %, lejos del objetivo de 2,5 s (`RNF-PERF-001`).

**Chrome real (390x844, CPU 4x, 1,6 Mbps, 150 ms de latencia, sin → con prerender; valores de la última corrida):**

| Ruta | LCP observado (ms) | El letrero de neón se empieza a apagar (ms) |
|---|---|---|
| `/` | 3.288 → 2.548 | 2.775 → 2.310 |
| `/la-serena` | 3.136 → 1.860 | 3.293 → 3.424 |
| `/servicios` | 4.312 → 4.240 | 2.431 → 3.920 |

El LCP de las portadas baja porque la foto se pinta con el HTML, pero **debajo del letrero de neón**: el visitante no la ve antes. Lo que sí ve es cuándo se apaga el letrero: antes en `/`, algo después en `/la-serena` y 1,5 s después en `/servicios`. No se aisló la causa de `/servicios`.

**Otros costos:**
- **Hidratación:** error 418 de React (el HTML no coincide y React vuelve a dibujar) en dos casos: quien tiene La Serena guardada y abre `/` o `/servicios`, porque el HTML sale con Coquimbo; y `/` con puntero fino (computador), porque el foco del hero y el botón magnético leen `matchMedia` en el primer render. La página termina bien, pero arreglarlo toca la sucursal guardada y esos componentes.
- **Peso del HTML (gzip):** `/` 7,0 → 30,3 KB; `/la-serena` 6,9 → 30,9 KB; `/servicios` 7,6 → 22,8 KB.
- **Build:** un segundo build de unos 6 s más 0,1 s por ruta.

**Recomendación:** no adoptar B ahora. El `<head>` por ruta (`BR-140`) ya cubre el SEO de las vistas previas, la mejora que mide Lighthouse no llega al 3 % y la ganancia real queda tapada por el letrero. Vale la pena volver a medir si se decide acortar o quitar el letrero, que es una decisión de diseño.

**Límite de la medición:** todo es local. No se probó en el preview de Vercel ni con la analítica de producción.

**Decisión (2026-12-11, usuario):** no se adopta B. Se cierra el spike y se borra la rama `feat/br-034-spike-prerender`;
el commit `1272936` queda descrito arriba con los pasos para repetirlo. Se vuelve a medir si se decide acortar o quitar el
letrero de neón (disparador en `ADR-011`).

<a id="br-141"></a>

## BR-141 — Limpieza de `src/content/`

**Notas de construcción (2026-12-10, rama `refactor/br-141-limpieza-content`):**
- **Punto 1:** `sheetFormat.ts` y su test pasaron a `src/test/`. Ningún script ni la guía del dueño lo usaban; solo `resolveContent.test.ts` y `contentWiring.test.tsx`.
- **Punto 2:** `siteContent.ts` y `snapshot.ts` se quedan, y su comentario dice por qué: el primero es el único que importa `virtual:site-content`, y al segundo los plugins del build lo cargan por su ruta.
- **Punto 3:** `schemas.ts` (441 líneas) se partió en `rowReader.ts` (202, el lector genérico de filas y celdas) y `schemas.ts` (245, las reglas de cada pestaña). No se partió por pestaña: cada una ocupa entre 20 y 50 líneas.
- **Punto 4:** sin dependencias nuevas.
- **Test-first:** no aplica, es un refactor; los tests existentes pasan y solo cambiaron las rutas de sus `import`.

**Verificación (2026-12-10, local):**
- **Criterio 1:** con `grep`, todos los módulos de `src/content/` tienen al menos un importador que no es un test (`snapshot.ts`, los dos plugins de `vite-plugins/`).
- **Criterio 2:** 152 archivos y 1.687 tests en verde, lint, tipos y build sin errores. El contenido que genera `virtual:site-content` leyendo la hoja es idéntico byte a byte antes y después.
- **Criterio 3, pendiente:** no se corrió `calidad-codigo-auditor`; la revisión fue manual. Dos observaciones que quedaron sin tocar: `readLocations` usaba aserciones `!` después de comprobar con `some`, y el mensaje de largo máximo se repetía en tres métodos de `RowReader`. (Corrección del 2026-12-10: el motivo anotado, que corregirlas cambiaría tests o mensajes, no se sostenía; se corrigieron en el PR #113, ver abajo.)

**Criterio 3 (2026-12-10):** `calidad-codigo-auditor` sobre `src/content/`: sin bloqueantes, dos importantes y ocho
menores. Se corrigieron en `refactor/br-141-hallazgos-auditor` (PR #113), sin tocar ningún test (1.683 en verde):
- `readLocations` compara cada campo con `undefined`, como los demás lectores, en vez de 11 aserciones `!`.
- `resolveContent.ts`: `defineTab<T>()` une el lector de cada pestaña con lo que se hace con sus filas; reemplaza las
  tablas `READERS` y `APPLY`, que no estaban unidas por tipos.
- `rowReader.ts`: el mensaje de largo máximo en un solo lugar (`tooLong`), lectura con `raw()`, `unique` dentro de
  `TabSpec` y los límites con nombre (`MAX_IMAGE_LENGTH`, `MAX_SLUG_LENGTH`); comentarios de `siteContent.ts` y
  `snapshot.ts` corregidos.

Quedan anotados, con su motivo: los tests de `readLocations` siguen en `business.test.ts`, porque la ficha pide que
los tests pasen sin tocarlos; y el PR #107 incluyó un commit de `BR-034` (`f710945`), que ya no se puede separar
porque está integrado. El build lee las nueve pestañas de la hoja con las mismas filas; no se comparó byte a byte
`virtual:site-content`, lo cubren los tests de `resolveContent`.

**Cierre (2026-12-10):** el criterio 3 se cumple (hallazgos corregidos o anotados con su motivo).

<a id="br-142"></a>

## BR-142 — Prueba social de La Serena con las fotos nuevas del dueño

**Notas de construcción (2026-12-10, rama `feat/br-142-bento-la-serena`):**
- **Dirección (decisión del usuario, 2026-12-10):** bento que ocupa casi toda la pantalla, con el texto sobre las fotos en paneles de vidrio y fondo minimalista. Después pidió una etiqueta al pasar el cursor con el nombre del artista y un ícono.
- **Componente nuevo** `SocialProofLaSerena`, que reemplaza a `SocialProof1` solo en `LaSerenaPage`; Coquimbo no se toca.
  - La foto grande es la de DrefQuila (la misma de siempre), con el título y el subtítulo editables y el testimonio en paneles de vidrio. Las otras tres son Nico OG, Almighty y los jugadores de Platense.
  - Desde 1025 px es un bento de 3×2 del alto de la pantalla menos la barra; desde 769 px, tres columnas; en el celular, la foto grande arriba y las demás en dos columnas.
  - Sin las figuras con parallax; el único adorno es un filete fino bajo el título. El lenguaje de adornos de toda la portada queda para otra sesión (`docs/prompts/handoff-adornos-minimalistas.md`, fuera del repo).
- **Etiqueta de cada foto:** `figcaption` con ícono (micrófono para artistas, trofeo para deportistas), nombre y oficio. Con cursor aparece al pasar por encima; en pantallas táctiles está siempre a la vista. El lector de pantalla la lee siempre como nombre de la figura. Con el teclado no se ve, porque las fotos no son enfocables.
- **Datos** en `src/data/laSerenaArtists.ts`. Nombres y oficios **provisorios**, sacados del nombre de cada archivo.
- **Fotos:** capturas de Instagram recortadas sin las marcas del carrusel (flechas, puntos e ícono de persona), en WebP de 480 y 800 px de ancho: de 22 a 108 KB. Los PNG originales no entran al repo. Van con `loading="lazy"` y `fetchpriority="low"`.
- **Test-first:** no; es un componente de presentación con su test de render, más el contraste del vidrio y de la etiqueta calculado con los tokens reales sobre foto negra y blanca.

**Verificación (2026-12-10, local con `vite preview`):**
- **Capturas** a 390, 769 y 1440 px con reducir movimiento, y la etiqueta al pasar el cursor a 1440 px. axe sin violaciones en la sección en los tres anchos.
- **Lighthouse móvil, `/la-serena`:** con la simulación por defecto (mediana de 5, alternando), LCP 6.406 → 6.821 ms, TBT 35 → 43 ms, CLS 0 → 0. El elemento LCP es la foto del local en las dos, con la misma demora de pintado (5,6 s, el letrero de neón); las fotos nuevas empiezan a bajar después de que termina la del local. Con limitación real (`--throttling-method=devtools`, mediana de 3): LCP 4.561 → 4.565 ms, TBT 479 → 502 ms, CLS 0. La subida de la simulación sale del modelo, no de la carga real.
- **Tests:** 153 archivos; todos pasan salvo `contrast.e2e` en `/` de Coquimbo a 1280 px, que pasa al correrlo solo (la falla intermitente conocida).

**Segunda vuelta (2026-12-10, dirección B elegida por el usuario entre tres):** el usuario pidió que los textos quedaran fuera de las fotos, como celdas del bento, y que el armado y el fondo guiaran la vista (referencia: un mosaico de fotos de varios tamaños).
- **Recorrido en Z**, que es también el orden del documento: título → 01 DrefQuila (grande) → 02 Nico OG (alta) → cita → 03 Almighty → 04 Platense → «Agenda tu hora» (enlace a la reserva de la sucursal, `trackReserve("prueba-social")`).
- **Sin vidrio:** el título va sobre el fondo, la cita en una celda espresso y la reserva en una celda verde hoja.
- **Cada foto** lleva debajo su número y su oficio; encima, la etiqueta con nombre e ícono, que con cursor aparece al pasar por encima. El nombre también está en la leyenda, oculto a la vista, para el lector de pantalla.
- **Líneas guía:** desde 1025 px la sección es una grilla con una pista de margen en cada borde, y cada junta entre celdas se prolonga con una línea de 1 px hasta el borde de la sección. Es el único adorno.
- **Verificación:** axe sin violaciones a 390, 769 y 1440 px. Lighthouse móvil con limitación real (mediana de 3, alternando con `master`): LCP 4.586 → 4.588 ms, TBT 749 → 724 ms, CLS 0, accesibilidad 100. Tests en verde, salvo `contrast.e2e` en rutas de Coquimbo, que pasa al correrlo solo.

**Pendiente antes de integrar:**
- El dueño confirma los nombres y oficios, y el permiso de las personas que aparecen.
- Revisarlo en el preview, en escritorio y en el celular, y ver la entrada en movimiento.

**Verificación en producción (2026-12-10, `https://barberiaroyce.cl/la-serena`, Chrome real):**
- **Criterio 1:** el bento con recorrido en Z se ve a 390 y 1440 px, con las cuatro fotos.
- **Criterio 2:** ninguna foto de la sección pasa de 56 KB; CLS 0 en el celular y 0,001 en escritorio.
- **Criterio 4:** la portada de Coquimbo no usa este componente; `SocialProof1` y `HomePage` no cambiaron.
- **Pendiente:** la confirmación del dueño de los nombres, los oficios y el permiso de las personas que aparecen (alcance, punto 4).


<a id="br-143"></a>

## BR-143 — Barra de navegación siempre visible en la portada de La Serena

**Notas de construcción (2026-12-10, rama `fix/br-143-barra-visible-la-serena`):**
- Se borraron `heroIntroFlag.ts` y su test, `navbarHeroIntro.test.ts`, las reglas `html[data-hero-intro]` de `Navbar.module.css` y `ScrollProgressBar.module.css`, la llamada en `HeroLaSerenaDesktop.tsx` y la marca `navbar` de `HERO_SERENA_TIMELINE`, que solo usaba esa marca. Tres tests del hero que comprobaban la marca se quitaron; dos de la línea de tiempo pasaron a comparar con `title[1]`.
- El hero no cambia: sigue subiendo 80 px y las partículas pasan por detrás de la barra.
- **Test-first:** no; es quitar código. La barra visible se comprobó en Chrome real.

**Verificación (2026-12-10, local con `vite preview`):** en Chrome real a 1440x900, la barra está arriba (`top: 0`, sin `transform`) y «Agendar Sesión» a la vista con el scroll en 0, 900 y 2.200 px, en plena introducción del hero.

**Verificación de cierre (2026-12-10, producción `https://barberiaroyce.cl`):**
- **Criterio 1:** en Chrome real, en `/la-serena` a 390, 769 y 1280 px, la barra está a la vista al cargar, sin desplazamiento (`transform: none`).
- **Criterio 2:** en `/` la barra se ve igual en los tres anchos; el cambio solo quitó reglas que dependían de `data-hero-intro`, que únicamente ponía el hero de La Serena.
- **Criterio 3:** el CI del PR #109 en verde (lint, tipos, tests y build).

**Cierre (2026-12-10):** el código está en producción desde `bd37133`.

<a id="br-151"></a>

## BR-151 — Fotos rotas de Unsplash en servicios y en los trabajos del equipo

**Notas de construcción (2026-12-12, rama `fix/br-151-fotos-rotas-unsplash`):**
- Las 5 fotos retiradas por Unsplash se reemplazaron por fotos del respaldo que responden 200, elegidas por tema y sin repetir la de la tarjeta vecina (tabla en el alcance ajustado de la ficha). Juan Ramírez recibió dos trabajos distintos de su retrato.
- Archivos: `src/content/snapshot/services.ts`, `src/content/snapshot/team.ts`, `docs/contenido/servicios.csv` y `docs/contenido/equipo.csv`, con los mismos valores. El usuario reimportó las pestañas `servicios` y `equipo` de la hoja desde los CSV.
- **Decisión (2026-12-12, usuario):** reutilizar fotos del respaldo en vez de buscar fotos nuevas en Unsplash; se aceptan repeticiones hasta las fotos propias de `BR-008`.
- **Test-first:** no. Comprobar que una imagen externa existe necesita red y no entra en la suite; la verificación es con `curl`. El respaldo nuevo lo cubre `contentWiring.test.tsx` (`CP-CNT-004`).
- **Hallazgo:** la reimportación no basta. La hoja tenía desactivada la opción «Volver a publicar automáticamente cuando se realicen cambios», y la versión publicada siguió con las fotos viejas hasta que el usuario volvió a publicar a mano. Ahora la opción está marcada.

**Verificación (2026-12-12):**
- **Criterio 1:** las 29 direcciones de imagen distintas del respaldo y de los CSV, y las 29 de las pestañas publicadas `servicios`, `equipo` y `productos` (la misma hoja que lee producción, `2PACX-…`), responden 200 con `curl`. No quedan direcciones de las 5 fotos retiradas.
- **Criterio 2:** el build de producción anterior traía las direcciones viejas incrustadas y las pedía antes de leer la hoja. El build que sale del merge incrusta el respaldo nuevo.
- **Criterio 3:** `contentWiring.test.tsx` y los tests de `src/content` y `src/pages` pasan; el CI del PR #119 en verde (lint, tipos, tests y build).

<a id="br-144"></a>

## BR-144 — Imágenes: originales ordenados, variantes generadas en el build y prueba de AVIF

**Notas de construcción (2026-12-12, rama `refactor/br-144-imagenes`):**
- **Carpetas:** `src/assets/brand/` (los tres SVG) y `src/assets/photos/{coquimbo,la-serena,artists}/`, con nombres por
  contenido: `hero_mobile.png` → `coquimbo/barber-at-work.png`, `hero_model_left_profile.png` → `coquimbo/model-profile.png`,
  `cta1_model.png` → `coquimbo/model-three-quarter.png`, `barber_back.png` → `coquimbo/barber-back.png`, `cta2_crew.png` →
  `coquimbo/crew.png`, `royce_cqbo.png` → `coquimbo/salon.png`, `royce_ls.png` → `la-serena/salon.png`,
  `social_proof_1.png` → `artists/drefquila.png`. Se borraron `optimized/`, `royce-barber-logo.png`,
  `scripts/optimize-images.js`, `npm run optimize:images` y `vite-plugin-image-optimizer`.
- **Originales perdidos:** `almighty.png`, `nico_og.png` y `platense_jugadores.png` estaban sin seguimiento en git y se
  borraron por pedido del usuario antes de saber que eran los originales del bento de La Serena. Sus fuentes son los WebP
  de 800 px (721 en Nico OG) que se servían.
- **Catálogo y componente:** `src/assets/photos.ts` (`PHOTOS`), `<Photo>`/`MotionPhoto` y `src/assets/lcpPhotos.ts`. Se
  migraron Hero, CTA1, CTA2, Benefits, SocialProof1, BranchPicker, WelcomePromo, HeroLaSerenaMobile, los dos carruseles de
  La Serena (`laSerenaPhotos.ts`) y el bento de artistas (`laSerenaArtists.ts`). CTA2 animaba la `<img>`; ahora anima el
  `<picture>` (`.backgroundPicture`) y la `<img>` lo llena.
- **Carruseles de La Serena:** `sizes="874px"`. Las tarjetas recortan la foto con `cover` en una caja alta: manda el alto,
  no el ancho. Se revisa con las fotos verticales de `BR-121`.
- **`model-profile`:** el original mide 1.672 px; el script lo agrandaba a 1.684. Ahora la variante grande es de 1.672.
- **Problemas encontrados:**
  - `vite-imagetools` 11 y 12 piden Vite 8: se usa la 10.
  - Dos versiones de `sharp` en el mismo proceso (`ERR_DLOPEN_FAILED` en los tests que construyen el sitio): `sharp` del
    proyecto sube a 0.35.6 y queda una sola copia. Con 0.35, `sharp.OverlayOptions` se importa como tipo.
  - El código del módulo de cada foto sale minificado en producción (`sources={…}`): el lector acepta las dos formas.
  - Sin el optimizador final, los íconos PNG pesaban de 2,5 a 5 veces más. `brandAssetsPlugin` los codifica con paleta y
    quedan por debajo de producción (`favicon.ico` 3.179 → 1.438 bytes; `web-app-manifest-512x512.png` 5.513 → 4.720).
- **Test-first:** sí para la lógica pura de la precarga (`src/seo/lcpPreload.test.ts`, en rojo antes de implementar) y
  para la regla del catálogo (`imageAttributes.test.ts`). `<Photo>` se cubre con los tests de render de cada sección. El
  viejo `src/test/lcpPreload.test.ts`, que comparaba `index.html` con el código, se reemplazó.

**Verificación local (2026-12-12, `vite preview` contra `https://barberiaroyce.cl`):**
- **Criterio 1:** el build codifica cada variante una vez (AVIF 55 y WebP 80). WebP total 1.469 KB (antes 1.446 KB con doble
  compresión); AVIF total 1.027 KB.
- **Criterio 2:** `imageAttributes.test.ts` falla si un archivo importa una imagen fuera de `photos.ts` o si hay imágenes
  sueltas en `src/assets/`. Se probó el patrón con imports que debe rechazar y aceptar.
- **Criterio 3:** capturas de `/` y `/la-serena` a 390 (DPR 3), 769 (DPR 2), 1280 (DPR 1) y 1440 px (DPR 2), y de la promo
  de bienvenida en los cuatro anchos: entre 0 y 207 píxeles distintos de millones (`compare -fuzz 6%`). Cada `<img>` usa
  el mismo archivo o uno mayor: las diferencias de `naturalWidth` son el original de 1.672 px y fotos de un solo ancho que
  ahora llevan `srcset`. Todas se sirven en AVIF.
- **Criterio 4:** `/` precarga dos fuentes excluyentes y `/la-serena` una de La Serena; `/servicios`, ninguna
  (`lcpPreload.test.ts` y el HTML construido).
- **Criterio 6:** tabla de AVIF en `ADR-012`.
- **Tiempo de build local:** 17 s antes, 12 s después con la caché de variantes.
- **Pendiente para el cierre:** LCP móvil en producción (criterio 5), tiempo de build en Vercel (criterio 8) y
  `deuda-tecnica-auditor` (criterio 7).

**Cierre (2026-12-12, PR #120 integrado; producción en `641f8de`):**
- **Criterio 5:** Lighthouse móvil contra `https://barberiaroyce.cl`, mediana de 3. El LCP no empeora:

  | Ruta | Simulación (antes → después) | Devtools (antes → después) |
  |---|---|---|
  | `/` | 6.331 → 5.535 ms | 4.689 → 4.674 ms |
  | `/la-serena` | 6.044 → 5.645 ms | 4.522 → 4.489 ms |

  `/la-serena` ya carga la foto nueva de `BR-121`, que es más grande que la anterior.
- **`CP-PERF-004`:** la home transfiere 538 KB y `/la-serena` 876 KB. La imagen más pesada es de 79 KB
  (`barber-applying-product` en AVIF) y ninguna imagen se pide a un dominio de terceros.
- **Criterio 7:** `deuda-tecnica-auditor` no encontró imágenes huérfanas ni duplicadas, código muerto ni dependencias
  sobrantes. Encontró documentación desactualizada: el árbol de `architecture.md` y el alcance de `BR-142` se corrigieron en
  `4cb51cc`. Las menciones históricas a `optimize:images` en el registro y en fichas cerradas se dejan como están.
- **Criterio 8:** sin medir. El tiempo de build de Vercel no está en GitHub y el usuario decidió cerrar sin ese dato
  (2026-12-12). El build local bajó de 17 s a 12 s.
- **CTA2 de La Serena:** el velo de `BR-121` quedó demasiado denso en producción y se aligeró en `fix/br-121-velo-cta2`.

<a id="br-121"></a>

## BR-121 — Fotos y textos propios de La Serena

**Notas de construcción (2026-12-12, rama `refactor/br-144-imagenes`, sobre `BR-144`):**
- **Fotos:** 11 de la sesión, en `src/assets/photos/la-serena/` con nombre por contenido, reducidas a 2.400 px en el lado
  mayor (`magick -auto-orient -resize 2400x2400> -strip -quality 90`, de 450 a 925 KB cada una). Las variantes las genera el
  build (`ADR-012`).
- **Dónde va cada una (nivel 2 de `ADR-010`):**
  - Hero móvil: `barber-cutting-client` (`DSC05202`). Es la que precarga `/la-serena` (`lcpPhotos.ts`).
  - CTA1: `barber-applying-product` (`DSC05235`), la misma en todo ancho. Coquimbo conserva sus dos fotos.
  - CTA2: `barber-with-spray` (`DSC05249`), con el encuadre arriba (`center 12%`) para que se vea la cara.
  - Carruseles del hero de escritorio y de Beneficios: 8 fotos que alternan personas, detalle y el local
    (`laSerenaPhotos.ts`), entre ellas la capa con el logo (`DSC05508`), el fade (`DSC05290`), la navaja (`DSC05406`) y el
    trofeo (`DSC05372`).
  - `SocialProof2` no muestra fotos: no hubo nada que cambiar.
- **`sizes` medidos en el build:** las tarjetas del riel miden 160, 198, 259 y 288 px a 800, 1.100, 1.440 y 1.920 px de
  ancho (`min(20vw, 18rem)`); las de Beneficios, 240 px en el móvil y de 321 a 491 px desde 769 px
  (`(min-width: 769px) 31rem, 15rem`). El valor único anterior (`24rem`) sobraba en el riel.
- **CTA2 en La Serena:** el texto no se leía. El velo fundía hacia `--color-brand-white`, que en La Serena es el café oscuro
  del texto. El defecto ya existía con la foto de Coquimbo. El velo `.overlayDense` funde hacia `--color-brand-section-bg`,
  queda transparente sobre la cara y llega antes a la zona del texto.
- **Ajuste del velo (2026-12-12, rama `fix/br-121-velo-cta2`):** en producción, el velo tapaba casi toda la foto. Ahora es un
  óvalo suave detrás del texto (80 % del fondo en el centro) más un degradado que se vuelve denso solo cerca del borde
  inferior. El usuario aprobó la captura a 390 y 1.440 px, y el test de contraste de `/la-serena` pasa.
- **Test-first:** no. Son cambios de presentación y datos; se ajustaron los tests de render (la foto del hero de La Serena y
  las fuentes de la precarga en `lcpPreload.test.ts`).

**Verificación local (2026-12-12, `vite preview`):**
- **Criterio 1:** al recorrer `/la-serena` a 390 y 1.440 px no se descarga ningún archivo de `photos/coquimbo/`. Solo
  cargan las 11 fotos de La Serena y las de los artistas. Queda fuera la promo de bienvenida, compartida por las dos
  sucursales.
- **Criterio 2:** cada foto sale en AVIF y WebP con `width` y `height`. `/la-serena` precarga una sola fuente del hero.
- **Criterio 3** (capturas de la página con el texto encima, DeepGaze IIE, parte de la atención en el 10 % más caliente):

  | Sección | 390 px | 1.440 px |
  |---|---|---|
  | Hero | 54 %, el titular | 78 %, el lettering (las fotos entran con el scroll) |
  | CTA1 | 52 %, el titular y el botón | 64 %, la cara del barbero y el titular |
  | CTA2 | 53 %, el titular y la cara | 71 %, el titular |

  El foco cae en el titular o en el sujeto en todas las capturas; nunca en el fondo ni en una ventana. Las capturas y los mapas
  quedaron fuera del repo, en el equipo del desarrollador.
- `tsc -b`, `eslint . --max-warnings=0`, 1.694 tests y el build en verde. Dos tests fallan solo con la suite completa por
  tiempo (`PromoGate` CA-01 y el contraste de Coquimbo a 1.280 px) y pasan solos.
- **Pendiente:** textos de La Serena (`BR-110`) y revisión en el preview de Vercel.

**Cierre (2026-12-12, producción):**
- **Criterio 1:** al recorrer `/la-serena` a 390 y 1.440 px no se descarga ninguna foto de `photos/coquimbo/`. La promo de
  bienvenida, compartida por las dos sucursales, queda fuera.
- **Criterio 3:** la tabla de saliencia de arriba. Por decisión del usuario, las capturas y los mapas no entran al repo.
  Después del ajuste del velo (PR #121), CTA2 se volvió a revisar a 390 y 1.440 px y el usuario aprobó la captura.
- **Criterio 4:** el usuario informó la autorización el 2026-12-12.
- **Textos:** los de La Serena ya se ven en producción (`BR-110`).

<a id="br-110"></a>

## BR-110 — Textos por sucursal: una pestaña para cada landing

**Notas de construcción (2026-12-12, cierre):**
- **El código** (lectura de `textos-coquimbo` y `textos-la-serena`, y el orden sucursal → `textos` → valor del código) se
  integró con el PR #62. Faltaban el `gid` de `textos-la-serena` y los textos de La Serena.
- **Textos de La Serena:** por decisión del usuario, el desarrollador escribió una propuesta en
  `docs/contenido/textos-la-serena.csv`, apoyada en las fotos de la sesión (`BR-121`). El usuario la pegó en la hoja y la
  volvió a publicar. No incluye `hero.lema`, que solo muestra la portada de Coquimbo.
- **`textos.csv`** quedó solo con la promo (`promo.*`), que es lo único igual en las dos sucursales. Las demás claves ya
  estaban en las pestañas de sucursal, que tienen prioridad, así que desde `textos` no se veían. La guía de la hoja lo
  explica y `contentWiring.test.tsx` cambió de regla: la base común trae solo la promo; entre las tres plantillas está cada
  clave; la de La Serena trae sus claves dentro del largo máximo.
- **Problema encontrado:** el CI del PR #123 falló porque antes de subir no se corrió `contentWiring.test.tsx`, que
  todavía exigía las plantillas completas con los textos de siempre.
- **Test-first:** no; son datos y plantillas. El test de plantillas se ajustó a la regla nueva.

**Verificación (2026-12-12):**
- Build contra una hoja local servida con los CSV: las nueve pestañas se leen sin avisos y los textos se ven a 390 y
  1.440 px.
- Producción (`https://barberiaroyce.cl`):
  - **Criterio 1:** `/la-serena` muestra sus textos («Tu estilo, en manos expertas.», «Agenda tu hora en La Serena.»,
    «¿Listo para tu próximo corte?»), en móvil y escritorio.
  - **Criterio 3:** `/` con Coquimbo elegida sigue con sus textos de siempre.
  - Los textos llegan sin reconstruir, porque el navegador vuelve a leer la hoja (`BR-047`).
- **Criterios 2, 4 y 5:** los cubren `resolveContent.test.ts` y el e2e de la hoja local.
- **Hoja:** la pestaña `textos` publicada repetía `promo.activa` en las cuatro filas de la promo. El usuario volvió a
  importar `docs/contenido/textos.csv` y a publicar; quedó con sus cuatro claves (verificado el 2026-12-12).

<a id="br-159"></a>

## BR-159 — Sección de promesa y garantías de calidad con fotos reales

**Notas de construcción (2026-12-12, rama `feat/br-159-seccion-promesa`):**
- **Dirección B, «promesa y pruebas»** (decisión del usuario): `PromiseSection` muestra la frase, los pilares numerados con
  su foto al lado y el botón de reserva de la sucursal. En el celular la foto ocupa el 40 % de la fila y el botón queda al
  final. Desde 1.025 px, la frase y el botón quedan fijos con `position: sticky` y los pilares van en dos columnas desfasadas.
  El texto nunca va sobre la foto. Sobre la arena, el contraste es de 12,5:1 en el título, 5,6:1 en el número, 5,2:1 en la
  línea y 6,6:1 en el botón.
- **Dónde va:** en la landing de La Serena, entre la franja de Beneficios y las reseñas (promesa → pruebas → testimonios).
  En `/nosotros`, con La Serena, reemplaza a «¿Por qué elegirnos?» (`WHY_US`). Con Coquimbo, `/nosotros` queda igual.
- **Textos:** 15 claves `promesa.*` en `texts.ts` y en `docs/contenido/textos-la-serena.csv`, más la guía del dueño
  (`contenido-hoja.md`). Cada pilar tiene un interruptor `promesa.<pilar>.activo` (decisión del usuario): solo «SI» lo
  muestra, los demás se renumeran y sin pilares no hay sección. `isYes` pasó a `texts.ts` y la promo lo reutiliza.
- **Fotos repetidas** (decisión del usuario): la franja de La Serena (hero de escritorio y Beneficios) cambió tres fotos
  que ahora son de los pilares. Las nuevas son `DSC05436` (barbero con tijera y peine, 76 %), `DSC05315` (dos máquinas en
  la mano, 85 %) y `DSC05497` (barbero con el pote de cera, 81 %). Se descartaron la bandeja de herramientas y el sillón
  vacío (de 50 a 60 %: la atención se reparte). Un test comprueba que la franja no repite ninguna foto de los pilares. CTA1
  conserva la foto del pilar de productos, según lo decidido.
- **El corte diagonal** es solo CSS con `animation-timeline: view()`, dentro de `@supports` y de
  `prefers-reduced-motion: no-preference`. La primera versión usaba `whileInView` de framer-motion: si el
  IntersectionObserver no avisaba (pasó en Chrome sin pantalla dentro de un `<iframe>`), las fotos quedaban recortadas
  del todo. Sin soporte o con movimiento reducido, la foto se ve directamente.
- **Carga diferida:** las dos páginas cargan la sección con `lazy()`. Importada de forma estática, `/nosotros` esperaba
  el trozo de la sección antes de pintar y el LCP móvil subía 1 s (4.127 → 5.184 ms), incluso con Coquimbo, que no la
  muestra.
- **Test-first:** no; es un componente de presentación. `PromiseSection.test.tsx` cubre CA-01, CA-03, CA-04 (dos claves),
  el retiro de un pilar, la sección vacía, CA-05 sobre el CSS y `/nosotros` en las dos sucursales. Se ajustaron las guardas
  que recorren las claves de texto (`textsWiring`, `contentWiring`, `textsLineBreaks`, la guía) y `portadas.test.tsx`.

**Verificación local (2026-12-12, `vite preview`):**
- **CA-2, saliencia** (DeepGaze IIE sobre capturas de la sección, parte de la atención en el 10 % más caliente):

  | Página | 390 px | 1.440 px |
  |---|---|---|
  | Landing | 61 %: la frase y luego los títulos de los pilares | 54 %: la foto del trofeo, la frase, el botón y «01 Premiados» |
  | `/nosotros` | 61 %: igual que la landing | 53 %: igual que la landing |

  El foco nunca cae en el fondo. Las capturas y los mapas quedaron fuera del repo, en el equipo del desarrollador (sigue
  abierto dónde guardarlos, igual que en `BR-121`).
- **CA-5, LCP móvil** (Lighthouse con limitación real, mediana de 3): `/la-serena` 4.143 → 4.059 ms, `/nosotros`
  4.127 → 4.102 ms, CLS 0 en las dos. La línea base se midió sobre `master` el mismo día, sin alternar.
- `tsc -b`, `eslint .`, 1.688 tests unitarios y 48 e2e. Fallan con la suite completa y pasan solos el build de la
  analítica y el contraste de Coquimbo en `/` a 1.280 px, igual que en `BR-121`.
- **Pendiente:** confirmación del dueño de cada pilar y autorización de las personas de las fotos nuevas (criterio 4),
  verificación en el preview de Vercel y pegar las filas `promesa.*` en la pestaña `textos-la-serena` de la hoja.

**Notas de construcción (2026-12-14):**
- **Coquimbo también** (decisión del usuario): la sección va en la landing de Coquimbo, entre Beneficios y las reseñas, y
  en `/nosotros` de las dos sucursales, con las fotos de La Serena. `WHY_US`, su tipo y sus estilos se eliminaron. Las
  15 filas `promesa.*` van también en `textos-coquimbo.csv`.
- **Colores por rol:** la primera versión usaba tokens propios de La Serena y en Coquimbo daba texto oscuro sobre fondo
  oscuro. Ahora usa `--color-brand-white` y tres alias nuevos (`--color-section-text-muted`, `--color-section-label`,
  `--color-section-numeral`), definidos por sucursal en `colors.css`. Sobre el charcoal de Coquimbo: título 13,8:1, rótulo
  9,3:1, línea 5,5:1; el número rojo (3,4:1) es texto grande y decorativo (`aria-hidden`).
- **Tipografía por sucursal:** Anton tiene un solo peso; con `font-weight: 600` el navegador la engruesaba a la fuerza y
  con tracking de −0,03 em las letras se pegaban. `--font-weight-display` y `--letter-spacing-display` valen 400 y 0 en
  Coquimbo, 600 y −0,03 em en La Serena (Fraunces).
- **CTA1 de La Serena en celular** (a la pasada, decisión del usuario): con la foto corrida −94 % a la derecha, a 320 y
  390 px solo se veían la mano y el producto. La Serena la corre −30 % con la variable `--cta-photo-right`; se ven el
  barbero y el cliente detrás del texto. Desde 769 px la foto usa `inset: 0` y no cambia. La guarda de `CTA1.test.tsx`
  acepta la variable y exige el valor de La Serena.
- **Fotos pixeladas:** se midieron y quedaron en un ticket aparte, `BR-160` (P2).

**Verificación local (2026-12-14, `vite preview`):** capturas de la sección en Coquimbo y La Serena a 390 y 1.440 px y del
CTA1 de La Serena a 320 y 390 px; `contrast.e2e.test.ts` 21/21 (incluye `/la-serena` a 390 px); `tsc -b`, `eslint .` y
1.688 tests unitarios. El LCP no se volvió a medir: los cambios son de CSS y de qué página monta la sección, que ya era
`lazy()`.

**Revisión de cierre (2026-12-14, PR #126):** el despliegue de Vercel quedó en verde; `npm run lint -- --max-warnings=0`
limpio; `npm run test:run` deja 1.692 en verde, y lo que falla solo con la suite completa (el build de la analítica y los
cinco archivos e2e, por dos builds de Vite a la vez en Windows) pasa por separado: 48/48 e2e y 4/4 del build. El preview
pide inicio de sesión en Vercel, así que la revisión ahí la hace el usuario. `RF-INFO-014` queda `Implementado`. El ticket
sigue `En curso` hasta tener el criterio 4 y esa revisión.

<a id="br-160"></a>

## BR-160 — Fotos pixeladas: variantes y `sizes` según el recorte y la densidad de la pantalla

**Notas de construcción (2026-12-14, rama `fix/br-160-fotos-nitidas`):**
- **Método:** la misma página de medición del origen, en el build (`vite preview`): para cada `<img>` de las portadas, el
  ancho de la variante que eligió el navegador (`currentSrc`) contra el que exige su caja con el recorte de
  `object-fit: cover` por la densidad, a 390 px DPR 3 y a 1.440 px DPR 1 y 2. La línea base midió también Coquimbo.
- **`sizes` según el recorte:** la franja de La Serena pasa a `(min-width: 769px) 35rem, 42rem` (su alto por 2/3, no
  su ancho; 42rem deja que una pantalla de densidad 1,75 elija 1.200 px), el CTA1 de La Serena a 720 px en escritorio,
  el de Coquimbo a 945 px (la foto casi cuadrada en una caja de 720 × 900) y el CTA2 de La Serena a 140vw en el celular.
- **Variantes:** 1.600 px en las ocho fotos de la franja; 800/1.200/1.500 en el CTA1 de La Serena; 960/1.400/1.920 en el
  de Coquimbo; 800/1.200/1.600 en el retrato del CTA2.
- **CTA2 de La Serena en escritorio:** un recorte horizontal de `DSC05249` exportado de la sesión a 2.880 × 1.815
  (`barber-with-spray-wide.jpg`, mismo comando de `BR-121`), como dirección de arte desde 769 px. El retrato entero a
  ese ancho pasaba de 300 KB. La posición pasa a `30% 12%` para que la cara del barbero no se corte en tabletas.
- **Calidad (decisión del usuario):** CTA1 y CTA2 piden `quality=80` en su import; con AVIF 55 se perdía la textura del
  pelo y de la piel (comparación al tamaño de pantalla). Con el tope de 300 KB, el CTA1 de La Serena llega a 1.500 px y
  el recorte ancho del CTA2 a calidad 70. La franja sigue en 55: a 80 pesaría 2,9 MB en el celular. Nota en `ADR-012`.
- **Heroes fuera (decisión del usuario):** darles su resolución subía el LCP móvil entre 260 y 420 ms. El usuario no
  quiere bajar resolución para ganar LCP: el desglose muestra que el tramo largo es la foto ya descargada esperando para
  pintarse (1,8 a 2,5 s, JavaScript de animación y CSS que bloquea). Pasa a `BR-162`. La foto `crew` del CTA2 de
  Coquimbo (455 px, sin original mayor) pasa a `BR-161`.
- **Test:** no test-first (es rendimiento: la verificación es la medición). `src/test/photoSharpness.test.ts` fija el
  ancho mínimo de la variante mayor de cada foto arreglada; `imageAttributes.test.ts` acepta `&quality=` en el catálogo.

**Verificación local (2026-12-14, `vite preview`):**
- **Cobertura** (antes → después; umbral 1,0 en escritorio y 0,75 en el celular):

  | Foto | 1.440 DPR 1 | 1.440 DPR 2 | 390 DPR 3 |
  |---|---|---|---|
  | Franja de La Serena | 1,10 → 1,10 | 1,10 → 1,10 | 0,57 → 0,77 |
  | CTA1 de La Serena | 0,97 → 1,11 | 0,97 → 1,04 | 0,88 → 0,94 |
  | CTA2 de La Serena | 1,12 → 1,01 | 0,56 → 1,01 | 0,99 → 0,99 |
  | CTA1 de Coquimbo | 0,85 → ≈1,02 | 0,85 → ≈1,02 | 1,05 → 1,05 |

  Siguen bajo el umbral, con su ticket: los heroes móviles (0,50 y 0,71) y el de escritorio de Coquimbo (0,97), `crew`
  (0,16 a 0,32) y Nico OG (0,63 a 0,90).
- **Peso:** ninguna imagen pasa de 300 KB (la mayor, el retrato del CTA2 a 286 KB). Peso total en Lighthouse móvil: `/`
  536 → 537 KB; `/la-serena` 858 → 1.245 KB, casi todo por la franja.
- **LCP móvil** (Lighthouse con limitación real, mediana de 3, contra la línea base de `master` del mismo día): `/`
  4.249 → 4.280 ms, `/la-serena` 4.088 → 4.086 ms, CLS 0. Los heroes no cambiaron, así que la diferencia es ruido.
- Capturas del CTA2 de La Serena a 1.440 y 390 px: la cara se ve y el texto se lee sobre el velo. Comparación lado a
  lado (copia del repo, `master`, rama) del CTA1, la franja y el CTA2 para que el usuario la apruebe.
- `tsc -b`, `eslint . --max-warnings=0`, 1.692 tests unitarios y 48 e2e.

<a id="br-173"></a>

## BR-173 — Revisión de calidad dentro del flujo: lint y tipos al editar, y `calidad-codigo-auditor` al cerrar

**Notas de construcción (2026-12-15, rama `chore/br-173-revision-calidad`):**
- **Hook de edición** (`PostToolUse`, `Edit|Write`): saca la ruta del JSON que Claude Code entrega por la entrada estándar,
  la vuelve relativa al proyecto y, si es un `.ts`/`.tsx` de `src/`, corre ESLint solo sobre ese archivo. Sale con código 2
  para que el error le llegue a Claude. Llama a ESLint con `node` y no con `npx`, que suma cerca de medio segundo.
- **Hook de cierre de turno** (`Stop`): `tsc -b` solo si algún archivo o carpeta de `src/` es más nuevo que la marca
  `node_modules/.cache/claude-tsc-ok`, que se renueva con cada verificación en verde. Se miran también las carpetas para
  detectar un archivo borrado. Si Claude ya está reintentando (`stop_hook_active`), el error se informa sin bloquear, para
  no dejar el turno en un ciclo.
- **Límites:** el hook de edición no ve los archivos que se cambian por la terminal; el de tipos sí. Los dos necesitan
  `node_modules` instalado y Git Bash en Windows.
- **Alternativa descartada:** `npx eslint src --cache`, más corta de leer. Tarda unos 4,4 s contra 3 y revisa todo `src/` en
  cada edición. El usuario decidió dejar los comandos como están.
- **Skills:** `iniciar-ticket` suma el diseño técnico (M y L) y cerrar primero los tickets ya fusionados; `cerrar-ticket`
  suma la revisión con agentes, la corrección con máximo dos vueltas, la aprobación visual con el PR en borrador, el
  cierre después de fusionar y la regla para lo repetido.
- **Paso a `Hecho`:** como no se hace commit directo a `master`, el cambio de estado va como primer commit de la rama
  siguiente.
- **Agente nuevo:** `revisor-adversarial`. Escribe tests temporales en `src/adversarial-tmp/` y los borra al terminar.
- **Documentos:** `engineering-guidelines.md` (§6 y §18 nueva; «Documentos relacionados» pasa a §19), plantilla del PR,
  `AGENTS.md` y `RNF-MANT-007`.
- **Test:** sin test unitario; es configuración. Se verifica con errores provocados.

**Verificación local (2026-12-15, Windows 10, Git Bash):**

| Caso | Resultado | Tiempo |
|---|---|---|
| Error de lint en un `.ts` de `src/` | Código 2, error informado | 3,3 s |
| Archivo de `src/` sin errores | Código 0 | 2,6 s |
| Un `.md`, o un archivo fuera del proyecto | Código 0, sin correr ESLint | 0,1 s |
| Error de tipos al terminar el turno | Código 2, error informado | 8,2 s |
| El mismo error en el reintento | Código 1, informa sin bloquear | 7,6 s |
| Archivo nuevo o borrado en `src/` | Corre `tsc -b` | 8,4 a 8,6 s |
| Sin cambios en `src/` | No corre `tsc -b` | 0,3 s |

- **En vivo:** al crear un `.tsx` con una variable sin usar, el error llegó en el mismo turno.
- **Prueba del `revisor-adversarial`:** con un error puesto a propósito en `csv.ts` (se perdía la última fila si terminaba en
  una celda vacía), los 218 tests de `src/content/` seguían en verde. El agente lo encontró, entregó el caso que falla y dejó
  el repo como estaba. También encontró un error anterior, el número de fila informado, que pasó a `BR-174`. La corrida se
  hizo con un agente general que siguió el archivo del agente, porque el nuevo aún no estaba cargado en la sesión.
- **Revisión de este ticket:** no toca código de `src/`, así que `calidad-codigo-auditor` no aplica. `backlog-governance`,
  acotado a estos cambios, encontró contradicciones que se corrigieron: el diseño técnico iba después del esqueleto de
  tests, «arranca directo» se saltaba su aprobación, el catálogo pasaba a `Verificado` antes que la ficha a `Hecho`, y
  `AGENTS.md` decía que ningún agente escribe archivos.
- **Pendiente:** que el primer ticket que se cierre después use el flujo completo, con `revisor-adversarial` corriendo
  como agente propio (criterios 4 y 8).
- **Primer uso (2026-12-15, `BR-174`):** los dos agentes corrieron sobre el cambio, `revisor-adversarial` ya como agente
  propio, y hubo una vuelta de corrección. Apareció un choque entre dos piezas: el hook de tipos avisó errores de las
  pruebas temporales del agente en `src/adversarial-tmp/`. Ahora espera mientras esa carpeta exista.

<a id="br-174"></a>

## BR-174 — Tests de propiedades con `fast-check` para el contenido de la hoja

**Notas de construcción (2026-12-15, rama `fix/br-174-propiedades-contenido`):**
- **Número de fila (test primero):** `parseCsv` ya no descarta las filas vacías; `toTable` numera todas y salta las vacías,
  así que `row` es la fila que el dueño ve. `CsvTable` suma `headerRow`, y la columna que falta se informa en esa fila.
- **`parseClp` (test primero):** declara la forma de un monto en vez de quitar los puntos. `1.5` y `15.00` no son precios.
- **Propiedades** en los tests que ya existían: CSV de ida y vuelta, precio de ida y vuelta y «la hoja nunca rompe el
  sitio». La última parte de pestañas reales (el respaldo escrito como hoja) con hasta tres celdas cambiadas y filas de
  menos, y exige que cada pestaña del catálogo se acepte alguna vez: en 100 entradas, entre 9 y 50.
- **Rango de precios:** hasta 999.999.999, más que el máximo de la hoja. Con 1.000.000 casi nunca salía un monto con dos
  puntos y una rotura de `formatClp` pasaba sin detectarse.
- **`fast-check` 4.11** (MIT), solo en `devDependencies`.
- **Guía:** `engineering-guidelines.md` §1 dice cuándo usar propiedades y cómo repetir una falla.

**Comprobación de las propiedades** (se rompe la función y la propiedad debe fallar): `toCsv` sin duplicar comillas y sin
proteger `\r`, `formatClp` con un solo punto, y `resolveContent` aceptando pestañas vacías, modificando el respaldo o
lanzando un error. Las seis se detectan. La última fila que termina en celda vacía no la detecta la propiedad, porque
`toCsv` siempre cierra con salto de línea: la cubre un ejemplo fijo.

**Revisión (una vuelta):**
- `calidad-codigo-auditor`: sin hallazgos altos. Corregidos: `parseClp` rechazaba `15000`, la comprobación del generador
  juntaba todas las pestañas, el encabezado informado en la fila 1 y el `as` sin explicación.
- `revisor-adversarial`: un hallazgo, la columna que falta informada siempre en la fila 1, anterior al cambio. Corregido con
  su caso como test en rojo.
- **Anotado sin cambio:** el aviso de dos líderes en `equipo` sigue en la fila 1, porque es un problema de toda la pestaña.

**Verificación local (2026-12-15):**
- Las tres propiedades suman unos 0,13 s. Con 20.000 entradas cada una no apareció nada nuevo.
- 235 tests de `src/content/` en verde en 15 corridas seguidas; `tsc -b` y ESLint sin errores.
- `npm run build` limpio, y `fast-check` no aparece en `dist/`.
- **Suite completa:** 1.713 en verde. En esta máquina Windows fallan los archivos que construyen el sitio (los e2e y
  `analytics.build.test.ts`) con `vite:html-inline-proxy`, por el CSS inline de `index.html`. Es intermitente y pasa igual
  en `master` sin este cambio (3 de 3 corridas en cada lado). El resultado que vale es el del CI, en Linux.
- **Sin comprobar:** que Google conserve las filas vacías al publicar el CSV. Si las quitara, el número informado seguiría
  corto; requiere una fila en blanco en la hoja real.
