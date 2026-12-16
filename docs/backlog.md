# Backlog — barber-royce

Fecha: 2026-10-12
Estado: activo. Fuente oficial de planificación técnica.

## 1. Objetivo del backlog

Llevar el sitio a producción en Vercel con datos del negocio correctos,
sin bloqueantes de despliegue, y dejar el código ordenado para mantenerlo:
un solo sistema de estilos, animaciones que no castigan el rendimiento,
errores contenidos y verificación automática en cada PR.

El **para qué** de cada ticket está en
[`historias-usuario.md`](./historias-usuario.md); el **qué verificable**,
en [`rf-rnf-catalogo.md`](./rf-rnf-catalogo.md). Aquí está el **cómo** y
el orden.

## 2. Convenciones y priorización

- **ID:** `BR-NNN`, correlativo. Nunca se reutiliza ni se renumera. Un
  ticket descartado se tacha y queda con `Estado: Descartado` o
  `Absorbido (por BR-XXX)`.
- **Prioridad:**
  - `P0`: bloquea el despliegue a producción.
  - `P1`: no bloquea, pero debe estar antes o justo después del primer
    despliegue (rendimiento, robustez, CI).
  - `P2`: mejora de mantenibilidad o calidad.
  - `P3`: deseable, diferible.
- **Esfuerzo:** `XS` (< 1 h) · `S` (1–4 h) · `M` (4 h – 1 día) · `L`
  (> 1 día; se parte si se puede).
- **Estado:** `Propuesta` · `Bloqueada (motivo)` · `En curso` ·
  `Hecho (AAAA-MM-DD, rama → master)` · `Descartado` · `Absorbido`.
- **Rama:** `tipo/br-nnn-descripcion-corta`.

### Plantilla de ficha

```markdown
### BR-NNN — <Título descriptivo>

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-XXX
- Estado: Propuesta
- Historia de usuario: HU-MOD-NNN (CA-01, CA-02)   ← o "no aplica — <motivo>"
- RF/RNF: `RF-MOD-NNN`, `RNF-CAT-NNN`              ← o "no aplica — <motivo>"

**Origen (AAAA-MM-DD):** <qué disparó el ticket>

Alcance:
1. ...

Criterios de aceptación:
1. <verificable> (HU-XXX CA-0N).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-nnn).
```

Un bug agrega **Causa:** y **Arreglo:**. Un cambio de alcance se agrega
fechado: `> **Alcance ajustado (AAAA-MM-DD, decisión del usuario):** …`.

## 3. Backlog por épicas

### Épica A — Proceso y organización

#### BR-001 — Ordenar la documentación y el proceso de trabajo

- Prioridad: P1 · Esfuerzo: M · Depende de: —
- Estado: Hecho (2026-10-12, rama `docs/br-001-organizacion-proceso` → master, PR #3)
- Historia de usuario: no aplica — proceso interno, sin superficie de usuario.
- RF/RNF: no aplica — proceso interno.

**Origen (2026-10-12):** antes del despliegue, la documentación estaba
dispersa en 8 Markdown y 3 `.tsx` en la raíz (~6.800 líneas), sin
`CLAUDE.md`, sin historias de usuario ni requisitos formales.

Alcance:
1. `docs/` con `engineering-guidelines.md`, `architecture.md` (ADRs),
   `backlog.md`, `registro-construccion.md`, `historias-usuario.md`,
   `casos-uso.md` y `rf-rnf-catalogo.md`.
2. Documentos anteriores movidos a `docs/archivo/` con un índice; el
   backlog anterior migrado (§8).
3. `CLAUDE.md`, `AGENTS.md`, `.claude/skills/` y `.claude/agents/`.
4. `.github/pull_request_template.md` con el checklist de la DoD.
5. ESLint ignora `docs/` (las guías `.tsx` archivadas no son código de la
   app).

Criterios de aceptación:
1. Ningún documento de planificación queda suelto en la raíz salvo
   `README.md`, `CLAUDE.md` y `AGENTS.md`.
2. Todo ticket de este backlog cita su HU y su RF/RNF, o dice por qué no
   aplica.
3. Cada skill y agente de `.claude/` aparece en `AGENTS.md`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-001).

#### BR-032 — Actualizar el README

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-001
- Estado: En curso (rama `docs/br-032-readme`; README reescrito; falta que alguien lo siga desde cero)
- Historia de usuario: HU-OPS-001 (CA-02)
- RF/RNF: no aplica — documentación.

**Origen (2026-10-12):** el README dice puerto 5173 (es 8888), "CSS Modules
/ Tailwind (TBD)", variables de entorno que nadie usa, `react-snap` que no
está instalado y dos URLs de GitHub distintas.

Alcance:
1. Stack real, comandos, estructura resumida y enlaces a `docs/` y
   `CLAUDE.md`.
2. Sección de despliegue (Vercel, previews, rollback).

Criterios de aceptación:
1. Siguiendo solo el README, alguien levanta el sitio en local y sabe cómo
   se despliega.

#### BR-102 — Poner al día `architecture.md` y `engineering-guidelines.md` con lo que ya existe

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — documentación interna, sin superficie de usuario.
- RF/RNF: no aplica — documentación.

**Origen (2026-11-21):** una auditoría del repo (agentes `arquitecto-cv` y
`practicas-cv`) encontró pasajes de la documentación que describen un
estado anterior del código:

- `docs/architecture.md:394-395` (§10): la analítica y el contenido desde
  la hoja figuran como "Planificada, por confirmar", pero están
  implementados y con tests (`src/analytics/`, `src/content/`,
  `vite-plugins/siteContentPlugin.ts`).
- `docs/architecture.md:236-237` y `273-274`: ADR-007 y ADR-008 siguen
  "decididos por defecto con el usuario ausente; por confirmar". ADR-008
  ya tuvo una enmienda decidida por el usuario (BR-047), pero el
  encabezado no lo refleja.
- `docs/architecture.md:223` (ADR-005): el disparador "la primera llamada
  de red propia" ya se cumplió con la lectura de la hoja desde el
  navegador (BR-047, `src/content/sheetSource.ts`) y el ADR no se revisó.
- `docs/architecture.md` §11 ("Dónde ir para…"): manda a cambiar teléfono
  y horarios en `src/config/constants.ts` y el catálogo en `src/data/`,
  cuando desde BR-048 se editan en la hoja y se leen con
  `useSiteContent()`.
- `docs/engineering-guidelines.md:220` (§12): dice que "no hay
  analítica en producción".
- `docs/engineering-guidelines.md:243` (§13): da por existentes Prettier y
  `.editorconfig`, que no están en el repo (`BR-028` sigue en
  `Propuesta`).

La dependencia fantasma `@radix-ui/react-progress`, que salió en la misma
auditoría, ya está en el alcance 2 de `BR-025` y no entra aquí.

Alcance:
1. §10 de `architecture.md`: el estado de cada fila coincide con el de sus
   tickets en el tablero (§6).
2. §11 de `architecture.md`: cada destino es el lugar donde hoy se hace ese
   cambio (hoja de Google, `src/config/`, `src/data/locationsData.ts`),
   según la regla 4 de `CLAUDE.md`.
3. Encabezados de ADR-007 y ADR-008: se le pregunta al usuario si confirma
   cada decisión y se registra su respuesta con fecha. No se marca como
   confirmada sin esa respuesta (regla 10 de `CLAUDE.md`).
4. ADR-005: se revisa con el usuario si la lectura de la hoja justifica
   cambiar algo. El resultado (se mantiene, con su porqué, o un ticket
   nuevo) queda registrado en el ADR con fecha.
5. `engineering-guidelines.md` §12 y §13: describen lo que existe hoy.
   Prettier y `.editorconfig` aparecen como pendientes de `BR-028`.

Criterios de aceptación:
1. Ninguna fila de §10 de `architecture.md` contradice el estado de su
   ticket en §6 del backlog.
2. Cada ruta que nombra §11 de `architecture.md` existe y es donde se hace
   el cambio que describe.
3. ADR-005, ADR-007 y ADR-008 tienen una línea con fecha que dice qué se
   decidió en la revisión y quién lo decidió.
4. `engineering-guidelines.md` no da por existente ninguna herramienta ni
   archivo que no esté en el repo.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-102).

#### BR-158 — Tablero en GitHub Projects sincronizado por las skills del backlog

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — proceso de trabajo, sin superficie de usuario.
- RF/RNF: no aplica — proceso.

**Origen (2026-12-12):** el usuario quiere ver y manejar el backlog desde
una interfaz visual. Decisión del usuario (2026-12-12): **GitHub
Projects**, manejado con `gh`, como **vista** del backlog.
`docs/backlog.md` sigue siendo la fuente oficial. Las skills que hoy
escriben el backlog también actualizan el tablero, para que no se
desincronice.

Alcance:
1. Proyecto de GitHub (Projects v2) en la cuenta dueña de
   `Ragnarsss/Barberia-Royce`, vinculado al repo, con los campos `Estado`
   (Propuesta, Bloqueada, En curso, Hecho), `Prioridad` (P0–P3),
   `Esfuerzo` (XS–L) y `Épica` (A–M), y las vistas Tablero (por Estado) y
   Tabla (por Prioridad). Una etiqueta por épica en el repo.
2. Un issue por ticket, titulado `BR-NNN — <título>`, con el enlace a su
   ficha en `docs/backlog.md`. La ficha guarda el enlace al issue en una
   línea `- Issue: #N`.
3. `nuevo-ticket` y `analisis-requerimientos`: después de escribir la
   ficha, crean el issue, lo agregan al proyecto con sus campos y anotan
   `- Issue: #N` en la ficha.
4. `iniciar-ticket`: pasa el ítem a `En curso` y comenta la rama en el
   issue.
5. `cerrar-ticket`: el PR lleva `Closes #N` y el ítem pasa a `Hecho` solo
   cuando se cumple la DoD. Un ticket `Descartado` o `Absorbido` cierra
   su issue como *not planned*.
6. `backlog-governance`: un chequeo nuevo compara el estado, la prioridad
   y el esfuerzo de cada ficha con su ítem del tablero, y reporta los
   tickets sin issue y los issues sin ficha. El agente sigue siendo de
   solo lectura.
7. Degradación: si `gh` no está autenticado, le falta el permiso
   `project` o no hay red, la skill avisa en una línea, sigue solo con
   `docs/backlog.md` y deja el ticket listado como pendiente de
   sincronizar.
8. Migración inicial: los tickets abiertos (todo lo que no está `Hecho`,
   `Descartado` ni `Absorbido`) se crean como issues con sus campos. Los
   cerrados se quedan solo en el backlog.
9. Las §2 y §7 del backlog, `AGENTS.md` y `engineering-guidelines.md`
   explican el rol del tablero: es una vista y no reemplaza a la ficha.

Criterios de aceptación:
1. Cada ticket abierto de la §6 tiene un issue en el proyecto con el mismo
   Estado, Prioridad, Esfuerzo y Épica.
2. Al crear un ticket de prueba con `nuevo-ticket`, el issue aparece en el
   tablero con sus campos y la ficha queda con `- Issue: #N`.
3. Con `iniciar-ticket` el ítem pasa a `En curso`, y con `cerrar-ticket` a
   `Hecho` cuando se fusiona el PR.
4. Con `gh` sin autenticar, las tres skills terminan su trabajo sobre
   `docs/backlog.md` y avisan que el tablero quedó sin sincronizar.
5. `backlog-governance` detecta una diferencia introducida a propósito
   entre una ficha y su ítem (por ejemplo, la prioridad).
6. Ningún token queda en el repo: `gh` usa su propia autenticación
   (regla 9 de `CLAUDE.md`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-158).

#### BR-165 — Revisión de estados del backlog: tickets En curso o Bloqueada sin avance

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — proceso.
- RF/RNF: no aplica — higiene del backlog (§7, regla de gobernanza).

**Origen (2026-12-14):** auditoría de deuda técnica. Varios tickets llevan meses en `En curso` o `Bloqueada` y sus
dependencias ya están Hechas, o lo que los bloqueaba pudo haberse resuelto en otro ticket:
- `BR-005` y `BR-008` (P0): bloqueados por datos y fotos del dueño desde octubre. Parte de los datos reales pudo
  llegar con `BR-066`, y parte de las fotos con el lote de fotos propias de `BR-159` y `BR-160`.
- `BR-006` (P0): «En curso (parte sin dueño)».
- `BR-011`, `BR-035` y `BR-016` (P1): `En curso` desde octubre.
- `BR-038`, `BR-044`, `BR-098`, `BR-099` y `BR-100`: `En curso` con sus dependencias Hechas.

Con estados viejos el tablero no dice qué falta para desplegar, y un P0 que ya no bloquea nada confunde el orden de
trabajo de la §6.

> **Alcance ajustado (2026-12-15, auditoría de gobierno del backlog):** se suman a la lista:
> - `En curso` sin avance claro: `BR-032` (README, falta que alguien lo siga desde cero), `BR-112` (sin rama ni fecha,
>   y `BR-113`, que depende de él, está Hecho), `BR-114` (las fotos del dueño ya llegaron con `BR-121`, y siete tickets
>   Hechos dependen de él), `BR-115` (esperaba a `BR-113`, ya Hecho) y `BR-117` (dice «falta que la veas», sin fecha).
> - `En curso` en observación: `BR-142`, a la espera del permiso del dueño desde el 2026-12-10.
> - `Bloqueada` sin fecha: `BR-051`, `BR-052`, `BR-101` (además escrito «Bloqueado»), `BR-120` y `BR-161`.
> - Dependencias contradictorias: `BR-022` depende de `BR-021` aunque su ficha dice que no hace falta, y `BR-012`
>   (Hecho) depende de `BR-011` (En curso).
> - Decisiones del usuario sin fecha: `BR-120`, `BR-106`, `HU-RES-003` y `BR-085` (resuelta en `BR-086`, pero el texto
>   sigue abierto).

Alcance:
1. Para cada ticket de la lista, revisar con `git log` y el registro de construcción qué se hizo y qué falta.
2. Proponer al usuario, ticket por ticket, uno de estos destinos: `Hecho` (si cumple la DoD), `Propuesta` con un
   alcance ajustado a lo que falta, `Bloqueada` con el motivo concreto y actualizado, `Absorbido` o `Descartado`.
3. Aplicar en la ficha y en el tablero lo que el usuario decida, con fecha (regla 10 de `CLAUDE.md`).
4. Correr el agente `backlog-governance` al terminar.

Criterios de aceptación:
1. Ningún ticket queda `En curso` sin una rama o un PR abierto que lo respalde.
2. Cada `Bloqueada` dice qué falta y de quién depende, con fecha.
3. El tablero de la §6 coincide con las fichas (agente `backlog-governance` sin hallazgos de desincronización).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-165).

#### BR-172 — Sincronizar el catálogo de requisitos y las fichas con lo que ya está hecho

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — proceso.
- RF/RNF: no aplica — trazabilidad (§7, regla de gobernanza).

**Origen (2026-12-15):** auditoría de gobierno del backlog. Los documentos dicen que el sitio está menos terminado de
lo que está, y algunas fichas se contradicen. No hay historias, requisitos ni IDs inventados: es atraso.
- **21 requisitos atrasados** en `rf-rnf-catalogo.md`. Siguen en `Propuesto` aunque un ticket Hecho los implementa:
  `RF-RES-008`, `RF-CNT-009`, `RF-SUC-009`, `RF-SUC-011`, `RNF-SEG-002`, `RNF-CONF-002`, `RNF-DATOS-001`,
  `RNF-COMP-001`, `RNF-MANT-004`, `RNF-PRIV-001`, `RNF-SEG-004`, `RNF-CONF-003`, `RNF-PERF-008`, `RNF-SEG-005`,
  `RNF-A11Y-002`, `RNF-A11Y-004`, `RNF-SEO-001` y `RNF-PERF-004`. Siguen en `Implementado` aunque ya se verificaron en
  producción: `RF-RES-001`, `RF-INFO-010`, `RF-INFO-011`, `RF-MED-002` y `RF-MED-003`.
- **23 tickets Hecho no dicen de qué rama vinieron** (`BR-007`, `BR-012` a `BR-015`, `BR-017`, `BR-024`, `BR-036`,
  `BR-037`, `BR-039` a `BR-041`, `BR-045`, `BR-081` a `BR-085`, `BR-087`, `BR-088`, `BR-096`, `BR-116`, y `BR-034`
  con la rama borrada).
- **5 tickets Hecho guardan notas de implementación en la ficha** en vez del registro: `BR-022`, `BR-095`, `BR-096`,
  `BR-097` y `BR-139`. `BR-096` y `BR-097` todavía dicen «falta su revisión» aunque están verificados en producción, y
  `BR-020` dice que `CP-CONF-002` «se comprueba en el próximo despliegue».
- **26 fichas enlazan a una nota del registro que todavía no existe.** La plantilla pone el enlace al crear la ficha;
  el ancla aparece al construir.
- **Fichas inconsistentes:** `BR-159` tiene la cabecera partida por unas 35 líneas de decisiones y su alcance 2 dice
  que Coquimbo no muestra la sección, contra la decisión del 2026-12-14. `BR-160` se corrige en su propio cierre.
- **Menores:** `BR-109` no existe (es intencional, pero el tablero no lo dice); `BR-034` tiene dependencias distintas
  en la ficha y en el tablero; el registro tiene dos encabezados `BR-044` con una sola ancla; ocho tickets citan una
  historia sin el criterio que los ata.

Alcance:
1. Pasar cada requisito al estado que le corresponde, con la fecha y el ticket que lo respalda.
2. Agregar la rama a los Hecho (desde el registro o `git log`) o escribir «sin rama propia» con el motivo.
3. Mover las notas de implementación al registro y cerrar los textos de verificación pendiente que ya se verificaron.
4. Decidir la regla del enlace a notas: ponerlo recién al construir. Cambia la plantilla de la §2 y la skill
   `nuevo-ticket`, así que la confirma el usuario.
5. Ordenar la ficha de `BR-159` y los menores.

Criterios de aceptación:
1. Ningún requisito queda en `Propuesto` o `Implementado` si un ticket Hecho lo implementó o lo verificó.
2. Cada ficha Hecho dice su rama o por qué no tiene.
3. Ningún enlace interno de `backlog.md` apunta a un ancla que no existe.
4. El agente `backlog-governance` corre sin hallazgos de estos tipos.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-172).

---

### Épica B — Bloqueantes de despliegue

#### BR-002 — Configurar Vercel: rewrite SPA, cabeceras de seguridad y caché

- Prioridad: P0 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-10-12, rama `feat/br-002-vercel` → master, PR #7)
- Historia de usuario: HU-OPS-001 (CA-02, CA-03), HU-EXP-003 (CA-01)
- RF/RNF: `RF-OPS-001`, `RNF-CONF-001`, `RNF-SEG-001`

**Origen (2026-10-12):** no existe configuración de hosting. Sin rewrite,
recargar `/servicios` da 404.

Alcance:
1. `vercel.json` con rewrite de todas las rutas a `/index.html`.
2. Cabeceras: CSP (permitiendo el iframe de Google Maps y los dominios que
   realmente se usan), HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
   `Permissions-Policy`, `frame-ancestors 'none'`.
3. `Cache-Control: public, max-age=31536000, immutable` para `/assets/*`.
4. Proyecto conectado en Vercel con preview por PR y producción desde
   `master`; dominio configurado.

Criterios de aceptación:
1. Recargar las 7 rutas en el preview responde la app (CP-CONF-001).
2. `curl -I` muestra las 6 cabeceras y securityheaders.com da A o más
   (CP-SEG-001).
3. La CSP no rompe el mapa, las fuentes ni las imágenes (consola sin
   violaciones de CSP).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-002).

#### BR-003 — Página 404 con identidad de marca

- Prioridad: P0 · Esfuerzo: S · Depende de: BR-030 (solo para el test)
- Estado: Hecho (2026-10-12, rama `feat/br-003-pagina-404` → master, PR #7; test en `BR-030`)
- Historia de usuario: HU-EXP-003 (CA-02)
- RF/RNF: `RF-NAV-002`, `RNF-CONF-001`

**Origen (2026-10-12):** no hay `<Route path="*">`; una URL desconocida
muestra el layout vacío.

Alcance:
1. `NotFoundPage` con enlace al inicio y botón de reserva, `noindex` y
   título propio. Animación de entrada sutil (patrón 404 de RadarOP),
   respetando reduced motion.
2. Ruta comodín en el router.

Criterios de aceptación:
1. `/no-existe` muestra la 404 con ambos enlaces (CP-NAV-002).
2. Test de render de la ruta comodín.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-003).

#### BR-004 — Dejar `npm run lint` sin errores

- Prioridad: P0 · Esfuerzo: S · Depende de: BR-001
- Estado: Hecho (2026-10-12, rama `fix/br-004-lint-limpio` → master, PR #7)
- Historia de usuario: HU-OPS-001 (CA-01)
- RF/RNF: `RNF-MANT-001`

**Origen (2026-10-12):** el lint fallaba con 20 errores. Tras mover las
guías `.tsx` a `docs/` (`BR-001`) quedan 8, en `ui/button.tsx`,
`ui/tabs.tsx`, `contexts/LenisContext.tsx` y
`contexts/ScrollProgressContext.tsx`.

Alcance:
1. `LenisContext`: quitar el `setState` síncrono en el efecto y separar
   los hooks del Provider (react-refresh).
2. `ScrollProgressContext`: se elimina (código muerto, ver `BR-025`).
3. `ui/button.tsx` y `ui/tabs.tsx`: corregir o retirar según `BR-023`.

Criterios de aceptación:
1. `npm run lint -- --max-warnings=0` termina sin errores ni warnings.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-004).

#### BR-005 — Datos del negocio con una sola fuente de verdad y valores reales

- Prioridad: P0 · Esfuerzo: M · Depende de: —
- Estado: En curso (horarios hechos; el resto espera los datos del dueño)
- Historia de usuario: HU-INFO-002 (CA-02), HU-RES-001 (CA-03), HU-RES-002 (CA-01, CA-02, CA-03)
- RF/RNF: `RF-RES-001`, `RF-RES-002`, `RF-INFO-003`, `RNF-DATOS-001`

**Origen (2026-10-12):** teléfono de ejemplo `(123) 456-7890`; el WhatsApp
mostrado (`+56 9 1234 5678`) no coincide con el del enlace; dos emails
distintos; horarios contradictorios; redes distintas entre
`constants.ts` e `index.html`; la URL de AgendaPro repetida en 4
componentes.

Alcance:
1. Pedir y confirmar con el dueño, por sucursal: teléfono, WhatsApp, email,
   horario por día, redes, coordenadas y URL de reserva de AgendaPro
   (pregunta abierta de HU-RES-001 RN-02).
2. `src/config/` como fuente única: `CONTACT`, `SCHEDULE` por día,
   `SOCIAL_MEDIA`, `BOOKING_URL` (o una por sucursal), tipados `as const`.
3. Navbar, CTA1, CTA2, Footer y Ubicación leen de ahí.
4. Test que falla si aparece un literal de teléfono, email o
   `agendapro.com` fuera de `src/config/` y `locationsData.ts`.
5. Navbar, CTA1 y CTA2 usan la constante `BOOKING` (creada en `BR-003`).
   **Hecho en `BR-007`** (2026-10-12); la URL de AgendaPro ya existe una
   sola vez en `src/config/constants.ts`, con test.

> **Alcance ajustado (2026-10-12):** al revisar los orígenes para la CSP
> (`BR-002`) apareció que el `mapUrl` de la sucursal de Coquimbo en
> `locationsData.ts` apunta a coordenadas de Bogotá (`4.6789, -74.0719`),
> un placeholder. Se agrega: embed real de Google Maps para cada sucursal.

Criterios de aceptación:
1. CP-DATOS-001 y CP-RES-002 pasan.
2. Cambiar la URL de reserva exige editar una sola línea (HU-RES-001 CA-03).

> **Alcance ajustado (2026-11-23, decisión del usuario):** suma los hallazgos de `datos-negocio-auditor` tras la épica M (vienen de `BR-103`):
> 1. **Contacto por sucursal:** el pie y `CONTACT.whatsapp` no cambian con la sucursal activa; en `/la-serena` se ve el WhatsApp de Coquimbo.
>    Decidir con el dueño si el pie lee la fila de la sucursal activa (`useSiteContent().locations`).
> 2. ~~**Mapa de Coquimbo**~~ (hecho el 2026-11-26) (`mapUrl` en `src/data/locationsData.ts`): apunta a Bogotá; hace falta el real (así también sale `geo` en el JSON-LD).
> 3. **Correos de sucursal:** `centro@` y `norte@barberroyce.com` frente a `info@barberroyce.com`, con el dominio `barberroyce.com` y no `roycebarber.com`.
> 4. **Horario en la FAQ** (`src/content/snapshot/faq.ts`): «lunes a viernes de 10:00 a 20:00, sábados de 10:00 a 18:00», frente a los datos por sucursal.
> 5. ~~`LocationCard` arma `tel:`, `mailto:` y `wa.me` a mano: usar `telLink` y `whatsappLink` de `src/content/business.ts`.~~
>    Sale a `BR-155` (2026-12-12, decisión del usuario): no depende de los datos del dueño y se puede hacer ya.
> Sigue **bloqueado** por los datos del dueño. El detalle está en [`handoff-excepciones-epica-m-2026-11-23.md`](./handoff-excepciones-epica-m-2026-11-23.md).

> **Alcance ajustado (2026-11-26, decisión del usuario):** el ticket avanza **por partes**, como `BR-006`: entra lo que ya
> tiene datos y lo demás sigue bloqueado. Rama `fix/br-005-horario-coquimbo`.
> 1. **Horarios (hecho en la rama):** el dueño confirmó el mismo horario para las dos sucursales: lunes a viernes de 10:00 a
>    20:00, sábado de 09:00 a 20:00 y domingo cerrado. Se actualizan `locationsData.ts` (las dos filas), `SCHEDULE` (pie de
>    página), la respuesta de la FAQ (punto 4 del ajuste anterior) y las plantillas de `docs/contenido/`. Como el horario es el
>    mismo, el horario del pie ya no depende de la sucursal activa; el contacto del punto 1 sí sigue pendiente.
> 2. **Mensaje de WhatsApp:** pasa de «vi tu página de AgendaPro» a «vi tu página de agenda» (`WHATSAPP_DEFAULTS` y
>    `CONTACT.whatsapp.link`).
> 3. **Hoja de Google:** el sitio lee primero la hoja, así que estos cambios solo se ven cuando se editan también las pestañas
>    `sucursales` (`horario_semana` de las dos filas), `negocio` (`horario.sabado`, `horario.resumen`, `whatsapp.mensaje`) y
>    `preguntas` (`cual-es-el-horario-de-atencion`).
> 4. **Mapa de Coquimbo (hecho en la rama, 2026-11-26):** el dueño entregó el código de inserción real; reemplaza el de Bogotá en `locationsData.ts` y en la plantilla `sucursales.csv`, y el JSON-LD ya publica `geo` de Coquimbo. En la hoja hay que pegar la misma URL en la columna `mapa` de su fila.
> 5. **Sigue pendiente:** teléfono real, correos de sucursal, contacto del pie por sucursal y `LocationCard`
>    con `telLink`/`whatsappLink`.

> **Alcance ajustado (2026-12-15, auditoría de datos del negocio):**
> 1. **Precios de productos:** el respaldo (`src/content/snapshot/products.ts:7-47`) tiene precios en formato dólar
>    (`$25`, `$22`, …) y no en pesos chilenos con punto de miles, como pide `engineering-guidelines.md` §16. Los
>    servicios sí están en pesos. Hace falta que el dueño entregue los precios reales; mientras tanto, revisar qué tiene
>    la pestaña `productos` de la hoja en producción.
> 2. **El teléfono de relleno se ve en producción:** `(123) 456-7890` (`src/config/constants.ts:10-11`) aparece en el
>    pie (`Footer.tsx:92-93`), y la plantilla `docs/contenido/negocio.csv:2` repite el mismo valor. Revisar qué tiene la
>    pestaña `negocio` de la hoja. Si el dueño tarda en entregar el número, el usuario decide si el pie oculta esa fila
>    mientras tanto.
> 3. **Facebook sin `www`** (`constants.ts:59`): confirmar con el dueño que el perfil existe tal cual.
> 4. El punto 4 original (un test que falle ante un teléfono, un email o una URL de AgendaPro escritos fuera de
>    `src/config/`) no necesita datos del dueño y se puede hacer ya.

#### BR-006 — Corregir SEO técnico: JSON-LD, sitemap, `og:locale`, manifest

- Prioridad: P0 · Esfuerzo: S · Depende de: BR-005
- Estado: En curso (parte sin datos del dueño)
- Historia de usuario: HU-SEO-001 (CA-01, CA-02, CA-03), HU-INFO-005 (CA-03)
- RF/RNF: `RF-SEO-001`, `RF-SEO-002`, `RF-SEO-003`, `RNF-SEO-002`

> **Requisito añadido (2026-10-12, desde `BR-041`):** el `FAQPage` del
> JSON-LD debe generarse desde `siteContent.faq` (`src/content/siteContent.ts`),
> no copiarse a mano.

**Origen (2026-10-12):** JSON-LD con `addressCountry: "ES"`, `postalCode:
"Coquimbo"`, `geo` 0,0, imagen `/royce-barber-logo.png` inexistente,
`aggregateRating` estático, `ReserveAction` a `/#reservar` (no existe),
sábado en dos horarios y FAQ copiado a mano; `og:locale es_ES`; sitemap sin
`/nosotros` ni `/preguntas-frecuentes`; manifest con colores blancos en un
sitio oscuro; `/productos` sin `SEOHelmet`.

Alcance:
1. JSON-LD de las dos sucursales generado desde `src/config/` (en build o
   con `SEOHelmet`), sin rating estático y con la acción de reserva hacia
   AgendaPro.
2. `FAQPage` generado desde `faqData.ts`.
3. `og:locale es_CL`; `sitemap.xml` con las 7 rutas, generado desde
   `ROUTES`.
4. `site.webmanifest` con `theme_color`/`background_color` oscuros e
   iconos `any` además de `maskable`.
5. `ProductsPage` usa `SEOHelmet`.

Criterios de aceptación:
1. CP-SEO-001, CP-SEO-002 y CP-SEO-003 pasan.
2. Test que compara el JSON-LD con `src/config/` (CP-SEO-002-N).

> **Alcance ajustado (2026-10-27, decisión del usuario):** se hace ahora **solo lo que no depende de `BR-005`** (los datos
> reales del dueño). Salió de la auditoría del tablero: el ticket estaba bloqueado entero, pero la mayoría de sus defectos
> no necesitan nada del dueño.
>
> **Decisión del usuario (2026-10-27):** el JSON-LD de las dos sucursales y el `FAQPage` se generan **en la página, con
> `SEOHelmet`**, desde los mismos datos que muestra la página (`useSiteContent()`: config más lo que edite el dueño en la
> hoja), no al construir. Así lo estructurado nunca diverge de lo visible, que Google exige. Se quitan de `index.html` los
> bloques fijos de `HairSalon` y `FAQPage`; el JSON-LD pasa a verse al ejecutar JS, como ya pasa con el título y la
> descripción de cada ruta (lo atiende el spike `BR-034`, `RNF-SEO-003`).
>
> **Por defecto (no se eligió):**
> - Lo que no se puede afirmar se omite en vez de inventarse: sin `postalCode`, sin `priceRange` y sin `aggregateRating`.
>   El `geo` solo sale si las coordenadas del mapa de la sucursal caen en Chile (hoy, La Serena sí; Coquimbo no, porque
>   su mapa apunta a Bogotá).
> - El `sitemap.xml` sigue siendo un archivo estático al que se le suman las dos rutas que faltan, y un test lo ata a
>   `ROUTES` (generarlo al construir exigiría importar `routes.ts` desde `vite.config.ts`, que no conoce el alias `@/`).
> - `theme_color` y `background_color` del manifest son los tokens `--color-brand-section-bg` y `--color-brand-background`,
>   y un test los compara con `colors.css`.
> - El catálogo de servicios (`ItemList`) de `index.html` queda como está: no es parte de este ticket.
>
> **Queda para cuando el dueño entregue los datos (`BR-005`):** teléfono real de contacto (hoy `(123) 456-7890`),
> horarios (hoy dos versiones distintas en `constants.ts` y en `locationsData.ts`), el mapa de Coquimbo, el código postal y
> las coordenadas de las dos sucursales.
>
> **Hecho en esta parte (2026-10-27, en la rama `feat/br-006-seo-tecnico`):**
> - `src/seo/structuredData.ts` arma un `HairSalon` por sucursal (país `CL`, localidad, teléfono, correo, horario desde su
>   tabla, redes y reserva a AgendaPro, con coordenadas solo si el mapa cae en Chile) y el `FAQPage`; `SEOHelmet` los
>   escribe con la propiedad `jsonLd` y agrega `og:locale` (`SITE.locale`, `es_CL`). Inicio y Ubicación declaran las
>   sucursales; Preguntas frecuentes, su `FAQPage`. Se quitaron de `index.html` el `HairSalon` y el `FAQPage` fijos
>   (con país `ES`, coordenadas 0,0, una calificación inventada y una reserva a un ancla que no existe).
> - React 19 deja el `<script>` en línea donde se renderiza (dentro de `<main>`), no en `<head>`: Google lo acepta.
> - `sitemap.xml` con las 7 rutas (se sumaron `/nosotros` y `/preguntas-frecuentes`) y `site.webmanifest` con los
>   colores oscuros del sitio y los íconos como `any` y `maskable`; tests que los atan a `ROUTES` y a los tokens.
> - `ProductsPage` ya usaba `SEOHelmet` (el defecto de la ficha estaba desactualizado).
>
> **Hallazgos para ticket aparte (no se tocaron):**
> - `index.html` y `SEOHelmet` dejan **dos** `og:title`, `og:url` y `description` en el `<head>` de cada ruta (React 19
>   agrega las metas en vez de reemplazarlas). Los rastreadores que no ejecutan JS (WhatsApp, Facebook) ven solo las de la
>   home. Lo resuelve el spike `BR-034` (prerender) o un ticket propio.
> - El catálogo de servicios (`ItemList`) de `index.html` copia nombres y precios a mano: puede divergir de la hoja.

#### BR-007 — Enlaces externos y de reserva seguros y correctos

- Prioridad: P0 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-12-11, commit `30930c2` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-RES-001 (CA-02)
- RF/RNF: `RF-RES-001`, `RNF-SEG-002`

**Origen (2026-10-12):** CTA1 y CTA2 usan `<Link to="https://…"
target="_blank">` sin `rel`; CTA1 usa `<a href="/servicios">`, que recarga
toda la página.

Alcance:
1. Enlaces externos como `<a>` con `rel="noopener noreferrer"`.
2. Enlaces internos con `<Link>`.

Criterios de aceptación:
1. Ningún `target="_blank"` sin `rel` en `src/` (CP-SEG-002).
2. Ir de la home a `/servicios` desde CTA1 no recarga la página.

> **Alcance ajustado (2026-10-12):** ya no depende de `BR-005`: la URL de
> AgendaPro ya existe como `BOOKING.url` (creada en `BR-003`), así que se
> usa aquí. Los datos de contacto reales siguen en `BR-005`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-007).

#### BR-008 — Reemplazar imágenes de Unsplash por fotos propias optimizadas

- Prioridad: P0 · Esfuerzo: M · Depende de: —
- Estado: Bloqueada (faltan las fotos del dueño)
- Historia de usuario: HU-INFO-001 (RN-02), HU-INFO-004 (CA-01)
- RF/RNF: `RF-INFO-001`, `RF-INFO-002`, `RNF-PERF-004`

**Origen (2026-10-12):** servicios y productos enlazan imágenes de
`images.unsplash.com`: riesgo de licencia y de disponibilidad, y no pasan
por la optimización del build.

> **Alcance ajustado (2026-12-11, decisión del usuario):** las fotos ya no
> se optimizan con `scripts/optimize-images.js`, que `BR-144` elimina. El
> original entra a `src/assets/photos/` y se registra en `photos.ts`; las
> variantes (WebP, y AVIF si `BR-144` lo adopta) las genera el build. Si las
> fotos llegan antes de que `BR-144` esté Hecho, se espera a ese ticket o se
> usa el script actual y se migran después dentro de `BR-144`.

Alcance:
1. Fotos reales en `src/assets/`, optimizadas a AVIF y WebP con el script
   existente.
2. Si una foto no está a tiempo, un placeholder propio de marca (no una
   imagen de terceros).

Criterios de aceptación:
1. Ninguna petición a `images.unsplash.com` en el preview (CP-PERF-004).

> **Hallazgo (2026-10-12):** la foto de `CTA2` (`cta2_crew.png`) mide solo
> 455 × 705 px y se muestra estirada como fondo a pantalla completa
> (1280 px y más): se ve borrosa. Al pedir las fotos propias, incluir una
> versión de al menos 1920 px de ancho para esa sección.

#### BR-009 — Decidir qué hace el botón "Comprar" de productos

- Prioridad: P1 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-10-17, rama `feat/br-009-quitar-boton-comprar` → master, PR #31; verificado por el usuario en producción)
- Historia de usuario: HU-INFO-004 (CA-03, RN-01)
- RF/RNF: `RF-INFO-002`

**Origen (2026-10-12):** el botón "Comprar" de `/productos` no hace nada y
los precios tienen formato de dólares.

> **Decisión del usuario (2026-10-15):** se **quita el botón «Comprar»**: por
> ahora el sitio no vende productos. De las tres opciones de abajo gana una
> cuarta, la más simple: sin botón ni acción. La página sigue mostrando los
> productos con su precio. Si más adelante se quiere consultar o comprar, será
> un ticket nuevo.

Alcance:
1. ~~Decidir entre: consultar por WhatsApp con el producto prellenado,
   "Disponible en el local" sin botón, u ocultar la página hasta tener
   catálogo real.~~ Decidido: quitar el botón (ver arriba).
2. Precios en CLP (ya hecho: `formatClp` en la hoja).
3. Quitar el botón, su ícono de carrito y el CSS que queda sin uso en
   `ProductsPage`.

Criterios de aceptación:
1. Ningún botón visible sin acción (HU-INFO-004 RN-01): `/productos` no tiene
   ningún botón «Comprar» (test en `contentWiring.test.tsx`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-009).

#### BR-010 — Preparar variables de entorno sin secretos

- Prioridad: P1 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-10-12, rama `chore/br-010-variables-entorno`; se verifica en el CI, no depende del preview)
- Historia de usuario: HU-OPS-001 (CA-03)
- RF/RNF: `RNF-SEG-002`

**Origen (2026-10-12):** `.gitignore` cubre `*.local` pero no `.env`; el
README promete variables que no existen.

Alcance:
1. `.env`, `.env.*` (salvo `.env.example`) en `.gitignore`.
2. `.env.example` vacío y documentado (hoy no se usa ninguna variable).

Criterios de aceptación:
1. `git check-ignore .env` lo reporta como ignorado.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-010).

#### BR-066 — El respaldo del enlace de reserva apunta a un subdominio que no existe

- Prioridad: P1 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-10-15, rama `feat/br-058-065-landing-y-equipo` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-RES-001 (CA-02, CA-03)
- RF/RNF: `RF-RES-001`, `RNF-DATOS-001`

**Origen (2026-10-14):** el usuario avisó de que el enlace de reserva no servía
y dio el bueno. En la hoja (`negocio`, `reservas.url`) ya estaba bien
(`https://roycespa.site.agendapro.com/cl/sucursal/400965`), pero el valor de
respaldo del repo (`src/config/constants.ts:31` y la plantilla
`docs/contenido/negocio.csv`) usaba `barberiaroyc.site.agendapro.com`, que no
existe: AgendaPro lo redirige a su página comercial.

**Causa:** el subdominio del respaldo se escribió mal o quedó de un nombre
anterior de la cuenta de AgendaPro. Con la hoja funcionando no se notaba; si la
hoja fallaba, todos los botones de reservar llevaban a la página general de
AgendaPro.

**Arreglo:** el respaldo usa la dirección real de la hoja y la plantilla se
regenera desde él.

Criterios de aceptación:
1. `BUSINESS.booking.url` (respaldo) es `https://roycespa.site.agendapro.com/cl/sucursal/400965`
   y la plantilla `negocio.csv` coincide (HU-RES-001 CA-03, `RNF-DATOS-001`).
2. Ninguna dirección con `barberiaroyc` queda fuera de `docs/archivo/`.

---

#### BR-130 — Migrar la URL del sitio a `https://barberiaroyce.cl`

- Prioridad: P0 · Esfuerzo: S · Depende de: BR-002, BR-006
- Estado: Hecho (2026-11-30, rama `fix/br-130-url-dominio-propio` → master, PR #87)
- Historia de usuario: HU-SEO-001
- RF/RNF: `RF-SEO-003`, `RNF-DATOS-001`, `RNF-SEO-001`

> **Decisiones del usuario (2026-11-30):** prioridad P0 confirmada; los correos (`barberroyce.com`) **se dejan como están**.

**Origen (2026-11-30):** el dominio propio `barberiaroyce.cl` quedó activo en Vercel con HTTPS (`www` redirige con 308 a
la raíz; HSTS con `preload` en la raíz). El código sigue declarando `https://roycebarber.com`, un dominio que no es del
negocio: `SITE.domain` en `src/config/constants.ts:73` (de ahí salen el `canonical`, el `og:url` y el JSON-LD de
`SEOHelmet.tsx:50` y `structuredData.ts:138-141`), `public/sitemap.xml` (9 ocurrencias), `public/robots.txt:8` e
`index.html:54` y `index.html:72` (`og:image` y `twitter:image`). Hoy cada página le dice a Google que su versión
canónica vive en otro sitio, y el sitemap lista URLs que no son nuestras. `README.md:3` apunta a `barber-royce.vercel.app`.

Alcance:
1. **Fuente única:** `SITE.domain` pasa a `https://barberiaroyce.cl`; el resto lo deriva de ahí (`canonical`, `og:url`,
   `og:image`, JSON-LD).
2. **Estáticos:** `public/sitemap.xml`, `public/robots.txt` y las dos metaetiquetas de imagen de `index.html` usan el
   dominio nuevo, y un test las compara con `SITE.domain` (hoy el de `seoStatic.test.ts` cubre el sitemap y `robots.txt`,
   no `index.html`; `RNF-DATOS-001`).
3. **Documentación:** `README.md` con la URL nueva. Los registros históricos (`registro-construccion.md`, el handoff de la
   épica M) **no** se reescriben: cuentan lo que pasó en su fecha (regla 10).
4. **Vercel (fuera del repo, a mano):** `barber-royce.vercel.app` redirige con 308 a `barberiaroyce.cl` una vez
   verificado el despliegue, para no tener dos copias indexables.
5. **Google (fuera del repo):** Search Console con propiedad de dominio, sitemap enviado y, si se usa GA4, la URL del flujo
   de datos actualizada.
6. Correr la skill `verificar-despliegue` sobre el dominio propio (rutas profundas, 404, cabeceras, SEO, Lighthouse móvil).

**Fuera de alcance, por decidir:** el dominio de los **correos** (`info@barberroyce.com`, `centro@` y `norte@` en
`constants.ts` y `locationsData.ts`; ver `BR-005`, ajuste del 2026-11-23, punto 3). Es un dato del negocio que depende de
un buzón real, no de la URL del sitio; no se cambia sin decisión del usuario.

Criterios de aceptación:
1. Ningún archivo de `src/`, `public/` ni `index.html` contiene `roycebarber.com` ni `barber-royce.vercel.app` (`CP-DATOS-001`).
2. El `canonical` y el `og:url` de cada ruta, el JSON-LD, el sitemap y `robots.txt` usan `https://barberiaroyce.cl`
   (`CP-SEO-003`); un test los ata a `SITE.domain`, incluidas las metaetiquetas de `index.html`.
3. En producción, `curl -I` a `barber-royce.vercel.app` responde 308 a `https://barberiaroyce.cl`, y `www` también.
4. Lighthouse SEO ≥ 95 en las 7 rutas del dominio propio (`CP-SEO-001-N`).
5. Search Console acepta el sitemap sin errores.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-130).

#### BR-151 — Fotos rotas de Unsplash en servicios y en los trabajos del equipo

- Prioridad: P0 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-12-12, rama `fix/br-151-fotos-rotas-unsplash` → master, PR #119)
- Historia de usuario: HU-INFO-001, HU-INFO-003
- RF/RNF: `RF-INFO-001`, `RF-INFO-010`, `RF-CNT-004`

**Origen (2026-12-11, auditoría de imágenes en producción; decisión del usuario el 2026-12-12):** 7 direcciones de
`images.unsplash.com` responden 404. Son 5 fotos distintas, y algunas se repiten:
- `/servicios`: `photo-1534438097545-9c89c82d5f7a`, `photo-1599351431653-4c7ff2f9f8b7`,
  `photo-1621605815854-b7e2c0e0b0f8`, `photo-1622287162716-f311baa16138` y `photo-1621607510918-6c2e45f0c23f`
  (`src/content/snapshot/services.ts:78, 89, 122, 133, 155`);
- trabajos de un barbero en su ficha: las dos primeras (`src/content/snapshot/team.ts:61-62`).

Las mismas direcciones están en `docs/contenido/servicios.csv`, `docs/contenido/equipo.csv` y en la hoja de producción.
Las otras 26 direcciones de Unsplash del respaldo responden 200 (comprobado el 2026-12-12).

**Causa:** Unsplash retiró esas fotos. Nada en el build ni en los tests comprueba que una imagen externa siga
existiendo, y la tarjeta de servicio usa la foto como `background-image` (`ServicesPage.tsx:87`), así que la falla
no se ve como un error: la tarjeta queda sin foto.

**Arreglo:**
1. Reemplazar las 5 fotos por fotos de Unsplash que respondan 200 y correspondan al servicio. Es temporal, como en
   `BR-090`, hasta las fotos propias de `BR-008`. Se cambian en la hoja (pestañas `servicios` y `equipo`), en los dos
   CSV de `docs/contenido/` y en el respaldo (`src/content/snapshot/`), con los mismos valores en los tres lugares.
2. Fuera de alcance:
   - el respaldo visual cuando una foto externa falla y la validación de hosts contra la CSP (ticket aparte);
   - el LCP de `/servicios`.

> **Alcance ajustado (2026-12-12, decisión del usuario):** no se buscan fotos nuevas en Unsplash; se reutilizan fotos del
> respaldo que responden 200, elegidas por tema y sin repetir la de la tarjeta vecina:
>
> | Dónde | Antes (404) | Ahora |
> |---|---|---|
> | Tintura & color | `1534438097545` | `1605497788044` (secado y peinado) |
> | Depilación facial | `1599351431653` | `1503951914875` (afeitado) |
> | Corte infantil | `1621605815854` | `1585747860715` (el local) |
> | Perfilado cejas | `1622287162716-f311baa16138` | `1599351431202` (perfilado con navaja) |
> | Barboterapia | `1621607510918` | `1621605815971` (productos y herramientas) |
> | Trabajos de Juan Ramírez | `1534438097545`, `1599351431653` | `1599351431202`, `1622286342621` |
>
> Se aceptan repeticiones entre servicios mientras llegan las fotos propias (`BR-008`).

Criterios de aceptación:
1. Las 33 direcciones de imagen del respaldo y de las pestañas `servicios`, `equipo` y `productos` de la hoja
   responden 200 (comprobado con `curl`, registrado en el registro de construcción).
2. En producción, `/servicios` y la ficha de cada barbero no hacen ninguna petición de imagen con respuesta 404
   (pestaña Network).
3. Los tests de contenido (`contentWiring.test.tsx`) siguen pasando con el respaldo nuevo (`CP-CNT-004`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-151).

### Épica C — Robustez y errores

#### BR-019 — Error boundaries con `react-error-boundary` y `PageError`

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-10-12, rama `feat/br-019-error-boundaries` → master, PR #11)
- Historia de usuario: HU-EXP-003 (CA-03)
- RF/RNF: `RF-NAV-003`

**Origen (2026-10-12):** boundary propio de clase; la home y el layout no
tienen boundary; el prop `onError` no se usa.

Alcance:
1. `react-error-boundary` con un `PageError` de marca (mensaje y
   "Reintentar"), patrón de RadarOP.
2. Boundary por ruta (incluida la home) dentro del layout, para que navbar
   y footer sigan funcionando, y uno global de último recurso.
3. `onError` único que registra con `console.error`.
4. Se elimina el `ErrorBoundary` de clase.

Criterios de aceptación:
1. Forzar un error en una sección deja navbar y footer operativos y
   muestra el fallback (CP-NAV-003).
2. Test del fallback con un componente que lanza.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-019).

#### BR-020 — Recuperación ante un chunk inexistente tras un despliegue

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-019
- Estado: Hecho (2026-10-12, rama `feat/br-020-recuperacion-chunks` → master, PR #12; CP-CONF-002 se comprueba en el próximo despliegue)
- Historia de usuario: HU-EXP-003 (CA-04)
- RF/RNF: `RF-NAV-003`, `RNF-CONF-002`

**Origen (2026-10-12):** tras un redeploy, una pestaña abierta que pide un
chunk viejo cae en el fallback o en blanco.

Alcance:
1. Escuchar `vite:preloadError` y recargar una sola vez (marca en
   `sessionStorage`, envuelta en `try/catch`).
2. Si vuelve a fallar, mostrar el `PageError` de `BR-019`.

Criterios de aceptación:
1. CP-CONF-002 pasa en el preview.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-020).

---

#### BR-045 — Títulos invisibles sobre fondo oscuro (404, error de página, privacidad)

- Prioridad: P0 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-12-11, commits `db8431c` y `4d519c5` en master; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-EXP-003 (CA-02, CA-03), HU-EXP-002
- RF/RNF: `RF-NAV-002`, `RF-NAV-003`, `RNF-A11Y-004`

**Origen (2026-10-12):** al verificar visualmente el aviso de consentimiento
(`BR-037`) apareció que su título no se veía. Una captura de la 404 de
producción confirmó el mismo defecto: `h1` en `rgb(23,23,23)` sobre fondo
`rgb(23,23,23)` (contraste 1,0). Es un error mío de `BR-003` y `BR-019`.

**Causa:** `styles/global.css` fija el color de `h1`-`h6` con
`var(--color-text-primary)` (oscuro). Los títulos de `NotFoundPage`,
`PageError` y `ConsentBanner` viven sobre un fondo oscuro y su `.title` no
redefinía el color. La página de privacidad (`BR-044`) tenía el mismo
problema en el título y en los párrafos: supuse un fondo claro y es oscuro
(`--color-brand-background`).

**Arreglo:**
1. `color: var(--color-white)` en el `.title` de `NotFoundPage`, `PageError`
   y `ConsentBanner`.
2. `PrivacyPage`: texto, títulos y enlaces claros sobre el fondo oscuro.
3. Test de contraste en Chrome real, ruta por ruta (`contrast.e2e.test.ts`),
   y guarda estática del CSS de `PageError` (no se alcanza desde ninguna
   ruta).

> **Lección:** Lighthouse **no** detectó este defecto: el audit
> `color-contrast` de la 404 de producción dio "OK" (axe lo deja como
> "incompleto" por la animación). El gate de accesibilidad de `BR-031` no
> sustituye a este test.

Criterios de aceptación:
1. Ningún texto de ninguna ruta tiene contraste < 1,5 con su fondo sólido
   (`contrast.e2e.test.ts`).
2. Con los CSS anteriores el test falla en la 404 y en la privacidad.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-045).

### Épica D — Sistema de estilos (ADR-002)

#### BR-021 — Una sola fuente de tokens de diseño

- Prioridad: P1 (sube de P2 el 2026-12-15, decisión del usuario) · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica sin cambio visible.
- RF/RNF: `RNF-MANT-003`

**Origen (2026-10-12):** cuatro fuentes de tokens que se pisan:
`styles/tokens/`, `styles/variables.css` (se importa después y
sobrescribe), `src/index.css` de shadcn y `COLORS` en `constants.ts`.
Valores sin sentido para un sitio oscuro (`--color-background-primary:
#ffffff`, `--color-primary-500: #1a1a1a`).

Alcance:
1. `styles/tokens/` como única fuente; los valores que realmente se ven
   hoy pasan ahí con nombres semánticos (`--color-brand`, `--color-surface`,
   `--color-text`).
2. Se eliminan `variables.css`, `src/index.css` y `COLORS`.
3. `color-mix()` para hover, foco y selección; `:focus-visible` global
   (patrón de RadarOP).

Criterios de aceptación:
1. Capturas de las 7 rutas antes y después sin diferencias visibles.
2. Una búsqueda de `variables.css` y `COLORS` no devuelve resultados.

> **Alcance ajustado (2026-12-15, auditoría del sistema de estilos; sube a P1 por decisión del usuario):** el impacto
> está medido y es mayor que una duplicación. `App.tsx:18-19` importa `global.css` (que trae `tokens/`) y **después**
> `variables.css`; las dos declaran en `:root`, así que en Coquimbo gana `variables.css` en 13 nombres. Solo los salvan
> los bloques `:root[data-branch="la-serena"]`.
> - `--shadow-sm/md/lg/xl` (`variables.css:39-42`): sombras simples. Las compuestas de `shadows.css:8-14` **nunca se
>   aplican**.
> - `--transition-fast/base/slow` (`variables.css:45-47`): `--transition-base` dura 300 ms y no los 250 ms de
>   `transitions.css:26-28`. Lo heredan `--transition-colors` y las demás (`transitions.css:31-38`).
> - `--radius-sm/md/lg/xl` (`variables.css:33-36`): mismos valores en px, sin cambio visible.
> - `--color-text-secondary` (`variables.css:9`, `#666666` frente a `#525252` de `colors.css:169`).
> - `--color-white` y `--color-dark` (`variables.css:11-12`) solo existen ahí y los usan 14 módulos (`ConsentBanner`,
>   `PageError`, `NotFoundPage`, `PrivacyPage`, `SkipLink`, …): pasan a `colors.css` o a `--color-brand-white`.
> - Unos 19 de sus 34 nombres no los lee nadie.
>
> Cambia el criterio 1: «sin diferencias visibles» no es posible si se borra `variables.css` tal cual, porque hoy el
> sitio se ve con sus sombras y duraciones. Antes de borrar, el usuario elige con capturas lado a lado: **conservar lo
> que se ve hoy** (los valores de `variables.css` pasan a `tokens/`) o **adoptar los tokens** (cambian sombras y
> transiciones). Criterio añadido: tras el cambio, ningún nombre de token se declara en dos archivos de `:root` para la
> misma sucursal (test).

#### BR-022 — Reemplazar colores hex escritos a mano por tokens

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-021
- Estado: Hecho (2026-11-23, rama `refactor/br-022-colores-a-tokens` → master, PR #50)
- Historia de usuario: no aplica — deuda técnica sin cambio visible.
- RF/RNF: `RNF-MANT-003`

**Origen (2026-10-12):** unos 120 hex en los CSS Modules (`#ffffff` ×52,
`#1a1a1a` ×23, `#d52323` ×22) y estilos inline con colores en
`ScrollProgressBar.tsx` y en el fallback del `ErrorBoundary`.

Alcance:
1. Cada hex pasa a `var(--token)`.
2. Estilos inline de color pasan a CSS Modules.

> **Alcance ajustado (2026-10-22, decisión del usuario):** por ahora solo la landing. Salió de la segunda auditoría
> de SVG. Son 34 colores escritos a mano:
> - CTA2: 20.
> - Reviews: 5.
> - Hero: 1.
> - Navbar: 8 (se ve en la portada, aunque es compartida).
>
> Pasan a los tokens de `src/styles/tokens/`, y las transparencias a `color-mix()`. El `#332a2b` de CTA2 pasa a
> `--color-brand-section-bg` (`#332b2b`, una unidad de diferencia en el verde). `BR-021` (fuente única de tokens)
> sigue pendiente: este tramo no lo necesita, porque usa los tokens ya fijados por ADR-002. El resto del sitio
> queda para después.

Criterios de aceptación:
1. El agente `design-tokens-auditor` no reporta hex fuera de
   `styles/tokens/`.
2. (Tramo de la landing) Ningún CSS Module de Hero, Reviews, CTA2 ni Navbar tiene hex ni `rgb()`/`rgba()` (lo
   comprueba un test), y la portada se ve igual que antes.

> **Alcance ajustado (2026-11-23, decisión del usuario):** el resto del sitio se hace ahora y el ticket sube a P1,
> porque `BR-104` (tema de La Serena) necesita que ningún módulo escriba colores a mano: un `rgba(…)` no cambia con
> el tema. Se descartó crear un ticket nuevo (`BR-109`), que habría duplicado este alcance. `BR-021` sigue sin ser
> necesario, por lo mismo que en el tramo de la landing. Medición del 2026-11-23 en los CSS de `src/`:
> - **135 colores escritos a mano en 9 archivos** (42 hex y 93 `rgba()`): los módulos de `ConsentBanner`,
>   `CatastrophicError`, `Loading`, `AboutPage`, `FAQPage`, `LocationPage` y `ServicesPage`, `styles/shared/page.css` y
>   los estilos inline de `ScrollProgressBar.tsx` (se monta en `Layout`). Los `rgba()`: 33 `rgba(213, 35, 35, ·)`, 32
>   `rgba(255, 255, 255, ·)`, 18 `rgba(0, 0, 0, ·)`, 6 `rgba(51, 43, 43, ·)`, 2 `rgba(26, 26, 26, ·)` y 2
>   `rgba(220, 38, 38, ·)`. Los hex: `#ffffff` ×19, `#1a1a1a` ×6, `#d52323` ×5, `#fe0000` ×3 y 8 sueltos más.
> - `Button.module.css`, `App.css` e `index.css` no se importan en ningún lado: código muerto que retira `BR-025`.
>   `styles/variables.css` es una segunda fuente de tokens: es de `BR-021`.
>
> Alcance del tramo:
> 1. Dos tokens de rol en `src/styles/tokens/colors.css` con el valor de hoy: `--color-tint` (la capa que aclara,
>    `#ffffff`) y `--color-shade` (la que oscurece, `#000000`). `--color-accent-900` y `--color-brand-background` ya
>    cubren `rgba(51, 43, 43)` y `rgba(26, 26, 26)`.
> 2. Cada `rgba(R, G, B, A)` pasa a `color-mix(in srgb, var(--token) A%, transparent)` (patrón de `ADR-002`): blanco →
>    `--color-tint`; `213, 35, 35` → `--color-brand-primary`; negro → `--color-shade`; `220, 38, 38` →
>    `--color-error-dark`. Cada hex pasa al token que ya tiene ese valor (`#ffffff` → `--color-brand-white`, `#1a1a1a` →
>    `--color-brand-background`, `#d52323` → `--color-brand-primary`, `#fe0000` → `--color-brand-primary-hover`); los
>    sueltos se revisan uno por uno.
> 3. Los estilos inline de `ScrollProgressBar.tsx` pasan a un CSS Module.
> 4. `landingTokens.test.ts` se amplía a **todo** el CSS de `src/` fuera de `styles/tokens/` (con el código muerto y `variables.css` como excepciones
>    anotadas, hasta `BR-025` y `BR-021`): ni hex ni `rgb()`, `rgba()` o `hsl()`.
> 5. Cero cambio visual en Coquimbo: `color-mix(in srgb, #fff 12%, transparent)` da el mismo color que
>    `rgba(255, 255, 255, .12)`.
>
> Criterios del tramo:
> 1. Ningún CSS vivo de `src/` fuera de `styles/tokens/` ni `ScrollProgressBar.tsx` tiene hex, `rgb()`, `rgba()` ni `hsl()` (test ampliado).
> 2. Coquimbo se ve igual: capturas de cada ruta antes y después, con reducir movimiento y a 390 y 1280 px, sin
>    diferencias.
> 3. `design-tokens-auditor` sin hallazgos; lint, tipos, tests y build en verde; el e2e de contraste pasa en el CI.
>
> **Verificación local (2026-11-23):** capturas de 8 rutas a 390 y 1280 px, con reducir movimiento, antes y después
> (Chrome real sobre `vite preview`). Dos tandas del mismo build dan 16 de 16 idénticas, salvo el mapa de Google y las
> fotos de productos en móvil, que se enmascararon por ser contenido externo. Resultado: ninguna diferencia visible;
> los píxeles distintos son de 1 a 4 niveles por canal (de 255) en capas translúcidas, porque `rgba()` redondea el
> alfa a 8 bits y `color-mix()` no. En la home, con ventana normal, solo difiere la franja de 4 px de la barra de
> progreso (1/255); en la captura de página completa, el logo del footer se remuestrea distinto al ser la ventana de
> ~7.400 px (artefacto de la captura, no se ve con ventana normal).
>
> Desviaciones de color, todas en la pantalla de error `CatastrophicError`: `#b91c1c` → mezcla de `--color-error-dark` y
> `--color-shade`; `#2d2d2d` → mezcla de `--color-brand-background` y `--color-tint`; `#6b7280` →
> `--color-neutral-500` (`#737373`); `#4b5563` → `--color-neutral-600` (`#525252`); `#332a2b` →
> `--color-brand-section-bg` (`#332b2b`). No se capturaron `ConsentBanner`, `Loading` ni `CatastrophicError`: salen
> con analítica activa, durante la carga perezosa o ante un fallo.

#### BR-023 — Retirar Tailwind, shadcn y sus componentes `ui/*`

- Prioridad: P2 · Esfuerzo: L · Depende de: BR-021
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica (ADR-002).
- RF/RNF: `RNF-MANT-003`, `RNF-PERF-005`

**Origen (2026-10-12):** Tailwind y shadcn están instalados pero
`src/index.css` no se importa; `button`, `card`, `input`, `progress` y
`tabs` de `ui/` usan clases Tailwind que probablemente no generan CSS.
Tienen ~10 consumidores (Benefits, Features, Reviews, Services,
LocationCard, LocationTabs, Layout, Loading, ErrorFallback, AboutPage).

Alcance:
1. Revisar consumidor por consumidor qué estilos se ven realmente.
2. Componentes base propios con CSS Modules donde hagan falta (`Button`,
   `Card`); `Tabs` sobre `@radix-ui/react-tabs` con estilos propios.
3. Desinstalar `tailwindcss`, `@tailwindcss/vite`, `shadcn`,
   `class-variance-authority`, `tailwind-merge`, `tw-animate-css`, `clsx`
   si queda sin uso; borrar `components.json`, `lib/utils.ts` y el plugin
   de Vite.

Criterios de aceptación:
1. Capturas de las 7 rutas sin diferencias visibles.
2. `npm ls tailwindcss` vacío; el build no incluye CSS de Tailwind.

#### BR-024 — Breakpoints unificados, mobile-first

- Prioridad: P2 · Esfuerzo: S · Depende de: — (antes `BR-021`; ver el alcance ajustado)
- Estado: Hecho (2026-12-11, PR #38 → master, 2026-10-19; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: HU-EXP-001 (CA-03)
- RF/RNF: `RNF-COMP-001`, `RNF-MANT-004`

**Origen (2026-10-12):** media queries con 768, 968, 1024, 640, 1200 y
1600 px, mezclando `max-width` y `min-width`.

Alcance:
1. Conjunto cerrado de breakpoints (640, 768, 1024, 1280) documentado en
   `styles/tokens/breakpoints.css`.
2. Media queries con `min-width` (mobile-first).

Criterios de aceptación:
1. CP-COMP-001 pasa en 360, 768, 1280 y 1920 px.

> **Alcance ajustado (2026-10-18), decisión del usuario:** migrar **todo**
> el CSS a mobile-first y adoptarlo como patrón obligatorio, para que la deuda
> no se enrede más. Se descartó la alternativa de limitarse a cerrar los
> cortes y escribir mobile-first solo en el código nuevo. El usuario eligió:
> el conjunto **640, 769, 1025 y 1280 px**, este ticket como base con un
> ticket por grupo de archivos (`BR-080` a `BR-083`), y dejar el principio
> escrito en `CLAUDE.md`, en un ADR nuevo y en las skills y el agente
> `design-tokens-auditor`. **Deja de depender de `BR-021`:** los cortes se
> escriben como literales en `@media` (las variables CSS no funcionan ahí) y
> en `src/config/breakpoints.ts`, no dependen de unificar las fuentes de
> tokens.
>
> Origen del ajuste: la auditoría responsive del handoff
> (`docs/handoff-movil-2026-10-18.md`, H15 y H16). Cuenta 31 bloques
> `max-width` de ancho en 32 archivos CSS, `min-width: 768px` que choca con
> `max-width: 768px` justo a 768 px, y media queries repetidas como texto en
> `Hero.tsx`, `CTA1.tsx`, `CardCarousel.tsx`, `Navbar.tsx` y
> `usePinnedScene.ts`.
>
> Alcance nuevo (el de arriba queda reemplazado):
> 1. **Conjunto cerrado:** base móvil sin `@media`; `(min-width: 640px)`,
>    `(min-width: 769px)` (escritorio, el corte principal),
>    `(min-width: 1025px)` y `(min-width: 1280px)`; y
>    `(min-height: 720px)`, solo combinado con 769 para las escenas fijas.
>    Documentado en `src/styles/tokens/breakpoints.css` (con las variables
>    alineadas al conjunto) y con nombre en `src/config/breakpoints.ts`
>    (`MEDIA`), que es lo que usa `useMediaQuery`.
> 2. **Test** (`RNF-MANT-004`): recorre los `.css` de `src/` y falla si
>    aparece un `max-width` de ancho en un `@media` o un corte fuera del
>    conjunto. Mientras dure la migración, lleva una lista de archivos
>    pendientes que solo puede achicarse: cada ticket de grupo saca los suyos,
>    y un archivo nuevo o ya migrado que vuelva a `max-width` falla.
> 3. **Reglas:** ADR-009 en `architecture.md`, regla dura en `CLAUDE.md`
>    (regla 5), `engineering-guidelines.md`, skill `diseno-visual` y chequeo
>    4 de `design-tokens-auditor`.
> 4. Este ticket no migra secciones: eso lo hacen `BR-080` a `BR-083`. Cierra
>    cuando los cuatro estén hechos y la lista de pendientes quede vacía.
>
> Criterios de aceptación nuevos:
> 1. `src/config/breakpoints.ts` exporta las queries del conjunto y
>    ningún archivo de `src/` escribe una media query de ancho como texto
>    suelto (test).
> 2. El test de cortes está en verde con la lista de pendientes, y falla si se
>    agrega un `max-width` de ancho a un archivo que no está en ella (se
>    prueba).
> 3. ADR-009, la regla 5 de `CLAUDE.md`, `engineering-guidelines.md`,
>    `diseno-visual` y `design-tokens-auditor` dicen lo mismo.
> 4. Al cierre: lista de pendientes vacía y CP-COMP-001 en 320, 390, 640,
>    768, 769, 1024, 1025, 1280 y 1920 px.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-024).


#### BR-046 — Leer la hoja desde `.env` y en desarrollo

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-040
- Estado: Hecho (2026-10-14, rama `feat/br-046-env-local` → master, PR #15)
- Historia de usuario: HU-CNT-001
- RF/RNF: `RNF-CONF-003`

**Origen (2026-10-13):** el usuario pidió un `.env` para cargar las variables de
la hoja. Al revisarlo se vio que el plugin solo leía las variables del sistema y
que `npm run dev` nunca leía la hoja: ni un `.env` ni el servidor local
servían para verla. Además el README no decía de dónde se sacan los valores.

Alcance:
1. El plugin lee `.env` / `.env.local` (con `loadEnv`); las variables del
   sistema, si no están vacías, ganan.
2. `npm run dev` lee la hoja una vez al arrancar (un cambio en la hoja pide
   reiniciar). Los tests no leen `.env` ni salen a la red.
3. README: sección «De dónde sacar las variables»; `.env.example` actualizado.

Criterios de aceptación:
1. Con `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` en `.env`, `npm run dev` muestra
   el contenido de la hoja. **Esta prueba la hace el usuario** con su hoja real.
2. Sin `.env` el sitio sigue usando el respaldo y no hace ninguna petición.

#### BR-047 — El navegador relee la hoja: cambios sin desplegar

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-040
- Estado: Hecho (2026-10-14, rama `feat/br-047-contenido-en-vivo` → master, PR #16)
- Historia de usuario: HU-CNT-001 (CA-06, CA-07)
- RF/RNF: `RF-CNT-006`, `RNF-CONF-003`, `RNF-SEG-004`

**Origen (2026-10-13):** el usuario esperaba que un cambio en la hoja se viera
sin volver a desplegar. El diseño de `BR-040` lee la hoja solo al construir
(`ADR-008`), así que cada cambio exigía un redeploy. El usuario eligió leerla
también desde el navegador, sabiendo que lo publicado en la hoja es público.

Alcance:
1. El build lee la hoja como hasta ahora y deja el contenido como punto de
   partida y respaldo; además entrega al navegador el identificador y los gid
   (`virtual:site-sheet`).
2. `ContentProvider` muestra ese contenido y, al terminar de cargar la página,
   pide el CSV, lo valida con el mismo código y lo reemplaza. Una pestaña que
   falla conserva el contenido del build. El código de lectura se carga con
   `import()` solo si hay hoja.
3. Las páginas leen con `useSiteContent()` / `useSiteText()`.
4. CSP: `connect-src` permite `docs.google.com` y `*.googleusercontent.com`.
5. `ADR-008` actualizado con fecha; `HU-CNT-001` con CA-06 y CA-07 (CA-05
   reemplazado).

Criterios de aceptación:
1. Cambiar un nombre en la hoja y recargar el sitio lo muestra sin reconstruir
   (e2e en Chrome real).
2. Con la hoja caída o con una fila inválida, el sitio muestra el contenido del
   build.
3. Sin hoja configurada no hay peticiones a Google ni código de lectura en la
   página inicial.
4. **Lo comprueba el usuario** en producción: definir las dos variables en
   Vercel, desplegar una vez, editar la hoja y ver el cambio a los 5 o 6 minutos.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-047).

---

#### BR-048 — Datos de contacto, sucursales y redes desde la hoja

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-047
- Estado: Hecho (2026-10-14, rama `feat/br-048-negocio-desde-la-hoja` → master, PR #17)
- Historia de usuario: HU-CNT-003
- RF/RNF: `RF-CNT-007`, `RNF-DATOS-001`

**Origen (2026-10-13):** el usuario pidió que también se editen desde la hoja
los datos de la página de ubicación y contacto, los enlaces a WhatsApp y
AgendaPro, y los del footer (redes sociales, etc.). Hoy viven en `src/config/`
y `src/data/locationsData.ts`, y `CLAUDE.md` (regla 4) y `RNF-DATOS-001` los
fijan ahí: **esto cambia esa regla, por decisión del usuario**.

Decisiones tomadas por defecto el 2026-10-13 (el usuario dijo «procedamos»;
**por confirmar**):
1. Dos pestañas: `negocio` (clave/valor: teléfono, WhatsApp y su mensaje,
   correo, enlace y texto de reservas, cuatro horarios, tres redes) y
   `sucursales` (id, nombre, dirección, ciudad, teléfono, correo, WhatsApp,
   mapa y tres horarios). El dueño escribe lo que ve una persona; los enlaces
   (`tel:`, `mailto:`, WhatsApp) los arma el sitio.
2. `index.html` (JSON-LD, meta) y el sitemap son estáticos: **no cambian con
   la hoja**, solo al desplegar. Los valores de origen siguen en
   `src/config/constants.ts` y `src/data/locationsData.ts`.
3. Validación: teléfono de 8 a 15 dígitos, correo con `@` y punto, enlaces
   solo `https://`, mapa solo de Google Maps (lo que permite la CSP). Un valor
   inválido rechaza **toda** la pestaña y conserva lo anterior.
4. Cambios de datos visibles: `CONTACT.whatsapp.display` pasa de
   `+56 9 1234 5678` (de muestra) a `+56 9 3109 4222`, el número al que ya
   apuntaba el enlace; y `tel:+1234567890` pasa a `tel:1234567890`, para que el
   enlace salga del mismo número que se muestra (siguen siendo de muestra hasta
   `BR-005`).

Criterios de aceptación:
1. Cambiar un teléfono o una URL de AgendaPro en la hoja se ve en el sitio sin
   desplegar, en la página de ubicación y en el footer (e2e en Chrome real).
2. Un valor inválido conserva el dato del build y avisa en el registro.
3. **Lo comprueba el usuario:** crear las pestañas `negocio` y `sucursales` desde
   las plantillas, publicarlas, agregar sus `gid` a `CONTENT_SHEET_GIDS`, y ver el
   cambio de un teléfono en el footer.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-048).


#### BR-080 — Mobile-first: navbar, footer y estilos globales

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-024
- Estado: Hecho (2026-12-11, rama `refactor/br-080-mobile-first-navbar-footer` → master, PR #37 y #38). Ver el
  [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — refactor sin cambio visible (decisión del usuario, 2026-10-18).
- RF/RNF: `RNF-MANT-004`, `RNF-COMP-001`

**Origen (2026-10-18):** el usuario decidió migrar todo el CSS a mobile-first
(`BR-024`). Este grupo: `Navbar.module.css`, `Footer.module.css`
(`max-width: 968px`), `styles/global.css`, `styles/mixins.css` (7 bloques,
con `767px` y `min-width: 768px`), `styles/performance.css` y
`styles/shared/page.css`; y el `resize` con `innerWidth > 768` de
`Navbar.tsx:23`, que pasa a `useMediaQuery(MEDIA…)`.

Alcance:
1. Base móvil sin `@media` y escritorio con los cortes del conjunto de
   `BR-024`; los archivos del grupo salen de la lista de pendientes del test.
2. **Sin cambio visual**, salvo donde un corte fuera del conjunto se mueve al
   más cercano (968 → 1025 en el footer). Esa franja se documenta.
3. Los arreglos de la navbar del handoff (H1, H2, H3) **no** entran aquí:
   van en su propio ticket, sobre esta base.

Criterios de aceptación:
1. Capturas antes y después iguales en 320, 390, 768, 769, 1024, 1025,
   1280 y 1920 px, en la home y en `/ubicacion`, con el menú móvil abierto y
   cerrado. Las únicas diferencias son las de la franja documentada.
2. El test de cortes (`RNF-MANT-004`) pasa sin estos archivos en la lista de
   pendientes.
3. CP-COMP-001: sin scroll horizontal entre 320 y 1920 px.


#### BR-081 — Mobile-first: secciones de la home

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-024
- Estado: Hecho (2026-12-11, PR #38 → master). Ver el [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — refactor sin cambio visible (decisión del usuario, 2026-10-18).
- RF/RNF: `RNF-MANT-004`, `RNF-COMP-001`, `RNF-PERF-002`

**Origen (2026-10-18):** migración a mobile-first (`BR-024`). Este grupo:
los módulos de Hero (4 bloques), CTA1 (2), SocialProof1 (4), Benefits (3),
Reviews (2), Features (2), SocialProof2 (4, con 1200 y 1600 px) y CTA2 (1);
las queries de JS de `Hero.tsx:40` (se lee una vez en un `useState`, no
reacciona al rotar), `CTA1.tsx:57` y `usePinnedScene.ts:13`, que pasan a
`MEDIA`.

Alcance:
1. Base móvil y escritorio con `min-width: 769px` (y 1025 o 1280 donde hoy
   hay 1024, 1200 o 1600). Los archivos salen de la lista de pendientes.
2. **Sin cambio visual** en la home ni en las escenas fijas, salvo las franjas
   de cortes que se mueven (1200 y 1600 de SocialProof2), documentadas.
3. Los arreglos de escenas fijas en escritorio bajo (H4) y los huecos
   verticales (H5) del handoff van en tickets propios.

Criterios de aceptación:
1. Capturas antes y después iguales en 320, 390, 768, 769, 1024, 1025,
   1280 y 1920 px de cada sección, y en tres puntos del recorrido de cada
   escena fija a 1440 px. Solo cambian las franjas documentadas.
2. Los tests existentes de cada sección siguen en verde (los que leen el
   bloque `max-width: 768px` se reescriben contra el bloque nuevo, con la
   misma intención).
3. CLS de la home sin cambios (Lighthouse móvil, alternado con `master`).


#### BR-082 — Mobile-first: páginas internas

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-024
- Estado: Hecho (2026-12-11, PR #38 → master). Ver el [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — refactor sin cambio visible (decisión del usuario, 2026-10-18).
- RF/RNF: `RNF-MANT-004`, `RNF-COMP-001`

**Origen (2026-10-18):** migración a mobile-first (`BR-024`). Este grupo:
`AboutPage`, `FAQPage`, `LocationPage` (con `max-width: 968px`),
`ServicesPage` y `PageHero`.

Alcance:
1. Base móvil y escritorio con los cortes del conjunto; 968 → 1025 en
   `LocationPage`, documentado. Los archivos salen de la lista de pendientes.
2. Sin cambio visual. El carrusel de Servicios (H8) y el desborde de
   `/nosotros` (H7) van en tickets propios.

Criterios de aceptación:
1. Capturas antes y después iguales en 320, 390, 768, 769, 1024, 1025,
   1280 y 1920 px de `/nosotros`, `/faq`, `/ubicacion` y `/servicios`.
2. El test de cortes pasa sin estos archivos en la lista de pendientes.


#### BR-083 — Mobile-first: componentes comunes

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-024
- Estado: Hecho (2026-12-11, PR #38 → master). Ver el [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — refactor sin cambio visible (decisión del usuario, 2026-10-18).
- RF/RNF: `RNF-MANT-004`, `RNF-COMP-001`

**Origen (2026-10-18):** migración a mobile-first (`BR-024`). Este grupo:
`CardCarousel` (CSS y su `matchMedia` propio en `CardCarousel.tsx:24,51`),
`Honeycomb`, `HoneycombPage`, `ModalDialog`, `BarberProfileDialog` (los
cuatro con `min-width: 768px`, que choca a 768 px) y `CatastrophicError`
(`max-width: 640px`).

Alcance:
1. Base móvil y los cortes del conjunto; `min-width: 768px` → 769 (cambia
   solo el ancho de 768 px exacto, documentado). `CardCarousel` usa
   `useMediaQuery(MEDIA…)` en vez de su propio `matchMedia`.
2. Sin cambio visual fuera de 768 px exacto.

Criterios de aceptación:
1. Capturas antes y después iguales en 320, 390, 769, 1024 y 1920 px de los
   carruseles de la home, `/equipo` con la ficha abierta, `/productos` y la
   pantalla de error. A 768 px se ve la versión móvil (antes, mezclada).
2. El test de cortes pasa con la lista de pendientes vacía si este es el
   último grupo.

#### BR-166 — Estilos globales en una capa de menor prioridad: que los módulos no tengan que deshacerlos

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda de estilos (`ADR-002`).
- RF/RNF: `RNF-A11Y-004`

**Origen (2026-12-14):** auditoría de deuda técnica. De los 21 rodeos comentados del código, 12 son módulos que
deshacen una regla global: los casos de «sin esto manda el `a:hover` global», los `h1`–`h6` con color y peso propios y
el `max-width` global de las imágenes. Ejemplos: `CTA2.module.css:146`, `PromiseSection.module.css:175`,
`WelcomePromo.module.css:59`, `CTA1.module.css:319`, `typography.css:68`, `CardCarousel.tsx:129` y
`Honeycomb.module.css:6`.

**Causa:** `src/styles/global.css:27-60` y `:89-96` y `src/styles/reset.css:36` estilan elementos (`a`, `a:hover`,
`h1`–`h6`, `img`) sin capa. Un selector como `a:hover` (especificidad 0,1,1) le gana a la clase de un módulo (0,1,0),
así que cada componente que quiere otro color o tamaño tiene que subir la especificidad o repetir la regla.

**Arreglo:** poner `reset.css` y las reglas de elementos de `global.css` dentro de `@layer` (por ejemplo
`@layer reset, base;`). Los estilos fuera de una capa siempre le ganan a los que están en una, sin importar la
especificidad, así que los CSS Modules (sin capa) mandan sin rodeos. Después, borrar uno por uno los parches que
dejen de hacer falta. Los tokens (`:root`) quedan fuera de las capas. `src/index.css` no se importa y es de
`BR-023`: no entra aquí.

Criterios de aceptación:
1. Las reglas de elementos de `reset.css` y `global.css` están dentro de una capa declarada.
2. Los parches «sin esto manda el global» ya no existen, o los que queden explican por qué.
3. Capturas antes y después iguales de las 8 rutas a 390 y 1280 px, en las dos sucursales, con los enlaces en
   reposo, con `:hover` y con `:focus-visible`.
4. `contrast.e2e.test.ts` y el anillo de foco siguen pasando (`RNF-A11Y-004`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-166).

#### BR-170 — Tamaños, radios, sombras y capas a tokens, y una cabecera de página común

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-021
- Estado: Propuesta
- Historia de usuario: no aplica — deuda de estilos (`ADR-002`).
- RF/RNF: `RNF-MANT-003`

**Origen (2026-12-15):** auditoría del sistema de estilos. `BR-022` pasó los colores a tokens; los tamaños quedaron
escritos a mano.
- **71 `font-size` con un valor literal** en 14 archivos. Unos 50 tienen un token equivalente (por ejemplo, `1rem` es
  `--font-size-base` y `18px` es `--font-size-lg`). Se concentran en `FAQPage.module.css` (16), `AboutPage.module.css`
  (12), `CTA1.module.css` (7), `SocialProofLaSerena.module.css` (7), `CatastrophicError.module.css` (6) y
  `ServicesPage.module.css` (6). `28px` y `15px` se repiten y no tienen token.
- **13 `border-radius` literales con token equivalente:** `8px` (`CTA2.module.css:131,160,187`,
  `FAQPage.module.css:164,255`, `CatastrophicError.module.css:81`), `12px`, `16px` y `1.5rem`.
- **29 `box-shadow` con desplazamientos escritos a mano** en 18 archivos. Repiten `0 4px 12px`, `0 12px 24px` y
  `0 15px 50px`, y ninguno coincide con `--shadow-*`.
- **4 `z-index` fuera de la escala** de `z-index.css` (máximo 1700): `ConsentBanner.module.css:7` (10000),
  `SkipLink.module.css:9` (9999) y `ScrollProgressBar.module.css:14,21` (9998 y 9999). Solo 6 lugares usan
  `var(--z-index-*)`.
- **Cabecera de página duplicada:** `AboutPage.module.css:1-87` y `FAQPage.module.css:1-87` son iguales salvo el ancho
  del contenedor, y `LocationPage.module.css` parece seguir el mismo patrón. `styles/shared/page.css`, que era la base
  común, quedó sin uso.

Depende de `BR-021` porque hoy `variables.css` decide qué sombras se ven: hay que saber cuáles son los valores
definitivos antes de migrar.

Alcance:
1. Migrar a token cada valor que coincide exactamente con uno.
2. Crear tokens solo para los valores que el diseño repite (`28px`, `15px`, una sombra de tarjeta), no para cada caso.
3. Ubicar el aviso de consentimiento, el enlace de salto y la barra de progreso en la escala de `z-index`, con tokens
   nuevos si hace falta.
4. Una cabecera de página común (en `PageHero` o un módulo compartido) para Nosotros, Preguntas frecuentes y
   Ubicación.

Criterios de aceptación:
1. Ningún `z-index` mayor que 10 queda fuera de `var(--z-index-*)`.
2. Ningún `font-size`, `border-radius` ni `box-shadow` literal coincide con un token que ya existe (test, como el de
   colores de `landingTokens.test.ts`).
3. Capturas antes y después iguales de las 8 rutas a 390 y 1280 px, en las dos sucursales.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-170).

---

### Épica E — Animación y scroll

#### BR-014 — Lenis sin fugas ni observadores globales

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-004
- Estado: Hecho (2026-12-11, commit `6bbd84b` en master; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-rendimiento).
- Historia de usuario: HU-EXP-001 (CA-02)
- RF/RNF: `RNF-PERF-006`

**Origen (2026-10-12):** `useLenis` observa todo `document.body` con un
`MutationObserver` y llama a `lenis.resize()` en cada cambio de `style`
(framer-motion muta `style` en cada frame); `useLenisScroll` pierde el
cleanup del reintento; `useLenisScrollActive` no se suscribe si Lenis no
existe al montar; varios hooks leen `window.lenis`.

Alcance:
1. Patrón `useLenis` de RadarOP: un `ResizeObserver` acotado, limpieza al
   desmontar.
2. Todos los consumidores leen la instancia del contexto; se elimina
   `window.lenis` y su `declare global` duplicado.
3. `useScrollToSection` con offset del navbar y recurso a
   `scrollIntoView` si Lenis no está.

Criterios de aceptación:
1. Ningún listener ni observer queda vivo tras desmontar (test del hook).
2. Una búsqueda de `window.lenis` en `src/` no devuelve resultados.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-014).

#### BR-015 — Cero re-renders por scroll

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-014
- Estado: Hecho (2026-12-11, commit `b782290` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-rendimiento).
- Historia de usuario: HU-EXP-001 (CA-02)
- RF/RNF: `RNF-PERF-006`

**Origen (2026-10-12):** `useLenisScroll` hace `setState` en cada evento de
scroll; `ScrollProgressBar`, `SocialProof1`, `SocialProof2` y `CTA2` se
re-renderizan a ~60 fps.

Alcance:
1. Pasar el progreso y la dirección de scroll a `MotionValue`
   (`useScroll`, `useMotionValueEvent` solo cuando cambia un umbral).
2. `ScrollProgressBar` con `scaleX` sobre un `MotionValue` (patrón de
   RadarOP).

Criterios de aceptación:
1. CP-PERF-006: el Profiler no registra renders de esos componentes
   mientras se hace scroll.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-015).

#### BR-016 — Parallax liviano y variantes compartidas

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-015
- Estado: En curso (rama `feat/br-016-parallax-liviano`; parte 1 y 2 hechas en local; falta medir en el preview; parte 3 pendiente de decisión)
- Historia de usuario: HU-EXP-001 (CA-01, CA-02)
- RF/RNF: `RNF-PERF-003`, `RNF-PERF-006`

**Origen (2026-10-12):** `useParallaxLayers` crea siempre 12
`useTransform` por sección aunque use 2; `SocialProof1` suma 11
transforms y ~19 `motion.div` decorativos.

Alcance:
1. `useParallaxLayers` crea solo las capas que se piden.
2. Variantes compartidas `fadeUp`, `fadeIn`, `scaleIn`, `staggerContainer`
   con una curva común, entrada con `whileInView` + `once` (patrón de
   RadarOP) en `animations.config.ts`.
3. Reducir los decorativos de `SocialProof1` a los que se ven.
   **Pendiente (2026-10-12):** requiere ver la sección renderizada para
   decidir cuáles se pueden quitar sin cambiar el diseño; no se hizo a
   ciegas. Se redujo lo que es visualmente idéntico (transforms
   compartidos en x e y).

Criterios de aceptación:
1. CP-PERF-003 y CP-PERF-006 pasan en la home.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-016).

#### BR-017 — Respetar `prefers-reduced-motion` en JavaScript

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-12-11, commit `e190500` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-rendimiento).
- Historia de usuario: HU-EXP-002 (CA-02)
- RF/RNF: `RNF-A11Y-003`

**Origen (2026-10-12):** la preferencia solo se aplica en CSS; el parallax
de framer-motion y Lenis la ignoran.

Alcance:
1. `MotionConfig reducedMotion="user"` en la raíz.
2. Con `useReducedMotion()`: sin parallax (transform fijo) y sin Lenis.

Criterios de aceptación:
1. CP-A11Y-003 pasa en las 7 rutas.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-017).

#### BR-018 — Transiciones de página

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-017, BR-123
- Estado: Hecho (2026-11-29, rama `feat/br-018-cortina-rutas` → master, PR #78)
- Historia de usuario: HU-EXP-001, HU-EXP-004 (CA-43)
- RF/RNF: `RNF-CONF-004`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-005`, `RNF-PERF-002`, `RNF-PERF-003`

**Origen (2026-10-12):** patrón de RadarOP (`AnimatePresence mode="wait"`
por `pathname`, fundido corto, desactivado con reduced motion). Absorbe el
ex `B010` (shared layout transitions).

> **Alcance ajustado (2026-11-28, decisión del usuario):** tras ver el loader de `BR-123`, el usuario pidió una
> transición entre rutas como las de otros sitios, que **enmascare cómo se monta la página**. Hoy, al navegar, quedan a la
> vista el salto de scroll de `ScrollToTop`, el fallback `Loading` si la página aún se descarga y los elementos que montan
> en `opacity: 0` antes de su entrada. De tres opciones (View Transitions con `<Link viewTransition>`, cortina de marca,
> reusar el letrero de `index.html`), eligió la **cortina diagonal de marca**, hecha con una **capa de framer-motion** y no
> con View Transitions: funciona en todos los navegadores y tapa también las descargas lentas. Pasa de P3/S a P2/M y
> reemplaza al fundido de 150–200 ms. Se decidió ampliar este ticket en vez de abrir otro.
>
> **Alcance ajustado (2026-11-28, decisión del usuario, tras verla en movimiento):** el panel que cruzaba la pantalla
> de lado a lado **mareaba**, y mientras tapaba solo se veía una tijera, sin que se entendiera para qué. Eligió:
> (1) **un fundido** (solo opacidad, ~200 ms al aparecer y ~250 ms al irse), sin desplazamiento ni inclinación;
> (2) **el letrero de neón encendido sobre la pared de ladrillo**, una versión quieta del loader de `BR-123`, con los
> trazados de `src/assets/neon-name.svg`. Reemplaza en los puntos 2 y 6 de abajo a «diagonal», «el ángulo de la
> cortina de sucursal» y «la tijera de neón», y en el criterio 1 a «entra». Se descartaron el barrido diagonal con
> recorte y un desplazamiento corto.
>
> **Alcance ajustado (2026-11-28, decisión del usuario, tras verla de nuevo):** (1) **dura al menos 1 s en total**
> (200 ms de entrada, ~550 ms sostenida y 250 ms de salida; antes se iba en cuanto la página estaba lista, sobre ~450 ms);
> (2) **una sola vez por ruta**: lleva cortina solo la primera vez que se abre una ruta en esa carga de página, que es
> cuando se descarga; una vez pintada, volver a ella no la lleva. La lista de rutas pintadas vive en memoria, así que
> al recargar el sitio se reinicia (la ruta de entrada la cubre el letrero de `BR-123`); (3) **en La Serena la pared no
> es de ladrillo sino de tablones de madera con cuatro cañas de bambú**, tanto en la cortina como en el loader de entrada
> de `index.html` (ajuste a `BR-123`, que sigue `En curso`, hecho aquí para que las dos escenas queden iguales). Reemplaza
> en los criterios de abajo «cada navegación» por «la primera vez que se abre una ruta» y el máximo de ~600 ms por un
> mínimo de 1 s.

Alcance:
1. ~~Fundido de 150–200 ms entre rutas.~~ Reemplazado por lo de abajo (2026-11-28).
2. **Cortina diagonal de marca** al navegar entre rutas: entra en ~250 ms con el ángulo de la cortina de sucursal
   (`withBranchTransition`, `BR-105`) para que las dos se lean como una sola, con la tijera de neón al centro. Debajo
   ocurren el cambio de ruta y el salto de scroll.
3. **Sale cuando la página nueva avisa que está pintada**, con la señal de `PageReady` de `BR-123`. Así tapa también la
   descarga de una página `lazy()`. Con la página en caché, ~500 ms en total.
4. **No corre en la primera carga** (la cubre el letrero de `BR-123`) ni en el cambio de sucursal, que ya tiene su cortina.
   Tampoco al cambiar solo el hash o los parámetros de búsqueda.
5. **Accesibilidad:** al terminar, el foco va al `<h1>` de la página nueva. La cortina es `aria-hidden` y no atrapa el
   foco. Con reducir movimiento, un fundido corto sin desplazamiento.
6. Solo anima `transform` y `opacity`; las variantes van en `src/config/animations.config.ts`.

Criterios de aceptación:
1. Al navegar entre dos rutas, la cortina entra, tapa el cambio de página y el salto de scroll, y sale con la página nueva
   ya pintada; con la página en caché el ciclo completo dura como mucho ~600 ms (HU-EXP-004 CA-43).
2. Al navegar a una página que todavía se descarga (CPU 4x y 4G lenta en el preview), no se ve el fallback genérico ni
   una pantalla vacía: la cortina espera a la página (CP-CONF-004).
3. En la primera carga y en el cambio de sucursal no aparece.
4. Al terminar, el foco está en el `<h1>` de la página nueva y un lector de pantalla lo anuncia; la cortina no se anuncia
   (CP-A11Y-002).
5. Con reducir movimiento hay un fundido corto, sin desplazamiento ni destellos (CP-A11Y-003, CP-A11Y-005).
6. CLS sigue en 0 y el TBT móvil de la home no empeora frente a la línea base (CP-PERF-002, CP-PERF-003).

#### BR-049 — El smooth scroll no se percibe y su implementación tiene redundancias

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-014, BR-017
- Estado: Hecho (2026-10-13, rama `fix/br-049-smooth-scroll` → master, PR #19)
- Historia de usuario: HU-EXP-001 (CA-02)
- RF/RNF: `RNF-PERF-006`, `RNF-A11Y-003`

**Origen (2026-10-13):** el dueño del sitio no ve el efecto de Lenis; el
scroll se siente igual que el nativo. Revisión del código:
`useLenis.ts:11` fija `duration: 0.25`; `reset.css:67` deja
`html { scroll-behavior: smooth }` (el comentario de `global.css:15` dice
que se removió); no se importa `lenis/dist/lenis.css`.

**Causa:**
1. Con `duration: 0.25` la interpolación dura 250 ms y no se distingue del
   scroll nativo.
2. El `scroll-behavior: smooth` nativo se suma al de Lenis: dos suavizados
   sobre el mismo desplazamiento. Lenis exige `scroll-behavior: auto`
   mientras está activo, y eso lo resuelve `lenis.css`.
3. Redundancias que no producen el defecto pero sí complejidad:
   - loop `requestAnimationFrame` manual (Lenis trae `autoRaf`);
   - `ResizeObserver` sobre `body` que duplica `autoResize: true`;
   - dos mecanismos de "listo" (`rAF` en el hook y `setTimeout` de 100 ms
     con un segundo `resize()` en `LenisContext`);
   - `setLenisInstance(null)` en el cleanup;
   - `useLenis` (crea la instancia) y `useLenisContext` (la consume) tienen
     nombres que se confunden.

**Arreglo:**
1. `duration` con un valor perceptible (~1,2 s), en la constante de config.
2. Importar `lenis/dist/lenis.css` y quitar `scroll-behavior: smooth` de
   `reset.css`; sin Lenis (reduced motion o fallo) el scroll vuelve a ser
   nativo sin suavizado.
3. `autoRaf: true`, sin loop manual; sin `ResizeObserver` propio (confirmar
   contra Lenis 1.3 que `autoResize` cubre el alto del contenido).
4. Un solo punto de "listo": el hook publica la instancia y `isReady` se
   deriva de ella, sin `setTimeout` ni segundo `resize()`.
5. Renombrar el hook que crea la instancia (p. ej. `useLenisInstance`) y
   quitar el `setState` del cleanup.
6. Se conserva `prefers-reduced-motion` sin Lenis (BR-017) y sin leer
   `window.lenis`.
7. La config de Lenis se tipa con `LenisOptions`, y la práctica queda en
   `engineering-guidelines.md` §14 y en el agente `calidad-codigo-auditor`
   (decisión del 2026-10-13).

Criterios de aceptación:
1. Con movimiento normal, `html` tiene la clase `lenis` y una rueda de
   ratón produce un desplazamiento interpolado de ≥ 1 s (verificado en el
   preview de Vercel).
2. Con `prefers-reduced-motion: reduce` no se crea Lenis y el scroll es
   nativo, sin `scroll-behavior: smooth` (CP-A11Y-003).
3. Ningún listener, observer ni `rAF` queda vivo tras desmontar (test del
   hook, `HU-EXP-001 CA-02`).
4. `ScrollToTop` y la navegación por anclas siguen funcionando en las 7
   rutas.
5. CP-PERF-006 no empeora.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-049).

---

#### BR-135 — Cortina entre rutas más simple y declarativa (refactor sin cambio de comportamiento)

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-018
- Estado: Hecho (2026-12-06, rama `refactor/br-135-cortina-declarativa` → master, PR #89)
- Historia de usuario: no aplica — deuda técnica sin cambio visible (el comportamiento sigue siendo el de `HU-EXP-004 CA-43`).
- RF/RNF: `RNF-MANT-002` (la cobertura de `src/transition/` no baja)

**Origen (2026-12-01):** revisión de la cortina de `BR-018` con el usuario. La secuencia (tapar → cambiar la página
detrás → esperar a que la nueva se pinte y a que pase el mínimo → destapar → poner el foco) no está escrita en ningún
lugar: está repartida entre un store global del módulo (`curtainState.ts`: `useSyncExternalStore`, listeners y dos
timers), un reducer con 4 fases, 2 banderas y 6 eventos, `CurtainOutlet.tsx` (con `setState` en el render para congelar
la página vieja) y `RouteCurtain.tsx`, que devuelve eventos al store desde `onAnimationComplete`. `ScrollToTop.tsx:23`
repite `shouldCoverNavigation` solo para no pisar el scroll de la cortina, y `Layout.tsx:40` todavía dice «Cortina
diagonal». **Decisión del usuario (2026-12-01):** simplificarla y hacer el código más declarativo.

Alcance:
1. Un solo componente `CurtainOutlet` (outlet y cortina), con la lógica en un hook `useRouteCurtain()`. Se quitan el
   store del módulo, `useSyncExternalStore`, `dispatchCurtain` y `curtainReducer`.
2. El estado de cada navegación con cortina vive en un objeto (`key`, página vieja, `covered`, `ready`, `minElapsed`):
   una navegación nueva lo reemplaza entero, sin timers ni banderas que reiniciar a mano.
3. La visibilidad se deriva y no se guarda: `covering = navegando && !(covered && ready && minElapsed)`.
4. `RouteCurtain` pasa a ser presentacional (props `show`, `onCovered`, `onHidden`), en un portal, con
   `<AnimatePresence>` e `initial`/`animate`/`exit`; el foco va en `onExitComplete`.
5. Los timers (mínimo y salvavidas `MAX_COVERED_MS`) con un hook declarativo `useTimeout(fn, ms, activo)`.
6. El scroll sigue a la página que se muestra, no a la URL: una sola regla para la navegación con cortina y sin ella, y
   `ScrollToTop` deja de importar `shouldCoverNavigation`. Se respeta la excepción del hero completo (`BR-128`).
7. Se conservan `shouldCoverNavigation`, `CURTAIN_TIMING`, el letrero (`neonSign.ts`, `RouteCurtain.module.css`) y
   `PageMounted` como señal de «ya se pintó» dentro del `Suspense`. Se corrige el comentario de `Layout.tsx:40`.

Criterios de aceptación:
1. Los tests de comportamiento de `CurtainOutlet.test.tsx` pasan sin cambiar sus aserciones (tapa con la página vieja a
   la vista, espera una página `lazy()`, dura al menos 1 s, foco en el `<h1>`, una vez por ruta, sin cortina en la
   primera carga ni en el cambio de sucursal) (`HU-EXP-004 CA-43`). Solo se ajusta el montaje si deja de hacer falta
   `vi.resetModules()`.
2. `src/transition/` no tiene estado global del módulo ni `useSyncExternalStore`, y ningún `setTimeout` fuera de
   `useTimeout`.
3. `ScrollToTop` no importa nada de `src/transition/`; el scroll sube con la página tapada en la navegación con cortina y
   al instante sin ella, y el logo sigue aterrizando en el hero completo (`BR-128`).
4. Con reducir movimiento, el fundido es el corto de `CURTAIN_TIMING.REDUCED_MS` (`CP-A11Y-003`).
5. Verificado en el preview de Vercel: navegación a una ruta nueva, a una ya vista y cambio de sucursal, en móvil y
   escritorio, igual que antes.

> **Alcance ajustado (2026-12-01, al implementar):** la cortina no puede vivir dentro del `Suspense` de las páginas,
> porque se ocultaría cuando una página se suspende. El estado va en `<RouteTransition>`, un componente con `children`
> que envuelve el `<main>` y dibuja la cortina como hermana. `CurtainOutlet` lo lee por contexto. Con eso el portal del
> punto 4 sobra. `ScrollToTop` lo monta `RouteTransition` en lugar de `App.tsx`.

> **Relación con `BR-129`:** ese bug revisa el orden entre `resetScroll`, `ScrollToTop` y `CurtainOutlet`. Este refactor
> cambia ese orden: si `BR-129` se hace después, parte de la regla única del punto 6 del alcance.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-135).

#### BR-163 — Scroll sin re-renders: el `will-change` del Hero y del CTA1 sin estado de React

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-EXP-001 (CA-02)
- RF/RNF: `RNF-PERF-006`

**Origen (2026-12-14):** auditorías de rendimiento y de calidad de código. `useLenisScrollActive`
(`src/hooks/useScrollActive.ts:114-154`) llama a `setIsScrolling` desde `lenis.on('scroll')`. Lo usan `Hero.tsx:42`
(seis triángulos, líneas 94-150) y `CTA1.tsx:87`. Cada gesto de scroll re-renderiza el Hero y el CTA1 completos dos
veces: al empezar y al terminar. Es una excepción a la regla 6 de `CLAUDE.md` y a `architecture.md` §5 («el scroll no
re-renderiza ningún componente»), aunque el umbral de velocidad y el tiempo de espera la acotan. `CTA1.test.tsx:99`
fija ese detalle con una expresión regular sobre el código.

**Causa:** la clase `isAnimating`, que activa el `will-change`, se decide con estado de React en vez de escribirse en
el DOM.

**Arreglo:**
1. Medir primero si el `will-change` dinámico hace falta: framer-motion ya promueve la capa mientras anima. Si no
   cambia nada en el panel Performance, quitar el hook y la clase.
2. Si hace falta, que el callback de Lenis ponga y quite la clase en los elementos por un ref
   (`classList.toggle`), sin `setState`, como ya hace el carrusel de `HeroLaSerenaDesktop.tsx:124-128`.
3. Borrar el hook si queda sin uso (su versión con `window` ya la cubre `BR-025`) y reemplazar el test por texto de
   `CTA1.test.tsx:99` por uno de comportamiento.

Criterios de aceptación:
1. Con el Profiler de React grabando un scroll por la home, ni el Hero ni el CTA1 se renderizan por el scroll
   (`CP-PERF-006`, HU-EXP-001 CA-02).
2. Sin tareas largas nuevas durante el scroll ni cambio visible en los triángulos del Hero y en la foto del CTA1, en
   el preview a 390 y 1280 px.
3. Ningún componente del sitio llama a `setState` desde un evento de scroll de Lenis.

> **Alcance ajustado (2026-12-15, auditoría de SEO y rendimiento):** el mismo patrón está fijo, no dinámico, en tres
> capas: `CTA2.module.css:24,36` (`will-change: transform, filter` sobre una foto a pantalla completa, la más cara),
> `Honeycomb.module.css:115` (`.parallaxLayer`) y `HeroLaSerena.module.css:194` (`.titlePart`). Cada capa promovida
> ocupa memoria de GPU en el teléfono todo el tiempo. Se mide igual que el punto 1 del arreglo: si el trace a 390 px no
> muestra tirones sin la propiedad, se quita. Criterio añadido: ningún `will-change` fijo en una capa más grande que la
> pantalla, salvo que una medición lo justifique en un comentario. Esfuerzo: sigue en S.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-163).

#### BR-164 — `/servicios`: la fila de tarjetas no secuestra la rueda ni el trackpad

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-INFO-001, HU-EXP-002
- RF/RNF: `RNF-PERF-006`, `RNF-A11Y-002`

**Origen (2026-12-14):** auditoría de calidad de código. `src/hooks/useScrollContainer.ts:20-59` (del 2026-10-12, solo
lo usa `ServicesPage.tsx:19`): con el puntero sobre la fila de tarjetas, el hook detiene Lenis (`lenis.stop()`) y,
en cada evento de rueda, llama a `preventDefault` y suma `deltaY` al `scrollLeft`.

**Causa:** el hook resuelve a mano lo que Lenis ya trae (`data-lenis-prevent`, verificado en Lenis 1.3.17) y convierte
toda rueda vertical en horizontal.

Consecuencias:
- Quien baja por la página con la rueda y pasa el puntero por la fila queda atrapado: la página deja de bajar hasta
  recorrer la fila entera, y al llegar al final tampoco sigue.
- El desplazamiento horizontal del trackpad (`deltaX`) se ignora.
- El hook re-renderiza la página al entrar y salir el puntero (`setIsHovering`).

**Arreglo:** la fila usa `data-lenis-prevent` y el `overflow-x` nativo, y se borra el hook. Se decide con el usuario
si la rueda vertical debe seguir moviendo la fila hacia el lado: el patrón habitual es que la rueda baje la página y
la fila se mueva con el trackpad, Mayús + rueda, el arrastre táctil, el teclado o sus controles.

Criterios de aceptación:
1. Con mouse, la rueda sobre la fila no deja la página detenida: sigue bajando (o, si el usuario decide mantener la
   conversión, sigue bajando al llegar al final de la fila).
2. Con trackpad, el gesto horizontal mueve la fila y el vertical mueve la página.
3. En móvil, el arrastre horizontal mueve la fila y el vertical mueve la página, en el preview a 390 px.
4. Con teclado, las tarjetas de la fila se alcanzan con `Tab` y quedan a la vista al recibir el foco
   (HU-EXP-002 CA-01).
5. `useScrollContainer` ya no existe y nada detiene Lenis por el puntero.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-164).

---

### Épica F — Rendimiento e imágenes

#### BR-011 — Ruta crítica del LCP

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: En curso (rama `perf/br-011-ruta-critica-lcp`; hecho en local, falta confirmar en el preview)
- Historia de usuario: HU-EXP-001 (CA-01)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-004`

**Origen (2026-10-12):** `index.html` precarga
`/src/assets/hero_model_left_profile.png` (~1 MB), que el `<picture>` no
usa: descarga doble en la ruta del LCP. En todos los `<picture>` el WebP va
antes que el AVIF (el AVIF nunca se usa) y el `<img>` de respaldo apunta
al PNG original.

Alcance:
1. Quitar ese preload; precargar la imagen que de verdad es el LCP
   (`imagesrcset` del AVIF) o confiar en `fetchpriority="high"`.
2. ~~Orden `<source>` AVIF → WebP~~; `<img>` de respaldo en WebP.

> **Alcance ajustado (2026-10-12):** el orden AVIF → WebP **no se aplica**.
> Al medir, cada AVIF pesa entre 3 % y 28 % más que el WebP del mismo
> tamaño (hero 104 KB frente a 101 KB; fondo de Benefits 77 KB frente a
> 65 KB), así que ponerlo primero empeoraba la carga. Los `<source>` AVIF,
> que ningún navegador elegía, se eliminan junto con los archivos y la
> generación en el script.
3. Evaluar el preload de Montserrat 400/700 (ex `P002`) con medición.

Criterios de aceptación:
1. El PNG del hero no aparece en Network y el preload coincide con el
   `<picture>` (test `lcpPreload.test.ts`).
2. CP-PERF-001 (LCP ≤ 2,5 s) **no se alcanza con este ticket**: tras
   quitar el PNG el LCP baja de 7,5 s a 3,7 s en Lighthouse móvil local,
   pero el resto es retraso de render por el JavaScript inicial. Pasa a
   `BR-035`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-011).

#### BR-035 — Separar los vendors del chunk de la app

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-011
- Estado: En curso (rama `perf/br-035-js-inicial-home`; hecho en local, falta confirmar en el preview)
- Historia de usuario: HU-EXP-001 (CA-01)
- RF/RNF: `RNF-PERF-005`

**Origen (2026-10-12):** tras `BR-011`, Lighthouse móvil local mide LCP
3,7 s con la imagen ya descargada a los 0,5 s: retraso de render
3.277 ms. Se sospechó del JavaScript inicial de la home.

> **Alcance ajustado (2026-10-12, por medición):** el ticket nació como
> "cargar con `lazy()` las secciones bajo el pliegue". Se probó y se
> **descartó**: las siete secciones pesan 20 KB sin minificar, el LCP no
> se movió (3,5 s antes y después) y el TBT solo bajó ~30 ms. El análisis
> del chunk `index` (663 KB sin minificar) mostró dónde estaba el peso:
> **541 KB eran `react-dom`**, que `manualChunks` en forma de objeto dejaba
> en el chunk de la app. El ticket pasa a corregir eso.

Alcance:
1. `manualChunks` como función: `react`, `react-dom`, `react-router*` y
   `scheduler` en `react-vendor`; `framer-motion`, `motion-*` y `lenis` en
   `animation-vendor`; iconos y utilidades de clases en `ui-vendor`.
2. Medir la línea base de `RNF-PERF-005`.

Criterios de aceptación:
1. El chunk de la app baja de ~240 KB a ~79 KB sin minificar y `react-dom`
   queda en `react-vendor` (test `manualChunks.test.ts`).
2. JavaScript de la carga inicial ≤ 200 KB gzip (CP-PERF-005): 160 KB.
3. Un cambio solo en el código de la app no cambia el hash de
   `react-vendor` ni de `animation-vendor` (se comprueba en el segundo
   despliegue).

El LCP ≤ 2,5 s **no se resuelve aquí**: la causa es renderizar solo en el
cliente. Ver evidencia en `BR-034`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-035).

#### BR-012 — Optimizar las imágenes que quedaron fuera

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-011
- Estado: Hecho (2026-12-11, commit `de08f65` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-rendimiento).
- Historia de usuario: HU-EXP-001 (CA-01)
- RF/RNF: `RNF-PERF-002`, `RNF-PERF-004`

**Origen (2026-10-12):** `cta2_crew.png` (531 KB) sin optimizar y animando
`scale` + `filter`; logo del footer en PNG de 48 KB sin `width`/`height`;
~6 MB de PNG originales versionados; `service1.png` y `react.svg` sin uso.

Alcance:
1. Pasar todas las imágenes de contenido por el script de optimización,
   con variantes por ancho (`srcset`/`sizes`, ex `P014`).
2. `width`/`height` en toda `<img>` (ex `P003`).
3. Borrar los assets sin uso.

Criterios de aceptación:
1. CP-PERF-002 y CP-PERF-004 pasan en las 7 rutas. **Salvedad:** las
   imágenes de servicios, productos y equipo siguen viniendo de
   Unsplash hasta `BR-008`, así que esa parte de CP-PERF-004 (ninguna
   petición a dominios de terceros) no puede cumplirse aquí.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-012).

#### BR-013 — CSS crítico sin parpadeo

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-12-11, commit `346b0e1` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-rendimiento).
- Historia de usuario: HU-EXP-001 (CA-01)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`

**Origen (2026-10-12):** el `asyncCSSPlugin` de `vite.config.ts` convierte
**todos** los `<link rel=stylesheet>` en `preload` + `onload`, incluido el
CSS de la home: riesgo de contenido sin estilo (FOUC) y de CLS. Absorbe el
ex `P015` (critical CSS).

Alcance:
1. Medir con y sin el plugin.
2. Dejar bloqueante el CSS de la carga inicial y diferir solo el de rutas
   lazy, o retirar el plugin si no aporta. **Resultado: se retira** (el
   plugin solo tocaba el CSS principal del `index.html`; los CSS de rutas
   lazy los gestiona Vite aparte).
3. Si cambia o se retira el `onload` inline del plugin, actualizar o
   quitar su hash en la CSP de `vercel.json` (`BR-002`). **Hecho:**
   `script-src 'self'`.

Criterios de aceptación:
1. Sin FOUC visible en una carga con CPU 4x y 4G lenta; CP-PERF-001 y
   CP-PERF-002 no empeoran.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-013).

#### BR-144 — Imágenes: originales ordenados, variantes generadas en el build y prueba de AVIF

- Prioridad: P1 · Esfuerzo: L · Depende de: — (coordinar con `BR-011`, En curso, que toca el preload del LCP; y con
  `BR-142` para las fotos de los artistas)
- Estado: Hecho (2026-12-12, rama `refactor/br-144-imagenes` → master, PR #120; verificado en producción el 2026-12-12).
  Criterio 8 sin medir, por decisión del usuario (2026-12-12): el tiempo de build de Vercel no se registró. Ver el
  [registro](registro-construccion.md#br-144).
- Historia de usuario: no aplica — deuda técnica de mantenibilidad y rendimiento, sin cambios visibles.
- RF/RNF: `RNF-MANT-005`, `RNF-PERF-004`, `RNF-PERF-001`, `RNF-MANT-003`

> **Decisión del usuario (2026-12-11):** sube de P2 a P1, para que el proceso de imágenes quede listo antes de que lleguen las
> fotos del dueño de `BR-008` y `BR-121`, y esas fotos entren directamente al flujo nuevo.

**Origen (2026-12-11, auditoría de imágenes en producción; decisión del usuario el mismo día):**
- **Carpeta mezclada:** `src/assets/` junta originales PNG (unos en git y otros no), fuentes SVG de la marca y los WebP
  de `optimized/`, que se commitean a mano.
- **Nombres por sección, no por contenido:** `hero_model_left_profile` se usa en CTA1, `cta1_model` en la promo y
  `social_proof_1` en el bento de La Serena. Además, `royce_ls.png` sale como `branch_la_serena_*.webp`.
- **Proceso que no se puede repetir:** `scripts/optimize-images.js` tiene una lista fija que no incluye `artist_*` ni
  `branch_*_400w/480w`, generados aparte. Si una imagen falla, la salta y sigue.
- **Doble compresión con pérdida:** el script codifica WebP con calidad 85 y `vite-plugin-image-optimizer`
  (`vite.config.ts:22-38`) lo vuelve a codificar con calidad 80. Producción sirve `hero_mobile_780w` con 32,6 KB, contra
  los 39,6 KB del repo.
- **Cada componente arma su `<picture>`:** importa los WebP uno por uno. Hero y CTA1 importan los mismos tres archivos.
  El preload de `index.html` repite a mano el `srcset` del Hero («si cambias uno, cambia el otro»).
- **Sobrantes:** `dref.png` es un duplicado exacto de `social_proof_1.png` (mismo SHA-256, sin seguimiento). No se usan
  `lettering.png` ni `royce-barber-logo.png` con sus WebP de 46 y 92 px.
- **AVIF:** `BR-011` lo descartó comparando AVIF con calidad 80, que equivale a una calidad visual mayor que WebP 80.
  Con AVIF calidad 55 pesan menos:
  - `hero_mobile_780w`: 31 → 20 KB;
  - `branch_la_serena_874w`: 65 → 49 KB;
  - `hero_model_left_profile_1060w`: 114 → 70 KB;
  - `cta1_model_700w`: 42 → 28 KB.

  Falta una comparación visual.

Alcance:
1. **Carpetas por tipo y por contenido**, con nombres en inglés:
   - `src/assets/brand/` (los SVG de la marca);
   - `src/assets/photos/coquimbo/`, `src/assets/photos/la-serena/` y `src/assets/photos/artists/` (los originales).

   Los originales se versionan en git. **Las fotos de los artistas**, solo cuando el dueño dé el permiso que pide
   `BR-142` (punto 4), porque el repo es público. Hasta entonces siguen sus WebP de hoy, como excepción anotada en
   `photos.ts`.
2. **Catálogo único `src/assets/photos.ts`:** cada foto con sus anchos, sus medidas y su `srcset`. Ningún componente
   importa archivos de imagen sueltos.
3. **Componente `<Photo>`:** recibe la entrada del catálogo, los `sizes` y si es la imagen del LCP. Pone siempre
   `width`, `height`, `loading`, `fetchpriority` y `decoding`, y arma el `<picture>`. Reemplaza los `<picture>` de Hero,
   CTA1, Benefits, CTA2, SocialProof1, `SocialProofLaSerena`, `HeroLaSerena`, `BenefitsLaSerena`, `BranchPicker` y
   `WelcomePromo`, con los mismos `sizes` de hoy.
4. **Variantes generadas en el build con `vite-imagetools`**, con ADR nuevo en `architecture.md` §9:
   - se quitan `scripts/optimize-images.js`, `npm run optimize:images`, la carpeta `optimized/` y
     `vite-plugin-image-optimizer`;
   - `sharp` se queda, porque lo usa `brandAssetsPlugin`;
   - cada imagen se codifica una sola vez.
5. **El preload del LCP sale del catálogo:** `routeHeadPlugin` lo escribe en el HTML de cada ruta a partir de
   `photos.ts`, en vez de copiarlo a mano en `index.html`. Se adapta `src/test/lcpPreload.test.ts`.
6. **Prueba de AVIF:**
   - Codificar las fotos del LCP (`/` en móvil y escritorio, `/la-serena` en móvil) y CTA1 en AVIF y en WebP, con
     calidades de nitidez equivalente (SSIM o comparación lado a lado a 390 px con DPR 3 y a 1440 px con DPR 2).
   - Registrar en el ADR una tabla de peso y calidad.
   - Se adopta AVIF (como primer `<source>`, con WebP de respaldo) solo si pesa al menos un 15 % menos con la misma
     nitidez y el LCP no empeora.
7. **Limpieza:** borrar `dref.png`, `lettering.png` y `royce-barber-logo*`.

> **Alcance ajustado (2026-12-12, durante la implementación):**
> - **AVIF se adopta** para todas las fotos: con calidad 55 iguala o mejora la nitidez de WebP 80 y pesa entre un 25 y un
>   41 % menos (tabla en `ADR-012`).
> - **Los originales de Nico OG, Almighty y Platense se borraron** (decisión del usuario, sin copia en git). Sus fuentes
>   pasan a ser los WebP de 800 px que se servían, hasta que el dueño vuelva a mandar las fotos (`BR-142`).
> - `vite-imagetools` 10 es la última versión para Vite 7, y `sharp` sube a 0.35 para que haya una sola copia.
> - Sin el optimizador final, los íconos se codifican con paleta en `brandAssetsPlugin`.

Fuera de alcance:
- corregir los `sizes` de CTA1 y SocialProof1 en el móvil;
- las fotos del catálogo de la hoja, sus 404 y el LCP de `/servicios`.

Cada uno va en su propio ticket.

Criterios de aceptación:
1. No existen `src/assets/optimized/` ni `scripts/optimize-images.js`, y `vite-plugin-image-optimizer` no está en
   `package.json`. El build codifica cada imagen una sola vez: el tamaño servido coincide con el que genera el
   plugin (`CP-MANT-005`).
2. Un test recorre `src/` y falla si un componente importa una imagen fuera de `src/assets/photos.ts`, o un PNG o JPG
   sin procesar (`CP-MANT-005`).
3. Sin cambios visibles: capturas antes y después de `/`, `/la-serena` y la promo de bienvenida a 390, 769, 1280 y
   1440 px. En cada ancho se elige la misma variante o una de mayor resolución.
4. El preload de `/` y de `/la-serena` coincide con el `<picture>` de su LCP, y en `/la-serena` no se precarga nada de
   Coquimbo (`lcpPreload.test.ts`).
5. `CP-PERF-004` y `CP-PERF-002` siguen pasando. El LCP móvil de Lighthouse en producción, mediana de 3, no empeora
   frente a la línea base del 2026-12-11:
   - simulación: `/` 6.331 ms y `/la-serena` 6.044 ms;
   - devtools: 4.689 ms y 4.522 ms.
6. El ADR registra la decisión sobre AVIF con su tabla de peso y nitidez. Si se adopta, las imágenes del LCP se sirven
   en AVIF a los navegadores que lo aceptan.
7. `deuda-tecnica-auditor` no encuentra imágenes huérfanas ni duplicadas en `src/assets/` (`CP-MANT-003`).
8. Se registra el tiempo de build en Vercel antes y después.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-144).

#### BR-160 — Fotos pixeladas: variantes y `sizes` según el recorte y la densidad de la pantalla

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-144, BR-121
- Estado: En curso (2026-12-14, rama `fix/br-160-fotos-nitidas`)
- Historia de usuario: HU-EXP-004 (CA-44)
- RF/RNF: `RNF-PERF-009` (nuevo), `RNF-PERF-004`, `RNF-PERF-001`

**Origen (2026-12-14):** el usuario notó que las fotos de la landing de La Serena se ven pixeladas, aunque los originales
tienen mucha calidad. Medición en el build (Chrome, `vite preview`): ancho del archivo que elige el navegador
(`currentSrc`, según el `srcset`) contra el que exige su caja con el recorte de `object-fit: cover`, por la densidad de
la pantalla. Bajo 1,0 la foto se estira:

| Dónde | Pantalla | Archivo | Hace falta | Cobertura |
|---|---|---|---|---|
| Franja de fotos (Beneficios) | 390 px, DPR 3 | 1.200 px | 2.090 px | 0,57 |
| CTA2 | 1.440 px, DPR 2 | 1.600 px | 2.856 px | 0,56 |
| Hero móvil | 390 px, DPR 3 | 1.170 px | 1.640 px | 0,71 |
| CTA1 | 390 px DPR 3 y 1.440 px DPR 2 | 1.400 px | 1.440 a 1.590 px | 0,88 a 0,97 |
| Nico OG (prueba social) | 390 px DPR 3 y 1.440 px DPR 2 | 721 px | 1.060 a 1.140 px | 0,63 |

Las fotos de la promesa (`BR-159`) y las del riel del hero de escritorio están bien (de 1,5 a 4,7).

**Causa:**
1. **El recorte no se contó.** Los anchos de `photos.ts` y los `sizes` se midieron con el ancho de la caja
   (`LA_SERENA_STRIP_SIZES` dice 15rem en el celular). Las tarjetas de la franja y el hero móvil son mucho más altas que
   anchas y recortan una foto vertical con `cover`: se ve una tajada del centro, agrandada. El navegador elige la variante
   por el `sizes`, así que en la franja pide 720 px y hacen falta unos 2.000.
2. **Las variantes no alcanzan la densidad.** CTA2 ocupa todo el ancho y su variante mayor es de 1.600 px; una pantalla
   retina de 1.440 px pide unos 2.900.
3. **El tope del original.** Las copias del repo miden 1.600 × 2.400 px (`BR-121`, reducidas a 2.400 en el lado mayor).
   Para pasar de 1.600 px de ancho hay que volver a exportar desde la sesión (3.072 × 4.608 px).
4. Nico OG no tiene original de mayor resolución: depende de las fotos nuevas del dueño (`BR-142`).

**Arreglo:**
1. `sizes` que digan el ancho que exige el recorte (alto de la caja × proporción de la foto), no el ancho de la caja.
   Respetan la regla del test de cortes: una condición seguida de un ancho simple.
2. Anchos de variantes según esos `sizes` a DPR 1, 2 y 3, con tope en el original. En el celular a DPR 3 basta una
   cobertura de 0,75: por encima, el peso sube y la diferencia no se ve.
3. CTA2 (y lo que ocupe toda la pantalla en escritorio) se vuelve a exportar desde la sesión con más resolución, por
   ejemplo 2.880 px en el lado que corresponda, con el mismo comando de `BR-121`.
4. Medir el peso antes y después: ninguna imagen pasa de `RNF-PERF-004` y el LCP móvil no empeora.

Alcance:
1. Las fotos de las dos portadas (`/` y `/la-serena`) y de CTA2: hero, CTA1, franja de fotos, prueba social y CTA2.
2. Absorbe el pendiente de `BR-144` («corregir los `sizes` de CTA1 y SocialProof1 en el móvil»).
3. Fuera de alcance: Nico OG, Almighty y Platense mientras no haya originales (`BR-142`); las fotos del catálogo de la
   hoja; cambiar el formato del ADR-012. La calidad de CTA1 y CTA2 sí cambia, por la decisión del 2026-12-14 de abajo.

> **Alcance ajustado (2026-12-14, decisión del usuario):** la línea base midió también Coquimbo. La foto del CTA2 de Coquimbo
> (`crew`, 455 × 705 px, cobertura de 0,16 a 0,32) queda fuera: no hay original de mayor resolución. Pasa a `BR-161`. El
> hero de escritorio de Coquimbo (0,97) queda con el tope de su original (1.672 px). El hero móvil y el CTA1 de Coquimbo sí
> entran.
>
> **Calidad y heroes (2026-12-14, decisiones del usuario):**
> 1. Las fotos grandes de CTA1 y CTA2 pasan a calidad AVIF 80 (`ADR-012`): a 55 se perdía la textura del pelo y de la
>    piel. La variante mayor no pasa de 300 KB, así que el CTA1 de La Serena llega a 1.500 px y el recorte ancho del CTA2,
>    a calidad 70. La franja sigue en 55: a 80 pesaría 2,9 MB en el celular.
> 2. Los heroes móviles (y el de escritorio de Coquimbo) salen de este ticket y pasan a `BR-162`. Darles su resolución
>    subía el LCP entre 260 y 420 ms y el usuario no quiere bajar la resolución para ganar LCP: el arreglo está en el
>    tramo en que la foto espera para pintarse. Aquí quedan como estaban.

Criterios de aceptación:
1. Cada foto visible de las portadas dentro del alcance (CTA1, la franja, la prueba social y CTA2; los heroes van en
   `BR-162`) cumple la cobertura de `RNF-PERF-009` a 390 px DPR 3 y a 1.440 px DPR 1 y DPR 2, medida con el mismo método
   del origen (`CP-PERF-009`, HU-EXP-004 CA-44).
2. Comparación lado a lado con el original a 390 px DPR 3 y a 1.440 px DPR 2: no se ve pixelado en CTA1, la franja ni
   CTA2 (HU-EXP-004 CA-44). El usuario aprueba las capturas.
3. Ninguna imagen servida pasa de 300 KB y el peso de la home en la primera carga sigue dentro de `RNF-PERF-004`
   (`CP-PERF-004`).
4. El LCP móvil de `/` y `/la-serena` no empeora frente a su línea base, medida alternando con `master`
   (`RNF-PERF-001`).
5. Verificado en el preview de Vercel (DoD, `engineering-guidelines.md` §6).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-160).

#### BR-161 — Foto propia y nítida para el CTA2 de Coquimbo

- Prioridad: P2 · Esfuerzo: S · Depende de: — (una foto del dueño)
- Estado: Bloqueada (falta una foto del local de Coquimbo con al menos 1.920 px en su lado corto o un original de `crew`
  con esa resolución)
- Historia de usuario: HU-EXP-004 (CA-44)
- RF/RNF: `RNF-PERF-009`, `RNF-PERF-004`, `RNF-A11Y-004`

**Origen (2026-12-14):** al medir la línea base de `BR-160`, la foto de fondo del CTA2 de Coquimbo (`PHOTOS.crew`,
`src/components/sections/CTA2/CTA2.tsx:23`) cubre solo 0,32 de lo que exige su caja a 1.440 px con DPR 1, 0,16 con DPR 2
y 0,29 a 390 px con DPR 3: se ve pixelada en todas las pantallas. El original del repo
(`src/assets/photos/coquimbo/crew.png`) mide 455 × 705 px y no hay otro de mayor resolución, así que `BR-160` no puede
arreglarla y la deja fuera (alcance ajustado del 2026-12-14, decisión del usuario). Ya estaba anotado como hallazgo en
`BR-008` (2026-10-12): «incluir una versión de al menos 1920 px de ancho para esa sección».

**Causa:** la foto viene de un archivo de baja resolución; no es un problema de `sizes` ni de variantes.

**Arreglo:**
1. Pedir al dueño una foto del local o del equipo de Coquimbo (o el original de `crew`) con resolución suficiente para un
   fondo a pantalla completa: unos 2.900 px de ancho para escritorio retina y unos 1.600 px de alto útil en el celular.
2. Elegir el encuadre con un mapa de saliencia, como en `BR-121`, y comprobar el contraste del texto con el velo del CTA2.
3. Exportarla con el comando de `BR-121` y declarar sus variantes según la regla de `BR-160`.
4. Si la foto muestra personas reconocibles, anotar su autorización con fecha en esta ficha.

Criterios de aceptación:
1. La foto del CTA2 de Coquimbo cumple la cobertura de `RNF-PERF-009` a 390 px DPR 3 y a 1.440 px DPR 1 y DPR 2
   (`CP-PERF-009`, HU-EXP-004 CA-44).
2. Ninguna variante pasa de 300 KB (`CP-PERF-004`).
3. El texto del CTA2 mantiene contraste AA sobre la foto nueva (`RNF-A11Y-004`, `contrast.e2e.test.ts`).
4. La foto tiene la confirmación del dueño y, si aparecen personas, su autorización, con fecha en esta ficha.
5. Verificado en el preview de Vercel (DoD, `engineering-guidelines.md` §6).

#### BR-162 — Heroes móviles nítidos sin empeorar el LCP: acortar el tramo «foto descargada, sin pintar»

- Prioridad: P2 · Esfuerzo: L · Depende de: BR-160
- Estado: Propuesta
- Historia de usuario: HU-EXP-001 (CA-01), HU-EXP-004 (CA-42, CA-44)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-009`, `RNF-PERF-004`, `RNF-PERF-005`, `RNF-PERF-003`, `RNF-CONF-004`

**Origen (2026-12-14):** en `BR-160` los heroes móviles quedaron pixelados (cobertura 0,50 en Coquimbo y 0,71 en La
Serena a 390 px con DPR 3; el de escritorio de Coquimbo, 0,97). Darles la resolución que piden subió el LCP móvil de
laboratorio entre 260 y 420 ms (`/` 4.249 → 4.575–4.660 ms, `/la-serena` 4.088 → 4.344–4.508 ms), porque el hero es la
foto del LCP. El usuario decidió no bajar la resolución de las fotos para ganar LCP: el trabajo está en otra parte de la
aplicación.

Desglose del LCP móvil de la línea base (Lighthouse con limitación, build de `master` del 2026-12-14):

| Tramo | `/` | `/la-serena` |
|---|---|---|
| Respuesta del servidor | 565 ms | 565 ms |
| Espera antes de pedir la foto | 36 ms | 38 ms |
| Descarga de la foto | 1.152 ms | 1.624 ms |
| **Foto descargada, sin pintar** | **2.485 ms** | **1.822 ms** |

La precarga funciona (la foto se pide casi de inmediato). El tramo más largo es el último: la foto ya está en el teléfono
y la página todavía no la muestra. En la misma corrida, `animation-vendor` ocupa 7,9 s de CPU en `/` y 3,5 s en
`/la-serena`, y dos hojas de estilo bloquean el pintado (~1.022 y ~722 ms). Es el mismo síntoma que ya vieron `BR-011` y
`BR-035`, y el prerender del HTML completo que lo atacaba de raíz se descartó en `BR-034` (`ADR-011`, decisión del usuario
del 2026-12-11): este ticket no lo reabre.

Alcance:
1. **Diagnóstico con medición** antes de cambiar nada: qué parte de `animation-vendor` corre antes del primer pintado del
   hero y por qué cuesta tanto en `/` (framer-motion, Lenis, partículas, el letrero de carga), y qué parte del CSS que
   bloquea hace falta para el primer pintado.
2. **Acortar el tramo «descargada, sin pintar»** con lo que salga del diagnóstico, por ejemplo: que el hero no espere a
   la animación para mostrarse, diferir lo que no se ve en el primer pintado o separar el CSS del hero.
3. **Después, la nitidez de los heroes:** los anchos y `sizes` según el recorte (como en `BR-160`) y, si hace falta, una
   versión liviana que se muestre primero y la nítida después, midiendo cómo la cuenta el LCP.
4. Fuera de alcance: bajar la resolución o la calidad del hero para ganar LCP (decisión del usuario del 2026-12-14) y el
   prerender del HTML completo (`ADR-011`).

Criterios de aceptación:
1. El tramo «foto descargada, sin pintar» del LCP móvil baja en `/` y en `/la-serena`, medido con el desglose de
   Lighthouse, mediana de 3, alternando con `master` (`RNF-PERF-001`).
2. Los heroes móviles cumplen la cobertura de `RNF-PERF-009` a 390 px con DPR 3, y el de escritorio de Coquimbo a 1.440 px
   con DPR 1 y 2 hasta el tope de su original (`CP-PERF-009`, HU-EXP-004 CA-44).
3. Con los heroes nítidos, el LCP móvil de `/` y `/la-serena` no queda peor que la línea base de este ticket
   (HU-EXP-001 CA-01).
4. Ninguna imagen pasa de 300 KB (`CP-PERF-004`) y el JavaScript inicial sigue dentro de `RNF-PERF-005`.
5. Sin cambios visibles en la animación de entrada salvo los que el usuario apruebe; con `prefers-reduced-motion` todo
   se ve sin movimiento.
6. Verificado en el preview de Vercel (DoD, `engineering-guidelines.md` §6).

> **Alcance ajustado (2026-12-14, auditoría de rendimiento y decisión del usuario):** el diagnóstico del punto 1 ya
> tiene una primera respuesta, leída en el código (falta confirmarla con un trace de Performance):
>
> - **Corrección de la premisa.** En `/` el tramo «descargada, sin pintar» no lo causa sobre todo el JavaScript: lo
>   causa una compuerta de opacidad. `Hero.tsx:83-90` anima la sección entera desde `hidden` (`opacity: 0`,
>   `animations.config.ts:213`) y la `<img>` es hija de esa sección (`Hero.tsx:170`). La sección se muestra cuando
>   `isReady` (`Hero.tsx:38`) ve el letrero de neón terminado, y el letrero dura al menos 2,2 s en la primera visita
>   (`neonLoader.ts:23`). Chrome no cuenta como pintado lo que está en `opacity: 0`. En `/la-serena` la foto móvil ya
>   está fuera de la animación (`HeroLaSerenaMobile.tsx:41`): ahí el retraso sí es de la cadena de carga.
> - **El letrero de neón se queda** (`BR-123`). El usuario aclaró su propósito: es un loader real que tapa la página la
>   primera vez hasta que está cargada, para que no se vea una pantalla en blanco. Decisión del usuario (2026-12-14):
>   el letrero sale cuando está listo **todo lo que se ve en la primera pantalla**, no la página completa. Esperar el
>   `load` completo (fotos bajo el pliegue, analítica, secciones diferidas) alarga la espera sin mostrar nada más.
>
> El alcance pasa a ser (los puntos 3 y 4 originales siguen igual):
> 1. **Sacar la foto del hero de `/` de la sección animada**, como en La Serena. El letrero la sigue tapando
>    (`z-index` 10001) y el título, el texto y el botón conservan su entrada.
> 2. **El letrero espera lo visible de la primera pantalla:** la página montada (como hoy, `useReleaseNeonLoader`), las
>    fuentes (`document.fonts.ready`) y la foto del hero descargada y decodificada (`img.decode()`). Se mantienen el
>    mínimo de 2,2 s de la primera visita, la salida inmediata en las siguientes de la sesión, el salto con cualquier
>    interacción y el tope de 8 s (`MAX_MS`), para que nunca quede pegado.
> 3. **Menos JavaScript de animación antes del primer pintado:** `LazyMotion` con `domAnimation` y `m.*` (hoy 48
>    archivos importan `framer-motion` y ninguno usa `LazyMotion`), y Lenis creado después del primer pintado
>    (`App.tsx:8,38`, `useCreateLenis.ts:35`), que no lo necesita.
> 4. **`/la-serena` sin cascada:** `modulepreload` del chunk de `LaSerenaPage` y de su CSS en `la-serena.html` (o la
>    ruta eager), porque hoy se pide recién después de ejecutar `index-*.js` (`App.tsx:24`).
> 5. **CSS que bloquea:** `lenis.css` (`App.tsx:17`) viaja dentro del CSS global y no como una petición aparte (unos
>    722 ms en la red limitada); medir con la cobertura de DevTools qué parte de `index-*.css` (114 KB) no hace falta
>    para el primer pintado antes de partirlo.
> 6. Después, la nitidez de los heroes (punto 3 original).
>
> Esfuerzo: pasa de M a L. Se puede partir en dos si el usuario lo prefiere: los puntos 1 a 5 (LCP) y el 6 (nitidez).
>
> Criterios que se suman:
> 7. El letrero no sale antes de que la foto del hero y las fuentes estén listas, salvo por una interacción o por el
>    tope de 8 s; al salir, el hero ya muestra su foto (HU-EXP-004 CA-42, nota del 2026-12-14).
> 8. En `/`, la foto del hero es el elemento LCP y su tiempo no depende de la duración del letrero: el desglose de
>    Lighthouse muestra que el tramo «sin pintar» baja con el letrero todavía en pantalla.
> 9. En `/la-serena`, el chunk de la página se pide en paralelo con `index-*.js` (cascada de red de Lighthouse).
> 10. El TBT móvil no sube frente a la línea base (`RNF-PERF-003`).

#### BR-171 — Precargar las fuentes de la primera pantalla y ajustar sus métricas de respaldo

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-EXP-001 (CA-01)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`

**Origen (2026-12-15):** auditoría de SEO y rendimiento. `src/main.tsx:6-12` importa Montserrat (400, 500, 600 y
700), Anton y Fraunces con `@fontsource`. Cada una trae su `@font-face` con `font-display: swap` y subconjuntos por
`unicode-range`, y eso está bien. Pero ningún HTML trae `<link rel="preload" as="font">`: el navegador descubre cada
archivo recién al leer el CSS que bloquea el pintado, y después cambia de la fuente de respaldo a la real sin ajuste de
métricas (no hay `size-adjust` ni `ascent-override`). El letrero de neón tapa ese cambio en la primera visita, pero no
en las siguientes de la sesión, donde el letrero sale apenas carga la página.

Se relaciona con `BR-162`, cuyo letrero espera a `document.fonts.ready`: con las fuentes precargadas, esa espera se
acorta.

Alcance:
1. Precargar el archivo `latin` de las fuentes que pinta la primera pantalla de cada ruta. Anton y Montserrat en todas;
   Fraunces solo donde la sucursal activa es La Serena (`branch-init` la conoce antes de pintar). Lo genera el
   `routeHeadPlugin` desde los imports, sin nombres de archivo escritos a mano.
2. Fuentes de respaldo con métricas ajustadas (`size-adjust`, `ascent-override`) para que el cambio no mueva el texto.
3. Revisar si Montserrat 500 y 600 hacen falta las dos.

Criterios de aceptación:
1. En la cascada de red de Lighthouse móvil, las fuentes de la primera pantalla se piden junto con el CSS, no después.
2. El CLS móvil sigue en 0 en `/` y `/la-serena`, también en una segunda visita de la sesión (`RNF-PERF-002`).
3. El LCP móvil no empeora frente a la línea base, mediana de 3 (`RNF-PERF-001`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-171).

---

### Épica G — SEO y accesibilidad

#### BR-169 — Accesibilidad de Preguntas frecuentes, Servicios, Ubicación y Productos

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-EXP-002 (CA-01, CA-04)
- RF/RNF: `RNF-A11Y-001`, `RNF-A11Y-002`

**Origen (2026-12-15):** auditoría de accesibilidad. No hay barreras críticas, pero sí estas, que ningún ticket
cubre (el menú móvil y los enlaces a pestaña nueva son de `BR-033`; la fila de `/servicios`, de `BR-164`):

1. **Las respuestas cerradas de las preguntas frecuentes se siguen leyendo** (seria). `FAQPage.tsx:60-89` y
   `FAQPage.module.css:180` colapsan la respuesta solo con `height: 0` y `opacity: 0`, sin `hidden`, `inert` ni
   `visibility: hidden`. Un lector de pantalla lee todas las respuestas, abiertas o no, y el `aria-expanded` del botón
   deja de tener sentido. Faltan `aria-controls` y un `id` en la respuesta. WCAG 1.3.1 y 4.1.2.
2. **El panel de pestañas de `/ubicacion` no muestra el foco.** Radix le da `tabindex="0"` y `ui/tabs.tsx:83` le
   quita el contorno (`outline-none`) sin sustituto. WCAG 2.4.7.
3. **El buscador y los filtros de `/productos` no anuncian el resultado.** `ProductsPage.tsx:68-78` solo anuncia «sin
   resultados» y los lotes de «Ver más»: al escribir o filtrar no se sabe cuántos productos quedaron. WCAG 4.1.3.
4. **`/servicios` salta de `h1` a `h3`** (`ServicesPage.tsx:95`). WCAG 1.3.1.
5. **Menores:** los íconos de precio, duración e «incluye» de `ServicesPage.tsx:100-139` no son `aria-hidden` y el
   dato no dice qué es («30 min» sin «Duración»); el separador «|» de `Navbar.tsx:104-106` se lee como «barra
   vertical»; el pie lee dos veces el nombre de la marca (`Footer.tsx:62-67`); `role="navigation"` y `role="main"`
   sobran en `<nav>` y `<main>` (`Navbar.tsx:79`, `Layout.tsx:33`); el botón de las preguntas no declara
   `type="button"`.

Alcance:
1. Respuesta cerrada fuera del árbol de accesibilidad (`inert` o `hidden` al terminar la animación), con
   `aria-controls`, `id` y región con `aria-labelledby`. La animación de apertura se conserva.
2. Anillo de foco visible en el panel de pestañas, con el token de foco del sitio.
3. Una región `aria-live="polite"` que anuncie «N productos» al cambiar la búsqueda o el filtro, sin anunciar en cada
   tecla (con el valor diferido que ya usa la página).
4. `h2` en los servicios, o un `h2` por categoría.
5. Los menores.

Criterios de aceptación:
1. Con la respuesta cerrada, el árbol de accesibilidad de Chrome no la muestra; al abrirla, sí (test de render y
   revisión en el preview).
2. Con teclado, el panel de `/ubicacion` muestra el foco sobre los dos temas (HU-EXP-002 CA-01).
3. Al filtrar en `/productos`, la región anuncia la cantidad (test de render).
4. axe sin violaciones `serious` ni `critical` en `/preguntas-frecuentes`, `/servicios`, `/ubicacion` y `/productos`,
   en el preview y con los dos temas (`CP-A11Y-002`); Lighthouse de accesibilidad ≥ 95 en esas rutas (`CP-A11Y-001`,
   HU-EXP-002 CA-04).
5. Revisado con NVDA o VoiceOver por el usuario en las preguntas frecuentes, porque un lector real es lo único que
   confirma el criterio 1.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-169).

#### BR-033 — Accesibilidad del menú móvil, imágenes y formularios

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-EXP-002 (CA-01, CA-03)
- RF/RNF: `RNF-A11Y-001`, `RNF-A11Y-002`

**Origen (2026-10-12):** el menú móvil usa `role="menu"` sin `menuitem` ni
gestión de foco; el logo del footer tiene `alt="Logo"`; el buscador de
productos no tiene label. Absorbe el ex `S007`.

Alcance:
1. Menú móvil como *disclosure* (`aria-expanded`, `aria-controls`), foco al
   abrir, Escape para cerrar y foco de vuelta al botón.
2. `alt` descriptivos; `label` visible u oculto en el buscador.

Criterios de aceptación:
1. CP-A11Y-001 y CP-A11Y-002 pasan.

> **Alcance ajustado (2026-11-23, decisión del usuario, sube de P2 a P1):** recibe lo que `accesibilidad-auditor` dejó abierto en la
> épica M (`BR-105` y `BR-107`):
> 1. Nombre fijo «Menú» en el botón de la hamburguesa (hoy cambia entre «Abrir menú» y «Cerrar menú» a la vez que `aria-expanded`).
> 2. `BranchSwitch`: teclas Inicio y Fin, y documentar en `HU-SUC-001` (CA-05 a CA-08) que las flechas navegan al mover el foco.
> 3. `CardCarousel`: al llegar al borde, la flecha deshabilitada hace perder el foco (usar `aria-disabled` con guard, o pasar el foco).
> 4. Aviso «(se abre en una pestaña nueva)» en los enlaces a AgendaPro (`Navbar`, `CTA1`, `CTA2`, `Footer`, `HeroLaSerena`, equipo).
> 5. `Navbar`: sus transiciones dentro de `prefers-reduced-motion`, y el `aria-label` del logo coherente con su texto visible.
> Criterio añadido: `accesibilidad-auditor` sin hallazgos sobre esos componentes y `axe` sin violaciones en el preview con los dos temas.
> El detalle está en [`handoff-excepciones-epica-m-2026-11-23.md`](./handoff-excepciones-epica-m-2026-11-23.md).

> **Alcance ajustado (2026-12-15, auditoría de accesibilidad):**
> - El punto 1 está hecho en parte: `Navbar.tsx:126-144` ya es un *disclosure* con `aria-expanded`, `aria-controls` e
>   `inert`, y devuelve el foco al elegir sucursal (`Navbar.tsx:57-72`). **Falta:** Escape no cierra el menú y el foco
>   no entra al abrirlo (HU-EXP-002 CA-03). Es lo más urgente del ticket.
> - El punto 4 se queda corto. Además de los componentes que lista, abren una pestaña nueva sin avisarlo:
>   `FAQPage.tsx:116`, `NotFoundPage.tsx:34-43`, `LocationCard.tsx:85-94`, `PromiseSection.tsx:51`,
>   `WelcomePromo.tsx:75-83`, `SocialProofLaSerena.tsx:123-130`, `BarberProfileDialog.tsx:107-121` y las redes del pie
>   (`Footer.tsx:111-147`). Conviene un componente `ExternalLink` con el aviso `sr-only`, para no repetirlo en cada
>   lugar.
> - El punto 5 incluye el nombre del logo (`Navbar.tsx:83`, WCAG 2.5.3).
> - La promoción que se abre sola (`PromoGate.tsx:35-45`) toma el foco mientras la persona lee. No viola WCAG y ya
>   espera al letrero y al aviso de consentimiento; queda anotado como decisión de producto del usuario, no como arreglo.

> **Hallazgo (2026-10-12):** en el footer, el título "Barber Royce" se ve
> oscuro sobre fondo oscuro (casi ilegible; incumple `RNF-A11Y-004`).
> Corregir su color en este ticket. También el `h2` rojo "¿Ya te decidiste
> a andar con el flow?" de `CTA2` mide contraste 2,72 sobre su fondo
> (WCAG pide 3 para texto grande).

#### BR-034 — Spike: prerender de rutas para SEO

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-006
- Estado: Hecho (2026-12-11, decisión del usuario: no se adopta B; el prototipo de `feat/br-034-spike-prerender` no se
  fusiona y la rama se borra). Resultados y decisión en el [registro](registro-construccion.md#br-034) y en `ADR-011`.
- Historia de usuario: HU-SEO-001 (CA-01)
- RF/RNF: `RNF-SEO-003`

**Origen (2026-10-12):** es una SPA; un crawler sin JavaScript solo ve los
metadatos de la home. Google ejecuta JS, pero otros (WhatsApp, Facebook al
compartir un enlace) no.

> **Evidencia nueva (2026-10-12) → sube a P1:** además de SEO, es la
> palanca real del LCP. Con la imagen del hero ya descargada a los
> 0,5 s, Lighthouse móvil mide un retraso de render de 3.277 ms hasta
> que React monta (LCP 3,5-3,7 s; objetivo 2,5 s). Ni quitar el PNG
> (`BR-011`), ni diferir CSS (`BR-013`), ni dividir la home (`BR-035`)
> lo mueven; con HTML prerenderizado el hero se pinta en el primer
> pintado.
>
> **Evidencia nueva (2026-12-06, auditoría SEO, decisión del usuario: sigue en P1):** los rastreadores que arman la
> vista previa de un enlace (WhatsApp, Facebook, LinkedIn) no ejecutan JavaScript y leen solo el `<head>` estático de
> `index.html`. Por eso un enlace a `/la-serena`, `/servicios` o cualquier otra ruta se comparte con el título, la
> descripción y la imagen generales del sitio, y la imagen de hoy (`og-image.jpg`) trae la dirección de Coquimbo. Las
> imágenes por sucursal de `BR-137` solo llegan a esas vistas previas con el prerender. Con `BR-133` en `master`
> (2026-12-06), las rutas a medir son las de `ROUTES`, con `/` como portada de Coquimbo.

> **Alcance ajustado (2026-12-06, decisión del usuario):** se compararon cuatro caminos:
> - **A:** prerender solo del `<head>`;
> - **B:** prerender completo con el SSR de Vite y `react-dom/static`, sin cambiar de router;
> - **C:** el modo framework de React Router 7 con `prerender`;
> - **D:** reescribir el `<head>` en el borde con Vercel Edge Middleware.
>
> Quedan descartados los snapshots con un navegador sin interfaz, el HTML distinto para bots y migrar a otro framework.
> El usuario eligió **A ya**, con su propio ticket (`BR-140`), que cubre `RNF-SEO-003` y las vistas previas al compartir.
> Este spike se queda con **B**: medir si el HTML completo mejora el LCP real, con el letrero de neón incluido.
> **C** solo se reconsidera si más adelante hace falta SSR o *loaders*. El alcance de abajo se lee así:
> 1. Prototipo de B en dos o tres rutas (`/`, `/la-serena`, `/servicios`), sin fusionar a `master`.
> 2. Medir, contra `master` con `BR-140`:
>    - LCP y TBT con Lighthouse móvil, mediana de 3;
>    - el costo de build;
>    - las advertencias de hidratación;
>    - qué pasa con los estados `initial="hidden"` de framer-motion, Lenis, el lienzo y el letrero de neón, que dura al
>      menos 2,2 s.
> 3. Escribir la decisión en el ADR que abre `BR-140`. Si B se adopta, se abre el ticket de implementación.
> Depende además de `BR-140`.

Alcance:
1. Evaluar prerender estático de las 7 rutas en el build (plugin de
   prerender o SSG con React Router) frente a dejarlo como está.
2. Registrar la decisión como ADR en `architecture.md`.

Criterios de aceptación:
1. ADR escrito con la medición (HTML inicial de cada ruta, costo de build,
   impacto en la hidratación). Si se adopta, se abre el ticket de
   implementación.

#### BR-140 — Prerender del `<head>` de cada ruta en el build

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-006, BR-133
- Estado: Hecho (2026-12-06, rama `feat/br-140-prerender-head` → master, PR #95)
- Historia de usuario: HU-SEO-001 (CA-01, CA-04)
- RF/RNF: `RNF-SEO-003`, `RF-SEO-001`, `RF-SEO-002`, `RNF-SEO-002`, `RNF-DATOS-001`

**Origen (2026-12-06):** auditoría SEO y decisión del usuario. Es la opción A de las que comparó `BR-034`. Vercel
devuelve el mismo `index.html` para todas las rutas (`vercel.json`, el rewrite `/((?!assets/).*)`), y los metadatos de
cada página los pone `SEOHelmet` recién cuando React monta. WhatsApp, Facebook, LinkedIn y los buscadores que no
ejecutan JavaScript ven en todas las rutas el título y la imagen generales, y esa imagen trae la dirección de Coquimbo
(`RNF-SEO-003` sigue en «Propuesto»). Además, las imágenes por sucursal de `BR-137` no llegan a ninguna vista previa sin
esto.

Alcance:
1. **Plugin de Vite** en `vite-plugins/`, junto a `siteContentPlugin.ts`.
   - Al terminar el build, escribe un HTML por cada ruta que la app renderiza:
     - las de `ROUTES`, con `/` como portada de Coquimbo y `/la-serena`;
     - `/privacidad`, solo si el build tiene analítica (`analyticsEnabled()`).
   - Cada HTML es una copia de `dist/index.html` con el `<head>` de la ruta: `<title>`, `description`, `canonical`,
     `og:*` (título, descripción, URL, imagen con sus medidas y `alt`), `twitter:*`, `robots` cuando no es indexable y
     el JSON-LD de esa página.
   - El `<body>` no cambia: sigue siendo la SPA, sin hidratación nueva.
2. **Una sola fuente para el `<head>`:** una función pura, por ejemplo `routeHead(route, content)` en `src/seo/`, arma
   los metadatos de una ruta. La usan `SEOHelmet` (o las páginas) y el plugin.
   - El JSON-LD sale de `structuredData.ts`, con el contenido del build (`virtual:site-content`, el mismo que lee
     `ContentProvider` al arrancar). Así el HTML estático y lo que pinta React no divergen (`RNF-SEO-002`).
   - Ningún dato del negocio se escribe en el plugin (`RNF-DATOS-001`).
3. **Sin duplicados al montar:** las etiquetas prerenderizadas llevan una marca propia (`data-prerendered`), y
   `main.tsx` las quita justo antes de montar React. Así quedan solo las que pone `SEOHelmet`. Las de marca de
   `index.html` llevan la misma marca, y con eso se cierra el defecto de `RF-SEO-001`: «las metas de `index.html` y las
   de cada ruta quedan duplicadas en el `<head>`».
   > **Corrección (2026-12-06, al iniciar):** la ficha decía `data-rh="true"`. Con React 19, `react-helmet-async` v3
   > no administra etiquetas que ya existen: renderiza las suyas y React las sube al `<head>` (`React19Dispatcher`), así
   > que esa marca no evitaba los duplicados.
4. **Vercel:** el archivo de cada ruta se sirve en su URL, sin barra final y sin redirecciones nuevas. Se revisa el
   orden entre los archivos estáticos y el rewrite a `index.html`, y si hace falta `cleanUrls` o `trailingSlash`. Una
   ruta inexistente sigue llegando a la SPA, con su «no encontrada». El script de arranque de `index.html` y su hash
   en la CSP no cambian, y si cambiaran se actualiza `vercelConfig.test.ts`.
5. **ADR nuevo** en `architecture.md`: prerender del `<head>` en el build. Se registran la comparación de `BR-034`
   (A, B, C y D, con sus razones) y que B queda pendiente de la medición de ese spike.
6. **Tests:**
   - el build genera un HTML por ruta, con el título, la descripción, el canonical, la `og:image` y el JSON-LD que
     `routeHead` da para ella;
   - ningún `<head>` tiene metas repetidas;
   - `/privacidad` lleva `noindex` y solo existe con analítica;
   - el sitemap y los HTML generados cubren las mismas rutas indexables.

> Cómo se construyó y cómo se verificó: [registro de construcción](registro-construccion.md#br-140).

Fuera de alcance:
- las imágenes nuevas (`BR-137`, que pasa a usar este mecanismo);
- el HTML completo y el LCP (`BR-034`, opción B);
- el `ItemList` fijo de `index.html` (`BR-111` punto 6).

> **Alcance ajustado (2026-12-06, decisión del usuario):** entra el **404 de verdad**, que antes estaba fuera de
> alcance. Como cada ruta real tiene su archivo, `vercel.json` deja de mandar todo a `index.html`. El build escribe un
> `404.html`, una copia de la SPA con `noindex`, y Vercel la sirve con estado 404 a cualquier dirección que no existe.
> React muestra ahí la «no encontrada» de siempre. Para que las URL sigan sin extensión y sin barra final se usan
> `cleanUrls` y `trailingSlash: false`, y `/coquimbo` sigue dando 301. Se actualiza `vercelConfig.test.ts`.
> Criterio extra: `curl -I` a `/no-existe` del preview responde 404 y el navegador muestra la «no encontrada», mientras
> que `/servicios` y `/servicios/` terminan en 200 en `/servicios` (`CP-SUC-002`).

Criterios de aceptación:
1. `curl` a cada ruta del preview (`/`, `/la-serena`, `/servicios`, `/productos`, `/equipo`, `/ubicacion`, `/nosotros`,
   `/preguntas-frecuentes`) devuelve un HTML con su propio `<title>`, `description`, `canonical` y `og:url`, iguales a
   los de `ROUTES` (HU-SEO-001 CA-01, `CP-SEO-003`).
2. El depurador de compartir de Facebook (o `opengraph.xyz`) sobre `/la-serena` del preview muestra el título y la
   descripción de La Serena, no los de la portada de Coquimbo (HU-SEO-001 CA-04).
3. Con JavaScript, después de montar y de navegar entre rutas, el `<head>` tiene un solo `<title>`, una sola
   `description` y un solo `canonical` (test y comprobación en el preview) (`RF-SEO-001`).
4. La prueba de resultados enriquecidos de Google sobre `/`, `/la-serena` y `/preguntas-frecuentes` lee el JSON-LD
   sin errores, y es el mismo que da `structuredData.ts` (`CP-SEO-002`).
5. Entrar directo y recargar cada ruta sigue funcionando, `/coquimbo` sigue dando 301 a `/` y una ruta inexistente
   muestra «no encontrada» (`CP-SUC-002`, `CP-SUC-015`).
6. Lighthouse móvil de `/` y `/la-serena` (mediana de 3): el SEO se mantiene en 100, y el LCP, el TBT y el CLS no
   empeoran frente a `master` (`CP-SEO-001`).

---

#### BR-131 — Contraste insuficiente del texto «Barbería» en la marca en texto de la barra (4,09:1)

- Prioridad: P2 · Esfuerzo: XS · Depende de: BR-061
- Estado: Propuesta
- Historia de usuario: HU-EXP-002
- RF/RNF: `RNF-A11Y-004`

**Origen (2026-11-30):** Lighthouse móvil sobre producción (`https://barberiaroyce.cl/servicios`, 3 corridas): accesibilidad
95 (en la home da 100) y la auditoría `color-contrast` falla en `span._logoPrefix`, el texto «Barbería» de la marca en texto
del `Navbar` (`Navbar.tsx:71`): `#d52323` sobre `#000000`, **4,09:1**, 20 px en peso normal; el mínimo es 4,5:1 (`CP-A11Y-004`).
Ningún ticket lo cubre: `BR-115` trata el monograma SVG y `BR-116` solo SocialProof1 y CTA1 de La Serena.

**Causa (a confirmar):** `.logoPrefix` usa `color: var(--color-brand-primary)` con `font-weight: var(--font-weight-regular)`
(`Navbar.module.css:106-110`), y `--color-brand-primary` es `#d52323` (`colors.css:52`). Con ese rojo, 20 px en peso normal
cuentan como texto normal (4,5:1) y no como texto grande (3:1). La marca en texto solo se ve en móvil (`BR-061`) y la
home no lo reporta, porque cae en la portada de la sucursal elegida (otro fondo y otro color de marca): hay que medir también
La Serena, donde `--color-brand-primary` es otro.

**Arreglo (a decidir al implementar, la opción visual es del usuario):**
1. Texto grande: peso `bold` desde 18,66 px o tamaño ≥ 24 px (umbral de 3:1, ya se cumple con 4,09:1), sin cambiar el rojo.
2. Un token de marca más claro que pase 4,5:1 sobre el fondo de la barra, **ya existente** en `src/styles/tokens/` (nada de
   hex en el módulo, ADR-002).

Criterios de aceptación:
1. El texto «Barbería» de la marca en texto tiene contraste ≥ 4,5:1 (o ≥ 3:1 si cuenta como texto grande) contra el fondo de la
   barra en Coquimbo y en La Serena (`RNF-A11Y-004`, `CP-A11Y-004`).
2. `contrast.e2e.test.ts` cubre ese texto con las dos sucursales activas y falla con el estilo anterior.
3. Lighthouse móvil de `/servicios` (mediana de 3): `color-contrast` pasa y accesibilidad ≥ 95; la home no baja de 100.

> **Fuera de alcance (2026-11-30, decisión del usuario):** `heading-order` también falla en `/servicios` (el `h3` de cada
> servicio, `_serviceName`, salta el nivel `h2`). No entra aquí; pendiente de decidir si lleva ticket propio.

#### BR-137 — Íconos y OG nuevos desde el logo SVG, con una imagen para compartir por sucursal

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-115, BR-130
- Estado: Hecho (2026-12-08, rama `feat/br-137-iconos-og` → master, PR #98). Construcción en el
  [registro](registro-construccion.md#br-137).
- Historia de usuario: HU-SEO-001 (CA-04)
- RF/RNF: `RF-SEO-004`, `RF-SEO-001`, `RNF-SEO-001`, `RNF-DATOS-001`

**Origen (2026-12-06):** auditoría SEO pedida por el usuario. Los íconos y la imagen para compartir son de agosto y
salieron de un PNG de baja resolución:
- `public/favicon.svg` pesa 130 KB porque tiene un PNG incrustado (`<image>`), no trazados vectoriales.
- `apple-touch-icon.png`, `favicon-96x96.png` y `web-app-manifest-192x192.png` / `-512x512.png` son ese PNG reescalado:
  se ven borrosos y con bandas blancas a los lados. El manifest declara el mismo archivo como `any` y como `maskable`,
  sin zona segura.
- `og-image.jpg` mide 1200×628, aunque `index.html` declara 630. `twitter-card.jpg` es una copia exacta. Solo tiene la
  dirección de Coquimbo, y `SEOHelmet` la usa en todas las rutas, `/la-serena` incluida.
- `theme_color` no coincide: `#332b2b` en `site.webmanifest` y `#1a1a1a` en `index.html`.
- `index.html` todavía lleva `meta name="keywords"` y `meta name="title"`, que los buscadores ignoran.

Ahora existe el monograma en vector (`src/assets/logo-RB.svg`, `BR-115`), y de ahí se puede generar todo el paquete.

> **Decidido (2026-12-06, decisión del usuario):** la base es `logo-RB.svg` con su dorado (`#c8a746`) sobre fondo oscuro
> (`#1a1a1a`). Las imágenes para compartir son tres: una por sucursal, con su tema y su dirección, y una de marca, sin
> dirección, para las páginas comunes.

Alcance:
1. **Favicon vectorial:** `favicon.svg` con los trazados de `logo-RB.svg`, en dorado sobre un fondo oscuro con esquinas
   redondeadas, sin `<image>` y de 10 KB como máximo.
2. **Íconos raster** generados desde ese SVG con `sharp`, que ya está instalado (sin dependencias nuevas, `ADR-001`):
   - `favicon.ico` con 16, 32 y 48 px y `favicon-96x96.png`;
   - `apple-touch-icon.png` de 180 px con fondo opaco;
   - los íconos `any` de 192 y 512 px;
   - un ícono `maskable` propio de 512 px, con el monograma dentro de la zona segura (círculo del 80 %).
3. **Manifest:** el ícono `maskable` en su propio archivo, y `theme_color` y `background_color` iguales a los valores de
   `index.html`.
4. **Imágenes para compartir** de 1200×630: `og-coquimbo`, `og-la-serena` y `og-royce` (la de marca). Cada imagen de
   sucursal lleva su tema, el lettering (`lettering.svg`), el monograma y su dirección. La de marca dice «Coquimbo · La
   Serena».
   **Decidido (2026-12-06, decisión del usuario):** las imágenes de sucursal se generan en el build, leyendo la dirección
   de `src/data/locationsData.ts`, así que no queda ningún literal fuera de ese archivo (`RNF-DATOS-001`). Cuando el
   dueño cambia la dirección en la hoja, la imagen no cambia hasta que se actualiza `locationsData.ts`, que es el
   respaldo de origen. Las imágenes no se guardan en el repo.
5. **Metadatos:**
   - `routeHead` (`src/seo/routeHead.ts`, `BR-140`) elige la imagen: la de cada portada en `/` y en `/la-serena`, y la de
     marca en el resto de las rutas. Hoy toda ruta usa una sola constante, `SHARE_IMAGE`. Como `SEOHelmet` y el build
     salen de esa función, el HTML estático y la página llevan la misma imagen.
   - `og:image:width`, `og:image:height`, `og:image:alt` y `twitter:image:alt` ya los escribe `BR-140`; aquí se ponen las
     medidas y el texto reales de cada imagen.
   - Se borran `twitter-card.jpg` y `og-image.jpg`.
   > **Actualización (2026-12-06, `BR-140`):** `index.html` ya no fija ningún metadato de ruta: ni `meta keywords` ni
   > `meta title` (que este ticket pedía quitar) ni la imagen de marca. Los escribe el build, por ruta, desde `routeHead`.
6. **Tests** en `seoStatic.test.ts`:
   - los archivos que nombran `index.html` y el manifest existen y tienen las medidas que declaran;
   - el `favicon.svg` no tiene `<image>`;
   - hay un ícono `maskable` distinto del `any`;
   - cada portada declara su imagen y las demás rutas la de marca.

Fuera de alcance: que WhatsApp, Facebook y LinkedIn muestren la imagen de cada ruta. Esos rastreadores no ejecutan
JavaScript y solo leen el `<head>` estático de `index.html`, así que hasta el prerender (`BR-034`) toda URL compartida
muestra la imagen de marca.
> **Actualización (2026-12-07):** ya no aplica. Desde `BR-140` el HTML de cada ruta trae su `<head>`, así que esos
> rastreadores ven la imagen de cada portada.

> **Alcance ajustado (2026-12-07, al implementar):** los íconos tampoco se guardan en el repo. Como las imágenes para
> compartir, los genera el build desde `logo-RB.svg`, y `npm run dev` los sirve desde la memoria. Se borran de `public/`
> todos los íconos y las dos imágenes viejas. El texto de las imágenes usa Montserrat del propio repo (`@fontsource`),
> así que no depende de las fuentes de la máquina que construye.

Criterios de aceptación:
1. En Chrome, en modo claro y oscuro, la pestaña muestra el monograma dorado nítido, y `favicon.svg` pesa 10 KB o menos,
   sin raster (HU-SEO-001 CA-04, `CP-SEO-004`).
2. «Añadir a pantalla de inicio» en iOS y Android muestra el ícono nítido, sin bandas, y el maskable no recorta el
   monograma (captura). La auditoría de manifest de Lighthouse no da advertencias de íconos.
3. En el `<head>` renderizado del preview, `/la-serena` declara `og-la-serena`, la portada de Coquimbo `og-coquimbo` y
   `/servicios` `og-royce`, todas con 1200×630 y `alt` (test y comprobación en el preview) (HU-SEO-001 CA-01, CA-04).
4. Un `curl` a `/servicios` del preview devuelve en el HTML estático `og-royce` con sus medidas reales, a `/la-serena`
   `og-la-serena`, y la URL de cada imagen responde 200 con `image/jpeg` o `image/png` (`CP-SEO-004`).
5. La dirección de cada imagen de sucursal coincide con la de `locationsData.ts` (se generan en el build desde ese archivo y un test comprueba que el generador la lee de ahí)
   (`RNF-DATOS-001`).
6. Lighthouse móvil de `/` y `/la-serena` (mediana de 3): el SEO se mantiene en 100 (`CP-SEO-001`).

### Épica H — Calidad y CI

#### BR-025 — Eliminar código muerto y dependencias sin uso

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-014
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-003`

**Origen (2026-10-12):** ~1000 líneas sin consumidores, casi todas del
commit `49e46d8`.

Alcance:
1. Borrar `components/animations/` (SmoothParallax,
   DirectionAwareElement), `common/Button/`, `sections/Services/`,
   `ScrollProgressContext` + `useScrollProgressHooks`,
   `useOptimizedParallax`, `useRAFThrottle`, `useWillChange`,
   `useLenisInView`, `App.css`, `styles/shared/page.css`, helpers sin uso
   de `routes.ts`, `animations.config.ts` y `performance.constants.ts`.
2. Desinstalar `honeycomb-grid`, `@fontsource-variable/montserrat` y el
   `@radix-ui/react-tabs` duplicado; declarar o eliminar
   `@radix-ui/react-progress`.

> **Alcance ajustado (2026-12-14, auditorías de deuda técnica y de calidad de código):** dos meses después, el
> alcance sigue vigente y creció. `BR-014`, su dependencia, ya está Hecho, así que nada lo bloquea.
> - Siguen sin importador: `src/hooks/useRAFThrottle.ts` (135 líneas), `src/hooks/useWillChange.ts` (182) y
>   `src/components/common/Button/Button.tsx` (62). Su `Button.module.css` ya figura como muerto en
>   `src/test/landingTokens.test.ts:13`, que debe dejar de nombrarlo.
> - Nuevos: `src/components/ui/input.tsx` y la versión con `window` de `useScrollActive`
>   (`useScrollActive.ts:45-96`), que nadie usa. En `animations.config.ts` y `performance.constants.ts` hay unos 10
>   exports sin consumidores.
> - Las tres dependencias del punto 2 siguen sin importarse en `src/`, `vite.config.ts`, `vite-plugins/`,
>   `scripts/`, `eslint.config.js` ni `index.html`: `honeycomb-grid` (el panal usa `honeycombLayout.ts`),
>   `@radix-ui/react-tabs` (`ui/tabs.tsx` importa de `radix-ui`) y `@fontsource-variable/montserrat` (solo se
>   importa `@fontsource/montserrat`).
> - Antes de borrar, se vuelve a buscar cada archivo de la lista original: parte pudo haberse ido en tickets
>   posteriores.
> - `ui/input.tsx` está dentro de `ui/*`, que es de `BR-023`. Si `BR-023` se hace antes, sale de aquí.
>
> **Alcance ajustado (2026-12-15, auditoría del sistema de estilos):** estilos muertos.
> - `src/styles/mixins.css`: de unas 20 clases globales solo se usa `.sr-only` (`Footer.tsx:66`,
>   `ProductDialog.tsx:34`, `ProductsCatalog.tsx:85`). Las demás (`.container`, `.flex*`, `.grid*`, `.truncate`,
>   `.hidden`, `.skeleton`, …) imitan utilidades de Tailwind y nadie las usa. `.sr-only` se queda.
> - `src/styles/performance.css`: `.isAnimating` se usa (y lo revisa `BR-163`); `.gpu-accelerate`, `.text-optimized`
>   y `.composite-layer` no aparecen en ningún componente.
> - `src/styles/shared/page.css`: sin importadores (ya estaba en el punto 1).
> - Tokens sin uso fuera de `tokens/`: más de 50, entre los colores de estado (`--color-success*`, `--color-error*`,
>   `--color-warning*`, `--color-info*`) y los pasos de escala que nadie lee (`--radius-none`, `--shadow-2xl`,
>   `--z-index-popover`, `--container-*`, `--breakpoint-*`, …). Las escalas de referencia pueden quedarse; antes de
>   podar, el usuario decide qué grupos se conservan como escala completa.
> - `COLORS` (`constants.ts:81-86`), sin consumidores, lo retira `BR-021`.

Criterios de aceptación:
1. CP-MANT-003 pasa; `npm run build` y las 7 rutas siguen iguales.

#### BR-026 — Generar las rutas desde `ROUTES`

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-003, BR-019
- Estado: Propuesta
- Historia de usuario: HU-EXP-002
- RF/RNF: `RF-NAV-001`

**Origen (2026-10-12):** `<Routes>` en `App.tsx` repite a mano lo que
`ROUTES` ya declara. Absorbe los ex `B020`, `A003`.

Alcance:
1. `ROUTES` incluye el componente lazy de cada ruta; `<Routes>` se arma
   recorriéndolo, con boundary por ruta (`BR-019`) y la 404 (`BR-003`).

Criterios de aceptación:
1. Test: cada entrada de `ROUTES` tiene una ruta renderizable y nada más.

#### BR-027 — Ordenar `data/`, `types/` e iconos

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta (tramo de íconos hecho el 2026-10-22, PR #42; faltan data/, types/ y el CSS de Location)
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-003`

**Origen (2026-10-12):** pares `heroData.ts`/`.tsx`, `benefitsData`,
`featuresData` con el mismo nombre; constantes de runtime en
`types/*.types.ts`; `Location/*` importa el CSS Module de una página; SVG
inline repetidos en `ServicesPage`, `ProductsPage` y `CTA2`. Absorbe el ex
`B012`.

Alcance:
1. Un archivo de datos por tema; las constantes salen de `types/`.
2. `Location/` con su propio CSS Module.
3. SVG inline → `lucide-react` o `components/icons`.

> **Alcance ajustado (2026-10-22, decisión del usuario):** suma lo encontrado en la segunda auditoría de SVG de la
> landing. 7 de los 12 íconos de `src/components/icons/index.tsx` repiten íconos de `lucide-react` (Phone, Email,
> MapPin, Clock, Search, ShoppingCart y ExternalLink) y pasan a lucide. Quedan solo los de marca (WhatsApp,
> Instagram, Facebook, Twitter y TikTok), que lucide no trae. El SVG en línea de `CTA2.tsx` es el `MessageCircle`
> de lucide. Se hace después de `BR-094`.
>
> **Resultado (2026-10-22):** ShoppingCart, ExternalLink y Twitter no los usaba nadie y se eliminaron. El ícono de
> WhatsApp que ya existía (Footer, Ubicación y CTA2) era el globo de chat genérico, no el logo.
> **Decisión del usuario (2026-10-22):** ponerle el logo real de WhatsApp (Simple Icons, CC0), con relleno.

Criterios de aceptación:
1. Ningún import con extensión explícita `.tsx` en `src/`; ningún
   componente importa el CSS Module de otro.
2. `src/components/icons` exporta solo íconos de marca, y ningún componente dibuja en línea un ícono que trae
   lucide.

#### BR-028 — Prettier, `.editorconfig` y alias `@/` obligatorio

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-004
- Estado: Propuesta
- Historia de usuario: no aplica — herramientas de desarrollo.
- RF/RNF: `RNF-MANT-001`

**Origen (2026-10-12):** sin formatter; mezcla de 2 y 4 espacios; imports
relativos y con alias mezclados. Patrón de RadarOP.

Alcance:
1. `.prettierrc` y `.editorconfig`; script `format`; formateo de todo `src/`
   en un commit aparte.
2. Regla `import/no-relative-parent-imports` (`eslint-plugin-import`).

Criterios de aceptación:
1. `npx prettier --check src` y `npm run lint` pasan.

#### BR-030 — Vitest y Testing Library con los primeros tests

- Prioridad: P1 · Esfuerzo: M · Depende de: —
- Estado: Hecho (2026-10-12, rama `test/br-030-vitest` → master, PR #8)
- Historia de usuario: HU-OPS-001 (CA-01)
- RF/RNF: `RNF-MANT-002`

**Origen (2026-10-12):** no hay ningún test.

Alcance:
1. Vitest + jsdom + Testing Library + jest-dom; scripts `test`,
   `test:run`, `test:coverage`.
2. Primeros tests: rutas desde `ROUTES`, 404, enlaces externos con `rel`,
   datos del negocio consistentes.
3. Medir la línea base de cobertura y fijarla como umbral.

Criterios de aceptación:
1. `npm run test:run` en verde; umbral de cobertura configurado.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-030).

#### BR-029 — CI en GitHub Actions

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-004, BR-030
- Estado: Hecho (2026-10-12, rama `ci/br-029-github-actions` → master, PR #9)
- Historia de usuario: HU-OPS-001 (CA-01)
- RF/RNF: `RF-OPS-002`, `RNF-MANT-001`, `RNF-SEG-003`

**Origen (2026-10-12):** no hay CI.

Alcance:
1. `.github/workflows/ci.yml` en `push` y `pull_request`: `npm ci`,
   `lint --max-warnings=0`, `tsc -b`, `test:coverage`, `build`,
   `npm audit --omit=dev --audit-level=high`.
2. Protección de `master` exigiendo el check.

Criterios de aceptación:
1. CP-OPS-002 pasa con un PR de prueba roto a propósito.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-029).

#### BR-031 — Lighthouse CI con umbrales bloqueantes

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-029, BR-002
- Estado: Propuesta
- Historia de usuario: HU-EXP-001 (CA-01), HU-EXP-002 (CA-04)
- RF/RNF: `RNF-A11Y-001`, `RNF-SEO-001`, `RNF-PERF-001`, `RNF-PERF-002`

**Origen (2026-10-12):** `lighthouserc.json` existe con todo en `warn` y
nadie lo ejecuta. Absorbe el ex `P010`.

Alcance:
1. Job que corre Lighthouse contra el preview de Vercel (o `vite preview`)
   en las 7 rutas, perfil móvil.
2. Accesibilidad y SEO ≥ 0,95 bloquean; rendimiento avisa (patrón de
   RadarOP).
   **Límite conocido (2026-10-12, `BR-045`):** el audit de contraste de
   Lighthouse no detectó un título invisible en producción; este gate no
   reemplaza a `contrast.e2e.test.ts`.

Criterios de aceptación:
1. Un PR que baja la accesibilidad de 0,95 queda en rojo.

> **Alcance ajustado (2026-12-15, auditoría de SEO y rendimiento):** sigue vigente y hoy mide lo menos útil.
> `lighthouserc.json` apunta solo a `/`, con perfil de escritorio, CPU sin ralentizar y red rápida, y todo en `warn`.
> El riesgo real está en el teléfono y en las rutas con heroes y fotos de terceros. El job corre con perfil móvil
> (como las mediciones de `BR-160` y `BR-162`) y al menos en `/`, `/la-serena` y `/productos`; las demás rutas, si el
> tiempo del CI lo permite. El rendimiento queda como aviso, porque varía entre corridas: el LCP y el TBT de una sola
> corrida no deciden un PR.

#### BR-095 — Los e2e de Chrome real no corren en paralelo

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Hecho (2026-10-22, rama `chore/br-095-e2e-en-serie` → master, PR #42; verificado por el usuario en producción)
- Historia de usuario: no aplica — calidad de la suite de tests.
- RF/RNF: `RNF-MANT-002`

**Origen (2026-10-22):** desde `BR-091` hay dos e2e que compilan el sitio y abren Chrome real
(`contrast.e2e.test.ts` y `fixedShapes.e2e.test.ts`), y Vitest los corre en paralelo con el resto de la suite. En
local, el `afterAll` de `contrast.e2e.test.ts` se colgó en 2 de 4 corridas completas: el archivo figura como
fallido aunque sus 892 pruebas pasan. Darle 30 s no lo resolvió. Solos, juntos o con la suite sin
`fixedShapes.e2e.test.ts`, pasan siempre. El CI no lo muestra.

> **Decisión del usuario (2026-10-22):** ticket aparte, después de la parte de la landing de `BR-022`.

**Línea base (2026-10-22):** de las 7 corridas completas de esa sesión que no fallaron por un bug real, 4 marcaron un
archivo e2e como fallido por un `afterAll` que superó su plazo (10 s por defecto; 30 s en una de ellas) y 3 pasaron.

**Causa (corregida durante el ticket):** la primera hipótesis, que era el paralelismo con las pruebas de unidades, no
alcanzó. Con solo el proyecto e2e, un archivo a la vez, dos archivos se colgaron en la primera corrida y en las 7
siguientes (6 con los tiempos del cierre a la vista) pasaron, con el cierre de Chrome en ~170 ms. El cuelgue
aparece cuando la máquina está ocupada (otro build, otro Chrome, otras sesiones): cerrar Chrome y el servidor pasa
de los 10 s por defecto. Es lentitud, no un bloqueo.

Alcance:
1. Los `*.e2e.test.ts` van en un proyecto propio de Vitest (entorno `node`), un archivo a la vez, con plazos
   holgados de prueba y de cierre (60 s y 120 s). El resto de la suite sigue igual.
2. Si los e2e pueden compartir una sola compilación del sitio y un solo Chrome, se evalúa como mejora (no se hizo).

Criterios de aceptación:
1. Cinco corridas seguidas de `npm run test:run` en local terminan en verde, sin archivos fallidos.
2. `npm run test:coverage` y el CI siguen funcionando igual.

**Verificación (2026-10-22, local):**
- Cinco corridas seguidas de `npm run test:run`: 85 archivos y 898 pruebas en verde cada vez, sin archivos fallidos
  (antes, 4 de 7 se colgaban). Duración de 64 a 166 s.
- `npm run test:coverage`: 898 pruebas en verde y cobertura de 86,9 % en sentencias, 91,0 % en ramas, 87,9 % en
  funciones y 86,9 % en líneas, sobre los umbrales (73 / 83 / 77 / 73).
- Pendiente: que el CI de GitHub corra igual con los dos proyectos (se ve al abrir el PR).

#### BR-136 — Actualizar `react-router` a 7.18.7 por dos alertas de seguridad altas

- Prioridad: P0 · Esfuerzo: XS · Depende de: BR-029
- Estado: Hecho (2026-12-06, rama `chore/br-136-react-router-seguridad` → master, PR #90)
- Historia de usuario: HU-OPS-001 (CA-01)
- RF/RNF: `RNF-SEG-003`

**Origen (2026-12-06):** el CI del PR #89 (`BR-135`) falla en el paso «Auditoría de dependencias de producción»
(`npm audit --omit=dev --audit-level=high`, de `BR-029`), con lint, tipos, tests y build en verde. `react-router` y
`react-router-dom` de la 7.0.0 a la 7.18.4 tienen dos alertas `high` nuevas: `GHSA-2rq8-3rm6-2w8f` (denegación de
servicio en el renderizado SSR por expansión de rutas sin límite) y `GHSA-qhgm-jj2j-75wj` (prototype pollution en el
deserializador `turbo-stream`). El sitio es una SPA sin SSR ni cargadores de datos, así que el riesgo real es bajo,
pero el check es obligatorio en `master`: ningún PR puede integrarse.

**Causa:** el `package-lock.json` fija `react-router` y `react-router-dom` en una versión afectada.

**Arreglo:** actualizar los dos a 7.18.7, la última 7.x, que ya está dentro del rango `^7.13.0` de `package.json`.
Solo cambia el `package-lock.json`; no es una dependencia nueva ni cambia de versión mayor (sin ADR).

Criterios de aceptación:
1. `npm audit --omit=dev --audit-level=high` termina sin vulnerabilidades `high` ni `critical` (`CP-SEG-003`).
2. El CI del PR queda en verde (lint, tipos, tests, build y auditoría) (`HU-OPS-001 CA-01`).
3. En el preview de Vercel, la navegación entre rutas, el cambio de sucursal y una ruta inexistente (404) funcionan como
   antes.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-136).

#### BR-145 — `heroComplete` sale de `sections/`: `common/` no depende de una sección

- Prioridad: P2 · Esfuerzo: XS · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-006`

**Origen (2026-12-11):** asesoría de acoplamiento (Atomic Design).
`src/components/common/ScrollToTop.tsx:6` importa `wantsHeroComplete` de
`src/components/sections/HeroLaSerena/heroComplete.ts`. Es la única pieza genérica que depende de una sección. El
módulo es en realidad un contrato del estado de navegación que comparten el logo (`Navbar/logoTarget.ts`), los dos
heroes de La Serena y `ScrollToTop`.

**Causa:** el contrato nació dentro del hero (`BR-128`) y después lo empezaron a usar otras capas.

**Arreglo:** mover `heroComplete.ts` y su test a un módulo neutral de navegación (`src/transition/`, donde ya vive la
lógica de cambio de ruta) y actualizar los cuatro imports.

Alternativas consideradas:
- Que `RouteTransition` le pase a `ScrollToTop` una función `shouldSkipReset`: es más genérica, pero suma props para
  un solo caso. Descartada.
- Dejarlo así: descartada, porque es el primer caso de una dependencia hacia arriba.

Criterios de aceptación:
1. Ningún archivo de `src/components/common/` importa de `src/components/sections/` ni de `src/components/layout/`
   (`CP-MANT-006`).
2. El logo sigue llevando al hero de La Serena completo sin subir el scroll (`BR-128`), verificado en el preview.
3. Sin cambio de comportamiento: los tests de `heroComplete`, `logoTarget`, `HeroLaSerena` y `CurtainOutlet` pasan
   sin tocar sus aserciones.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-145).

#### BR-146 — `DrawnIcon` pasa a una ubicación compartida

- Prioridad: P2 · Esfuerzo: XS · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-006`

**Origen (2026-12-11):** asesoría de acoplamiento.
`src/components/sections/BenefitsLaSerena/BenefitsLaSerena.tsx:10` importa `DrawnIcon` de `../Benefits/`. Una
sección depende de otra del mismo nivel, y un cambio en Beneficios de Coquimbo puede romper La Serena.

**Arreglo:** mover `DrawnIcon` (y el tipo `BenefitIconName` que recibe) a `src/components/common/DrawnIcon/`, porque
ya lo usan dos secciones (regla "≥ 2" de `engineering-guidelines.md` §2).

Alternativas consideradas:
- Duplicarlo en cada sección: descartada, porque las dos copias terminan separándose.

Criterios de aceptación:
1. Ninguna sección importa de otra sección (`CP-MANT-006`).
2. Los íconos de Beneficios se dibujan igual en `/` y `/la-serena`, verificado en el preview.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-146).

#### BR-147 — `BookingLink`: un solo componente para el enlace de reserva

- Prioridad: P1 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-DATOS-001`, `RNF-MANT-006`

> **Prioridad ajustada (2026-12-11, decisión del usuario):** sube de P2 a P1. Va antes o justo después del próximo
> despliegue, porque cada copia a mano del enlace de reserva puede romper la conversión o la analítica.

**Origen (2026-12-11):** asesoría de acoplamiento. El enlace a AgendaPro está escrito a mano 8 veces, con su
`href={bookingUrl}`, `target="_blank"`, `rel="noopener noreferrer"` y `onClick={trackReserve(…)}`: Navbar (×2),
Footer, CTA1, CTA2, SocialProofLaSerena, NotFoundPage y WelcomePromo. La regla 8 de `CLAUDE.md` y la analítica de
reservas (`ADR-007`) se repiten en cada copia, y basta olvidarlas en una sola. `common/Button` no tiene consumidores
(`BR-025` lo borra).

Alcance:
1. Hook `useBookingLinkProps(origin)` que devuelve `href`, `target`, `rel` y `onClick`, con la URL de la sucursal
   activa (`useBookingUrl`) y el `trackReserve(origin)`.
2. Componente `BookingLink` (`origin`, `className`, `children`, `aria-label`) sobre ese hook. No trae estilo propio:
   cada sección mantiene su aspecto (el chaflán de CTA1, el neón) por `className`.
3. Los 8 enlaces pasan a `BookingLink` o, si necesitan una estructura propia, al hook.

Alternativas consideradas:
- Revivir `common/Button` con variantes: descartada. Cada CTA tiene un aspecto distinto, las variantes se
  multiplicarían y `BR-025` ya decidió borrarlo.
- Dejarlo así y agregar un test o una regla de lint que revise los `href={bookingUrl}`: descartada, porque detecta el
  error pero no quita la duplicación.

Criterios de aceptación:
1. `trackReserve` y `useBookingUrl` solo se llaman desde el hook (`grep` sin otros resultados en componentes).
2. Cada uno de los 8 enlaces abre la URL de AgendaPro de la sucursal activa en una pestaña nueva, con
   `rel="noopener noreferrer"`, y registra el evento con su origen de siempre (test del hook y de `BookingLink`).
3. Ningún cambio visual en los 8 lugares, verificado en el preview en `/` y `/la-serena`, a 390 y 1280 px.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-147).

#### BR-148 — Capas de componentes: infraestructura fuera de `common/` y regla de imports en ESLint

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-145, BR-146
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-006`

**Origen (2026-12-11):** asesoría de acoplamiento. En `src/components/common/` conviven piezas mínimas (BrandMark,
SkipLink), piezas compuestas (FocusText, ModalDialog), bloques grandes (Honeycomb, CardCarousel), plantillas de
página (HoneycombPage, PageHero, PageBackdrop) e infraestructura sin interfaz (ErrorBoundary, SEOHelmet,
ScrollToTop). Ninguna regla impide que una capa importe de otra superior. Hoy hay dos casos (`BR-145`, `BR-146`) y
nada evita el tercero.

Alcance:
1. Sacar de `common/` lo que no es interfaz: `SEOHelmet` → `src/seo/`, `ErrorBoundary` → `src/errors/`,
   `ScrollToTop` → `src/transition/`.
2. Documentar en `architecture.md` §3 qué nivel atómico es cada carpeta y la regla: `pages` → `sections`/`layout` →
   `common` → `hooks`/`utils`/`config`. Las dependencias solo bajan, y una sección no importa de otra.
3. Hacer cumplir la regla con `no-restricted-imports` de ESLint (ya viene con ESLint, no es una dependencia nueva) en
   `eslint.config.js`.

Alternativas consideradas:
- Reorganizar en `atoms/`, `molecules/`, `organisms/`, `templates/`: descartada. Mueve casi todos los imports y abre
  debates de clasificación sin un beneficio proporcional en unos 86 componentes. La organización por dominio y por los
  niveles de `ADR-010` ya funciona.
- `eslint-plugin-boundaries`: es más expresivo, pero suma una dependencia, y la regla de ESLint alcanza para este
  tamaño. Descartada.

Criterios de aceptación:
1. `npm run lint` falla si un archivo de `common/` importa de `sections/`, `layout/` o `pages/`, o si una sección
   importa de otra sección (probado con un import de prueba que se revierte) (`CP-MANT-006`).
2. `src/components/common/` no contiene componentes sin interfaz.
3. `architecture.md` §3 y `engineering-guidelines.md` §2 describen las capas y la regla.
4. Sin cambio de comportamiento: build, tests y el preview igual que antes.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-148).

#### BR-149 — Coreografía de scroll de las secciones grandes en hooks de escena

- Prioridad: P2 · Esfuerzo: L · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-006`

**Origen (2026-12-11):** asesoría de acoplamiento. `SocialProof1.tsx` (294 líneas, unos 25 imports),
`HeroLaSerenaDesktop.tsx` (272), `Hero.tsx` (226) y `CTA1.tsx` (213) leen el contenido y la sucursal, coordinan el
scroll (unos 15 `useTransform` en SocialProof1, más el fijado, Lenis y las media queries) y pintan, todo en el mismo
cuerpo. `engineering-guidelines.md` §2 dice que una sección "recibe datos ya listos", y ninguna lo hace.

Alcance:
1. Un hook de escena por sección (`useSocialProof1Scene`, …) junto a su componente, que devuelve los `MotionValue` y
   las banderas (`scrub`, `reducedMotion`) que el JSX necesita. Los tramos de tiempo siguen en sus archivos
   (`sceneTimeline.ts`, `heroZoom.ts`).
2. Corregir `engineering-guidelines.md` §2: una sección puede leer hooks de contexto (`useSiteText`,
   `useSiteContent`, `useBranch`), pero no importa `data/` ni `content/snapshot/`.
3. Separar contenedor y vista (como `TeamHoneycomb` / `TeamHoneycombView`) solo donde la vista se reutilice o se
   testee sola. No es obligatorio.

Alternativas consideradas:
- Que las páginas lean el contenido y lo pasen por props: descartada. Obliga a pasar props por varios niveles,
  engorda las páginas y deja sin sentido los hooks de `ADR-008`.
- Separar contenedor y vista en todas las secciones: descartada como regla, porque suma archivos sin beneficio donde la
  vista no se reutiliza.

Criterios de aceptación:
1. El componente de cada una de las 4 secciones no llama directamente a `useTransform`, `useScroll` ni
   `usePinnedScene`: los recibe de su hook de escena.
2. Sin cambio de comportamiento: la animación de cada sección se ve igual en el preview a 390 y 1280 px, también con
   «reducir movimiento», y el scroll no re-renderiza componentes (`BR-015`).
3. `engineering-guidelines.md` §2 refleja la regla corregida.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-149).

#### BR-150 — Servicios y Preguntas frecuentes: las páginas componen y no calculan

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-002`, `RNF-MANT-006`

**Origen (2026-12-11):** auditoría de separación de responsabilidades. `engineering-guidelines.md` §2 dice que
`pages/` "compone secciones y declara su SEO; no calcula ni filtra". Dos páginas no lo cumplen:
- `src/pages/ServicesPage.tsx:23-25` filtra los servicios por categoría en línea y arma toda la grilla de tarjetas
  (157 líneas). Hace de sección.
- `src/pages/FAQPage.tsx:44-47` filtra las preguntas por categoría y, para cada una, busca su posición en la lista
  completa con `findIndex` comparando el texto de la pregunta. Como la FAQ se edita en la hoja (`ADR-008`), dos
  preguntas con el mismo texto harían que el acordeón abra la equivocada.
Ninguna de las dos páginas tiene test. `ProductsPage` ya sigue el patrón correcto: `filterProducts.ts` (función pura
con test) y `ProductsCatalog`.

**Causa:** las dos páginas son anteriores a la regla de §2 y no se tocaron cuando se ordenó Productos.

**Arreglo:**
1. Funciones puras con test para el filtrado de servicios y para agrupar las preguntas por categoría. El acordeón
   usa una clave estable (categoría + posición dentro de la categoría), no el texto de la pregunta.
2. Componentes `ServicesCatalog` y `FAQAccordion` (en `components/services/` y `components/faq/`, como
   `components/products/`) con el estado de filtro y de acordeón. Las páginas quedan con `SEOHelmet`, `PageHero` y el
   componente.

Alternativas consideradas:
- Una función genérica `filterByCategory` compartida por Servicios, Preguntas y Productos: se acepta si sale natural,
  pero no se fuerza. `filterProducts` también busca por texto, así que no son la misma operación.
- Dejar el estado en la página y solo extraer las funciones puras: descartada, porque la página seguiría haciendo de
  sección.

Criterios de aceptación:
1. `ServicesPage.tsx` y `FAQPage.tsx` no llaman a `.filter`, `.findIndex` ni `useState`.
2. Con dos preguntas de igual texto en categorías distintas, abrir una no abre la otra (test).
3. Las funciones de filtrado y agrupación tienen tests, y la cobertura no baja del umbral (`CP-MANT-002`).
4. Sin cambio visual ni de comportamiento en `/servicios` y `/preguntas-frecuentes`, verificado en el preview a 390 y
   1280 px.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-150).

#### BR-155 — Ubicación: enlaces de contacto con los helpers de `business.ts`

- Prioridad: P2 · Esfuerzo: XS · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica.
- RF/RNF: `RNF-DATOS-001`, `RNF-MANT-002`

**Origen (2026-12-12):** auditoría de separación de responsabilidades (asesoría de acoplamiento del 2026-12-11).
Retoma el punto 5 del alcance ajustado de `BR-005` del 2026-11-23, que sale de ese ticket por decisión del usuario
porque `BR-005` sigue bloqueado por datos del dueño y este punto no los necesita.
`src/components/sections/Location/LocationCard.tsx:77-86` arma en la vista `tel:${location.phone}`,
`mailto:${location.email}` y `https://wa.me/${location.whatsapp.replace(/\D/g, "")}`.

**Causa:** `LocationCard` es anterior a `telLink` y `buildWhatsAppLink` (`src/content/business.ts`, `BR-048`).

Consecuencias:
- La regla de formato está repetida: si cambia cómo se arma un enlace, Ubicación queda distinta.
- `tel:` lleva el número tal como se muestra, con espacios. `telLink` lo deja solo en dígitos y conserva el `+`.
- El WhatsApp de Ubicación abre el chat sin el mensaje de saludo que sí traen el pie y CTA2.

**Arreglo:** `LocationCard` usa `telLink(location.phone)` y `buildWhatsAppLink(location.whatsapp, <mensaje>)`, con el
mismo mensaje que el enlace de WhatsApp del pie (el de la hoja o `WHATSAPP_DEFAULTS`). El `mailto:` no tiene un helper
y queda igual, salvo que convenga agregar `mailLink` junto a los otros dos.

Criterios de aceptación:
1. `LocationCard.tsx` no contiene `tel:`, `wa.me` ni expresiones regulares (`CP-DATOS-001`).
2. Test: para una sucursal, el enlace de teléfono es `tel:` + dígitos y el de WhatsApp lleva el número de esa
   sucursal y el mensaje de saludo.
3. En el preview, en `/ubicacion`, tocar el teléfono y el WhatsApp de cada sucursal abre la llamada y el chat
   correctos, y los eventos `phone_click` y `whatsapp_click` se siguen registrando con la sección `ubicacion`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-155).

#### BR-167 — Estrategia de tests: qué guardas que leen el código como texto se quedan y cuáles pasan a comportamiento

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — calidad del proceso.
- RF/RNF: `RNF-MANT-001`, `RNF-MANT-002`

**Origen (2026-12-14):** auditoría de calidad de código. 58 de los 153 archivos de test leen el código o el CSS como
texto con `readFileSync` y le aplican expresiones regulares. Ejemplos: `CTA1.test.tsx:61,99,172-176` y
`Hero.test.tsx:198-215`. Esos tests fallan al reformatear o refactorizar sin cambiar el comportamiento, y no detectan
un error visual real. Es el costo de mantenimiento más grande de la suite y el menos visible: cada cambio de
implementación obliga a reescribir tests que no protegían nada.

No todos son malos. Hay un grupo que funciona como regla de lint del proyecto y vale la pena: sin colores hex en los
módulos (`ADR-002`), sin `max-width` de ancho (`breakpoints.test.ts`, `ADR-009`), fotos solo del catálogo
(`imageAttributes.test.ts`), datos del negocio sin literales (`RNF-DATOS-001`).

Alcance:
1. Clasificar los 58 archivos en tres grupos:
   - **Regla del proyecto:** revisa una convención en todo `src/` y no un detalle de un componente. Se queda, en
     `src/test/` o como regla de ESLint si sale más simple.
   - **Comportamiento:** se reescribe con Testing Library (lo que el usuario ve, roles, atributos) o pasa a los
     e2e en Chrome real que ya existen (geometría, contraste, cortes).
   - **Detalle de implementación:** fija cómo está escrito el código, no qué hace. Se borra.
2. Escribir la regla en `engineering-guidelines.md` §1: cuándo un test puede leer el código como texto.
3. Aplicar la clasificación por tandas, sin bajar la cobertura.

Criterios de aceptación:
1. Cada test que lee código como texto que queda en `src/` es una regla del proyecto de la lista del punto 1 y
   lo dice en su descripción.
2. `engineering-guidelines.md` §1 tiene la regla.
3. La cobertura no baja del umbral (`CP-MANT-002`) y el CI sigue en verde (`CP-MANT-001`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-167).

#### BR-168 — Limpieza menor de la auditoría del 2026-12-14

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: Propuesta
- Historia de usuario: HU-CNT-002 (textos editables); el resto no aplica — deuda técnica.
- RF/RNF: `RNF-MANT-004`, `RNF-SEO-001`

**Origen (2026-12-14):** auditoría de calidad de código. Puntos chicos que no justifican un ticket cada uno. Lo de
`SocialProof1.tsx`, que hace demasiado, ya está en `BR-149`; los pares `heroData.ts`/`.tsx` y
`featuresData.ts`/`.tsx`, en `BR-027`.

Alcance:
1. **Un mismo rodeo en tres lugares.** La copia del avance del scroll en un `MotionValue` propio, que evita la
   aceleración nativa de framer-motion, está en `HeroLaSerenaDesktop.tsx:81-82`, `BenefitsLaSerena.tsx:209-210` y
   `SocialProof1.tsx:95`. Va a un hook (`useMainThreadProgress`) con el porqué escrito una vez. El
   `Math.min(1, Math.max(0, …))` repetido 5 veces en `BenefitsLaSerena.tsx:152,212-216` usa `ramp` de
   `utils/scrollReveal.ts`.
2. **Textos escritos en el código.** El mismo testimonio está en `SocialProof1.tsx:277-285` y en
   `SocialProofLaSerena.tsx:106-112`; solo el segundo usa `FEATURED_TESTIMONIAL`. El subtítulo de Beneficios se repite
   en `Benefits.tsx:89` y `BenefitsLaSerena.tsx:275`. Los subtítulos de `Hero.tsx:306` y `CTA2.tsx:89` están en el
   código, aunque los títulos de esas secciones vienen de la hoja. Antes de moverlos, revisar si `BR-110` los dejó
   fuera de la hoja a propósito. Si van a la hoja, agregar campos es una decisión del usuario.
3. **Número copiado del CSS.** `NAVBAR_PX = 80` (`BenefitsLaSerena.tsx:19`) repite el `padding-top` de
   `Layout.module.css`. Sale de un solo lugar (una constante en `config/` con un test que la compare con el CSS, o la
   variable CSS leída en tiempo de ejecución).
4. **`sizes` desde el escritorio.** `lcpPhotos.ts:17`, `Benefits.tsx:69` y `SocialProof1.tsx:33` usan `max-width` y
   cortes de 768, 1200 y 1400 px que no están en `ADR-009`. Se arman con los cortes de `MEDIA`, como en CTA1. El de
   `lcpPhotos.ts` se coordina con `BR-162`.
5. **Comentarios viejos.** «OPTIMIZACIÓN FASE 3» (`Hero.tsx:41`) y los «✅ React 19» de `Features.tsx`,
   `Reviews.tsx`, `useNavbarScroll.ts` y `useScrollContainer.ts`. Se borran o se reescriben con el porqué.
6. **(2026-12-15, auditorías de datos y de SEO)** `SITE.description` (`constants.ts:76`) dice «Barbería premium en
   Coquimbo» y se usa en el JSON-LD de las dos sucursales (`structuredData.ts:172`) y en la 404 (`routeHead.ts:84`):
   se redacta para las dos ciudades, con un test. El `© 2026` de `Footer.tsx:154` sale del año actual.
7. **(2026-12-15)** `public/sitemap.xml` tiene `lastmod` del 2026-03-07 en cuatro rutas que cambiaron después. Se
   actualiza o se quita `lastmod` (Google ignora `changefreq` y `priority`).
8. **(2026-12-15)** `/productos`, `/servicios` y `/equipo` cargan fotos de `images.unsplash.com` sin conexión previa.
   Mientras no lleguen las fotos propias (`BR-008`, `BR-142`), un `<link rel="preconnect">` solo en esas rutas.

Criterios de aceptación:
1. El rodeo del `MotionValue` vive en un solo hook, con test.
2. El testimonio sale de un solo lugar.
3. `NAVBAR_PX` no se repite: si el alto de la barra cambia en el CSS, un test falla.
4. Ningún `sizes` usa un corte fuera de `ADR-009` (`RNF-MANT-004`).
5. Sin cambio visible en el preview a 390 y 1280 px, en las dos sucursales.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-168).

#### BR-173 — Revisión de calidad dentro del flujo: lint y tipos al editar, y `calidad-codigo-auditor` al cerrar

- Prioridad: P1 (decisión del usuario, 2026-12-15) · Esfuerzo: M · Depende de: —
- Estado: En curso (2026-12-15, rama `chore/br-173-revision-calidad`)
- Historia de usuario: HU-OPS-001 (desplegar cambios verificados); el resto no aplica — proceso.
- RF/RNF: `RNF-MANT-007` (nuevo), `RNF-MANT-001`

**Origen (2026-12-15, pedido del usuario):** las auditorías del 2026-12-14 y 15 encontraron problemas que entraron con
tickets ya cerrados: `sizes` con `max-width`, `will-change` permanente, textos escritos en el código, patrones
repetidos (`BR-163`, `BR-168`, `BR-170`). Hoy el lint y los tipos corren solo al cerrar y en el CI, y la revisión de
diseño del código depende de lanzar una auditoría a mano. El usuario pidió un ciclo de diseño, desarrollo, revisión y
corrección alineado con los estándares del proyecto y del stack.

Alcance:
1. **Al editar:** un hook `PostToolUse` de Claude Code corre ESLint sobre el archivo `.ts`/`.tsx` de `src/` recién
   editado y devuelve los errores en el mismo turno. No corre al editar documentación.
2. **Al terminar un turno:** un hook `Stop` corre la verificación de tipos (`tsc -b`) si el turno tocó `src/`. Si
   tarda demasiado para cada turno, se mide y se decide con el usuario si pasa al cierre.
3. Los hooks son comandos directos en la configuración, sin scripts propios (preferencia del usuario), y funcionan en
   Windows (PowerShell y Git Bash).
4. **Al cerrar:** `cerrar-ticket` suma un paso después del build: `calidad-codigo-auditor` sobre
   `git diff master...HEAD` y, según lo que tocó el ticket, el auditor de su área (`design-tokens-auditor` si cambió
   CSS, `accesibilidad-auditor` si cambió un componente interactivo, `seo-performance-auditor` en las épicas E, F y G,
   `datos-negocio-auditor` si cambió `src/config/` o el SEO). Cada hallazgo se corrige en la rama o queda anotado
   en el registro con su motivo o con el ticket nuevo que lo cubre.
5. La DoD (`engineering-guidelines.md` §6), la plantilla del PR y `AGENTS.md` suman el paso de revisión. Una sección
   corta de `engineering-guidelines.md` describe el ciclo: con qué herramienta se hace cada paso.
6. Fuera de alcance: auditorías periódicas programadas (`deuda-tecnica-auditor`, `backlog-governance`) y cambios al CI.

> **Alcance ajustado (2026-12-15, decisión del usuario):** el ciclo suma cinco pasos y el esfuerzo pasa de S a M.
> 1. **Diseño técnico breve** (`iniciar-ticket`, solo tickets M y L): enfoque elegido, alternativa descartada, código
>    existente que se reutiliza y ADR que toca. Si depende de una API del stack, se contrasta con la documentación oficial
>    de la versión instalada. El usuario lo aprueba antes de que se escriba código.
> 2. **Corrección con criterio de salida** (`cerrar-ticket`): revisar, corregir y repetir tests, lint y tipos, con un
>    máximo de dos vueltas. Los errores y las reglas rotas se arreglan siempre; lo menor se anota o pasa a un ticket.
> 3. **Aprobación visual antes de fusionar:** si cambia algo visible, el PR lleva capturas a 390 y 1280 px y queda en
>    borrador hasta que el usuario las aprueba. `BR-159` y `BR-160` se fusionaron con esa revisión pendiente.
> 4. **Cierre después de fusionar:** revisar producción en la ruta tocada, pasar el ticket a `Hecho` y borrar la rama.
> 5. **Lo repetido se vuelve regla:** un hallazgo que aparece por segunda vez genera una regla de ESLint o un test que lo
>    impide, en la misma rama o con su ticket.

> **Revisión adversarial (2026-12-15, decisión del usuario):** `cerrar-ticket` suma una revisión que intenta demostrar que
> el código está mal: busca la entrada, el estado o el orden de eventos que lo rompe.
> 1. **Cuándo:** en los tickets M y L, y en cualquiera que toque `src/content/`, el consentimiento o el canje. No en
>    cambios que son solo de estilos.
> 2. **Quién:** un agente nuevo en `.claude/agents/` (nombre propuesto: `revisor-adversarial`), con contexto limpio. Recibe
>    el diff, la ficha y la HU, no la conversación en que se escribió el código. No modifica el código de la rama.
> 3. **Qué entrega:** cada hallazgo trae un caso reproducible que falla (entrada, resultado esperado y obtenido). Lo que no
>    se puede reproducir se descarta o se informa aparte como sospecha.
> 4. **Corrección:** el caso se escribe como test en rojo y después se arregla, dentro del máximo de dos vueltas.

> **Decisiones del usuario (2026-12-15, al iniciar):** los hooks van en `.claude/settings.json`, versionado en el repo. Los
> comandos quedan en una línea, sin scripts propios, aunque cuesten más de leer: la versión corta de ESLint (todo `src/` con
> caché) resultó más lenta.

Criterios de aceptación:
1. Un error de lint provocado a propósito en un `.tsx` de `src/` aparece en el mismo turno en que se edita, y
   desaparece al corregirlo. Editar un `.md` no dispara el hook (`CP-MANT-007`).
2. Un error de tipos provocado a propósito se informa al terminar el turno.
3. Duración medida de cada hook, anotada en el registro. El de edición no pasa de 5 s.
4. `cerrar-ticket` incluye el paso de revisión, y el primer ticket que se cierra después de este lo aplica, con el
   resultado anotado en su entrada del registro (`RNF-MANT-007`).
5. DoD, plantilla del PR y `AGENTS.md` actualizados; `backlog-governance` sin hallazgos de desincronización.
6. `iniciar-ticket` pide el diseño técnico en los tickets M y L, y no en los XS y S.
7. `cerrar-ticket` fija el límite de dos vueltas de corrección, la aprobación visual antes de fusionar, el cierre después
   de fusionar y la regla automática para los hallazgos repetidos.
8. El agente de revisión adversarial existe, está en `AGENTS.md` y `cerrar-ticket` dice cuándo se usa. Probado sobre un
   cambio con un error puesto a propósito: lo encuentra y entrega el caso que falla.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-173).

#### BR-174 — Tests de propiedades con `fast-check` para el contenido de la hoja

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: En curso (2026-12-15, rama `fix/br-174-propiedades-contenido`)
- Historia de usuario: HU-CNT-001 (cambiar el contenido desde una hoja)
- RF/RNF: `RNF-CONF-003`, `RNF-MANT-002`, `RF-CNT-002`

**Origen (2026-12-15, decisión del usuario):** al armar el ciclo de calidad de `BR-173`. `src/content/` lee lo que el dueño
escribe a mano en la hoja, con muchas más entradas posibles que los ejemplos de los tests actuales. Un test de propiedades
fija una regla que siempre debe cumplirse, genera cientos de entradas y reduce cada falla al caso más simple.

Alcance:
1. `fast-check` como dependencia de desarrollo. No entra al bundle ni es de los tipos que descarta la regla 7 de
   `CLAUDE.md`.
2. **CSV de ida y vuelta:** `parseCsv(toCsv(filas))` devuelve las mismas filas, con comas, comillas, saltos de línea y
   tildes. Excepciones por diseño: las filas totalmente vacías se ignoran y el BOM inicial se descarta.
3. **Precios de ida y vuelta:** `parseClp(formatClp(n))` devuelve `n` para todo entero desde 0 hasta el máximo que se
   defina como precio válido.
4. **La hoja nunca rompe el sitio:** con cualquier texto en cualquier pestaña, `resolveContent` no lanza un error, no
   modifica el respaldo que recibe y no deja sin filas servicios, productos, equipo, preguntas ni sucursales. El generador
   combina texto al azar con tablas de encabezados válidos y celdas raras: solo con texto al azar, casi todo se rechaza en
   el encabezado y no se prueba nada más.
5. Las propiedades van en los `*.test.ts` que ya existen junto a cada archivo. Cada falla se guarda además como un ejemplo
   fijo, para que no dependa del azar.
6. Un error real que aparezca se corrige aquí si es chico; si no, va en su propio ticket.
7. `engineering-guidelines.md` §1 dice cuándo usar esta técnica: lógica pura con muchas entradas posibles, no componentes
   ni animaciones.
8. **Por revisar:** `parseClp("1.5")` devuelve 15, porque quita todos los puntos (`format.ts:8`). Decidir si un punto que
   no separa miles debe rechazar el precio.
9. **(2026-12-15, prueba del `revisor-adversarial` en `BR-173`)** Dos puntos en `csv.ts`, con test en rojo primero:
   - **Error:** el número de fila que se informa queda corto si hay una fila en blanco antes. `parseCsv` quita las filas
     vacías y `toTable` cuenta después (`row: index + 2`), así que un problema de la fila 4 se informa en la 3, contra
     `RF-CNT-002`.
   - **Caso sin test:** la última fila cuando termina en una celda vacía y el CSV no trae salto de línea final, que es como
     lo publica Google. Hoy funciona, pero si se rompe se pierde el último servicio sin aviso y los 218 tests de
     `src/content/` siguen en verde.

> **Alcance ajustado (2026-12-15, al implementar):**
> 1. En el punto 2 ya no hay excepción para las filas vacías: `parseCsv` las conserva y `toTable` las salta, que es lo que
>    permite informar la fila real (punto 9).
> 2. El punto 8 no afecta al sitio: `parseClp` solo lo usan los tests, y el precio de la hoja lo valida `RowReader.price`,
>    que ya rechaza `1.5`. Se corrige igual: un punto que no separa miles no es un precio, y `15000` sin puntos sí.
> 3. La columna que falta en el encabezado también se informa en su fila real, no siempre en la 1.

Criterios de aceptación:
1. Las tres propiedades corren en `npm run test:run` y en el CI, con al menos 100 entradas cada una (`RNF-CONF-003`).
2. Cada propiedad falla si se rompe a propósito la función que prueba. Se comprueba y se anota en el registro.
3. Una falla en el CI muestra la semilla y el caso reducido, y se puede repetir en local.
4. El tiempo que suman a la suite queda medido y no pasa de 5 s.
5. `fast-check` está en `devDependencies` y no aparece en el bundle de producción.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-174).

### Épica I — Medición y privacidad

> **Origen de la épica (2026-10-12):** pedido del usuario. El ítem diferido
> "Analítica" de la §4 tenía como disparador el primer despliegue en
> producción, que ya ocurrió. Decisiones por defecto en `ADR-007`, **por
> confirmar con el usuario**. Todo es opt-in por variables de entorno: sin
> variables, el sitio no carga ni muestra nada nuevo.

#### BR-036 — Vercel Analytics, activable por variable

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-010
- Estado: Hecho (2026-12-11, commits `753b078` y `b16647e` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-MED-001 (CA-01, CA-02, CA-03)
- RF/RNF: `RF-MED-001`, `RNF-PRIV-001`, `RNF-PERF-007`, `RNF-SEG-004`

**Origen (2026-10-12):** pedido del usuario: ver cuántas personas visitan
el sitio.

Alcance:
1. Dependencia `@vercel/analytics`.
2. Un componente que carga Analytics solo si `VITE_VERCEL_ANALYTICS` es
   `true`, de forma diferida (después del evento `load`), para no afectar el
   LCP. Sin la variable, el código de Analytics no entra al bundle de
   producción.
3. `.env.example` documenta la variable.

Criterios de aceptación:
1. Un build sin la variable no contiene `/_vercel/insights` (HU-MED-001 CA-01).
2. Con la variable `true`, la home pide el script de insights y la visita se
   ve en el panel (CA-02). **Manual:** habilitar Analytics en Vercel.
3. LCP y TBT dentro de los umbrales de `RNF-PERF-007` (CA-03).

**Pasos manuales (del usuario):** Vercel → proyecto → Analytics → Enable;
definir `VITE_VERCEL_ANALYTICS=true` en Settings → Environment Variables
(Production) y volver a desplegar.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-036).

#### BR-044 — Política de privacidad (borrador)

- Prioridad: P2 · Esfuerzo: S · Depende de: —
- Estado: En curso (rama `feat/br-044-politica-privacidad`; hecho en local; el texto está por validar)
- Historia de usuario: HU-MED-003 (CA-05)
- RF/RNF: `RF-MED-005`

**Origen (2026-10-12):** el consentimiento de `BR-037` necesita una página
a la que enlazar.

Alcance:
1. Página `/privacidad` con `noindex`, enlazada desde el footer: qué datos
   se recogen (solo si GA está activo), para qué, quién los trata, cookies
   y cómo cambiar la elección, y contacto.
2. Los datos del responsable (razón social, correo) salen de
   `src/config/constants.ts`.

> **Pendiente de validación:** el texto es un borrador técnico, no
> asesoría legal. Debe revisarlo el dueño o un abogado antes de activar
> Google Analytics en producción (Ley 19.628 y su actualización, Ley
> 21.719).

Criterios de aceptación:
1. `/privacidad` carga, tiene `noindex` y los 4 apartados (CP-MED-005).
2. Test de render.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-044).

#### BR-037 — Consentimiento y Google Analytics 4

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-044, BR-030
- Estado: Hecho (2026-12-11, commit `687faa6` en master; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-MED-003 (CA-01, CA-02, CA-03, CA-04), HU-MED-002 (CA-01, CA-02)
- RF/RNF: `RF-MED-002`, `RF-MED-003`, `RF-MED-005`, `RNF-PRIV-001`, `RNF-PERF-007`, `RNF-SEG-004`, `RNF-A11Y-002`

**Origen (2026-10-12):** pedido del usuario: Google Analytics.

Alcance:
1. Estado de consentimiento (`aceptado` | `rechazado` | `sin decidir`) en
   `localStorage` con degradación sin storage, expuesto con un hook y
   `useSyncExternalStore`.
2. Cargador de GA4: solo si existe `VITE_GA_MEASUREMENT_ID` **y** hay
   consentimiento; Consent Mode v2 en `denied` por defecto; el script se
   inyecta con el DOM (sin script inline) para no abrir la CSP.
3. Aviso de consentimiento accesible, con "Aceptar" y "Rechazar" del mismo
   peso, que no tapa el navbar ni mueve el contenido (CLS 0); solo se
   monta si GA está configurado.
4. "Preferencias de privacidad" en el footer; al rechazar se detiene la
   medición y se borran las cookies `_ga*`.
5. CSP: `script-src` suma `https://www.googletagmanager.com`;
   `connect-src` suma `https://www.google-analytics.com` y
   `https://*.analytics.google.com`; `img-src` suma
   `https://www.google-analytics.com`. Sigue sin `unsafe-inline`.

Criterios de aceptación:
1. Sin ID, o sin aceptar: 0 peticiones a Google y 0 cookies `_ga*`
   (CP-MED-002, CP-PRIV-001), con tests.
2. El aviso tiene los dos botones iguales y se usa solo con teclado
   (CP-MED-003).
3. CSP sin `unsafe-inline` ni `unsafe-eval` (CP-SEG-004).

**Pasos manuales (del usuario):** crear la propiedad GA4 y copiar el ID
`G-XXXXXXXXXX`; definir `VITE_GA_MEASUREMENT_ID` en Vercel (Production);
validar el texto de `/privacidad`; volver a desplegar.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-037).

#### BR-038 — Eventos de conversión y vistas por ruta

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-037
- Estado: En curso (rama `feat/br-038-eventos-conversion`; código hecho en local; falta ver los eventos en GA4 con un ID real)
- Historia de usuario: HU-MED-002 (CA-02, CA-03, CA-04)
- RF/RNF: `RF-MED-004`, `RNF-PRIV-001`

**Origen (2026-10-12):** medir si la web capta clientes.

Alcance:
1. `trackEvent(nombre, params)` que no hace nada sin consentimiento.
2. `page_view` por cada cambio de ruta (la app es una SPA y GA4 no lo
   detecta solo).
3. `reserve_click`, `whatsapp_click` y `phone_click` con `section` (navbar,
   hero, cta1, cta2, footer, ubicación, 404), sin datos personales y sin
   retrasar la navegación del enlace.

Criterios de aceptación:
1. Con consentimiento, 3 rutas = 3 `page_view`; cada clic genera su evento
   (CP-MED-004), con tests.
2. Sin consentimiento, 0 eventos.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-038).

### Épica J — Contenido editable desde una hoja de cálculo

> **Origen de la épica (2026-10-12):** pedido del usuario: actualizar la
> información estática (catálogo de servicios y productos, títulos)
> desde una hoja de Google. Diseño y alternativas descartadas en
> `ADR-008`: la hoja se lee **al construir** (el sitio sigue siendo
> estático, `ADR-001`), publicada como CSV, con un respaldo versionado.

#### BR-039 — Núcleo de contenido: CSV, validación y respaldo

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-030
- Estado: Hecho (2026-12-11, commits `c43b9ea` y `09f3c2b` en master; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-CNT-001 (CA-02, CA-03)
- RF/RNF: `RF-CNT-002`, `RF-CNT-003`, `RNF-CONF-003`, `RNF-DATOS-002`

**Origen (2026-10-12):** base común de la épica, sin red ni Vite, para
poder probarla entera.

Alcance:
1. Lector de CSV (comillas, comas y saltos de línea dentro de una celda).
2. Esquemas de `servicios`, `productos`, `equipo`, `preguntas` y `textos`
   (campos obligatorios, precio entero CLP, largos máximos, ids únicos).
3. Función pura `resolveContent(csvPorPestaña, snapshot)` que valida cada
   pestaña por separado, usa el respaldo de las inválidas o ausentes y
   devuelve también los avisos (pestaña, fila, campo).
4. Respaldo (`snapshot`) inicial con el contenido actual de `src/data`.

Criterios de aceptación:
1. Una fila sin precio rechaza solo esa pestaña y el aviso nombra pestaña,
   fila y campo (CP-CNT-002).
2. Con pestañas ausentes, el resultado es igual al respaldo (CP-CNT-003).
3. El respaldo cumple el mismo esquema (CP-DATOS-002).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-039).

#### BR-040 — Descarga de la hoja al construir

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-039
- Estado: Hecho (2026-12-11, commit `c489919` en master; la hoja se publica en producción desde 2026-10). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-CNT-001 (CA-01, CA-02, CA-05)
- RF/RNF: `RF-CNT-001`, `RF-CNT-003`, `RNF-CONF-003`, `RNF-SEG-004`

**Origen (2026-10-12):** conectar la hoja sin romper el build.

Alcance:
1. Plugin de Vite que, al construir, descarga cada pestaña publicada
   (`CONTENT_SHEET_ID` y un `gid` por pestaña, **no** `VITE_*`: son de
   build), con tiempo máximo de 10 s por pestaña.
2. Pasa los CSV a `resolveContent` y expone el resultado como módulo
   virtual (`virtual:site-content`) que consumen los componentes.
3. Cualquier fallo (red, 404, timeout, hoja inválida) cae al respaldo y
   deja el aviso en el log; el build nunca falla por la hoja. Sin las
   variables, no hace ninguna petición.
4. El sitio publicado no habla con Google Sheets (CA-05).

Criterios de aceptación:
1. Con la hoja caída, con una pestaña inválida y con timeout, el build
   termina bien (CP-CONF-003), con tests del plugin y un servidor falso.
2. Sin variables: 0 peticiones (CP-CNT-001).

**Pasos manuales (del usuario):** crear la hoja con las pestañas de las
plantillas (`BR-041`); Archivo → Compartir → Publicar en la web (cada
pestaña en CSV); copiar el id de publicación y los `gid`; definir las
variables en Vercel (`CONTENT_SHEET_ID`, `CONTENT_SHEET_GIDS`). Guía en
`BR-043`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-040).

#### BR-041 — Servicios, productos, equipo y preguntas desde el contenido generado

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-040
- Estado: Hecho (2026-12-11, commits `2247f64` y `8c7a7e3` en master; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-analitica-contenido).
- Historia de usuario: HU-CNT-001 (CA-01, CA-04)
- RF/RNF: `RF-CNT-004`, `RNF-DATOS-002`, `RNF-PERF-001`

**Origen (2026-10-12):** que los componentes lean la hoja y no listas
escritas a mano.

Alcance:
1. Servicios, productos, equipo y preguntas frecuentes leen el contenido
   generado; `src/data` deja de tener esas listas.
2. Formato de precio `$15.000` a partir del entero CLP (cierra el
   formato USD de productos, `BR-009`, en su parte de formato).
3. Plantillas CSV en `docs/contenido/` (una por pestaña) para importarlas
   en Google Sheets.
4. ~~El JSON-LD de preguntas sale del mismo contenido~~ → **se traslada a
   `BR-006`** (2026-10-12): el JSON-LD vive en `index.html` y se corrige ahí
   junto con los demás errores de SEO técnico; hacerlo aquí lo dejaría a
   medias. Requisito para `BR-006`: el `FAQPage` debe salir de
   `siteContent.faq`.

Criterios de aceptación:
1. Cambiar el respaldo cambia lo que muestra el sitio (CP-CNT-004).
2. Las plantillas CSV pasan el esquema.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-041).

#### BR-042 — Textos y títulos desde la pestaña `textos`

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-041
- Estado: Hecho (2026-10-14, rama `feat/br-042-textos-desde-hoja` → master, PR #13)
- Historia de usuario: HU-CNT-002 (CA-01, CA-02, CA-03)
- RF/RNF: `RF-CNT-005`, `RNF-CONF-003`

**Origen (2026-10-12):** "headings, etc." del pedido.

Alcance:
1. `text(clave, porDefecto)` sobre el contenido generado; largo máximo por
   clave.
2. Empezar con un conjunto acotado de claves (título y subtítulo de la
   portada y títulos de sección). Los textos con saltos de línea o
   negritas dentro del JSX quedan fuera hasta definir cómo se editan.

Criterios de aceptación:
1. Una clave en la hoja cambia el texto; una ausente deja el original; una
   demasiado larga se rechaza con aviso (CP-CNT-005).

> **Alcance ajustado (2026-10-12):** el conjunto inicial son las 13 claves
> de la home (`src/content/texts.ts`): título del Hero, título y subtítulo
> de `CTA1`, `SocialProof1/2`, `Reviews` y `Features`, título de
> `Benefits` y de `CTA2`. Quedan fuera los textos con formato dentro de la
> frase (el subtítulo del Hero y el de `CTA2`, con negritas) y el
> subtítulo de `Benefits` (es una frase abierta que continúa en las
> tarjetas). Los títulos de las demás páginas (`PageHero`) quedan para una
> segunda tanda.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-042).

#### BR-043 — Guía para publicar contenido desde la hoja

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-040
- Estado: Hecho (2026-10-14, rama `docs/br-043-guia-contenido-hoja` → master, PR #13)
- Historia de usuario: HU-CNT-001 (CA-04)
- RF/RNF: no aplica — documentación de un proceso manual.

**Origen (2026-10-12):** el usuario ejecuta los pasos manuales al volver.

Alcance:
1. `docs/contenido-hoja.md`: cómo crear la hoja desde las plantillas,
   publicarla como CSV, obtener los identificadores, definir las
   variables en Vercel y crear el `deploy hook`.
2. Publicación automática opcional con Google Apps Script
   (`onEdit` → `deploy hook`) con límite de frecuencia, como bloque de
   código dentro de la guía (no se versiona como script del repo).
3. Qué hacer cuando el log del build avisa de una fila inválida.

Criterios de aceptación:
1. Siguiendo solo la guía, el dueño cambia un precio y lo ve publicado
   (CU-CNT-001). **Esta prueba la hace el usuario** al volver (es el cierre
   de la épica J).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-043).

#### BR-141 — Limpieza de `src/content/`: código que solo usan los tests, capas delgadas y `schemas.ts`

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-140
- Estado: Hecho (2026-12-10, ramas `refactor/br-141-limpieza-content` y `refactor/br-141-hallazgos-auditor` → master, PR #107
  y #113). Construcción y verificación en el [registro](registro-construccion.md#br-141).
- Historia de usuario: no aplica — deuda técnica, sin cambios para el visitante ni para el dueño.
- RF/RNF: `RNF-MANT-001`

**Origen (2026-12-06):** el usuario preguntó si `src/content/` necesita tantos archivos (19 módulos, unas 1.500 líneas sin
contar los tests). La cadena de descarga, CSV, validación, combinación con el respaldo y entrega a React se justifica: la
usan el build (`siteContentPlugin.ts`) y el navegador (`refreshContent.ts`, que se carga después de pintar). Quedan tres
cosas por ordenar:
- `sheetFormat.ts` (111 líneas, con `contentToSheet` y `slugify`) no lo importa el sitio. Solo lo usan
  `resolveContent.test.ts` y `src/test/contentWiring.test.tsx`.
- `siteContent.ts` (12 líneas) y `snapshot.ts` (24) son capas muy delgadas sobre el módulo virtual y el respaldo.
- `schemas.ts` (441 líneas) valida todas las pestañas en un solo archivo.

Alcance:
1. Mover `sheetFormat.ts` y su test a `src/test/` como utilidad de pruebas, o eliminarlo si deja de hacer falta. Antes
   se comprueba que ningún script ni la guía del dueño lo usan.
2. Revisar `siteContent.ts` y `snapshot.ts`, y fusionarlos donde se usan si eso no rompe el límite con `vite-plugins/`
   (las rutas relativas y sin el alias `@/` de `types.ts` y `business.ts`, `ADR-008`). Si se mantienen, que su
   comentario diga por qué.
3. Revisar `schemas.ts` con `calidad-codigo-auditor` y, si hace falta, partirlo por pestaña o extraer lo repetido, sin
   cambiar el comportamiento: los tests actuales deben pasar sin tocarlos.
4. Sin dependencias nuevas, como una librería de validación (`ADR-001`).

Criterios de aceptación:
1. Ningún archivo de `src/content/` queda importado solo por tests (comprobado con `grep` y anotado en el registro).
2. `npm run test:run`, `npm run lint` y `npm run build` pasan, y el contenido que produce el build es idéntico al de
   antes: se compara el módulo `virtual:site-content` generado con y sin el cambio (`RNF-MANT-001`).
3. `calidad-codigo-auditor` sobre `src/content/` sin hallazgos de diseño abiertos, o cada uno anotado con su motivo.

#### BR-152 — Catálogo real de Agiva: los datos del PDF a la hoja y al respaldo

- Prioridad: P1 · Esfuerzo: S · Depende de: — (coordinar con `BR-153`, que agrega la columna `proveedor`)
- Estado: Bloqueada (el dueño confirma el precio de venta, qué productos se publican y si se pueden usar las fotos de
  Agiva)
- Historia de usuario: HU-INFO-004 (CA-01, RN-02, RN-03)
- RF/RNF: `RF-INFO-002`, `RF-CNT-004`, `RNF-PERF-004`

**Origen (2026-12-12, decisión del usuario):** el usuario entregó el catálogo 2026 del proveedor Agiva en PDF
(`Mayor-Catalogo_Agiva_2026_.pdf`, 21 páginas). Trae 26 productos:
- 8 ceras;
- 2 polvos;
- 2 sprays;
- un gel;
- una espuma;
- 4 de cuidado capilar y técnica;
- 2 de barba;
- 6 colonias.

Cada producto tiene nombre, línea o número, presentación (175 ml, 20 g…), atributos (fijación, acabado), descripción,
precio detalle y precio por más de 12 unidades. Las colonias traen además su perfil de fragancia.

Hoy la pestaña `productos` tiene 50 filas de prueba con fotos de stock de otras marcas (`BR-090`), que se reemplazan
antes de publicar el catálogo real.

Alcance:
1. **Extraer el texto del PDF** a `docs/contenido/proveedores/agiva-2026.csv`, con todos los campos del catálogo, para
   que sirva de fuente revisable. Se extrae del texto del PDF, no se copia a mano. Lleva una fila por producto y
   todas las columnas, incluidas las que el sitio todavía no usa.
2. **Mapear a la pestaña `productos`** (`id`, `nombre`, `descripcion`, `precio`, `categoria`, `imagen`, `activo`,
   `orden` y `proveedor` de `BR-153`):
   - nombre de producto, no de catálogo (por ejemplo «Orange Strong Aqua Wax»);
   - una descripción de 200 caracteres como máximo (`schemas.ts`);
   - el precio que confirme el dueño;
   - el `color` de la paleta de `BR-154` según el envase, si `BR-154` ya fijó la paleta. Si no, queda en el CSV del
     proveedor y se copia a la hoja con `BR-154`.
3. **Categorías:** se agrega `Colonias` a `PRODUCT_CATEGORIES` y al esquema. El resto se asigna así: Styling para las
   ceras, polvos, sprays, gel y espuma; Cuidado para el capilar y la técnica; Barba para el aceite; Kits para el set.
   El dueño confirma la asignación.
4. **Fotos:**
   - Con permiso del dueño, se sacan del PDF en la mayor resolución disponible y entran por el flujo de `BR-144`
     (originales en `src/assets/photos/products/agiva/`).
   - Sin permiso, el producto se publica con el respaldo de nombre y precio del panal.
5. **Respaldo:** `src/content/snapshot/products.ts` pasa a 6 productos reales de Agiva, uno o dos por categoría, en
   lugar de los 6 de prueba.

Fuera de alcance: el rediseño de la presentación del catálogo (ticket aparte, a decidir).

Criterios de aceptación:
1. Las filas de Agiva se leen sin avisos con el lector del sitio (`src/content/schemas.ts`), y en `/productos` no queda
   ningún producto de prueba de `BR-090` (HU-INFO-004 CA-01).
2. Ningún precio publicado es el precio por más de 12 unidades: un test compara el CSV del proveedor con la pestaña y
   falla si coincide con la columna mayorista (HU-INFO-004 RN-02).
3. Ninguna foto de Agiva entra al repo sin el permiso del dueño, anotado con fecha en esta ficha (HU-INFO-004 RN-03).
4. `/productos` en producción muestra los productos con el filtro `Colonias` funcionando (`CP-INFO-002`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-152).

#### BR-153 — Proveedor de cada producto y filtro por proveedor

- Prioridad: P2 · Esfuerzo: S · Depende de: — (`BR-152` trae los primeros datos reales; `BR-124` rediseña los filtros
  de La Serena)
- Estado: Propuesta
- Historia de usuario: HU-INFO-004 (CA-04, CA-05)
- RF/RNF: `RF-INFO-012` (nuevo), `RF-INFO-002`, `RNF-A11Y-002`

**Origen (2026-12-12, decisión del usuario):** el usuario pidió poder indicar de qué proveedor es cada producto y
filtrar por proveedor. Hoy `Product` (`src/types/product.types.ts`) no tiene marca, y los filtros de `/productos` son
solo categoría y texto.

Alcance:
1. **La hoja:** se agrega la columna obligatoria `proveedor` (texto corto, por ejemplo «Agiva») en la pestaña
   `productos`, en `docs/contenido/productos.csv` y en `docs/contenido-hoja.md`. La lee `readProducts` y pasa a
   `Product.supplier`. El usuario aprobó la columna el 2026-12-12.
2. **La ficha** del producto muestra el proveedor junto al nombre, en las dos sucursales.
3. **El filtro:** es una fila de proveedores que se combina con la categoría y la búsqueda (la lógica de filtrado
   queda fuera del componente de página, como pide `BR-150`). Solo aparece si hay dos o más proveedores, y es
   operable con teclado como los chips de categoría.
4. **Respaldo y pruebas:** el respaldo lleva `proveedor` en cada producto. Los tests usan un respaldo de prueba con dos
   proveedores.

Criterios de aceptación:
1. Con dos proveedores, elegir uno deja solo sus productos y respeta la categoría y el texto (HU-INFO-004 CA-05,
   `CP-INFO-012`).
2. Con un solo proveedor no se muestra el filtro (HU-INFO-004 CA-05).
3. La ficha muestra el proveedor (HU-INFO-004 CA-04).
4. Una fila sin `proveedor` se rechaza con un aviso del lector, como las demás columnas obligatorias (`CP-INFO-012`).
5. El filtro es operable con teclado y anuncia el número de resultados como el filtro de categoría (`RNF-A11Y-002`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-153).

### Épica L — Prueba social real

La home tiene dos secciones de confianza que hoy son de muestra: la parrilla de
fotos de `SocialProof2` (íconos de cámara) y las reseñas (tres textos en
`src/data/reviewsData.ts`). El usuario pidió el 2026-10-14 conectarlas a
Instagram y a las reseñas de Google. Ambas dependen de cuentas y servicios de
terceros, así que cada ticket empieza por una decisión de arquitectura
(¿se lee al construir, en una función de Vercel o en el navegador?), que se
registra en un ADR nuevo antes de escribir código.

#### BR-051 — Parrilla de fotos con las publicaciones reales de Instagram

- Prioridad: P2 · Esfuerzo: L (se parte al decidir el enfoque) · Depende de: —
- Estado: Bloqueada (falta la cuenta de Instagram profesional de la barbería y su acceso, y la decisión de arquitectura del paso 1)
- Historia de usuario: HU-INFO-006 (CA-01 .. CA-05)
- RF/RNF: `RF-INFO-008`, `RNF-PERF-004`, `RNF-SEG-002`, `RNF-SEG-004`, `RNF-PRIV-001`, `RNF-CONF-003`

**Origen (2026-10-14):** el usuario pidió conectar la parrilla de fotos a
Instagram para que la prueba social deje de ser de muestra. Hoy
`src/components/sections/SocialProof2/SocialProof2.tsx` pinta la parrilla con el
ícono `Camera` en cada casilla, sin ninguna foto. Cumple el disparador del
diferido «Galería de Instagram en SocialProof2» (§4, ex `B001`).

**Lo que hay que saber antes de decidir** (a confirmar en la documentación
vigente de Meta al iniciar, porque cambia seguido):
- La API «Basic Display» de Instagram dejó de funcionar a fines de 2024. Hoy
  hace falta una **cuenta profesional** (empresa o creador), una **app de Meta**
  y un **token de acceso** que vence (los de larga duración duran unos 60 días y
  hay que renovarlos).
- El token es un **secreto**: no puede ir en una variable `VITE_*` ni llegar al
  navegador (regla 9 de `CLAUDE.md`, `RNF-SEG-002`).
- Las direcciones de las imágenes que entrega Instagram **caducan**: no se pueden
  guardar para siempre.

**Enfoques posibles** (paso 1: elegir uno y registrarlo en un ADR):
1. **Al construir (recomendado):** como la hoja (`ADR-008`), un plugin descarga
   las últimas publicaciones con el token (variable de build sin `VITE_`),
   **descarga y optimiza las fotos** y las sirve el propio sitio. Sin peticiones
   del visitante a Meta, sin tocar la CSP ni la política de privacidad, y las
   fotos pasan por la misma optimización que el resto. Contra: las fotos nuevas
   aparecen con el siguiente build, así que necesita un build programado (por
   ejemplo, diario con un Cron de Vercel y un deploy hook) y renovar el token
   antes de que venza.
2. **Función de Vercel:** una función con el token devuelve la lista con caché.
   Fotos al día sin reconstruir, pero las imágenes vienen del CDN de Instagram:
   hay que abrir la CSP (`img-src`) y mencionarlo en la política de privacidad, y
   es el primer código de servidor del proyecto (revisa `ADR-001`).
3. **Widget de terceros** (servicios que se ocupan del token): rápido de poner,
   pero suma un script externo, costo mensual, abrir la CSP y otro proveedor que
   ve a los visitantes.

Alcance (con el enfoque 1; se ajusta si se elige otro):
1. ADR nuevo con el enfoque elegido y las alternativas descartadas.
2. Variables de build `INSTAGRAM_*` documentadas en `.env.example` y en el
   README, sin prefijo `VITE_`; un test que falle si el token aparece en el build.
3. Lectura de las N publicaciones más recientes (N = casillas de la parrilla),
   descarga de las fotos, versiones optimizadas con dimensiones fijas (sin CLS) y
   texto alternativo desde la descripción, recortada (RN-02).
4. `SocialProof2` muestra las fotos; cada una es un `<a target="_blank"
   rel="noopener noreferrer">` a su publicación (regla 8).
5. Respaldo: si Instagram falla, el build no se rompe y usa las últimas fotos
   guardadas o, si no hay, una invitación a seguir la cuenta (no los íconos).
6. Build programado y procedimiento para renovar el token (o su automatización),
   escritos para el dueño.

Criterios de aceptación:
1. Con la cuenta conectada, la parrilla de la home muestra las publicaciones más
   recientes y cada una abre su publicación (HU-INFO-006 CA-01, CA-02; CP-INFO-008).
2. Con Instagram caído o sin configurar, la sección muestra el respaldo y el build
   termina bien (HU-INFO-006 CA-03; CP-CONF-003).
3. Lighthouse móvil sobre el preview: LCP y CLS no empeoran frente a `master`;
   ninguna foto supera el peso de RNF-PERF-004 (HU-INFO-006 CA-04; CP-PERF-004).
4. El token no aparece en ningún archivo del build (HU-INFO-006 CA-05; CP-SEG-002).

Preguntas para el usuario (no las resuelvo yo):
1. ¿La cuenta `@barberia.royce` es profesional (empresa o creador)? ¿Quién tiene
   acceso para crear la app de Meta y autorizarla?
2. ¿Cuánto puede tardar una foto nueva en aparecer en el sitio (minutos, un día)?
   Eso decide entre el enfoque 1 y el 2.
3. ¿Cuántas fotos se muestran? Hoy la parrilla tiene 5 casillas.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-051).

#### BR-052 — Reseñas reales de Google en la home

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-006
- Estado: Bloqueada (falta el acceso a Google Cloud con facturación o a la ficha de Google de la barbería, y la decisión de arquitectura del paso 1)
- Historia de usuario: HU-INFO-003 (CA-03 .. CA-06, RN-01, RN-02)
- RF/RNF: `RF-INFO-009` (reemplaza a `RF-INFO-007`), `RNF-SEG-002`, `RNF-SEG-004`, `RNF-PRIV-001`, `RNF-PERF-004`

**Origen (2026-10-14):** el usuario pidió conectar las reseñas a las de Google
para que la prueba social deje de ser de muestra. Hoy
`src/components/sections/Reviews/Reviews.tsx` muestra tres reseñas escritas en
`src/data/reviewsData.ts` («Carlos M.», «Miguel R.», «Juan P.»), que no son reales:
`HU-INFO-003` CA-03 y RN-01 no se cumplen. Además `index.html` publica un
`aggregateRating` fijo (4,6 con 15 reseñas) que no sale de ninguna fuente; lo
quita `BR-006`.

**Lo que hay que saber antes de decidir** (a confirmar en la documentación y
las condiciones vigentes de Google al iniciar, porque cambian):
- **Places API (New), Place Details:** con el identificador del lugar devuelve la
  calificación promedio, el número de reseñas y **como máximo 5 reseñas**,
  elegidas por Google (no todas). Necesita un proyecto de Google Cloud **con
  facturación** y una clave de API; el campo de reseñas está en un nivel de
  precio alto, con un tramo gratis mensual.
- Las condiciones de Google Maps Platform **limitan guardar** el contenido de
  Places (salvo el identificador del lugar): guardar las reseñas en el repo o en
  el build por mucho tiempo puede no estar permitido. Hay que mostrar la
  **atribución a Google** y el autor de cada reseña.
- **Google Business Profile API:** da todas las reseñas de la ficha propia, pero
  pide autorización del dueño (OAuth) y una solicitud de acceso que Google aprueba.
- Las pautas de datos estructurados de Google no aceptan, para un negocio local,
  calificaciones copiadas de otros sitios: **no** se agrega `aggregateRating` al
  JSON-LD con estos datos.

**Enfoques posibles** (paso 1: elegir uno y registrarlo en un ADR):
1. **Función de Vercel con caché corta (recomendado si hay facturación):** la
   clave queda en el servidor, la función pide Place Details y responde con caché
   (por ejemplo, unas horas). El navegador pide a la propia función: la CSP solo
   necesita las fotos de perfil de los autores (o no se muestran). Es el primer
   código de servidor del proyecto (revisa `ADR-001`).
2. **Desde el navegador con una clave restringida por dominio:** sin servidor,
   pero la clave queda visible (está pensada para eso si se restringe, aunque
   igual pueden abusar de la cuota), hay que abrir la CSP a Google y mencionarlo
   en la política de privacidad.
3. **Al construir:** como la hoja. El más rápido para el visitante, pero choca
   con el límite de guardar contenido de Places; solo si las condiciones lo
   permiten con builds frecuentes.
4. **Selección manual en la hoja:** el dueño copia algunas reseñas de Google en
   una pestaña `reseñas`, con el enlace a cada una. Sin costo ni claves y con el
   mecanismo que ya existe, pero no es automático y elegir solo las mejores
   puede no reflejar la ficha real (choca con el espíritu de RN-01).

Alcance (con el enfoque 1; se ajusta si se elige otro):
1. ADR nuevo con el enfoque elegido y las alternativas descartadas.
2. Identificador del lugar (`place_id`) de la ficha de la barbería en
   `src/config/` (una ficha por sucursal si hay dos).
3. Función que pide Place Details (calificación, número de reseñas y reseñas),
   con la clave solo en el servidor, caché y tiempo máximo.
4. `Reviews` muestra las reseñas de Google: autor, calificación, texto sin editar
   (RN-02), fecha relativa y la atribución a Google; un enlace «Ver todas las
   reseñas» a la ficha (regla 8).
5. Sin conexión o con Google caído: se oculta la sección o se muestra solo el
   enlace a la ficha. Se eliminan las reseñas de muestra de `reviewsData.ts`.
6. Política de privacidad y CSP actualizadas si el enfoque lo exige (`BR-044`).

Criterios de aceptación:
1. Con la ficha conectada, la sección muestra reseñas de Google con autor,
   calificación y atribución (HU-INFO-003 CA-04; CP-INFO-009).
2. «Ver todas las reseñas» abre la ficha de la barbería en Google Maps
   (HU-INFO-003 CA-05).
3. Con Google caído o sin configurar, no aparece ninguna reseña de muestra y la
   sección no se ve rota (HU-INFO-003 CA-06).
4. La clave de API no aparece en ningún archivo del build, salvo que el ADR elija
   el enfoque 2 con una clave restringida (CP-SEG-002).
5. El JSON-LD no lleva `aggregateRating` con datos de Google (HU-INFO-003 RN-01).

Preguntas para el usuario (no las resuelvo yo):
1. ¿La barbería tiene ficha en Google (una por sucursal)? ¿Quién la administra?
2. ¿Aceptas un proyecto de Google Cloud con facturación activa (con tramo gratis
   y alertas de gasto), o prefieres el enfoque sin costo de la hoja (4)?
3. Con máximo 5 reseñas elegidas por Google, ¿alcanza, o quieres mostrar más
   (eso exige la Business Profile API)?

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-052).

---

### Épica K — Dirección visual y micro-interacciones

Serie de mejoras estéticas sección por sección (tipografía de marca, fondos
con profundidad, micro-interacciones), pedida por el dueño el 2026-10-14. Cada
sección es su propio ticket y empieza por el hero.

#### BR-050 — Hero: tipografía de marca

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-042, BR-043
- Estado: Hecho (2026-10-14, rama `feat/br-050-hero-tipografia-de-marca` → master, PR #22)
- Historia de usuario: HU-EXP-004 (CA-01 .. CA-05)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-14):** el dueño quiere un sitio más llamativo y pidió partir
por el hero, dándole al nombre una fuente y un tamaño especiales. Hoy el
`<h1>` es una sola cadena de la hoja (`hero.titulo`, valor por defecto en
`src/content/texts.ts:16`: `"Barbería Royce,\nprofesionalismo, pasión y arte."`)
con Montserrat 700, `clamp(2.5rem, 5vw, 4rem)` y `text-transform: capitalize`
(`Hero.module.css:33-41`): la marca pesa lo mismo que el lema y sale
"Pasión **Y** Arte".

Decisiones tomadas el 2026-10-14 (el usuario respondió «dale vamos»; el
**tipo de fuente final está por confirmar**):
1. El nombre de la marca es identidad fija: sale de `src/config/` (`SITE`) y
   deja de formar parte de `hero.titulo` (ver el ajuste de arriba). La hoja conserva solo el lema.
2. Dirección tipográfica propuesta: «ROYCE» protagonista en una fuente de
   display condensada (Anton o Bebas Neue); «Barbería» pequeña en versalitas con
   tracking encima. Alternativas descartadas por ahora: serif de alto
   contraste (Playfair Display, Cormorant) y blackletter (Pirata One).

> **Alcance ajustado (2026-10-14):** el lema pasa a una clave nueva,
> `hero.lema`, en vez de reutilizar `hero.titulo`. La hoja real todavía tiene en
> `hero.titulo` el título entero («Barbería Royce, …»); si se reutilizara la
> clave, al desplegar la marca saldría duplicada hasta que el dueño editara la
> celda. Con una clave nueva la celda vieja se ignora con un aviso y el lema usa
> su texto por defecto, sin coordinar el orden de nada. Sigue siendo la decisión
> del 2026-10-14 (marca en config, lema en la hoja); cambia solo el nombre de la
> clave. Máximo del lema: 60 caracteres (antes 120).

Alcance:
1. Jerarquía en el hero: marca (clamp ≈ 8–10 rem en escritorio), lema y
   beneficios. «Barbería» en Montserrat, en versalitas y con tracking.
2. Fuente de display autoalojada con `@fontsource` (como Montserrat), con
   `font-display: swap`, subset latino y precarga solo si se mide que
   ayuda (`P002`/`BR-011`).
3. El nombre sale de `SITE` en `src/config/constants.ts` (se agregan sus
   partes: «Barbería» y «Royce»); `hero.lema` es el lema (clave nueva), se
   quita `text-transform: capitalize` y se ajustan el valor por defecto, el
   respaldo (`src/content/snapshot/`, lo hace el desarrollador), el
   `textos.csv` de plantilla y `docs/contenido-hoja.md` (BR-043), con el largo
   máximo y un aviso de cuánto cabe.
4. Micro-efecto de entrada: las letras suben desde una máscara y un destello
   rojo recorre «ROYCE» una vez. `MotionValue`/variants de framer-motion, sin
   `setState` por scroll; con `prefers-reduced-motion` el texto aparece
   completo y estático.
5. Colores y tamaños nuevos como tokens en `src/styles/tokens/`, sin hex en el
   módulo; el título conserva su `<h1>` semántico y el nombre accesible
   completo para lectores de pantalla.

Criterios de aceptación:
1. En la portada el nombre de la marca domina visualmente y el lema queda en
   segundo nivel (HU-EXP-004 CA-01).
2. Lighthouse móvil sobre el preview de Vercel: LCP y CLS no empeoran frente
   a `master` y la fuente no produce saltos de texto (HU-EXP-004 CA-02,
   CP-PERF-001, CP-PERF-002).
3. Con `prefers-reduced-motion: reduce` el título aparece completo y sin
   animación (HU-EXP-004 CA-03, CP-A11Y-003).
4. Cambiar `hero.lema` en la hoja cambia solo el lema, sin romper el diseño
   ni tocar la marca; un lema más largo que el máximo se rechaza con aviso
   (HU-EXP-004 CA-04, CP-CNT-005).
5. El nombre cabe sin desbordar en 360, 768 y 1440 px y el contraste cumple
   `contrast.e2e.test.ts` en ambos esquemas (HU-EXP-004 CA-05, CP-A11Y-004).
6. El nombre de la marca aparece una sola vez en el repo como dato
   (`SITE`) y un test lo compara con el del hero (`RNF-DATOS-001`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-050).

Los tickets `BR-053` a `BR-057` salen de la sesión del 2026-10-14. El usuario
aprobó el orden: **skill → loader → fondos → tarjetas**, la dirección **A** para
las tarjetas y usar «Royce» (no el monograma) en el loader; el «RR» en vector
queda para cuando lo consiga.

#### BR-053 — Skill `diseno-visual` y flujo de SVG

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-050
- Estado: Hecho (2026-10-14, rama `docs/br-053-skill-diseno-visual` → master)
- Historia de usuario: no aplica — proceso y herramientas de trabajo.
- RF/RNF: no aplica — documentación de un proceso.

**Origen (2026-10-14):** el usuario pide con frecuencia el mismo rol (diseñador
de sitios de marketing «award winning», sección por sección) y propuso volverlo
una skill. En `C:\Users\Cristian\Documents\alienskilez-web\.claude\skills\svg-workflow`
hay una skill de SVG que cubre limpieza, `pathLength="1"` y el bug de los
comentarios con `--`.

Alcance:
1. `.claude/skills/diseno-visual/SKILL.md`: el rol; el proceso por sección
   (diagnóstico, tres direcciones, elegir, ticket, implementar, verificar); las
   restricciones del proyecto (tokens, `MotionValue` y nunca `setState` por
   scroll, `prefers-reduced-motion`, presupuesto de LCP/CLS/TBT con línea base,
   WCAG 2.3.1 para parpadeos, la regla de pedir ticket antes de código).
2. Portar `svg-workflow` a `.claude/skills/svg-workflow`, adaptada a este repo
   (sin Tailwind, con tokens y CSS Modules).
3. Registrar ambas en `AGENTS.md`.

Criterios de aceptación:
1. Pedir «mejoremos la sección X» carga la skill y propone tres direcciones antes
   de escribir código.
2. `AGENTS.md` lista las dos skills nuevas y coincide con `.claude/`
   (lo verifica `backlog-governance`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-053).

#### BR-054 — Loader de neón (letrero «Barber Royce»)

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-050, BR-053
- Estado: Hecho (2026-10-14, rama `feat/br-054-loader-neon` → master, PR #26)
- Historia de usuario: HU-EXP-004 (CA-06, CA-07)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-10-14):** el usuario quiere un loader como el de alienskilez-web
(`Preloader.tsx`), pero con un SVG animado como un letrero de neón: empieza
apagado, se enciende, parpadea como defectuoso y entra. Hoy el hero espera a
Lenis y se ve vacío un instante.

Decisiones tomadas el 2026-10-14 (**por confirmar**: la frecuencia, porque el
usuario no la eligió):
1. Se usa «ROYCE» y no el monograma «RR» (ver `BR-057`).
2. Se muestra **una vez por sesión** (`sessionStorage`, con `try/catch`), no en
   cada carga: la web es de captación y cada segundo cuenta.

> **Alcance ajustado (2026-10-14, decisión del usuario):** primer uso de la
> skill `diseno-visual`. El diagnóstico mostró que el hueco real está **antes
> del JavaScript**: `index.html` trae un `#root` vacío y el primer pintado móvil
> llega a 2,9 s (Lighthouse simulado), mientras que con el JS cargado el hero
> aparece en menos de 1 s. Un loader en React (modelo alienskilez) no taparía
> ninguna espera. El usuario eligió la **dirección A** de tres:
> 1. **Neón en línea en `index.html`** (SVG + CSS en línea; la CSP permite
>    estilos en línea pero no scripts): se pinta antes del JS sobre fondo
>    charcoal, se enciende y parpadea mientras carga el sitio. Al montar React
>    da un último parpadeo, sale y dispara la entrada del hero.
> 2. Dura **lo que la carga real**, con un mínimo (~1 s, para que se lea el
>    encendido) y un máximo. Si el JS no llega, el CSS lo retira solo al
>    máximo: nunca tapa el sitio para siempre. Con eso **la frecuencia se
>    resuelve sola** (con caché casi no se ve) y se descarta `sessionStorage`.
> 3. **Diseño:** inspirado en el letrero de neón real de la barbería («Barber
>    Royce» en letra manuscrita, una tijera y un marco de líneas rectas), no en
>    «ROYCE» en Anton. Asset **provisorio**: una fuente manuscrita libre
>    convertida a trazados con un comando directo, la tijera de `lucide-react` y
>    el marco dibujado a mano. El definitivo, calcado del letrero real, pasa a
>    `BR-057`.
> 4. Con `prefers-reduced-motion`, el letrero aparece encendido y quieto, y sale
>    sin parpadeo.
>
> Criterios que reemplazan al 1 y al 2: el letrero se ve desde el primer
> pintado (antes del JS); dura al menos el mínimo y nunca más que el máximo;
> una interacción lo acorta; sin JS se retira solo al máximo.

> **Alcance ajustado (2026-10-14, decisión del usuario, tras la primera
> medición):** el diagnóstico tenía una premisa errónea: el CSS que bloquea el
> render frena también al letrero, así que el FCP móvil sigue en 3,0 s y el
> letrero no tapa «unos 3 s» de pantalla vacía, sino el tramo corto entre su
> aparición (~0,4 s) y la del sitio (~0,75 s). Con el mínimo de 1,2 s en cada
> carga, el LCP móvil de laboratorio pasó de 5,0 s a 6,5 s (FCP 3,0 s y CLS 0
> iguales; TBT 120–140 ms). El usuario eligió la **opción 1**: el mínimo
> completo (1,2 s) solo en la **primera carga de la sesión** (`sessionStorage`,
> con `try/catch`); en las siguientes el letrero sale en cuanto React monta.
> **Regresión aceptada por escrito:** en la primera visita de una sesión el LCP
> de laboratorio empeora ~1,5 s (en la vida real, hasta ~0,8 s con conexión
> rápida y casi nada con conexión lenta, donde el JS tarda más que el mínimo).
> Se prefirió una entrada con carácter de marca a esa décima de segundo. Lo que
> pide el criterio 5 pasa a: CLS y TBT no empeoran, y el LCP solo empeora en la
> primera visita de la sesión, en la medida medida aquí.

Alcance:
1. SVG de «ROYCE» con contornos sacados de Anton, como asset en `src/assets/`
   (flujo de `BR-053`), con trazos sin relleno que leen como tubo de neón.
2. Secuencia en CSS: apagado, encendido con parpadeo irregular (una letra más
   defectuosa), resplandor estable, un último parpadeo y salida. Resplandor con
   varios `drop-shadow` (núcleo claro, halo rojo con tokens); el parpadeo anima
   `opacity` de una capa borrosa, no el radio del blur.
3. Duración máxima ~2 s, como variable CSS fuente de verdad atada por test a una
   constante de TypeScript.
4. Se salta con `pointerdown`, `keydown`, `wheel` o `touchstart`; bloquea el
   scroll mientras corre; `aria-hidden`; con `prefers-reduced-motion` no se monta.
5. Al salir dispara la entrada del hero (`isReady` de `Hero.tsx`).
6. Un fallo del almacenamiento de sesión no impide ver el sitio.

Criterios de aceptación:
1. La secuencia se ve y dura ≤ 2 s; una interacción la salta (HU-EXP-004 CA-06).
2. En la misma sesión, el letrero ya no espera el mínimo: sale en cuanto React monta
   (HU-EXP-004 CA-06).
3. Con `prefers-reduced-motion: reduce` no se monta y no hay parpadeos
   (HU-EXP-004 CA-07, CP-A11Y-003).
4. No hay más de 3 destellos por segundo (CP-A11Y-005).
5. CLS y TBT móviles no empeoran frente a la línea base medida antes, y el LCP solo empeora en la primera visita de la sesión (ver el ajuste de arriba)
   (CP-PERF-001, CP-PERF-002, CP-PERF-003).
6. La entrada del hero arranca cuando el loader sale, sin pantalla vacía.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-054).

#### BR-055 — Hero: fondos con profundidad

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-050
- Estado: Hecho (2026-10-14, rama `feat/br-055-fondos-hero` → master, PR #27)
- Historia de usuario: HU-EXP-004 (CA-08)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-003`, `RNF-A11Y-003`

**Origen (2026-10-14):** los fondos del hero son seis triángulos planos con
`clip-path` en tres capas con parallax (`Hero.module.css`); no tienen textura,
luz ni reacción al cursor, y en móvil se ocultan todos (`display: none`), así
que el hero móvil queda de un solo color.

Alcance:
1. Grano fino sobre el rojo y el charcoal, y degradados en los triángulos.
2. Filo de luz de 1 px en las diagonales.
3. Haz de luz que sigue al cursor con `MotionValue` y resorte, solo con
   `(pointer: fine)`; nada de `setState` por `pointermove` ni por scroll.
4. En móvil, una forma geométrica simple en vez de ocultar los fondos.
5. Con `prefers-reduced-motion`, fondo estático y sin seguimiento.
6. Colores y valores como tokens, sin hex nuevos.

Criterios de aceptación:
1. El fondo muestra profundidad en escritorio y en móvil, y el haz sigue al
   cursor sin re-renders (HU-EXP-004 CA-08).
2. Con reducir movimiento no hay seguimiento (CP-A11Y-003).
3. LCP, CLS y TBT móviles no empeoran frente a la línea base (CP-PERF-001,
   CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-055).

#### BR-056 — Hero: tarjetas de beneficios (vidrio con esquinas cortadas)

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-050, BR-055
- Estado: Hecho (2026-10-14, rama `feat/br-056-tarjetas-hero` → master, PR #28)
- Historia de usuario: HU-EXP-004 (CA-09)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-14):** las tres tarjetas son píldoras blancas lisas
(`.benefit`, `Hero.module.css`) entre formas angulares: legibles pero genéricas.
El usuario eligió la dirección **A** entre dos propuestas.

> **Alcance ajustado (2026-10-14):** en escritorio las tarjetas ya están en
> pantalla al cargar, así que una entrada «ligada al scroll» no se vería. La
> entrada sigue siendo la de carga (escalonada, tras el letrero de `BR-054`) y
> el scroll les da **profundidad al salir**: cada tarjeta sube un poco más que la
> anterior (`cardDepthRange`). En móvil no hay profundidad (quedan bajo el
> pliegue y se montarían sobre el texto). El `backdrop-filter` queda solo en
> escritorio. El vidrio se compone sobre el borde de la propia tarjeta (blanco
> translúcido en reposo, rojo con el cursor): el test de contraste modela esa
> capa en los dos estados. Se quitó `cursor: pointer`: las tarjetas no son
> enlaces.

Alcance:
1. Chaflán con `clip-path` en las esquinas, fondo translúcido y borde fino; el
   texto pasa a claro y se verifica el contraste.
2. Entrada ligada al scroll con `useScroll`/`MotionValue` (Lenis), y en móvil por
   entrada en pantalla; hover en escritorio con una luz que barre la tarjeta.
3. `backdrop-filter` solo si la medición en móvil lo permite; si no, fondo
   translúcido sin desenfoque.
4. Con `prefers-reduced-motion`, tarjetas estáticas.

Criterios de aceptación:
1. Las tarjetas reaccionan al scroll o al cursor (HU-EXP-004 CA-09).
2. El texto cumple contraste ≥ 4,5:1 sobre el fondo en escritorio y móvil, en
   ambos esquemas (CP-A11Y-004, `contrast.e2e.test.ts`).
3. TBT y fluidez de scroll no empeoran (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-056).

#### BR-057 — Loader con el letrero real en vector

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-054
- Estado: Hecho (2026-11-28, rama `feat/br-057-loader-letrero-real`, integrada con `feat/br-114-117-portada-la-serena` → master, PR #74)
- Historia de usuario: HU-EXP-004 (CA-06)
- RF/RNF: `RNF-PERF-001`, `RNF-A11Y-005`

**Origen (2026-10-14):** el usuario intentará conseguir el monograma «RR» en
vector; mientras tanto el loader usa «ROYCE» (`BR-054`).

> **Desbloqueado (2026-11-27):** el usuario entregó el letrero real calcado a mano, `src/assets/neon-name.svg`: «Barber», «Royce», la
> tijera y las dos esquinas del marco, como trazos de una sola línea (los tubos). Reemplaza al dibujo provisorio de `BR-054` en el
> loader de `index.html`, con la misma secuencia, duración y protecciones. El monograma BR en vector llegó por otro lado (`BR-115`).

> **Alcance ajustado (2026-10-14, decisión del usuario):** el loader de `BR-054`
> se inspira en el letrero de neón real («Barber Royce» manuscrito, tijera y
> marco) con un asset provisorio. Este ticket pasa a ser **el letrero real en
> vector**: el usuario lo calca a mano (trazos de una sola línea, como los
> tubos) y lo entrega; el «RR» queda como alternativa si lo consigue. Sigue
> bloqueado hasta tener el vector.

Alcance:
1. Reemplazar o acompañar a «ROYCE» por el «RR» en el loader, con el mismo flujo
   de SVG y la misma secuencia de neón.

Criterios de aceptación:
1. El loader muestra el «RR» como tubo de neón con los criterios de `BR-054`,
   sin cambiar su duración ni sus protecciones.


#### BR-058 — CTA1: barras de luz hexagonales, foto enmarcada y botón de reserva

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-054, BR-056
- Estado: Hecho (2026-10-15, rama `feat/br-058-cta1` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-10)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-A11Y-005`, `RNF-DATOS-001`

**Origen (2026-10-14):** auditoría de CTA1 con la skill `diseno-visual`.
Diagnóstico: la foto se sale de la figura blanca; lo «rosado» detrás de la foto
es el rojo de marca al 30 % sobre blanco; el botón de reservar es un botón
blanco estándar que no destaca; en móvil la foto tapa el título y el fondo
queda plano (las formas se ocultan). Deuda: `will-change: transform` fijo en 7
capas (`CTA1.module.css:141` y siguientes), colores escritos a mano (el fondo
es `#332a2b` y el token del charcoal es `#332b2b`), CSS muerto
(`.content::before`, `.imageWrapper`, `background-*` en `.ctaImage`) y el
nombre de la marca literal en el `alt` (`CTA1.tsx:96`).

Decisiones del usuario (2026-10-14): **se conservan las formas hexagonales y la
superposición de capas** (los hexágonos vienen de las barras de luz
hexagonales del techo de la barbería). Se descartó cambiarlas por diagonales.

Alcance:
1. La foto, contenida dentro de la figura blanca (mismo polígono).
2. La pieza rosada pasa a rojo de marca sólido y a forma hexagonal.
3. Gesto memorable: un par de hexágonos como **tubo de luz** (contorno con
   resplandor blanco cálido, como las barras del techo) que se encienden una
   vez cuando la sección entra en pantalla, con un parpadeo corto.
4. Botón de reservar con chaflán (como las tarjetas de `BR-056`) y leve
   seguimiento del cursor (`MotionValue`, solo con ratón); el secundario, en
   contorno con el mismo corte.
5. Móvil: la foto no tapa el título y queda una forma en vez de un fondo plano.
6. Deuda: `will-change` solo durante el scroll (patrón `isAnimating` del hero);
   colores y valores a tokens; borrar el CSS muerto; el `alt` con `SITE.name`.

Criterios de aceptación:
1. La foto no se sale de la figura blanca en escritorio (HU-EXP-004 CA-10).
2. Las barras de luz se encienden una vez al entrar la sección, con ≤ 3
   destellos por segundo (CP-A11Y-005); con reducir movimiento aparecen
   encendidas y quietas (CP-A11Y-003).
3. El texto y los botones cumplen contraste ≥ 4,5:1 (CP-A11Y-004) en
   escritorio y móvil; en móvil la foto no se superpone al título.
4. Ningún color escrito a mano en `CTA1.module.css` ni la marca literal en
   `CTA1.tsx` (tests; `RNF-DATOS-001`).
5. TBT y CLS móviles no empeoran frente a la línea base (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-058).


#### BR-059 — Navbar: resplandor de neón blanco al pasar el cursor

- Prioridad: P3 · Esfuerzo: XS · Depende de: BR-058
- Estado: Hecho (2026-10-15, rama `feat/br-059-navbar-neon` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-11)
- RF/RNF: `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-14):** al ver las barras de luz hexagonales de CTA1 (`BR-058`),
el usuario pidió que los enlaces de la navbar tengan ese mismo resplandor de
neón blanco al pasar el cursor. Hoy el hover solo cambia el rojo por un rojo más
brillante (`Navbar.module.css:99`).

Alcance:
1. Hover y foco de teclado en los enlaces de escritorio: el texto pasa a blanco
   con un resplandor de neón (núcleo blanco y halo rojo), con transición corta.
2. El mismo resplandor con foco de teclado en el menú móvil.
3. Con `prefers-reduced-motion`, sin transición. Colores en tokens.

Criterios de aceptación:
1. Al pasar el cursor o enfocar con teclado un enlace, se ve el resplandor
   blanco (HU-EXP-004 CA-11).
2. El texto en hover y foco cumple contraste ≥ 4,5:1 sobre la navbar
   (CP-A11Y-004).
3. Con reducir movimiento no hay transición (CP-A11Y-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-059).


#### BR-062 — SocialProof1: corte láser cinematográfico y disparos por pistas

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-058
- Estado: Hecho (2026-10-15, rama `feat/br-062-social-proof-laser` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-14)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-A11Y-005`, `RNF-DATOS-001`

**Origen (2026-10-14):** el usuario siente que al efecto láser de SocialProof1
«le falta». Diagnóstico con `diseno-visual`: los 5 rayos se diseñaron como
diagonales cruzadas (`rotate(-45deg)`, `SocialProof1.module.css:247`), pero
`style={{ x, y }}` de framer-motion escribe su propio `transform` y pisa la
rotación, así que se ven horizontales y su desplazamiento casi no se percibe.
Deuda: 52 colores escritos a mano, 5 `will-change` fijos, la marca literal en
la cita y en el `alt`, y `#999999` sobre blanco (2,8:1, bajo el mínimo).

Decisiones del usuario (2026-10-14): dirección **B** (disparos por pistas) más un
**revelado cinematográfico con scrub** (avanza y retrocede con el scroll).

Alcance:
1. Corte de la foto: un panel del color del fondo la cubre y se retira en
   diagonal con un láser en su borde, ligado al scroll; después, el corte
   cruzado de la tarjeta desde el lado contrario (juntos dibujan una X).
2. Al terminar el corte de la foto, su marco rojo se enciende una vez.
3. Ambiente: haces cortos viajan por pistas diagonales tenues con el scroll
   (la pista rota por CSS y el haz se mueve en su eje: sin pisar la rotación).
4. Subrayado láser del título que se dibuja al entrar.
5. Solo `transform` y `opacity` (nada de `clip-path` animado). En móvil, el
   corte ocurre una vez al entrar en pantalla. Con reducir movimiento, todo
   revelado y quieto.
6. Deuda: colores a tokens, sin `will-change` fijo, sin la marca literal, el
   gris del distintivo con contraste suficiente.

Criterios de aceptación:
1. Con el scroll, la foto y la tarjeta se revelan con el corte láser y se
   vuelven a tapar al subir; a mitad de la sección ya están reveladas
   (HU-EXP-004 CA-14).
2. Los rayos se ven diagonales y sus haces viajan por las pistas.
3. Con reducir movimiento todo aparece revelado, sin haces ni destellos
   (CP-A11Y-003); el encendido del marco no pasa de 3 destellos por segundo
   (CP-A11Y-005).
4. Sin colores escritos a mano ni marca literal (tests; `RNF-DATOS-001`); el
   texto de la tarjeta cumple 4,5:1 (CP-A11Y-004).
5. TBT y CLS móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-062).


#### BR-064 — Benefits: fiel al Figma («Beneficios v2») con íconos que se dibujan

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-062
- Estado: Hecho (2026-10-15, rama `feat/br-064-benefits-figma` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-16)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-14):** el usuario encuentra la sección «un poco charra» y
compartió el Figma «Beneficios v2». La implementación se alejó del diseño: la
foto queda tapada por un rojo al 85 % (en Figma el rojo es una franja diagonal
y la foto se ve clara, con la chaqueta «BARBER RR ROYCE»), el fondo es un gris
fuera de la paleta (`#3a3a3a`), los textos de las tarjetas están mal copiados
y sin las negritas del diseño, los íconos no son los del diseño (silla de
barbero, persona con estrella), en móvil no hay foto, el subtítulo trae la marca
literal y las tarjetas usan `Card` de shadcn (`BR-023`).

Decisiones del usuario (2026-10-14): seguir el Figma y sumar un solo gesto: los
íconos se dibujan solos con un trazo al entrar la tarjeta. Por defecto (no se
eligió): los textos quedan en el código, no en la hoja; la silla y la persona
con estrella se dibujan como íconos propios de trazo.

Alcance:
1. Fondo charcoal de la marca; franja roja diagonal entre el contenido y la
   foto; la foto sin velo rojo.
2. Tarjetas blancas como en Figma, sin shadcn, con los textos del diseño y sus
   negritas; íconos: tijera, silla de barbero y persona con estrella.
3. Entrada escalonada de las tarjetas y trazo de los íconos (`pathLength`); con
   reducir movimiento, todo visible y dibujado.
4. «ofreciendo:» con dos puntos (continúa en las tarjetas); la marca desde
   `SITE.name`; colores a tokens.
5. Móvil: la foto con la franja también se ve.

> **Alcance ajustado (2026-10-14, decisión del usuario):** más deleite con el
> scroll. (1) La franja roja entra deslizándose en diagonal desde abajo y se
> asienta cuando la sección queda centrada; (2) la foto parte un poco ampliada y
> se asienta a su tamaño (Ken Burns ligado al scroll); (3) al pasar el ratón por
> una tarjeta, su ícono se vuelve a dibujar. Scrub (avanza y retrocede), solo
> `transform`; con reducir movimiento todo queda quieto en su posición final.
> Se descartó la inclinación 3D de las tarjetas para no recargar.

Criterios de aceptación:
1. La foto se ve clara, con la franja roja diagonal, en escritorio y en móvil
   (HU-EXP-004 CA-16).
2. Las tarjetas muestran los textos del Figma con sus negritas, y sus íconos
   se dibujan al entrar; con reducir movimiento aparecen dibujados
   (CP-A11Y-003).
3. El texto de las tarjetas cumple 4,5:1 (CP-A11Y-004); sin colores escritos a
   mano, sin la marca literal y sin `@/components/ui/card` (tests).
4. TBT y CLS móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-064).


#### BR-065 — SocialProof2: parrilla bento con las proporciones del Figma

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-064
- Estado: Hecho (2026-10-15, rama `feat/br-065-bento-instagram` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-17)
- RF/RNF: `RNF-PERF-002`, `RNF-A11Y-003`

**Origen (2026-10-14):** el usuario siente rara la parrilla «Clientes felices,
estilos impecables» en escritorio y compartió el Figma «Prueba social 2». Le
gustan el fondo y las figuras; el problema son las dimensiones de los
recuadros. Hoy son cinco recuadros verticales y angostos (`grid-template-columns:
repeat(3, 1fr)` con filas de 13rem, `SocialProof2.module.css:230`) en una
columna estrecha y centrada. En Figma son recuadros apaisados en tres columnas de
distinto ancho; cada una de las dos primeras parte sus fotos a distinta altura
(grande arriba y chica abajo, y al revés) y la tercera es una foto alta; el
bloque de texto es más ancho y alineado a la izquierda; las esquinas son rectas.
El zoom del hover usa `transform` y la entrada de framer lo pisa.

Alcance:
1. Bento con las proporciones del Figma en escritorio y tablet, y una versión
   de dos columnas en móvil.
2. Texto más ancho, alineado a la izquierda, como en Figma.
3. Cada recuadro recorta su contenido con `object-fit: cover`: cuando
   `BR-051` traiga las fotos de Instagram, cualquier proporción calza.
4. Hover con la propiedad `scale` (no `transform`); colores a tokens.
5. No se tocan el fondo ni las figuras.

Criterios de aceptación:
1. En escritorio la parrilla reproduce las proporciones del Figma; en móvil
   queda en dos columnas sin recuadros angostos (HU-EXP-004 CA-17).
2. Sin saltos de contenido (CP-PERF-002); con reducir movimiento, sin zoom.
3. Sin colores escritos a mano en el bento (test).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-065).

Los tickets `BR-060` y `BR-063` salen del pedido del usuario del 2026-10-14:
rediseñar `/equipo` según su diseño en Figma (dos capturas: el panal y el modal
abierto). La dirección visual ya viene dada por ese diseño, así que no se
proponen tres direcciones; la skill `diseno-visual` se usa para el diagnóstico
y la verificación. Se parte en dos porque junto sería de esfuerzo L.

#### BR-060 — Equipo: panal de hexágonos con el líder destacado

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-058
- Estado: Hecho (2026-10-15, rama `feat/br-060-equipo-panal` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-12)
- RF/RNF: `RF-INFO-004`, `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-14):** hoy `/equipo` (`TeamPage.tsx`) muestra los hexágonos en
una grilla de dos filas alineadas a la izquierda, con mucho espacio vacío a la
derecha, sobre un fondo casi plano; el líder es un poco más grande, con un
borde rojo apenas visible, y el resto de los marcos son grises. El diseño en
Figma del usuario es un **panal**: dos filas de hexágonos de puntas arriba, la
segunda desplazada medio hexágono y encajada en la primera, sobre las
diagonales roja y charcoal del hero; cada hexágono con un marco grueso, el del
líder rojo y más grande, los demás blancos. Los hexágonos vienen de las barras
de luz del techo de la barbería (`BR-058`).

> **Alcance ajustado (2026-10-14, decisión del usuario):** la banda «Nuestro
> equipo» de `PageHero` se reemplaza por un título compacto en Anton sobre el
> mismo fondo del panal; sigue siendo el `<h1>`. Además, el líder aparece sin
> animación de entrada, porque su foto es el LCP de la página y la entrada lo
> retrasaba (ver el registro).
>
> **Regresión aceptada por escrito (2026-10-14, decisión del usuario):** el CLS
> móvil de `/equipo` pasa de 0 a 0,0006 porque el texto centrado del título se
> corre al llegar Anton. Está muy por debajo del umbral de 0,1; el criterio 5
> se da por cumplido con esa salvedad.
>
> **Alcance ajustado (2026-10-14, pedido del usuario):** el panal se agranda en
> escritorio (hexágonos de hasta 17,5 rem, antes 12,5) y **todos los hexágonos
> vecinos quedan a la misma distancia**: el líder se veía más lejos de la fila
> de abajo (35,8 px) que los demás entre sí (10,8–12 px). Criterio nuevo: la
> separación entre cualquier par de vecinos es la misma en todos los anchos
> (12 px en escritorio, 8 px en móvil), y un test geométrico lo exige para
> equipos de 1 a 10 barberos.

Alcance:
1. Panal de hexágonos de puntas arriba (`clip-path`), segunda fila desplazada
   medio hexágono, centrado en la página y armado para cualquier cantidad de
   barberos (5 hoy). En móvil, un panal más angosto (2 por fila) sin
   desbordar.
2. Marco grueso en cada hexágono (capa del mismo polígono detrás de la foto):
   blanco para el equipo, rojo de marca y de mayor tamaño para el líder
   (`isLead`, columna `lider` que ya existe).
3. Fondo de diagonales roja y charcoal como el del hero, en el módulo de la
   página (sin tocar los archivos del hero).
4. Al pasar el cursor o enfocar con teclado, se ve el nombre (como hoy) y el
   marco se enciende con el resplandor de neón blanco de `BR-059`. Cada
   hexágono es un `<button>` con nombre accesible, listo para abrir el modal de
   `BR-063`.
5. Entrada escalonada al entrar en pantalla; con `prefers-reduced-motion`,
   estática y sin transición. Colores y medidas en tokens, sin hex.

Criterios de aceptación:
1. En escritorio, `/equipo` muestra el panal centrado, con la segunda fila
   encajada medio hexágono, el líder más grande con marco rojo y el resto con
   marco blanco (HU-EXP-004 CA-12).
2. Al pasar el cursor o enfocar con teclado un hexágono, se lee el nombre
   del barbero con contraste ≥ 4,5:1 (CP-A11Y-004, `contrast.e2e.test.ts`).
3. En 360, 768 y 1440 px el panal no desborda ni produce scroll horizontal.
4. Con reducir movimiento no hay animación de entrada ni transición
   (CP-A11Y-003).
5. CLS y TBT móviles no empeoran frente a la línea base de `master`
   (CP-PERF-003).
6. Ningún color escrito a mano en el módulo de la página (ADR-002).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-060).

#### BR-063 — Equipo: ficha de cada barbero en un modal

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-060
- Estado: Hecho (2026-10-15, rama `feat/br-063-ficha-barbero` → master, PR #29; verificado por el usuario en producción)
- Historia de usuario: HU-INFO-003 (CA-07), HU-EXP-004 (CA-15)
- RF/RNF: `RF-INFO-010`, `RF-CNT-002`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-14):** el usuario quiere que, al hacer clic en un hexágono, se
abra la ficha del barbero, según su diseño en Figma: la foto a la izquierda
ocupando un tercio, un degradado de la foto hacia el negro y, en la zona
oscura, el nombre en grande, chips con las especialidades y una descripción.
Hoy la pestaña `equipo` no tiene especialidades ni descripción
(`docs/contenido/equipo.csv`); el usuario está de acuerdo en agregar esas
columnas a la plantilla y a la hoja.

> **Alcance ajustado (2026-10-14, decisión del usuario):** la ficha se
> enriquece con contenido. (1) Textos de **ejemplo** para los cinco barberos
> en el respaldo (especialidades, descripción, frase y trabajos), que el dueño
> reemplaza en la hoja. (2) Contenido nuevo, cada uno con una columna
> opcional en `equipo`: botón **«Reservar con…»** (`reserva`, enlace propio
> del barbero; vacío = el enlace general de AgendaPro; se rastrea como
> `reserve_click` con sección `equipo`), **Instagram** del barbero
> (`instagram`), **fotos de sus trabajos** (`trabajos`, hasta 3) y una
> **frase** (`frase`, hasta 120 caracteres); además, la experiencia como un
> dato grande cuando empieza con un número. Sin Instagram de ejemplo (un
> usuario inventado podría ser la cuenta real de otra persona). Las fotos de
> ejemplo de trabajos reutilizan las de Unsplash del sitio: la CSP solo
> admite imágenes propias o de Unsplash.
>
> **Alcance ajustado (2026-10-14, decisión del usuario):** la ficha muestra
> también los **días de atención** (columna `dias`: días sueltos, nombres
> completos o rangos como `Lun a Vie`; se ven como una semana con esos días
> encendidos) y la **sucursal** (columna `sucursal`, con el `id` de la pestaña
> `sucursales`; una o varias). Un `id` que no existe rechaza la pestaña
> `equipo`. Para eso las sucursales pasan a tener `id` en el contenido
> (`Location.id`), y `resolveContent` lee `sucursales` antes que `equipo`. El
> usuario descartó, por ahora, el horario por día.

Alcance:
1. Columnas nuevas y **opcionales** en la pestaña `equipo`: `especialidades`
   (lista separada por comas, con un máximo de chips y de largo por chip) y
   `descripcion` (texto con largo máximo). Se actualizan el esquema
   (`src/content/schemas.ts`), el tipo `TeamMember`, la plantilla CSV,
   `docs/contenido-hoja.md` y el respaldo (`src/content/snapshot/`, lo hace el
   desarrollador). Una hoja sin esas columnas sigue siendo válida.
2. Modal de la ficha: foto al 33 % con degradado hacia el contenido, nombre en
   grande (`--font-family-display`), cargo y experiencia, chips de
   especialidades y descripción. Si faltan especialidades o descripción, esa
   parte no se muestra. Chaflán con `clip-path` como el resto del sitio.
   En móvil, la foto pasa arriba como franja y el texto debajo.
3. Accesibilidad: `role="dialog"`, `aria-modal`, `aria-labelledby` con el
   nombre, foco atrapado, Escape y un botón de cerrar lo cierran, y el foco
   vuelve al hexágono que lo abrió. El fondo no se desplaza mientras está
   abierto (Lenis se detiene y se reanuda).
4. Entrada y salida del modal con framer-motion; con `prefers-reduced-motion`,
   sin animación.

Criterios de aceptación:
1. Al hacer clic en un hexágono (o Enter/Espacio con el foco en él), se abre la
   ficha de ese barbero con foto, nombre, especialidades y descripción
   (HU-INFO-003 CA-07, CP-INFO-010).
2. Con el modal abierto, Tab no sale del modal; Escape lo cierra y el foco
   vuelve al hexágono; el fondo no se desplaza (HU-EXP-004 CA-15,
   CP-A11Y-002).
3. Una fila de `equipo` sin especialidades ni descripción se valida y su
   ficha se ve sin huecos; un chip o una descripción más largos que el
   máximo rechazan la pestaña con aviso de fila y campo (CP-CNT-002).
4. El texto del modal cumple contraste ≥ 4,5:1 sobre el degradado y el negro
   (CP-A11Y-004).
5. Con reducir movimiento, el modal aparece y se cierra sin animación
   (CP-A11Y-003).
6. El test de la guía de la hoja nombra los campos nuevos (`BR-043`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-063).

El usuario pidió (2026-10-15) rehacer el catálogo de `/productos` trasladando el
panal y las tarjetas del equipo, con scroll infinito. Se parte en dos para poder
ver y aprobar el panal antes de sumar la carga progresiva (el esfuerzo junto
sería L). El botón «Comprar» salió aparte, en `BR-009`.

#### BR-067 — Productos: catálogo en panal con hover y ficha

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-060, BR-063, BR-009
- Estado: Hecho (2026-10-17, rama `feat/br-067-productos-panal` → master, PR #31; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-18), HU-INFO-004 (CA-01, CA-02)
- RF/RNF: `RF-INFO-011`, `RF-INFO-002`, `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-15):** el usuario compartió el Figma de «Productos»: un panal de
hexágonos con marco blanco sobre las diagonales roja y charcoal del hero, y
hexágonos grises debajo (lo que falta por cargar). Hoy el catálogo es una
grilla de tarjetas rectangulares con buscador y filtros (`ProductsPage.tsx`),
6 productos y fotos de 400 × 300.

Decisiones del usuario (2026-10-15):
1. El marco rojo del Figma es **el estado del cursor o del foco**: todos los
   hexágonos tienen marco blanco y no hay producto destacado (sin columna nueva
   en la hoja).
2. **Se mantienen el buscador y los filtros de categoría**: al filtrar, el
   panal se reacomoda.
3. Se trasladan también las «tarjetas» del equipo: nombre y precio al pasar el
   cursor y una **ficha de producto** al hacer clic.

Alcance:
1. Panal **sin líder**: todos los hexágonos del mismo tamaño, en filas fijas
   (3 en escritorio y 2 en móvil) a ras unos de otros y con la misma distancia,
   como el del equipo (`BR-060`). Se generaliza la geometría de `honeycomb.ts`
   con una función de filas fijas: fijas, para que sumar productos
   (`BR-068`) no reacomode los que ya están.
2. Fondo con las diagonales del equipo y el título compacto; los filtros quedan
   arriba del panal.
3. Marco blanco; con cursor o foco de teclado, marco rojo con el resplandor de
   neón de la navbar. Se ven el nombre y el precio sobre la foto.
4. **Ficha del producto** en un diálogo accesible: foto grande, categoría en
   un chip, nombre en Anton, descripción y precio, **sin botón de compra**
   (`BR-009`). El comportamiento (foco atrapado, Escape, foco de vuelta, Lenis
   detenido) se extrae de `BarberProfileDialog` a una pieza compartida, en vez
   de copiarlo.
5. Buscar o filtrar reacomoda el panal con una transición corta; sin
   resultados, el estado vacío con acción para limpiar (CP-INFO-002).
6. Con `prefers-reduced-motion`, sin transiciones. Colores y medidas en
   tokens.

Criterios de aceptación:
1. `/productos` muestra todos los productos en panal, a ras y con la misma
   distancia en 360, 768 y 1440 px; un test geométrico lo exige para catálogos
   de 1 a 30 productos (HU-EXP-004 CA-18).
2. Al pasar el cursor o enfocar con teclado un hexágono se ven el nombre y el
   precio con contraste ≥ 4,5:1 (CP-A11Y-004).
3. Clic, Enter o Espacio abre la ficha con foto, categoría, nombre, descripción
   y precio; Escape la cierra, el foco vuelve al hexágono y el fondo no se
   desplaza; no hay botón de compra (CP-INFO-011, CP-A11Y-002).
4. Buscar por texto y filtrar por categoría siguen funcionando y el panal
   queda sin huecos (HU-INFO-004 CA-02).
5. Sin scroll horizontal; con reducir movimiento, sin animación
   (CP-A11Y-003).
6. TBT y CLS móviles no empeoran frente a `master` y la primera foto visible no
   retrasa el LCP (CP-PERF-003).
7. Ningún color escrito a mano en los módulos nuevos (ADR-002).

> **Alcance ajustado (2026-10-15):** al construirlo salieron cuatro cosas que
> el alcance no decía. (1) El panal, el diálogo y la página del equipo pasan a
> **componentes compartidos** (`Honeycomb`, `ModalDialog`, `HoneycombPage` en
> `components/common/`): el repo no permite importar el CSS de otro componente,
> y copiarlos eran ~300 líneas. (2) La hoja trae productos con **el mismo
> nombre** (34 copias de «Kit Completo» con ids distintos), así que el producto
> pasa a llevar su **`id`** (`Product.id`, de la columna `id` que ya existía) y
> es la clave. (3) Las diagonales van en una **banda de una pantalla** y debajo
> el fondo es liso, como en el Figma; con el alto en porcentaje de la página, el
> triángulo rojo se movía al cambiar de fuente y daba CLS 0,08. (4) Si la foto
> falta o la dirección falla (4 de las 6 de Unsplash dan 404, `BR-008`), el
> hexágono muestra su nombre y precio siempre, en vez de quedar vacío.
>
> **Regresión aceptada por escrito (2026-10-15, decisión del usuario):** el LCP
> móvil de `/productos` pasa de ~3,9 s (un párrafo de texto) a ~5,0 s (una foto
> del panal), y por arrastre el TBT mediana sube de 78 a 150 ms porque el TTI
> llega más tarde. Es estructural: la foto grande que pide el diseño se
> descubre recién cuando el JavaScript pinta la página. Se descartó que sea la
> decodificación de la foto o la sombra de cada hexágono. El criterio 6 se da por
> cumplido con esa salvedad, como la de `BR-054`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-067).

#### BR-068 — Productos: carga progresiva (scroll infinito)

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-067
- Estado: Hecho (2026-10-17, rama `feat/br-068-productos-scroll-infinito` → master, PR #31; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-19)
- RF/RNF: `RF-INFO-011`, `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`

**Origen (2026-10-15):** el usuario pidió «scroll infinito» para el catálogo. En
el Figma, debajo del panal hay hexágonos grises: lo que falta por cargar. El
usuario eligió la **carga progresiva** (y no un bucle sin fin). Hoy hay 6
productos, así que no cargará nada más hasta que el catálogo crezca.

Alcance:
1. Se muestra un primer lote de 12 productos (múltiplo de 3 y de 2, para que
   las filas queden completas en escritorio y en móvil). Al acercarse al final
   se suma el siguiente lote: un `IntersectionObserver` sobre un centinela
   cambia el estado solo cuando lo cruza; nunca un `setState` por scroll.
2. Mientras queden productos por mostrar, la fila siguiente aparece como
   **hexágonos grises de relleno** (decorativos, `aria-hidden`) que reservan su
   lugar; al cargar se reemplazan con una entrada escalonada.
3. Buscar o filtrar reinicia el conteo a un lote. Si todo cabe en un lote, no
   hay centinela ni relleno.
4. Accesibilidad: una región `aria-live="polite"` anuncia «Se cargaron N
   productos más», y un botón «Ver más productos» queda disponible para quien
   no puede llegar al final con el desplazamiento (teclado y lectores de
   pantalla).
5. Con `prefers-reduced-motion`, sin animación en la carga.

Criterios de aceptación:
1. Con más de 12 productos, se ven 12 y, al llegar al final, aparecen los
   siguientes sin saltos de la página (HU-EXP-004 CA-19).
2. Con 12 o menos no hay centinela, relleno ni botón.
3. Cambiar de filtro o buscar vuelve a un lote.
4. «Ver más productos» carga el siguiente lote con el teclado y la región
   anuncia cuántos llegaron (CP-A11Y-002).
5. Los hexágonos de relleno reservan su espacio: CLS 0 al cargar un lote
   (CP-PERF-003).
6. El scroll no provoca re-renders: el estado cambia solo al cruzar el
   centinela (test).

> **Decisión de construcción (2026-10-15):** el lote se pide cuando el final
> del relleno entra en pantalla (margen 0), no antes. Con un margen de 400 px
> el lote llegaba antes de que el relleno asomara y los hexágonos grises, que
> el Figma sí muestra, nunca se veían. El relleno son 6 hexágonos (dos filas de
> escritorio, tres de móvil) y el escalonado de la entrada se reinicia cada 6,
> para que un lote nuevo no espere a los anteriores. Con los 40 productos de
> la hoja actual, el catálogo carga 12, 24, 36 y 40.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-068).


#### BR-061 — Hero y CTA1 en móvil: fieles al Figma

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-056, BR-058, BR-059
- Estado: Hecho (2026-10-18, rama `feat/br-061-hero-cta1-mobile` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-13)
- RF/RNF: `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-17):** el usuario compartió los Figma «Resumen Mobile» y
«CTA 1 Mobile» (390 px). La vista móvil actual se aleja de ambos:
- Navbar: el logo es la imagen `royce-barber-logo` y la hamburguesa queda a
  la derecha; el botón «Agendar Sesión» se oculta en móvil
  (`Navbar.module.css:239`). En el Figma, la hamburguesa es roja y va a la
  izquierda, luego «ROYCE» en blanco sobre «BARBERÍA» en rojo, y a la derecha
  un botón chico blanco con texto rojo.
- Hero: el fondo es un triángulo a todo el ancho y la foto queda en el flujo
  (`Hero.module.css:490`). En el Figma, la foto ocupa toda la pantalla con un
  velo oscuro, el texto va alineado a la izquierda, bajo el título hay una
  línea blanca gruesa y, debajo, un párrafo.
- CTA1: el texto va centrado sobre un hexágono rojo, la foto en una figura
  bajo el texto y los botones a todo el ancho (`CTA1.module.css:266`). En el
  Figma, el fondo es charcoal, la foto de perfil queda a la derecha y recortada
  detrás del texto, el texto se alinea a la izquierda, lleva la misma línea
  blanca, el párrafo abre con su primera frase en negrita y hay un botón blanco
  «Agendar Ahora» con ícono rojo.

Decisiones del usuario (2026-10-17):
- Hero: se mantiene el «ROYCE» gigante (prefijo, marca y lema, `BR-050`), en
  vez del título en Montserrat del Figma.
- Hero: no se agrega el botón «Agendar Ahora» del Figma, porque reservar ya
  queda a mano con «Agendar Sesión» en la navbar móvil. En su lugar van las
  tres tarjetas de beneficios (`BR-056`), en un formato compacto que ocupe ese
  espacio.
- CTA1: fiel al Figma, pero se mantiene «Conocer Servicios» como segundo
  botón.
- Hero: más aire entre el título, la línea, el párrafo y las tarjetas, como se
  ve en el Figma (el usuario, 2026-10-17).

> **Alcance ajustado (2026-10-17, decisión del usuario con el Figma):** en
> móvil, el fondo del Hero pasa a ser la foto a pantalla completa y **reemplaza
> al triángulo** que fijó `BR-055` (HU-EXP-004 CA-08, parte móvil). El fondo
> sigue sin ser un color plano. En escritorio CA-08 no cambia.
>
> **Foto del Hero móvil:** `src/assets/hero_mobile.png` (2439 × 2556 px, sin
> velo, exportada del Figma por el usuario el 2026-10-17). Se ve algo suave a
> pantalla completa porque el original del Figma ya era chico; cuando haya una
> original en mayor resolución, solo se cambia el archivo. El velo negro al
> 60 % del Figma va por CSS con un token. El mismo `<picture>` del Hero elige la
> foto móvil (`<source media>`) y `index.html` precarga solo una de las dos con
> `media` excluyentes (`lcpPreload.test.ts`). La primera exportación (271 px,
> con el velo incorporado) se descartó.
>
> **CTA1 móvil (2026-10-17, el usuario):** usa la foto del Hero de escritorio
> (`hero_model_left_profile`, los mismos archivos que el Hero) para que el
> modelo se vea bien, en vez de `cta1_model`. Es un `<source media>` en el
> mismo `<picture>`; la foto carga solo en móvil y de forma diferida.

Alcance (solo `max-width: 768px`; el escritorio no cambia):
1. Navbar: hamburguesa roja a la izquierda; la marca en texto, en dos líneas
   («ROYCE» y «BARBERÍA», desde `SITE.brand`); botón «Agendar Sesión» chico,
   blanco con texto rojo, a la derecha.
2. Hero: la foto a pantalla completa con un velo oscuro; texto alineado a la
   izquierda; línea blanca gruesa bajo el título; el párrafo; las tarjetas
   compactas debajo. Sin el triángulo móvil de `BR-055`.
3. CTA1: fondo charcoal sin hexágonos; la foto a la derecha, recortada, detrás
   del texto; línea blanca bajo el título; la primera frase del subtítulo en
   negrita (el texto sigue en la hoja); «Agendar Ahora» blanco con ícono rojo
   y, debajo, «Conocer Servicios».
4. Colores con tokens; la marca desde `SITE.brand`, nunca literal.

Criterios de aceptación:
1. A 390 px, la navbar, el Hero y CTA1 reproducen los Figma con las
   decisiones de arriba (HU-EXP-004 CA-13).
2. A 1440 px nada cambia frente a `master` (capturas).
3. El texto sobre la foto cumple 4,5:1 (CP-A11Y-004); con reducir movimiento
   no hay animación de entrada (CP-A11Y-003).
4. Sin colores escritos a mano ni marca literal (tests; `RNF-DATOS-001`); los
   tests existentes del Hero, CTA1 y la Navbar siguen en verde.
5. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-002, CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-061).


#### BR-069 — Tarjetas unificadas con el vidrio del Hero: Beneficios y Reseñas

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-056, BR-064
- Estado: Hecho (2026-10-18, rama `feat/br-069-tarjetas-unificadas` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-20)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-17):** al recorrer la home en móvil (390 px), las tarjetas de
«Estilo que te acompaña» y de «Lo que dicen nuestros clientes» son blancas,
redondeadas y van apiladas de a una, y no se parecen a las tarjetas de vidrio
con esquinas cortadas del Hero (`BR-056`). El usuario pidió unificarlas para
que den más deleite y tengan juego con las tarjetas de arriba. Avanzamos por
pasos: primero Beneficios, luego Reseñas. «Innovación y calidad en cada
detalle» queda para un paso posterior. Los fondos y las franjas quedan fuera
por ahora (el usuario quiere ver primero algo distinto), y la foto entre
Beneficios y Reseñas se mantiene porque funciona como puente.

Decisiones del usuario (2026-10-17):
- Estilo: el vidrio oscuro con esquinas cortadas del Hero.
- Alcance: móvil y escritorio.
- Orden: Beneficios y después Reseñas.

> **Alcance ajustado (2026-10-17):** `BR-064` dejó las tarjetas de Beneficios
> blancas por fidelidad al Figma «Beneficios v2». Por decisión del usuario,
> pasan al vidrio del Hero. La franja roja, la foto y los íconos que se
> dibujan de `BR-064` no cambian.

Alcance:
1. Los valores de la tarjeta (vidrio, borde, tamaño del corte) se vuelven
   tokens compartidos en `src/styles/tokens/`, hoy viven solo en
   `Hero.module.css`. El Hero conserva su aspecto.
2. Beneficios: tarjetas de vidrio oscuro con dos esquinas cortadas y texto
   blanco; el ícono conserva su trazo.
3. Reseñas: las mismas tarjetas, con sus estrellas y su texto.
4. La entrada y el hover de cada sección se mantienen; con reducir movimiento
   no se agrega ninguna animación.

Criterios de aceptación:
1. En «Estilo que te acompaña» y en «Lo que dicen nuestros clientes» las
   tarjetas son de vidrio oscuro con esquinas cortadas, como las del Hero, en
   móvil y en escritorio (HU-EXP-004 CA-20).
2. El texto de las tarjetas cumple 4,5:1 sobre el fondo más claro posible
   (CP-A11Y-004).
3. Con reducir movimiento no hay animación nueva (CP-A11Y-003).
4. Los valores de la tarjeta salen de tokens compartidos y las tarjetas no
   traen colores escritos a mano (tests; ADR-002); el Hero se ve igual.
5. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-069).


#### BR-070 — Beneficios y Reseñas en móvil: carrusel con snap

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-069
- Estado: Hecho (2026-10-18, rama `feat/br-070-carrusel-snap` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-21)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-17):** al recorrer la home en móvil (390 px), «Estilo que te
acompaña» y «Lo que dicen nuestros clientes» suman casi 1.900 px de tarjetas
apiladas de a una, el mismo patrón repetido tres veces con «Innovación y calidad».
Entre las direcciones que se propusieron, el usuario quería el carrusel
horizontal con snap (la dirección C) y lo pidió de nuevo después de unificar las
tarjetas (`BR-069`).

Decisiones del usuario (2026-10-17):
- Secciones: «Estilo que te acompaña» y «Lo que dicen nuestros clientes».
  «Innovación y calidad» queda fuera por ahora.
- Solo móvil: en escritorio las tarjetas siguen en grilla.

Alcance (solo `max-width: 768px`):
1. Las tarjetas van en una fila horizontal con `scroll-snap`, cada una al ~82 %
   del ancho para que asome la siguiente; sin barra de desplazamiento.
2. La tarjeta que se ve queda a tamaño completo y las demás un poco más chicas
   (propiedad `scale`: `opacity` la escribe framer en línea en las tarjetas de
   entrada y pisaría el CSS), sin `setState` por scroll: un
   `IntersectionObserver` cambia un atributo cuando otra tarjeta pasa a ser la
   visible, como el centinela de `BR-068`.
3. Puntos de posición debajo, que son botones: cambian de tarjeta sin gesto de
   arrastre (WCAG 2.5.1) y dicen cuál es la actual.
4. La fila es una región enfocable con nombre: con el teclado se recorre con las
   flechas.
5. Con reducir movimiento: el snap se mantiene (es funcional), pero sin
   desplazamiento suave ni atenuado animado.
6. Un solo componente compartido, para no repetir la lógica en las dos secciones.

Criterios de aceptación:
1. En móvil, ambas secciones muestran sus tarjetas en una fila que se desliza con
   snap, y la siguiente asoma (HU-EXP-004 CA-21).
2. En escritorio nada cambia: siguen en grilla (capturas a 1440 px).
3. Los puntos son botones con nombre y la fila se recorre con el teclado; axe sin
   violaciones graves (CP-A11Y-002).
4. Sin `setState` por scroll (test) y solo `transform`/`opacity` en lo animado.
5. Con reducir movimiento no hay desplazamiento suave ni atenuado animado
   (CP-A11Y-003).
6. Sin colores escritos a mano (tests; ADR-002).
7. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-070).


#### BR-071 — Beneficios en móvil: foto puente con dos cuñas rojas

- Prioridad: P3 · Esfuerzo: XS · Depende de: BR-064
- Estado: Hecho (2026-10-18, rama `feat/br-071-foto-puente` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-22)
- RF/RNF: `RNF-PERF-003`, `RNF-DATOS-001`

**Origen (2026-10-17):** en móvil, la foto entre «Estilo que te acompaña» y «Lo
que dicen nuestros clientes» (la chaqueta «BARBER ROYCE») lleva una sola cuña
roja arriba, de 72 px (`Benefits.module.css`, `.imageBackground::before`). El
usuario decidió mantener la foto como puente entre las dos secciones y pidió que
tenga dos figuras: la cuña de arriba a la izquierda, más grande, y otra abajo a
la derecha, en espejo (dibujó la forma sobre una captura).

Decisión del usuario (2026-10-17): dos cuñas rojas en la foto puente; solo móvil,
que es donde existe esa foto.

> **Prueba (2026-10-17, a pedido del usuario):** tras dejar la foto como puente
> con las dos cuñas (commit `d7e20b3`), el usuario quiso verla **de fondo de la
> sección**, detrás del texto y las tarjetas, en vez de como puente. Se probó en
> un commit aparte, con un velo de charcoal al 72 % para que el texto se lea y
> las cuñas a la altura de la sección (24 % y 14 %). La sección pasa de ~1.100 px
> a ~640 px. Queda por decidir cuál de las dos versiones se queda; la otra se
> descarta con un `git revert` del commit de la prueba.

Alcance (solo `max-width: 768px`):
1. Cuña de arriba a la izquierda, más alta que la actual.
2. Cuña nueva abajo a la derecha, en espejo: borde diagonal que sube hacia la
   derecha.
3. El tamaño de cada cuña sale de una variable CSS al comienzo de la regla, para
   ajustarlo a ojo.
4. La foto, su recorte y el escritorio no cambian.

Criterios de aceptación:
1. La foto puente muestra las dos cuñas rojas, con la chaqueta «BARBER ROYCE»
   legible (HU-EXP-004 CA-22).
2. En escritorio nada cambia.
3. Sin colores escritos a mano (test; ADR-002).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-071).


#### BR-072 — Innovación y calidad: tarjetas de vidrio y carrusel en móvil

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-069, BR-070
- Estado: Hecho (2026-10-18, rama `feat/br-072-innovacion-tarjetas` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-23)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-17):** «Innovación y calidad en cada detalle» (la sección
`Features`, las características del servicio) quedó fuera de `BR-069` y
`BR-070`, que cubrieron Beneficios y Reseñas. El usuario pidió ahora que reciba
lo mismo. Hoy sus tarjetas son blancas, usan el componente `Card`, miden 17,5 rem
de alto con mucho vacío adentro y van apiladas; su CSS trae colores escritos a
mano (`#1a1a1a`, `#d52323`, `rgba(...)`); y la última tarjeta se corta contra el
borde de la sección en móvil, porque el parallax de `AnimatedGridSection` baja el
contenedor hasta un 10 % y la sección tiene `overflow: hidden`.

Decisión del usuario (2026-10-17): lo mismo que a las otras dos secciones, tarjetas
de vidrio (móvil y escritorio, como `BR-069`) y carrusel con snap (solo móvil,
como `BR-070`). Por defecto (no se eligió): el ícono sigue el estilo de las
tarjetas del Hero, un cuadrado rojo con esquinas cortadas y el ícono blanco.

Alcance:
1. Tarjetas de vidrio con esquinas cortadas y los tokens compartidos; texto
   blanco; sin el componente `Card`.
2. Ícono en un cuadrado rojo con esquinas cortadas, como el del Hero.
3. En móvil, el carrusel con snap de `BR-070` (`carouselLabel` en
   `AnimatedGridSection`) y el contenedor a todo el ancho.
4. En móvil, sin el parallax del contenedor: arregla la tarjeta cortada.
5. Todos los colores de la sección a tokens.

Criterios de aceptación:
1. Las tarjetas son de vidrio oscuro con esquinas cortadas, en móvil y escritorio
   (HU-EXP-004 CA-23).
2. En móvil se deslizan con snap, asoma la siguiente y los puntos son botones con
   nombre; en escritorio siguen en grilla (CP-A11Y-002).
3. Ninguna tarjeta queda cortada por el borde de la sección en móvil.
4. El texto cumple 4,5:1 (CP-A11Y-004); con reducir movimiento no hay animación
   nueva (CP-A11Y-003).
5. Sin colores escritos a mano en `Features.module.css` (test; ADR-002).
6. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`,
   midiendo alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-072).


#### BR-073 — Reseñas: carrusel también en escritorio, con 3 visibles y profundidad

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-070
- Estado: Hecho (2026-10-18, rama `feat/br-073-resenas-carrusel-escritorio` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-24)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-17):** `BR-070` dejó las reseñas como carrusel solo en móvil. El
usuario pidió que exista también en escritorio, porque con las reseñas de
Google (`BR-052`) van a ser hasta 5 (Places devuelve como máximo 5), y que muestre
3 a la vez, de forma elegante y con deleite ligado al scroll.

Decisiones del usuario (2026-10-17): snap con profundidad (no una sección fija
atrapando el scroll): avanza de a una tarjeta; la del centro va más grande y las
dos de los lados más chicas y atenuadas según su posición.

Por defecto (no se eligió): hoy `reviewsData` trae solo 3 reseñas de ejemplo y
**no se inventan 2 más** (serían reseñas falsas presentadas como reales). Con 3 o
menos, las tres caben a la vez: no hay nada que desplazar, así que no se muestran
flechas ni puntos. El comportamiento con 5 se prueba con datos de prueba y queda
listo para cuando `BR-052` entregue las reseñas reales.

> **Alcance ajustado (2026-10-17, decisión del usuario):** se agregan 2 reseñas
> más de ejemplo («Andrés V.» y «Felipe S.», como las otras tres) para ver el
> carrusel de escritorio con 5. Siguen siendo provisorias y falsas: `BR-052` las
> reemplaza por las de Google, y no se agrega `aggregateRating` con estos datos.
> Se anotó en `reviewsData.ts`. Antes de publicar, conviene que sean reemplazadas
> o retiradas: mostrar como reales opiniones inventadas puede incumplir las normas
> de publicidad y de protección al consumidor.

Alcance:
1. `CardCarousel` pasa a admitir un modo de escritorio (`desktopVisible`): fila
   con snap que muestra N tarjetas; el modo móvil de `BR-070` no cambia.
2. Flechas anterior y siguiente, puntos (uno por posición posible), teclado
   (flechas), rueda o trackpad horizontal, y arrastre con el ratón.
3. Profundidad en escritorio con una animación CSS ligada al scroll de la fila
   (`animation-timeline: view()`): sin JavaScript ni `setState` por scroll, solo
   `scale` y `opacity`. Donde el navegador no la soporta, las tarjetas se ven
   iguales entre sí.
4. Con reducir movimiento: sin la profundidad animada y sin desplazamiento suave.

Criterios de aceptación:
1. En escritorio, con más de 3 reseñas, se ven 3 a la vez, la del centro destacada,
   y se avanza de a una con snap (HU-EXP-004 CA-24).
2. Con 3 reseñas o menos no hay flechas ni puntos y las tres se ven.
3. Flechas, puntos y teclado cambian de tarjeta; las flechas se deshabilitan en
   los extremos; axe sin violaciones graves (CP-A11Y-002).
4. Sin `setState` por scroll (test) y solo `transform`/`opacity` animados.
5. Con reducir movimiento no hay profundidad animada ni desplazamiento suave
   (CP-A11Y-003).
6. En móvil nada cambia respecto de `BR-070`.
7. CLS y TBT no empeoran frente a `master` con el mismo `.env`, midiendo alternado
   (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-073).


#### BR-074 — Beneficios: revelado con el scroll (enfoque, giro de 360° y latido)

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-069
- Estado: Hecho (2026-10-18, rama `feat/br-074-beneficios-revelado` → master, PR #33 y `fix/br-074-tarjetas-estaticas-en-movil`, PR #34; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-25)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-A11Y-005`

**Origen (2026-10-17):** el usuario quiere más deleite visual con el scroll en
«Estilo que te acompaña»: que el título y el subtítulo aparezcan desenfocados y
se enfoquen al bajar; que el contenido de las tarjetas también; que cada tarjeta
dé un giro de 360° y muestre su contenido; y que el ícono dé un pequeño latido, de
acercarse y alejarse.

Decisiones del usuario (2026-10-17): el giro es sobre el eje vertical, como una
moneda.

> **Alcance ajustado (2026-10-17, decisión del usuario, tras ver la primera
> versión):**
> 1. **Todo va ligado al scroll** (avanza y retrocede), no como una animación que
>    corre una vez al entrar: la primera versión solo ataba al scroll el título y el
>    subtítulo.
> 2. **El desenfoque se ve de verdad:** antes era un resplandor leve. Ahora el texto
>    se ve solo borroso (radio 18 px el título, 10 px el subtítulo, 14 px las
>    tarjetas) durante la primera mitad y recién después se enfoca.
> 3. **Secuencia:** todo se ve borroso (los títulos y las tres tarjetas, a la vista);
>    se enfocan los títulos; la primera tarjeta gira, se revela y su ícono late
>    mientras las otras dos siguen borrosas; después la segunda; después la tercera.
>    Cada tarjeta tiene su propio tramo, sin superponerse.
> 4. **La sección queda fija** en pantalla mientras se revela (escritorio, sin reducir
>    movimiento): el scroll avanza la secuencia en vez de subir la sección y dejarla
>    cortada. En móvil no se fija. Al terminar, la página sigue.
> 4b. **Los títulos quedan fuera del desenfoque (2026-10-17, el usuario):** el `h2`
>    de la sección se ve siempre nítido; el desenfoque es del subtítulo, las
>    tarjetas y la foto.
> 5. **Regla para toda la landing:** el usuario quiere este mismo patrón (escena fija
>    y animaciones ligadas al scroll y a la pantalla) en las demás secciones. Se
>    trabaja sección por sección, cada una con su ticket; el primero es
>    «Respaldados por los mejores» (`SocialProof1`) y su corte láser.
> 6. **Las tarjetas no se revelan en móvil (2026-10-18, el usuario):** el giro, el
>    desenfoque, el trazo del ícono y el latido existen solo en escritorio, con la
>    sección fija. En móvil las tarjetas se ven siempre de frente, nítidas y quietas
>    (en el carrusel de `BR-070`). El subtítulo sí sigue enfocándose con el scroll.

Alcance:
1. Título y subtítulo: el enfoque va ligado al scroll (`useScroll`, scrub). El
   desenfoque no se anima por su radio (la skill `diseno-visual` lo desaconseja):
   hay una copia del texto ya desenfocada, oculta para lectores de pantalla, y
   lo que se anima es su `opacity`.
2. Tarjetas: al entrar, giran 360° sobre el eje vertical (con perspectiva) y, en
   el mismo giro, su contenido pasa de desenfocado a enfocado, con la misma
   técnica de la copia desenfocada.
3. Ícono: un latido (acercarse y alejarse, dos pulsos) cuando termina el giro. Una
   sola vez: nada que parpadee ni se repita (CP-A11Y-005).
4. La entrada escalonada y el trazo de los íconos de `BR-064` se mantienen.
5. Con reducir movimiento: todo aparece enfocado y quieto, sin giro ni latido.

Criterios de aceptación:
1. Al bajar a la sección, el título y el subtítulo pasan de desenfocados a
   enfocados con el scroll, y se ven nítidos al terminar (HU-EXP-004 CA-25).
2. Cada tarjeta gira 360° sobre el eje vertical y termina de frente con su
   contenido enfocado; su ícono da un latido una sola vez.
3. Los lectores de pantalla leen cada texto una sola vez (la copia desenfocada
   es `aria-hidden`) (CP-A11Y-002).
4. Con reducir movimiento no hay giro, latido ni desenfoque (CP-A11Y-003); ningún
   efecto pasa de 3 destellos por segundo (CP-A11Y-005).
5. Solo se anima `transform` y `opacity` (test); el texto cumple 4,5:1 una vez
   enfocado (CP-A11Y-004).
6. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`, midiendo
   alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-074).


#### BR-075 — Respaldados por los mejores: escena fija, corte láser y revelado con el scroll

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-062, BR-074
- Estado: Hecho (2026-10-18, rama `feat/br-075-prueba-social-fija` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-26)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-10-17):** el usuario quiere para toda la landing el patrón de
`BR-074` (sección fija en pantalla y animaciones ligadas al scroll), y pidió
empezar por «Respaldados por los mejores» (`SocialProof1`) y su show de láseres. Hoy
la sección sube con la página mientras el láser corta la foto y la tarjeta
(`BR-062`), y el corte se ve a medias y cortado por el borde de la pantalla. Además
pidió que, una vez concluido el láser, la imagen y el texto estén desenfocados y se
revelen con el scroll.

Decisiones del usuario (2026-10-17): sección fija mientras ocurre todo; después del
láser, la imagen y el texto se ven borrosos y se enfocan con el scroll. El título
(`h2`) queda fuera del desenfoque, siempre nítido. El texto del testimonio se
desenfoca más (22 px) y empieza a enfocarse cuando la foto ya terminó, no a la vez.

Alcance (solo escritorio, sin reducir movimiento; en móvil la sección no cambia):
1. Contenedor alto con la sección pegada arriba (`position: sticky`), como `BR-074`.
2. El corte láser, los haces, el subrayado y el destello del marco pasan a seguir una
   sola línea de tiempo: el avance del recorrido fijo, no el scroll de cada elemento.
3. Cuando el láser termina, el título, el subtítulo, la foto y el texto del
   testimonio están desenfocados y se enfocan con el scroll, uno tras otro. La foto
   lleva una copia desenfocada (decorativa, `aria-hidden`) que se cruza con la nítida.
4. Con reducir movimiento: sin sección fija, sin láser y todo nítido.
5. Las piezas comunes con `BR-074` pasan a un lugar compartido (el texto que se enfoca,
   la rampa y el hook de la sección fija), en vez de copiarse.

Criterios de aceptación:
1. En escritorio, la sección queda fija mientras el láser corta la foto y la tarjeta
   y luego se enfocan los textos y la foto; después la página sigue (HU-EXP-004 CA-26).
2. Todo avanza y retrocede con el scroll.
3. Los lectores de pantalla leen cada texto una sola vez (copias `aria-hidden`)
   (CP-A11Y-002).
4. Con reducir movimiento no hay sección fija, láser ni desenfoque (CP-A11Y-003); el
   destello del marco no pasa de 3 por segundo (CP-A11Y-005).
5. En móvil nada cambia respecto de `BR-062`.
6. CLS y TBT móviles no empeoran frente a `master` con el mismo `.env`, midiendo
   alternado (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-075).


#### BR-076 — Respaldados por los mejores: lens flare en lugar de los láseres

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-075
- Estado: Hecho (2026-10-18, rama `feat/br-076-lens-flare` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-27)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-10-17):** al ver la escena fija de `BR-075`, el usuario propuso
reemplazar los láseres por un efecto de lens flare: los hexágonos del fondo ya se
mueven un poco y le pareció que quedaría mejor que las líneas láser. Los destellos
secundarios de un lente real salen con la forma del diafragma, que muy a menudo es
hexagonal, así que el flare conversa con los hexágonos del fondo.

Decisiones del usuario (2026-10-17): lens flare en vez de los láseres, solo en
escritorio (la sección móvil no cambia), con el flare viajando por el borde del
corte que revela la foto y la tarjeta; se retiran las pistas láser con sus haces.

Alcance (solo escritorio, con la sección fija de `BR-075`):
1. Un flare cálido y contenido: núcleo blanco cálido, un halo con el rojo de la marca
   y cuatro fantasmas hexagonales alineados sobre un eje diagonal. Solo degradados y
   formas; se anima `transform` y `opacity`, sin `mix-blend-mode`.
2. El flare viaja con el borde de cada panel de corte (el de la foto y el de la
   tarjeta, que viene del lado contrario), aparece y se apaga junto con su corte.
3. Se retiran las tres pistas láser con sus haces y la línea láser del borde del
   panel. Los paneles, el recorrido fijo y el revelado posterior no cambian.
4. Con reducir movimiento: sin flare (ya no hay corte ni sección fija).

Criterios de aceptación:
1. En escritorio, un flare con fantasmas hexagonales viaja con el borde del corte de
   la foto y de la tarjeta y se apaga al terminar; ya no hay pistas ni haces láser
   (HU-EXP-004 CA-27).
2. El flare es decorativo (`aria-hidden`), su movimiento es suave y no pasa de 3
   destellos por segundo (CP-A11Y-005).
3. Con reducir movimiento no hay flare (CP-A11Y-003).
4. Solo `transform` y `opacity`, sin `mix-blend-mode`, y sin colores escritos a mano
   (tests; ADR-002).
5. En móvil nada cambia.
6. CLS y TBT no empeoran frente a `master` con el mismo `.env`, midiendo alternado
   (CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-076).


#### BR-077 — Escenas fijas: scroll más pesado (la rueda más lenta en toda la página)

- Prioridad: P3 · Esfuerzo: XS · Depende de: BR-074, BR-075
- Estado: Hecho (2026-10-18, rama `feat/br-077-scroll-pesado` → master, PR #33; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-28)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`

**Origen (2026-10-17):** al probar las escenas fijas (`BR-074`, `BR-075`), el usuario
siente que el scroll se puede pasar muy rápido y entonces el efecto no se nota. Propuso
hacer más «pesado» el scroll aprovechando el smooth de Lenis. Con un trackpad o una
rueda con inercia, una sola pasada de dedo cruza todo el recorrido fijo (unos 1.600 a
1.800 px) en una fracción de segundo.

Decisión del usuario (2026-10-17): hacer el scroll más pesado, aprovechando el smooth de
Lenis.

> **Alcance ajustado (2026-10-18, decisión del usuario):** la primera versión
> (commit `6d5f868`) limitaba la velocidad de la rueda solo dentro de las escenas
> fijas, con el gancho `virtualScroll` de Lenis, y alargaba los recorridos a
> 360vh y 380vh. Se deshizo (revert `910b463`) por simplicidad: en su lugar, un
> solo número al crear Lenis baja la velocidad de la rueda para **toda** la página,
> a un punto medio (`wheelMultiplier` 0,6). Los recorridos vuelven a 280vh y 300vh.
> Mediciones de la primera versión: dentro de la escena, una pasada de 12.000 px
> pedidos en 1 s avanzaba unos 914 px, contra 2.800 a 3.100 px fuera de ella.

Alcance (vigente):
1. Al crear Lenis (`useCreateLenis`), `wheelMultiplier: 0.6`: la rueda y el trackpad
   avanzan el 60 % de lo normal en todas las secciones.
2. El teclado, el arrastre de la barra y el toque no cambian (el multiplicador solo
   afecta a la rueda).
3. Sin Lenis (reducir movimiento) no cambia nada.

Criterios de aceptación:
1. Con la rueda, el scroll avanza más despacio que antes, pero sin sentirse trabado
   (HU-EXP-004 CA-28).
2. El teclado y el toque siguen funcionando igual (CP-A11Y-002).
3. Con reducir movimiento no hay smooth scroll ni cambio (CP-A11Y-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-077).


#### BR-078 — Respaldados por los mejores en móvil: tarjeta con la forma de escritorio y revelado con desenfoque

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-075
- Estado: Hecho (2026-10-18, rama `feat/br-078-prueba-social-movil` → master, PR #35; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-29)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-10-18):** en móvil, «Respaldados por los mejores» muestra la tarjeta del
testimonio como un rectángulo redondeado apilado bajo la foto, sin relación con la
versión de escritorio (`SocialProof1.module.css`, `.testimonialCard` con
`clip-path: none` en el bloque móvil), y sin el desenfoque de `BR-075`, que solo
existe con la sección fija. El usuario pidió el desenfoque en la imagen y en el texto
también en móvil, y que la tarjeta se vea con la forma y el solape de escritorio.

Decisiones del usuario (2026-10-18): desenfoque en la foto y en el texto también en
móvil; la tarjeta con la forma de escritorio, solapada con la foto.

Alcance (solo `max-width: 768px`; el escritorio no cambia):
1. La tarjeta conserva su forma de escritorio (el polígono), a la derecha y solapada
   con la parte baja de la foto, que queda por encima, como en escritorio.
2. El subtítulo, la foto y el texto del testimonio se ven borrosos y se enfocan con
   el scroll, cada uno según dónde esté en la pantalla (en móvil no hay sección fija).
   El título queda siempre nítido, igual que en escritorio.
3. Misma técnica que `BR-075`: copias desenfocadas decorativas (`aria-hidden`) y solo
   se cruza la opacidad; el desenfoque es de radio fijo.
4. Con reducir movimiento: todo nítido, sin copias.

Criterios de aceptación:
1. En móvil, la tarjeta tiene la forma de escritorio y se solapa con la foto
   (HU-EXP-004 CA-29).
2. El subtítulo, la foto y el testimonio empiezan borrosos y se enfocan con el scroll;
   el título no se desenfoca.
3. Los lectores de pantalla leen cada texto una sola vez (CP-A11Y-002) y el texto de
   la tarjeta cumple 4,5:1 (CP-A11Y-004).
4. Con reducir movimiento no hay copias desenfocadas (CP-A11Y-003).
5. En escritorio nada cambia.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-078).


#### BR-079 — Hero y CTA1: zoom-in marcado de las fotos con el scroll

- Prioridad: P3 · Esfuerzo: XS · Depende de: BR-061
- Estado: Hecho (2026-10-18, rama `feat/br-079-hero-zoom-in` → master, PR #35; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-30)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`

**Origen (2026-10-18):** el usuario pidió que la foto del Hero tenga un zoom-in con el
scroll, que se note bien. Hoy, en escritorio, la foto solo hace un parallax leve (escala
de 1 a 1,12 con la capa «foreground» compartida) y en móvil nada: su `transform` está
anulado con `!important` (`Hero.module.css`, `.heroImageSEO` del bloque móvil) porque el
desplazamiento vertical del parallax dejaba una franja vacía arriba.

Decisión del usuario (2026-10-18): zoom-in marcado de la foto del Hero con el scroll.
Por defecto (no se eligió): escritorio y móvil, de 1,4 y de 1,5 veces su tamaño
respectivamente, con un punto de apoyo distinto en cada uno (el rostro).

> **Alcance ajustado (2026-10-18, decisión del usuario, un mensaje después):** la
> misma idea para la foto de CTA1 («Reserva tu experiencia premium»), que hoy solo
> hace un parallax leve. Se acerca de 1 a 1,35× (escritorio, dentro de la figura
> blanca que la recorta) o 1,4× (móvil) mientras la sección cruza la pantalla
> (tramo 0,1 a 0,85 de su avance), con el punto de apoyo en el rostro.

Alcance:
1. La foto escala de 1 a 1,4× (escritorio) o 1,5× (móvil) mientras el Hero sale de la
   pantalla (`scrollYProgress` del Hero), sobre `transform` con `MotionValue`, sin
   `setState` por scroll. No se cambia la capa compartida `foreground`.
2. En móvil se quita la anulación del `transform` y el desplazamiento vertical se
   excluye por código: un zoom hacia adentro no deja huecos.
3. El punto de apoyo del zoom queda en el rostro del modelo en cada tamaño.
4. Con reducir movimiento: sin zoom.

Criterios de aceptación:
1. Al bajar, la foto del Hero se acerca de forma clara en escritorio y en móvil
   (HU-EXP-004 CA-30).
2. No quedan huecos ni franjas al hacer zoom; el texto sigue legible
   (CP-A11Y-004).
3. Con reducir movimiento la foto no hace zoom (CP-A11Y-003).
4. TBT y CLS móviles no empeoran frente a `master` con el mismo `.env`
   (CP-PERF-003).
**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-079).


#### BR-084 — Footer: títulos invisibles, marca desde SITE y colores a tokens

- Prioridad: P1 · Esfuerzo: XS · Depende de: BR-080
- Estado: Hecho (2026-12-11, PR #38 → master). Ver el [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — corrección de contraste y de datos sin superficie nueva (hallazgo del handoff móvil del 2026-10-18).
- RF/RNF: `RNF-A11Y-004`, `RNF-DATOS-001`

**Origen (2026-10-18):** `docs/handoff-movil-2026-10-18.md` §3 (Footer).
**Causa:** la regla global de `h1`–`h6` (`src/styles/global.css:25`) pinta los títulos con
`--color-text-primary` (`rgb(23, 23, 23)`) y `Footer.module.css` no define color para
`.title` ni `.columnTitle`: «Barber Royce», «Navegación», «Contacto» y «Síguenos» quedan
casi invisibles sobre el fondo oscuro (WCAG 1.4.3). Además la marca está escrita a mano como
«Barber Royce» (`Footer.tsx:30` y el copyright de `Footer.tsx:126`), cuando es «Royce
Barbería» y sale de `SITE.name`; y `Footer.module.css` tiene colores hex y `rgba` (ADR-002).

Alcance:
1. Los títulos del footer usan un token de texto claro.
2. La marca del título y del copyright sale de `SITE.name`. Esto cambia el texto visible
   de «Barber Royce» a «Royce Barbería»: es la marca oficial, pero se avisa al usuario.
3. Los colores hex y `rgba` de `Footer.module.css` pasan a tokens (con el mismo aspecto).
4. Un test del footer compara el título y el copyright con `SITE.name`.
5. Fuera de alcance (se anota): el `alt` «Barber Royce» del logo de `Navbar.tsx:65`, el
   texto de la descripción del footer (copy del dueño) y las áreas táctiles de los enlaces.

Criterios de aceptación:
1. Los títulos del footer cumplen 4,5:1 contra su fondo en todas las rutas (CP-A11Y-004).
2. El nombre del título y del copyright es `SITE.name` (CP-DATOS-001).
3. Sin hex ni `rgba` literales en `Footer.module.css` (ADR-002).
4. Capturas antes y después iguales salvo los títulos, en 320, 390, 769, 1025 y 1280 px.


#### BR-085 — Navbar móvil: área táctil de 44 px y menú desplazable

- Prioridad: P1 · Esfuerzo: XS · Depende de: BR-080
- Estado: Hecho (2026-12-11, PR #38 → master). Ver el [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — corrección de accesibilidad y de usabilidad sin superficie nueva (hallazgos H2 y H3 del handoff móvil del 2026-10-18).
- RF/RNF: `RNF-A11Y-002`

**Origen (2026-10-18):** `docs/handoff-movil-2026-10-18.md` §3 (Navbar) y §4 (H2, H3), medido en Chrome.
**Causa:** la hamburguesa mide 34 × 19 px y «Agendar Sesión» 35 px de alto (mínimo 44 px,
WCAG 2.5.5); el menú móvil tiene `max-height: 500px` (`Navbar.module.css`, `.mobileMenu.open`)
para 520 px de contenido, así que en apaisado el CTA queda inalcanzable; y con el menú cerrado
sus enlaces siguen enfocables con el teclado.
**Arreglo:** `padding` y `min-height` hasta 44 px sin agrandar el ícono; `max-height` con el
alto de la pantalla y `overflow-y: auto`; `inert` mientras el menú está cerrado.

Alcance:
1. La hamburguesa y el botón de reserva de la barra miden al menos 44 × 44 px en móvil, sin
   cambiar el tamaño del ícono ni la altura de la barra.
2. El menú abierto cabe en la pantalla y se desplaza si el contenido no entra.
3. Con el menú cerrado sus enlaces no reciben foco ni los lee un lector de pantalla.
4. Fuera de alcance: la franja de 769 a 1024 px (H1) espera la decisión del usuario
   (hamburguesa hasta 1024 px o barra compacta, y etiqueta corta de «Ubicación»); el velo del
   menú, el CTA duplicado y «TEAM» (copy) son propuestas.

Criterios de aceptación:
1. Hamburguesa y botón de reserva de ≥ 44 × 44 px a 320 y 390 px (CP-A11Y-002).
2. En apaisado (360 px de alto) se llega a «FAQ» y al CTA desplazando el menú.
3. Con el menú cerrado, Tab no entra en sus enlaces.
4. Capturas antes y después iguales salvo el área táctil, en 320, 390, 769 y 1280 px.


#### BR-086 — Navbar: hamburguesa hasta 1024 px

- Prioridad: P1 · Esfuerzo: XS · Depende de: BR-085
- Estado: Hecho (2026-12-11, rama `fix/br-086-navbar-hamburguesa-1024` → master, PR #38). El corte y la etiqueta cambiaron
  después por decisión del usuario (barra completa desde 1280 px, 2026-11-23; «UBICACIÓN», `BR-005`). Ver el
  [registro](registro-construccion.md#cierre-mobile-first).
- Historia de usuario: no aplica — corrección de maquetación sin superficie nueva (hallazgo H1 del handoff móvil del 2026-10-18).
- RF/RNF: `RNF-COMP-001`

**Origen (2026-10-18):** `docs/handoff-movil-2026-10-18.md` §4 (H1), medido en Chrome: entre 769 y
unos 950 px la barra de escritorio no cabe (el logo queda con ancho 0, «Agendar Sesión» sale de la
pantalla, «UBICACIÓN Y HORARIOS» ocupa tres líneas y la barra crece a unos 110 px, el layout reserva
80); a 1024 px el logo se solapa con «NOSOTROS».

> **Decisión del usuario (2026-10-19):** mantener la hamburguesa hasta 1024 px (opción A), no una
> barra compacta. El corte de la barra completa pasa de 769 a 1025 px (`BREAKPOINTS.LG`, ADR-009).

Alcance:
1. La barra de escritorio (logo en imagen, enlaces y botón con borde) aparece desde 1025 px; de 769 a
   1024 px se ve la de móvil (hamburguesa, marca en texto, botón blanco).
2. `Navbar.tsx` cierra el menú al cruzar 1025 px (`MEDIA.lg`) y no 769.
3. La etiqueta de `/ubicacion` pasa de «UBICACIÓN Y HORARIOS» a «SUCURSALES» (`routes.ts`), en la
   navbar y en el footer, que comparten la etiqueta. Medido: a 1025 px el enlace largo ocupaba tres
   líneas (67 px) y la barra crecía a 113 px.

> **Decisión del usuario (2026-10-19):** la etiqueta corta es «Sucursales». El título de la página y
> su SEO no cambian.

Criterios de aceptación:
1. A 769, 900 y 1024 px la barra no se desborda y mide lo mismo que en móvil.
2. A 1025 y 1280 px la barra de escritorio cabe en una línea (88 px o menos), sin solapes.
3. Con el menú abierto a 1024 px y cruzando a 1025 px, el menú se cierra.
4. El test de cortes pasa (`src/styles/breakpoints.test.ts`).


#### BR-087 — Filtros, búsqueda y fichas con un mismo lenguaje: chaflán, vidrio y brillo

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-067, BR-063
- Estado: Hecho (2026-12-11, commits `fefccc4` y `29c91d3` → master, PR #40; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-EXP-004 (CA-31)
- RF/RNF: `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-PERF-003`

**Origen (2026-10-19):** el usuario pidió fusionar dos estilos que hoy conviven: los filtros de vidrio con
brillo rojo y línea divisoria de Servicios y Ubicación (esquinas redondeadas, `ServicesPage.module.css`,
`LocationPage.module.css`) y el chaflán de Productos y de las fichas (`ProductsPage.module.css`,
`ModalDialog.module.css`), que es plano. Quiere que el buscador de Productos y las fichas del barbero y
del producto también tengan el vidrio y el brillo.

> **Decisión del usuario (2026-10-19):** dirección 2 de la propuesta de `diseno-visual`: un solo estilo
> común, sin tocar los hexágonos del panal.

Alcance:
1. Estilo común en `src/styles/shared/glass.css` (clases `glass-chip`, `glass-field` y `glass-divider`),
   con tokens y `color-mix`, sin hex ni `rgba`: chaflán (`clip-path`), vidrio, brillo interior rojo en el
   activo (`aria-pressed` o `data-state="active"`), foco con anillo interior (el `clip-path` recorta un
   `outline`) y divisoria que se desvanece.
2. Servicios, Ubicación y Productos usan ese estilo en los filtros, las pestañas y el buscador; sus
   módulos conservan solo la maquetación.
3. `ModalDialog` gana un marco exterior con `drop-shadow` (borde que sigue el chaflán y halo rojo) y la
   ficha pasa a un negro algo translúcido; las fichas del barbero y del producto separan su encabezado
   con la divisoria. Sin `backdrop-filter` dentro del marco (un ancestro con `filter` lo anula): el fondo
   ya está desenfocado.
4. Fuera de alcance: los hexágonos del panal, la lógica de filtrado y el texto visible.

Criterios de aceptación:
1. Filtros y buscador de las tres páginas con el mismo chaflán, vidrio y brillo; el activo se distingue
   también sin color (HU-EXP-004 CA-31).
2. Texto de los filtros con contraste ≥ 4,5:1 sobre su fondo (CP-A11Y-004) y foco visible con teclado.
3. Con reducir movimiento no hay transiciones (CP-A11Y-003).
4. Capturas antes y después en 320, 390, 769 y 1280 px de `/servicios`, `/ubicacion`, `/productos` y de
   las dos fichas abiertas; TBT y LCP móviles no empeoran frente a `master` (CP-PERF-003).
5. El test de cortes y los tests de las tres páginas y de las fichas pasan.


#### BR-088 — Cabecera de página unificada: título en Anton y diagonales compactas

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-087
- Estado: Hecho (2026-12-11, commits `58f9abc` y `a1ce8eb` → master, PR #40; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-EXP-004 (CA-32)
- RF/RNF: `RNF-A11Y-004`, `RNF-PERF-003`

**Origen (2026-10-19):** el sitio tiene dos cabeceras para el mismo elemento. Equipo y Productos usan el
título en Anton sobre las diagonales roja y charcoal (`HoneycombPage`, decisión del 2026-10-14); Nosotros,
Servicios, Ubicación, Preguntas frecuentes y Privacidad siguen con la franja `PageHero` (título rosa con
degradado, 60 + 30 px de relleno, dos reflejos rojos). En móvil la franja ocupa cerca de un cuarto de la
pantalla antes del contenido.

> **Decisión del usuario (2026-10-19):** dirección 2: unificar al estilo de Productos y Equipo. Pidió además
> decidir si Servicios, Preguntas frecuentes, Ubicación, Nosotros y Privacidad llevan fondo. Criterio
> adoptado: todas llevan fondo, pero **compacto** (las diagonales cubren solo la cabecera y debajo el fondo
> es liso): un triángulo rojo de pantalla completa pondría texto y tarjetas translúcidas sobre rojo
> (contraste), y con alto fijo no hay CLS.

> **Alcance ajustado (2026-10-19, decisión del usuario, tras ver la cabecera compacta):** la misma
> cabecera con las figuras y el fondo liso debajo para **las siete páginas**, también Equipo y Productos.
> Estas dos pierden las diagonales a pantalla completa (decisión del 2026-10-14, que esta reemplaza).
> `HoneycombPage` pasa a usar `PageHero`, la variante `band` y su alto de pantalla desaparecen, y el
> buscador y los filtros de Productos llevan la divisoria de `glass-divider` (BR-087).

Alcance:
1. `PageBackdrop` (componente nuevo): los dos triángulos y el filo de luz que estaban dentro de
   `HoneycombPage`.
2. `PageHero` se rehace con `PageBackdrop` acotado a la cabecera, el título en Anton blanco y el subtítulo
   como el de `HoneycombPage`; mismo contrato (`title`, `subtitle`, `animated`) y un solo `<h1>`. Menos
   alto en móvil.
3. `HoneycombPage` usa esa cabecera y un fondo liso; sin `band`.
4. Productos: divisoria bajo el buscador y los filtros.
5. Sin cambios en el texto visible, los `<h1>` ni la lógica de las páginas.

Criterios de aceptación:
1. Las siete páginas muestran la cabecera nueva (capturas antes y después en 390 y 1280 px, también de
   las fichas de Equipo y Productos) (HU-EXP-004 CA-32).
2. En móvil la cabecera mide menos que la anterior y el contenido empieza antes.
3. El texto de la cabecera cumple 4,5:1 sobre las diagonales y `contrast.e2e.test.ts` pasa en todas las
   rutas (CP-A11Y-004).
4. Cada página tiene un solo `<h1>`; con reducir movimiento no hay entrada animada (CP-A11Y-003).
5. CLS móvil no empeora frente a `master` (CP-PERF-003).


#### BR-089 — Productos: encendido en ola, parallax interior, contador y botón de volver arriba

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-068, BR-088
- Estado: Propuesta
- Historia de usuario: HU-EXP-004 (CA-33)
- RF/RNF: `RNF-A11Y-003`, `RNF-A11Y-005`, `RNF-PERF-003`

**Origen (2026-10-19):** el usuario quiere aprovechar el scroll infinito de Productos (`BR-068`) para micro
interacciones y deleite, con parallax u otra idea creativa, y echa en falta un botón de volver arriba.
Hoy los hexágonos nuevos entran con un `scaleIn` genérico (`Honeycomb.tsx`), no hay indicación de cuántos
productos se llevan ni de cuándo termina la lista, y solo existe `ScrollToTop`, que reinicia el scroll al
cambiar de ruta.

> **Decisión del usuario (2026-10-19):** dirección 2 de la propuesta de `diseno-visual`. Por defecto (no se
> eligió): el botón es una pieza reutilizable y se monta solo en Productos.
>
> **Alcance ajustado (2026-10-19, decisión del usuario):** el botón también va en la portada; en las demás
> páginas no le interesa.

Alcance:
1. **Encendido en ola:** los hexágonos de cada lote nuevo (no los de la carga inicial) encienden su marco
   en blanco con un halo rojo una sola vez, escalonados, y vuelven al reposo. CSS, sin `setState` por scroll.
2. **Parallax interior:** en escritorio, la foto de cada hexágono se desplaza ±14 % (era ±6 %, casi imperceptible
   según el usuario, 2026-10-19; se ajusta con `PARALLAX_RANGE` en `Honeycomb.tsx`) dentro de su forma según
   su posición en pantalla (`useScroll` con `target` y `useTransform`); el hexágono no se mueve. Opt-in para
   que Equipo no cambie.
3. **Contador y final:** «Ves 12 de 24» con una barra de progreso fina bajo el panal y una marca al llegar
   al final de la lista. El aviso para lectores de pantalla (`aria-live`) no se duplica.
4. **Botón de volver arriba** (`BackToTop`, `src/components/common/`): hexágono de 3,5 rem con un anillo
   que se llena con el avance de la página; aparece pasada una pantalla; sube con Lenis (o `scrollTo` sin
   Lenis); devuelve el foco al contenido principal. Se monta en Productos.
5. Con reducir movimiento: sin ola, sin parallax y el botón sube de golpe.
6. Fuera de alcance: montar el botón en otras páginas; cambiar el tamaño del lote.

Criterios de aceptación:
1. Al llegar un lote, sus hexágonos se encienden en ola y quedan en reposo; los primeros no se animan
   (HU-EXP-004 CA-33).
2. Ningún destello supera 3 por segundo en un área grande y el halo no es una pulsación repetida
   (CP-A11Y-005).
3. Con reducir movimiento no hay ola ni parallax (CP-A11Y-003).
4. El botón mide ≥ 44 px, se alcanza con teclado, tiene nombre accesible y no tapa el aviso de privacidad.
5. TBT, CLS y LCP móviles de `/productos` no empeoran frente a la línea base, mediana de 3 (CP-PERF-003).
6. `contrast.e2e.test.ts`, lint, tipos y tests en verde.
7. **A confirmar por el usuario en el navegador:** la ola, el parallax y el anillo solo se ven en movimiento.


#### BR-090 — Productos de prueba: 50 filas con fotos de stock que cargan

- Prioridad: P3 · Esfuerzo: XS · Depende de: —
- Estado: Hecho (2026-12-11, rama `chore/br-090-productos-prueba-con-fotos` → master, PR #40). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: no aplica — contenido de prueba para el catálogo (el contenido real lo pone el dueño en la hoja).
- RF/RNF: `RF-INFO-002`

**Origen (2026-10-19):** 4 de las 6 fotos de producto del respaldo daban 404 en Unsplash (`BR-008`) y la hoja
de prueba repetía «Kit Completo» (precios 76 a 100) sin foto para probar el scroll infinito (`BR-068`).
El usuario pidió 50 productos, todos con imagen.

> **Decisión del usuario (2026-10-19):** usar fotos de stock de Unsplash de forma **temporal**, hasta tener las
> fotos propias de `BR-008`, que sigue bloqueada. Esto no cierra `BR-008`: sigue habiendo peticiones a
> `images.unsplash.com`.

Alcance:
1. `docs/contenido/productos.csv`: 50 filas (15 Styling, 15 Barba, 10 Cuidado, 10 Kits) con ids únicos y 17
   fotos distintas, cada una comprobada con respuesta 200 y vista una por una.
2. `src/content/snapshot/products.ts` (respaldo): las fotos de los 6 productos originales pasan a las nuevas
   (las filas 1 a 6 del CSV). El respaldo sigue con 6 productos: no lleva datos de prueba.
3. `src/test/contentWiring.test.tsx`: la plantilla de productos ya no tiene que ser idéntica al respaldo
   (BR-048). Debe empezar con exactamente las filas del respaldo y puede sumar más, y las 50 filas pasan el esquema.
4. Para la hoja: importar `productos.csv` en la pestaña `productos` (ver `docs/contenido-hoja.md`). El `gid` no
   cambia, así que las variables `CONTENT_SHEET_ID` y `CONTENT_SHEET_GIDS` tampoco.

> **Decisión del usuario (2026-10-19):** la regla de `BR-048` que exigía que cada plantilla fuera idéntica al
> respaldo le parece absurda para productos; se relaja solo ahí. Las demás pestañas la conservan.

Criterios de aceptación:
1. Los 50 productos se leen sin errores con el lector del sitio (`src/content/schemas.ts`).
2. Ninguno de los 50 hexágonos de `/productos` queda sin foto.
3. Las fotos muestran marcas reales (Bombay Shaving Company, L'Oréal, Kiehl's, Nivea…): es contenido de prueba y
   se reemplaza por fotos propias antes de publicar el catálogo real.


#### BR-091 — Hero y CTA1: figuras de fondo en SVG con geometría fija

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-055, BR-058
- Estado: Hecho (2026-10-22, rama `feat/br-091-figuras-svg-geometria-fija` → master, PR #41; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-34)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`

**Origen (2026-10-21):** en la auditoría de SVG de la landing (2026-10-19) y en las capturas del usuario a
1024×1117 y 1440×1289, las figuras de fondo del Hero y de CTA1 cambian de forma según la proporción de la
pantalla. La causa es que son `clip-path: polygon()` con porcentajes sobre cajas en `vw` × `vh`: cada punto se
estira por separado en cada eje. Así se deforman:
- Los 6 triángulos del Hero (`Hero.module.css`, `.leftTriangle*` y `.rightTriangle*`).
- Los hexágonos irregulares de CTA1 (`.textHexagon*`, de 40vw × 80vh).
- El pentágono translúcido (`.imageHexagonBackground`).
- La figura blanca que recorta la foto (`.imageHexagon`, de 50vw × 100vh).

Al usuario le gusta que los hexágonos sean irregulares, pero la irregularidad tiene que ser la diseñada, no la
que deja cada pantalla.

Medición en un build local (2026-10-21): la relación ancho/alto de las figuras de CTA1 cambia con la ventana.
- `.textHexagon` mide 0,89 a 1920×1080, 1366×768 y 1280×720; 0,80 a 1440×900; 0,56 a 1440×1289; y 0,46 a
  1024×1117 y 772×839, el doble de alto que lo diseñado.
- Las demás figuras siguen el mismo patrón. `.imageHexagonForeground` hereda la deformación por ir en % de
  `.imageHexagon`.
- Las barras de luz no se deforman: ya son un SVG dimensionado solo por el ancho.

Hay dos efectos secundarios:
- Con la figura más alta que ancha, la foto (`.ctaImage`, anclada abajo) queda con mucho blanco encima.
- El hexágono rojo mide 40vw y `.textContent` hasta 420 px más su relleno, así que bajo ~1100 px de ancho el
  texto se sale del hexágono.

> **Decisión del usuario (2026-10-21):** la forma de referencia es la que se ve a **1920×1080** (relación 0,89
> en CTA1). Prioridad P3.

**Causa:** los porcentajes de `polygon()` se resuelven contra el ancho para la x y contra el alto para la y. Si
la caja va en `vw` × `vh`, el ángulo de cada lado depende de la proporción de la ventana. El filo de luz de la
diagonal del Hero tiene el mismo problema: es un degradado `to bottom right` que solo cae en la diagonal mientras
la caja conserve su proporción.

Alcance:
1. Cada figura decorativa de estas dos secciones se dibuja como `<svg>` en línea, con un `viewBox` y puntos fijos.
   La sección recorta lo que sobra, así que la figura nunca se estira: los ángulos y la irregularidad de los
   hexágonos son iguales en cualquier proporción.
2. Una figura de referencia por forma: los puntos actuales tal como se ven a 1920×1080. Cada figura se dimensiona
   con una sola medida (ancho) y una relación fija (`viewBox` con `preserveAspectRatio`, alto automático), nunca
   con `vw` y `vh` por separado. Si hace falta, se limita para que no se pase en ventanas bajas, por ejemplo con
   `min(vw, vh * k)`.
3. El texto de CTA1 queda dentro del hexágono rojo en todo el rango de escritorio: el bloque escala con la misma
   unidad que la figura, o la figura se dimensiona a partir del bloque.
4. Se conservan las capas de parallax del Hero (fondo, media y rápida) y las de CTA1 (lenta, media y rápida). Las
   figuras que comparten capa van en un mismo `<svg>` animado con `MotionValue`; no se anima nada dentro del SVG
   en cada fotograma.
5. El filo de luz de la diagonal del Hero pasa a ser un trazo real (`<line>` o `<path>` con
   `vector-effect: non-scaling-stroke`), nítido a cualquier tamaño.
6. La figura blanca de CTA1 que recorta la foto mantiene un ángulo fijo en su punta. Puede seguir siendo un
   `clip-path` si todos sus puntos se expresan en una sola unidad, por ejemplo en `vh`. Se conservan el zoom de
   la foto (`BR-079`), su entrada con `fadeInRight` y las barras de luz tal como están.
7. Colores con tokens (`fill` y `stroke` desde CSS, sin literales en el SVG) y `aria-hidden="true"` en cada SVG
   decorativo (skill `svg-workflow`).
8. Móvil sin cambios: estas figuras siguen existiendo solo desde 769 px.
9. Fuera de alcance:
   - Los hexágonos de SocialProof1 y SocialProof2.
   - Los defectos de rotación y de efectos que el `clip-path` recorta en SocialProof1 (vistos en la misma
     auditoría).
   - Animaciones nuevas (trazos que se dibujan, cambios de forma). Se deciden después con `diseno-visual`.

Criterios de aceptación:
1. A 1920×1080, 1440×900, 1440×1289, 1366×768, 1280×720, 1024×1117, 1024×768, 900×1100 y 772×839, cada figura
   conserva su relación ancho/alto (medida con `getBoundingClientRect` sin rotación, con una tolerancia de ±2 %) y
   sus ángulos; solo cambia cuánto recorta el borde de la sección (HU-EXP-004 CA-34).
2. En esas medidas, el texto de CTA1 no se sale del hexágono rojo (lo mide `fixedShapes.e2e.test.ts`).

> **Alcance ajustado (2026-10-21, decisión del usuario):** sale del ticket la franja blanca sobre la foto de CTA1 en
> ventanas altas. No la causa la forma: la figura llena el alto y la foto se dimensiona por el ancho. El encuadre de
> la foto queda para la nueva auditoría o para `diseno-visual`.
3. El filo de luz del Hero sigue la diagonal del triángulo en esas medidas y se ve de 1 px nítido.
4. El parallax del Hero y de CTA1 se ve igual que antes al bajar, y con reducir movimiento no hay parallax
   (CP-A11Y-003).
5. Ninguna figura del Hero ni de CTA1 queda con un `clip-path` de porcentajes sobre una caja en `vw` × `vh` (lo
   comprueba un test sobre los CSS Modules).
6. TBT, CLS y LCP móviles y de escritorio de `/` no empeoran frente a la línea base medida antes del cambio,
   mediana de 3 (CP-PERF-003).
7. Lint, tipos, tests, `breakpoints.test.ts` y `contrast.e2e.test.ts` en verde.
8. **A confirmar por el usuario en el navegador:** la irregularidad de los hexágonos es la que eligió.


#### BR-092 — SocialProof1 y 2: hexágonos de fondo en SVG por capa, con borde y rotación reales

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-091
- Estado: Hecho (2026-10-22, rama `feat/br-092-hexagonos-svg-socialproof` → master, PR #41; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-35)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`

**Origen (2026-10-21):** auditoría de SVG de la landing (2026-10-19). SocialProof1 tiene 14 hexágonos y
SocialProof2 tiene 11, cada uno en su propio `motion.div` con `clip-path`. Varios no se ven como fueron
diseñados.

> **Decisión del usuario (2026-10-21):** resolver primero los hallazgos importantes (`BR-091` y este ticket) y
> después repetir la auditoría. Los colores literales de Reviews y los íconos duplicados de lucide se deciden
> tras esa nueva auditoría.

**Causa:**
1. **Se pierde la rotación.** En `SocialProof1.module.css`, `.hexagonBackground*`, `.hexagonForeground*` y
   `.hexagonSmall*` se rotan con `transform: rotate(…)`. Framer escribe el `transform` en línea (`y`, `scale`, `x`)
   y lo pisa (`SocialProof1.tsx:100-170`). En SocialProof2 no pasa porque se usa la propiedad `rotate:`.
2. **Efectos que se pagan y no se ven.** El `clip-path` recorta todo el `box-shadow` (el brillo de
   `.hexagonMiddle*` y `.hexagonForeground*`) y el `border` de los cuatro lados diagonales. Además, los 4
   `.hexagonBackground*` llevan `backdrop-filter: blur(2px)` sobre un fondo casi liso.
3. **Una transición que pelea con framer.** `transition: transform 0.1s` en `.hexagonForeground*` (SP1) y en
   `.hexagonFast1` (SP2): framer actualiza el `transform` en cada fotograma y la transición lo persigue con
   retraso.
4. **Un hexágono muy grande en móvil.** `.hexagon` de SocialProof2 mide 1000 × 1000 px y también se ve en
   móvil. Hay que medir su costo (capas y memoria en DevTools) antes de decidir.

**Arreglo:**
1. Hexágonos como `<svg>` en línea con `viewBox` fijo:
   - Un `<svg>` por capa de parallax cuando todos sus hexágonos comparten movimiento.
   - Un elemento aparte para los que tienen animación propia (opacidad según la dirección, escala según la
     velocidad, desplazamiento en x según la dirección).
   - Rotación de cada hexágono en el `transform` de su `<polygon>` (fija, no animada).
2. El borde y el brillo son un `stroke` real en los seis lados (el brillo como un segundo trazo ancho y
   translúcido, sin `filter` animado). Sin `backdrop-filter`.
3. Se quita la `transition: transform` de los elementos que mueve framer.
4. El hexágono grande de SP2: se mide antes y después y, si pesa, se dibuja solo la parte visible o se reduce en
   móvil.
5. Colores con tokens, `aria-hidden="true"` y la misma visibilidad por cortes que hoy (ADR-009).
6. Fuera de alcance: las animaciones nuevas (se deciden con `diseno-visual`), Reviews y los íconos.

Criterios de aceptación:
1. Cada hexágono de SocialProof1 muestra la rotación de su diseño y un borde continuo en sus seis lados
   (HU-EXP-004 CA-35).
2. Ningún hexágono de SP1 ni de SP2 lleva `backdrop-filter`, `box-shadow` recortado por `clip-path` ni
   `transition: transform` junto con un `transform` de framer (lo comprueba un test sobre los CSS Modules).
3. El costo de pintado y de composición al recorrer SP1 y SP2 (trace con la CPU frenada 4×, mediana de 3) no sube
   frente a la línea base.

> **Alcance ajustado (2026-10-21, decisión del usuario):** se mantiene un elemento por hexágono, sin agrupar por
> capa. El parallax desplaza cada hexágono un porcentaje de su propio alto, y la escala y el giro son sobre su propio
> centro: un grupo del tamaño de la sección cambiaría el movimiento. El antiguo criterio 3 (bajar de 25 elementos
> animados) pasa a ser el costo medido. Línea base (2026-10-21, trace al recorrer cada sección, mediana de 3):
> - SP2 en móvil @3: Paint 49 ms, Raster 73 ms, estilos 320 ms, composición 440 ms.
> - SP1 a 1440: Paint 82 ms, Raster 10 ms, estilos 268 ms, composición 290 ms.
> - SP2 a 1440: Paint 102 ms, Raster 92 ms, estilos 334 ms, composición 509 ms.
>
> El hexágono de 1000 px de SP2 no tiene capa propia en móvil: se repinta con la página al moverse.
>
> **Decisión del usuario (2026-10-21):** el brillo de los hexágonos medios y de frente de SP1 (un segundo trazo ancho
> y translúcido, sin difuminar) queda como está.
>
> **Medición tras el cambio (2026-10-21):** builds alternados, mediana de 3, ms. El total baja en las tres
> secciones, sobre todo por el recálculo de estilos, pero la composición sube en dos de ellas:
> - SP2 en móvil: total 942 → 905; composición 455 → 508.
> - SP1 a 1440: total 696 → 678; composición 311 → 393.
> - SP2 a 1440: total 1436 → 1049; composición 676 → 573.
>
> **Decisión del usuario (2026-10-22), al cerrar:** el criterio 3 se mide sobre el costo **total**. Cumple: el total
> baja en las tres secciones (−4 %, −3 % y −27 %). La composición, por separado, sube +26 % en SP1 y +12 % en SP2
> móvil, el costo del brillo que el usuario aprobó, y baja −15 % en SP2 a 1440. Si algún día pesa, se quita el
> polígono del brillo (`.glow`).
4. Con reducir movimiento no hay parallax (CP-A11Y-003).
5. TBT, CLS y LCP móviles de `/` no empeoran frente a la línea base, mediana de 3 (CP-PERF-003). Se anota el
   costo del hexágono grande de SP2 antes y después.
6. Lint, tipos, tests y `breakpoints.test.ts` en verde.
7. **A confirmar por el usuario en el navegador:** el aspecto de los hexágonos con borde y brillo.


#### BR-093 — Hero y CTA1: fotos centradas en el rostro y alto de sección acotado

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-091
- Estado: Hecho (2026-10-22, rama `feat/br-091-figuras-svg-geometria-fija` → master, PR #41; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-36)
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`

**Origen (2026-10-21):** al revisar `BR-091`, el usuario pide que las fotos del Hero y de CTA1 queden centradas en
todas las resoluciones. En escritorio, las dos secciones miden `height: 100vh`, pero sus fotos se dimensionan por el
ancho (`width: 50%` o `112%`, alto automático). Por eso:
- La foto del Hero queda pegada arriba con charcoal debajo en ventanas altas (1440×1289) y se le corta el cuello en
  ventanas bajas (1280×720).
- La de CTA1 queda pegada abajo, con una franja blanca encima en ventanas altas (la que se sacó de `BR-091`), y el
  borde derecho le corta la nuca.

> **Decisión del usuario (2026-10-21):**
> - «Centrada» significa que cada foto llena su zona (la mitad derecha del Hero, la figura blanca de CTA1) con el
>   rostro al centro: sin franjas vacías y recortando solo los bordes, nunca la cara.
> - Solo escritorio (desde 769 px): no se tocan el encuadre del Hero móvil (ajustado a mano el 2026-10-17) ni el
>   corte de CTA1 móvil del Figma.
> - Ticket propio.
> - Se acota también el alto de las dos secciones en escritorio.

**Causa:** el alto de la sección sale del alto de la ventana y el de la foto, del ancho. Cuando cambia la proporción
de la ventana, ya no se corresponden.

Alcance:
1. En escritorio, cada foto llena su zona con `object-fit: cover` y un punto de enfoque en el rostro
   (`object-position`), definido como constante junto a la del zoom (`heroZoom.ts`, `ctaZoom.ts`).
2. En escritorio, el Hero y CTA1 miden `min(100svh, 75vw)`:
   - En ventanas de 16:9, 16:10 y 4:3 llenan la pantalla, como hoy.
   - En ventanas más altas que 4:3 dejan de crecer y conservan la composición.
   - El tope (75vw, proporción 4:3) se ajusta a ojo con una variable.
3. Se conservan el zoom con el scroll (`BR-079`), el parallax, la entrada de la foto, el recorte de la figura blanca
   y las figuras de `BR-091`.
4. Móvil sin cambios.

Criterios de aceptación:
1. A 1920×1080, 1440×900, 1440×1289, 1366×768, 1280×720, 1024×1117, 1024×768, 900×1100 y 772×839, cada foto llena su
   zona sin franjas vacías y el rostro queda completo y cerca del centro de la zona (HU-EXP-004 CA-36).
2. En ventanas de 16:9, 16:10 y 4:3 las secciones siguen midiendo el alto de la ventana; en las más altas miden 75vw.
3. Con reducir movimiento no hay zoom ni parallax (CP-A11Y-003).
4. LCP, CLS y TBT móviles y de escritorio de `/` no empeoran frente a la línea base de `BR-091`, mediana de 3
   (CP-PERF-003). La foto del Hero sigue siendo el LCP con `fetchpriority="high"`.
5. Lint, tipos, tests y `breakpoints.test.ts` en verde.
6. **A confirmar por el usuario en el navegador:** el encuadre del rostro en cada foto.


#### BR-094 — Benefits: cuñas rojas con ángulo fijo

- Prioridad: P3 · Esfuerzo: XS · Depende de: BR-071
- Estado: Hecho (2026-10-22, rama `feat/br-094-cunas-angulo-fijo` → master, PR #42; verificado por el usuario en producción)
- Historia de usuario: HU-EXP-004 (CA-37)
- RF/RNF: `RNF-PERF-003`

**Origen (2026-10-21):** segunda auditoría de SVG de la landing, sobre `master` y después de `BR-091` a `BR-093`.
Las dos cuñas rojas de Benefits (`BR-071`, `Benefits.module.css`, `.imageBackground::before` y `::after`) solo
existen en móvil (desde 769 px no hay cuñas), y se deforman con el ancho de la ventana. Medido con la caja real del
fondo:

| Ventana | Cuña superior | Cuña inferior |
|---|---|---|
| 320×640 | 28,3° | 25,8° |
| 360×780, 390×844 y 430×932 | 30,2° | 27,6° |
| 600×960 | 23,3° | 21,1° |
| 768×1024 | 19,7° | 17,8° |

> **Corrección (2026-10-22):** la primera versión de esta ficha medía también ventanas de escritorio (13,5° a 28,6°),
> donde las cuñas no se pintan. Esas filas no correspondían y se quitaron.

La franja diagonal (`.band`, solo en escritorio) también cambia, de 0,9° a 2,4° respecto de la vertical, pero no
se nota.

**Causa:** el mismo problema de `BR-091`. Las cuñas son `clip-path` sobre una caja de `100% × 24%` y `65% × 14%`
de la sección, y el ancho y el alto de esa caja cambian por separado.

> **Decisión del usuario (2026-10-22):** el ángulo de referencia es el del móvil, donde se diseñaron y ajustaron
> a ojo (`BR-071`): ~30° la superior y ~28° la inferior. P3.

**Arreglo:** cada cuña fija su proporción con `aspect-ratio` y se dimensiona solo por el ancho. Así el ángulo queda
fijo y el borde de la sección recorta lo que sobra. No hace falta SVG: es un triángulo plano, sin trazo ni degradado.

Alcance:
1. La cuña superior y la inferior con el ángulo de referencia en todo el rango móvil (hasta 768 px).
2. Se conservan el color, la posición en las esquinas y las variables para ajustarlas a ojo.
3. La franja diagonal no cambia.

Criterios de aceptación:
1. En las ventanas de la tabla, el ángulo de cada cuña no varía más de 1° (HU-EXP-004 CA-37); se mide con la caja real.
2. Ningún `clip-path` de Benefits queda en porcentajes sobre una caja sin proporción fija, salvo la franja (lo
   comprueba un test sobre el CSS Module).
3. Lint, tipos, tests y `breakpoints.test.ts` en verde.
4. **A confirmar por el usuario en el navegador:** el ángulo de las cuñas.


#### BR-096 — Filos que se encienden: el borde de cada figura se dibuja

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-091, BR-092
- Estado: Hecho (2026-12-11, commits `a973c1c` y `24ca7a5` → master, PR #44; verificado en producción el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-EXP-004 (CA-38)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-10-22):** `diseno-visual` sobre la portada, ahora que las figuras de fondo son SVG (`BR-091` y `BR-092`).
Diagnóstico: hay deleite en el centro de la página (corte láser de SP1, íconos que se dibujan en Benefits, barras de
luz de CTA1) y casi nada al principio ni al final. Después del loader, el Hero es una pieza estática; los hexágonos de
CTA1, la forma más memorable de la marca, solo hacen parallax; y los polígonos de Features y Reviews están al 5–8 % de
opacidad y casi no se ven.

> **Decisión del usuario (2026-10-22):** dirección A de la propuesta («filos que se encienden»), hecha junto con
> `BR-097`; el usuario revisa todo después. Mide al final.
>
> **Por defecto (no se eligió; el usuario estaba ausente):**
> - Solo escritorio: en móvil estas figuras no existen o ya aparecen dibujadas, para no sumar JavaScript donde el TBT
>   tiene 8 ms de margen.
> - Con reducir movimiento, todo aparece ya dibujado.
> - Los trazos se dibujan una vez y quedan; no hay nada que parpadee.

**Hallazgo técnico:** `pathLength` no se lleva con `vector-effect: non-scaling-stroke`. Comprobado en Chrome: con NSS
el trazo sale siempre completo, sin importar el `stroke-dashoffset`. Por eso este ticket quita NSS del filo del Hero
(`BR-091`) y de los bordes de SP1 (`BR-092`), y fija el grosor en unidades del `viewBox`: el trazo ya no mide 1 px
exactos, sino entre 1 y 2 px según el ancho de la figura.

Alcance:
1. **Hero:** el filo de luz de la diagonal de los dos triángulos principales se traza una vez, de arriba hacia abajo,
   cuando sale el neón del loader.
2. **CTA1:** el contorno de los tres hexágonos del texto se dibuja al entrar la sección (el mismo disparador de la
   foto), con un leve desfase entre ellos. Quedan con su trazo fino ya dibujado.
3. **SocialProof1:** el borde de los 14 hexágonos se dibuja con el recorrido del láser (`sceneTimeline.ts`), y en las
   ventanas bajas, sin la sección fija, con el avance de la sección. Es scrub: al subir, se borra.
4. **Features y Reviews:** sus dos polígonos decorativos pasan de `::before`/`::after` casi invisibles a SVG con un
   trazo que se dibuja al entrar la sección.
5. La variante `edgeDraw` vive en `animations.config.ts`; solo anima `pathLength` (nunca `opacity`, que ocultaría el
   relleno de las figuras).
6. Fuera de alcance: móvil, SocialProof2 (su galería aún no tiene fotos), el brillo de SP1 y cualquier movimiento de
   las figuras (`BR-097`).

Criterios de aceptación:
1. Con la página cargada, el filo del Hero está dibujado de punta a punta; la secuencia de dibujo se ve en una
   grabación o captura intermedia (HU-EXP-004 CA-38).
2. A 1440 px, el contorno de los tres hexágonos de CTA1 pasa de 0 a 1 al entrar la sección y queda; los de SP1, con el
   avance del láser, y los de Features y Reviews al entrar.
3. Con reducir movimiento, todo se ve ya dibujado y sin animaciones (CP-A11Y-003).
4. Ningún trazo parpadea más de 3 veces por segundo: son trazos que avanzan una vez (CP-A11Y-005).
5. Ningún `vector-effect: non-scaling-stroke` queda en una figura que se dibuja (lo comprueba un test).
6. TBT, CLS y LCP móviles y de escritorio de `/` frente a la línea base de master (2026-10-22), mediana de 3
   (CP-PERF-003).
7. Lint, tipos, tests y `breakpoints.test.ts` en verde.
8. **A confirmar por el usuario en el navegador:** que el dibujo se vea bien en movimiento.

**Verificación local (2026-10-22, hecha mientras el usuario estaba ausente; falta su revisión):**
- Chrome real: el filo del Hero pasa de 0 a 1 entre ~1,2 y ~2,9 s (arranca al salir el neón); los contornos de CTA1, de
  Features y de Reviews terminan en 1 a los 772, 1024 y 1440 px; el borde de SP1 va 0 → 0,27 → 0,60 → 1 en los puntos
  2, 12, 22 y 40 % del recorrido (la fórmula da lo mismo). Con reducir movimiento, todo aparece sin trazo animado. A
  390 px no hay trazos animados y no hay desborde horizontal.
- Lint, tipos y 927 pruebas en verde (incluidos los e2e).
- **Medición** (builds alternados contra master, mediana): escritorio, LCP 1,81 → 1,85 s y TBT 10 → 13 ms; móvil,
  LCP 6,50 → 6,56 s, CLS 0 y **TBT 237 → 266 ms (5 corridas; rangos 223–282 y 247–302)**. El JavaScript comprimido
  crece solo 716 bytes (0,3 %), así que no es peso de código. Primero era +39 ms con las animaciones montadas también
  en móvil; se corrigió animando los bordes solo donde las figuras se ven (769 px, y 1025 en SP1). **Queda +29 ms
  dentro del ruido de esta máquina (la propia base varía 60 ms entre corridas), pero sin demostrar que sea cero.** El
  TBT móvil absoluto está sobre 200 ms en las dos versiones porque la máquina estaba cargada (producción: 192 ms).
  Hay que repetir contra el preview de Vercel (CP-PERF-003).


#### BR-097 — CTA1: los hexágonos se ensamblan con el scroll

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-096
- Estado: Hecho (2026-12-11, rama `feat/br-097-cta1-ensamble` → master, PR #44; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-EXP-004 (CA-39)
- RF/RNF: `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-10-22):** misma sesión de `diseno-visual` que `BR-096`. Los tres hexágonos irregulares de CTA1 son la
forma más memorable de la marca (los que al usuario le gustan irregulares) y hoy solo se desplazan con el parallax.

> **Decisión del usuario (2026-10-22):** dirección B, solo en CTA1, junto con `BR-096`.
>
> **Por defecto (no se eligió):** el ensamble es scrub (reversible, ligado al avance de la sección) y no una entrada
> de una sola vez; los hexágonos conservan su forma irregular y su rotación de diseño, solo llegan desfasados.

Alcance:
1. Los tres hexágonos del texto llegan desfasados y rotados, y encajan en su sitio a medida que la sección entra en
   pantalla (de 0 a 1 en la primera mitad del recorrido). Al terminar, quedan exactamente donde están hoy.
2. Las barras de luz bajan unos píxeles y se asientan junto al hexágono rojo al mismo tiempo.
3. Solo `transform`, con `MotionValue`; el desfase va en un contenedor interior, para no pisar el parallax de capa.
4. Con reducir movimiento, y en móvil (donde estas figuras no existen), no hay ensamble.
5. Fuera de alcance: los triángulos del Hero y las cuñas de Benefits.

Criterios de aceptación:
1. Con la sección alineada con la ventana, los tres hexágonos están en su posición de reposo, que es la de `BR-091`
   (HU-EXP-004 CA-39).
2. Antes de entrar la sección, los hexágonos están desfasados y rotados; el ensamble avanza y retrocede con el scroll.
3. Con reducir movimiento no hay ensamble (CP-A11Y-003), y no hay destellos (CP-A11Y-005).
4. El e2e `fixedShapes.e2e.test.ts` sigue en verde: ninguna figura se estira y el texto queda dentro del hexágono rojo.
5. TBT, CLS y LCP móviles y de escritorio frente a la línea base (CP-PERF-003).
6. Lint, tipos, tests y `breakpoints.test.ts` en verde.
7. **A confirmar por el usuario en el navegador:** que el ensamble se vea bien en movimiento.

**Verificación local (2026-10-22, hecha mientras el usuario estaba ausente; falta su revisión):**
- Chrome real a 1440×900: el desfase de los tres hexágonos baja de (−83, −65), (74, −102) y (130, 90) px al 8 % del
  recorrido a nada desde el 46 %, y las barras de luz de −37 px a 0. Con reducir movimiento y a 390 px no se monta
  ningún contenedor de ensamble; a 772 y 1024 px, sí (los tres).
- El e2e `fixedShapes.e2e.test.ts` sigue en verde en las 9 ventanas: ninguna figura se estira y el texto queda dentro del
  hexágono rojo. Lint, tipos y 927 pruebas en verde.
- Medición: ver `BR-096` (se midió junto, con el resultado de las dos).
- Distancias y giros (`CTA_ASSEMBLE` en `ctaAssemble.ts`) puestos a ojo; se ajustan en un solo lugar.

#### BR-098 — Footer: lenguaje de la marca y franja de cierre con llamado a agendar

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-084, BR-087, BR-088
- Estado: En curso (rama `feat/br-098-footer-con-cierre`; hecho en local; falta verificar en el preview y que el dueño confirme el titular)
- Historia de usuario: HU-EXP-004 (CA-40)
- RF/RNF: `RNF-A11Y-004`, `RNF-A11Y-003`, `RNF-DATOS-001`, `RNF-PERF-003`

**Origen (2026-10-26):** auditoría de diseño del footer con la skill `diseno-visual` (capturas a 1440, 1025, 769, 390
y 320 px). Hallazgos:
- Es el único bloque del sitio sin el lenguaje de la marca: cuatro columnas iguales de texto gris sobre un degradado
  casi negro, sin diagonales, chaflán ni la divisoria roja (`Footer.module.css`).
- La marca es un `<h3>` de 28 px en Montserrat (el resto de la marca va en Anton) y el logo trae su fondo negro: a
  1440 px se ve el recuadro alrededor de «RR».
- No invita a nada: es el último lugar de cada página y no ofrece agendar.
- Las redes son cuadrados de 12 px de radio, anteriores al chaflán y el vidrio de `BR-087`.
- Móvil: mide 1133 px a 390 px y 1157 px a 320 px; los 8 enlaces de navegación van en una columna y miden 24 px de
  alto (mínimo táctil: 44 px). A 769 px la rejilla 2×2 deja un hueco bajo la marca.

> **Decisión del usuario (2026-10-26):** dirección 2 de la propuesta de `diseno-visual`: el lenguaje del sitio en
> el footer más una franja de cierre con el llamado a agendar. **La franja no aparece en la portada** (que ya
> termina con `CTA2`), decisión confirmada por el usuario el mismo día.

Alcance:
1. **Divisoria roja** (`glass-divider`, `BR-087`) como borde superior del footer, en lugar del filo gris.
2. **Marca** en Anton (`--font-family-display`), con el nombre desde `SITE` (`RNF-DATOS-001`), y el logo sin su
   recuadro negro. Si para eso hace falta una versión del logo con fondo transparente, se pide al usuario.
3. **Títulos de columna** con un filo rojo corto debajo, como los de la ficha de sucursal.
4. **Redes** con el chaflán, el vidrio y el brillo de `glass-chip`.
5. **Franja de cierre** encima de las columnas: las diagonales compactas de las cabeceras (`PageBackdrop`,
   `BR-088`), un titular en Anton y el botón «Agendar Sesión». El enlace sale de `business.booking.url`, con
   `target="_blank"`, `rel="noopener noreferrer"` y `trackReserve("footer")`. Se monta en todas las rutas salvo la
   portada (`/`). Sin animación nueva.
6. **Móvil y tablet:** navegación en dos columnas, enlaces de al menos 44 px y sin el hueco a 769 px. Objetivo: unos
   800 px de alto a 390 px.
7. Fuera de alcance:
   - Los datos de ejemplo del teléfono y del correo (`BR-005`, bloqueada).
   - La dirección 3 de la propuesta (firma «ROYCE» gigante de fondo con parallax y línea de luz): idea para más
     adelante.
   - El texto de la descripción del footer.

Criterios de aceptación:
1. Capturas antes y después del footer a 320, 390, 769, 1025 y 1440 px (HU-EXP-004 CA-40).
2. A 390 px el footer mide unos 800 px o menos (hoy 1133) y todos sus enlaces miden al menos 44 px.
3. El titular y el botón de la franja cumplen 4,5:1 sobre las diagonales y `contrast.e2e.test.ts` pasa en todas las
   rutas (CP-A11Y-004).
4. La franja aparece en todas las rutas salvo la portada, y el enlace de reserva sale de `business.booking.url`, sin
   un literal (lo comprueba un test, `RNF-DATOS-001`).
5. Con reducir movimiento no hay transiciones (CP-A11Y-003).
6. TBT, CLS y LCP móviles de `/servicios` y de `/` no empeoran frente a la línea base, mediana de 3 (CP-PERF-003).
7. **A confirmar por el usuario:** el titular de la franja (texto visible, lo decide el dueño).

Construcción (2026-10-26, local):
- Logo: sin un asset nuevo; `mix-blend-mode: lighten` deja pasar el rojo y oculta el recuadro negro sobre el degradado.
- Altura a 390 px (medida con Chrome sin pantalla): 899 px sin la franja (antes 1133) y 1080 px con ella (la franja
  mide 181 px). **No llega a los ~800 px del objetivo**: faltan unos 100 px; las palancas son quitar la línea
  «Compártenos en tus redes» o llevar las redes bajo la marca. Se decide con el usuario.
- Áreas táctiles: ningún enlace ni botón del footer mide menos de 44 px bajo 1025 px; con puntero (desde 1025 px) la
  lista vuelve a 32 px de alto para no estirar el footer.
- Lighthouse móvil de `/servicios`, mediana de 3 alternando `master` y la rama: LCP 6036 → 5929 ms, TBT 197 → 154 ms,
  CLS 0,001 → 0,000. Sin regresión.
- Lint, tipos y pruebas en verde, incluido `contrast.e2e.test.ts` en las 9 rutas.


#### BR-099 — Sucursales: la tarjeta de cada sucursal usa el ancho disponible

- Prioridad: P3 · Esfuerzo: XS · Depende de: —
- Estado: En curso
- Historia de usuario: HU-INFO-002 (CA-04)
- RF/RNF: `RF-INFO-003`

**Origen (2026-10-27):** el usuario ve que, en `/ubicacion`, la tarjeta de la sucursal se ve angosta incluso en
escritorio: a 1902 px mide 690 px (el contenedor deja 1352) y en una tablet de 768 px mide 350 px, con las dos
columnas de la tarjeta (datos y mapa) apretadas y mucho vacío a los lados.

**Causa:** `.tabs` de `LocationPage.module.css` es una columna con `align-items: center`, para centrar la lista de
pestañas. El contenido de cada pestaña (`.tabContent`, con `flex-1`) es un hijo de ese contenedor y no se estira: toma el
ancho que le piden sus hijos (en escritorio, el de dos columnas apretadas; bajo 1025 px, `350px`).

**Arreglo:** `.tabContent` ocupa todo el ancho de las pestañas (`width: 100%`) y la tarjeta (`.locationContent`) se
centra con un máximo de 70 rem, para que en pantallas muy anchas no se estire sin límite. La lista de pestañas sigue
centrada.

Alcance:
1. La tarjeta ocupa el ancho disponible hasta 70 rem, en tablet y en escritorio, con las pestañas centradas.
2. Fuera de alcance: el contenido de la tarjeta, los horarios y el mapa de Coquimbo (`BR-005`).

Criterios de aceptación:
1. A 768, 1024, 1440 y 1902 px, la tarjeta mide al menos el 90 % del ancho disponible o 70 rem, el que sea menor, y no
   desborda (HU-INFO-002 CA-04).
2. Lint, tipos, tests y `breakpoints.test.ts` en verde.
3. **A confirmar por el usuario en el navegador:** que la tarjeta se vea bien en escritorio y en tablet.


#### BR-100 — Modal de bienvenida con una mascarilla facial gratis

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-037 (aviso de privacidad), BR-042 (textos de la hoja)
- Estado: En curso
- Historia de usuario: HU-RES-003 (CA-01 a CA-09)
- RF/RNF: `RF-RES-003`, `RF-RES-004`, `RF-CNT-008`, `RF-MED-006`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-002` a
  `RNF-A11Y-005`, `RNF-DATOS-001`, `RNF-PRIV-001`

**Origen (2026-10-27):** pedido del usuario. Insumo: `docs/handoff-modal-promocion-2026-10-27.md`.

Alcance (decisiones del usuario del 2026-10-27, ver HU-RES-003):
1. Modal sobre `ModalDialog`, montado con `lazy()` tras la carga, en cualquier ruta, una vez por visitante (indicador en
   `localStorage` con `try/catch`), después del loader de neón y del aviso de privacidad, con ~5 s de espera.
2. Tres franjas: imagen · titular y llamado · contenido y botones (la derecha). En esta etapa la franja derecha lleva
   el texto de la oferta, la frase «Royce web» y «Reservar»; el botón «Canjear cupón» es de `BR-101`.
3. `promo.activa` y los textos del modal en la pestaña `textos` (claves nuevas en `TEXTS` y en
   `docs/contenido-hoja.md`); apagada o ausente, no se monta ni se descarga.
4. Eventos `promo_view`, `promo_close` y `reserve_click` (`section = promo`), solo con consentimiento.
5. Fuera de alcance: el formulario y el registro en la hoja (`BR-101`); validar el canje.

Criterios de aceptación: los de HU-RES-003 y, además:
1. Lint, tipos y tests en verde; `contrast.e2e.test.ts` pasa con la promoción apagada y con ella encendida y cerrada.
2. TBT, CLS y LCP móviles de `/` no empeoran frente a la línea base (mediana de 3, `RNF-PERF-003`).
3. **A confirmar por el usuario:** la dirección visual (`diseno-visual`, tres propuestas), la imagen y los textos
   finales, y las condiciones con el dueño.

> **Decisiones del usuario (2026-10-27):** dirección 2 «Franjas en diagonal»; `promo.activa` parte **encendida** (una
> fila ausente en la hoja la deja encendida; solo otro valor, como «NO», la apaga).

Construcción (2026-10-27, local):
- `src/promo/`: `promoState.ts` (lógica pura), `PromoGate.tsx` (cuándo sale; no pinta nada), `WelcomePromo.tsx` y su CSS
  (tres franjas en diagonal), `useConsentPending.ts` (aislado detrás de la constante del ID de medición para que el
  build sin ID no lleve el código del consentimiento, `RNF-PRIV-001`). El modal viaja en un trozo aparte (`lazy()`).
- Textos `promo.*` en `TEXTS`, en `docs/contenido-hoja.md` y en `docs/contenido/textos.csv`; `/privacidad` menciona el
  indicador «ya lo vio»; `contrast.e2e.test.ts` marca la promoción como cerrada.
- Imagen **provisional**: `cta1_model`. El titular y las condiciones son los de `TEXTS`: **a confirmar con el dueño**.
- Lighthouse móvil de `/`, mediana de 3 (línea base de la rama sin cambios → con el modal): LCP 6316 → 6226 ms,
  TBT 157 → 152 ms, CLS 0 → 0. Sin regresión. Con la promoción cerrada o antes de la espera no se descarga su trozo.
- Capturas en Chrome real a 1440 px y a 500 px de ancho (el mínimo de Chrome sin pantalla); falta 390 px real.
- **Falta (DoD):** verificar los CA en el preview de Vercel, la animación de entrada en movimiento y el modal en un
  celular, con el aviso de privacidad. Por eso el estado sigue `En curso`.


#### BR-101 — Canje de la mascarilla con formulario, cupón y registro en la hoja

- Prioridad: P3 · Esfuerzo: L · Depende de: BR-100
- Estado: Bloqueado (necesita un ADR del receptor del registro y la decisión sobre `/privacidad`)
- Historia de usuario: HU-RES-004 (CA-01 a CA-07)
- RF/RNF: `RF-RES-005`, `RF-RES-006`, `RF-RES-007`, `RNF-PRIV-002`, `RNF-SEG-004`, `RNF-A11Y-002`, `RNF-DATOS-001`

**Origen (2026-10-27):** pedido del usuario: botón «Canjear cupón» que despliega un formulario dentro del modal, con
«completar» y «volver», un cupón en pantalla y un registro en una pestaña de la hoja «para evitar abusos».

**Por qué está bloqueado:** el sitio es estático (`ADR-001`). Escribir en la hoja exige un receptor externo (Google
Apps Script publicado como aplicación web, o un Google Form) y eso es un tercero nuevo: ADR nuevo, CSP (`RNF-SEG-004`),
consentimiento y actualizar `/privacidad` (`RNF-PRIV-002`). El registro permite detectar abusos, no impedirlos.

Alcance: formulario en la franja derecha (campos por decidir), cupón con el nombre y «Royce web», registro del canje,
recuerdo del canje en el navegador. Fuera de alcance: validar el canje en el local.

Criterios de aceptación: los de HU-RES-004 más el ADR aprobado antes de escribir código.


#### BR-123 — Loader de neón: pared de ladrillo, encendido por piezas y salida con la página ya pintada

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-054, BR-057
- Estado: Hecho (2026-11-29, rama `feat/br-123-loader-ladrillo` → master, PR #77)
- Historia de usuario: HU-EXP-004 (CA-06 con la nota del 2026-11-28, CA-07, CA-41, CA-42)
- RF/RNF: `RNF-CONF-004` (nuevo), `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-11-28):** con el letrero real ya en vector (`BR-057`), el usuario pidió auditar el loader en tres
frentes: impacto visual, implementación y mantenibilidad. También pidió evitar pantallas en blanco, alargarlo un poco y
probar un fondo de ladrillo. La auditoría con la skill `diseno-visual` encontró esto:
1. **Sale antes de que la página esté lista.** `dismissNeonLoader()` corre justo después de `render()`
   (`src/main.tsx:34`), antes de que React pinte. Con una portada que se carga aparte (`/la-serena`, `src/App.tsx:23`) o
   con un enlace directo (`/servicios`), en una recarga de la sesión o con red lenta el letrero sale y queda a la vista
   `Loading` (`src/components/common/Loading/Loading.tsx`): un spinner genérico con una barra de progreso inventada
   que hace `setState` cada 200 ms.
2. **Sin JavaScript queda la página vacía** cuando el failsafe retira el letrero a los 8 s.
3. **Los trazados están dos veces:** en `index.html` y en `src/assets/neon-name.svg`, copiados a mano y sin un test que
   compare las dos copias. Además, el comentario de `index.html` todavía dice que el SVG es provisorio.
4. **Visual:** todo se enciende a la vez sobre un fondo plano y la salida es un simple fundido.

> **Decisión del usuario (2026-11-28):** de tres direcciones (A: solo arreglos; B: arreglos y escena de ladrillo;
> C: B y el letrero como transición entre rutas), eligió la **B**. El mínimo de la primera visita de la sesión pasa de
> 1,2 s a **2,2 s**. Las visitas siguientes no cambian: el letrero sale en cuanto la página está lista. Queda advertido
> el costo: en `BR-054`, 1,2 s llevaron el LCP móvil de laboratorio de 5,0 s a 6,5 s, y Lighthouse siempre mide una
> primera visita.

Alcance:
1. **Salida con la página ya pintada:** el letrero se apaga cuando la ruta de entrada ya montó, también tras un
   `lazy()`, no al llamar a `render()`. Se mantienen el mínimo, el atajo por interacción y el failsafe por CSS.
2. **Fallback de rutas con la marca:** `Loading` deja el spinner y la barra inventada y pasa a un indicador de neón
   sobrio con CSS, sin `setState` por intervalo.
3. **Una sola fuente del SVG:** los trazados de `index.html` salen de `src/assets/neon-name.svg` en el build (con un
   plugin de Vite) o un test exige que las dos copias coincidan. Se elige al implementar y se anota aquí. Se corrige el
   comentario viejo. **Elegido (2026-11-28): el test**, porque un plugin que transforma `index.html` choca con el
   proxy de CSS inline de Vite que ya falla en los builds de Windows.
4. **Escena:** pared de ladrillo dibujada con gradientes CSS en línea (sin descargar nada y antes del JavaScript), viñeta
   oscura y luz del letrero sobre la pared que se enciende y parpadea con los tubos (solo `opacity`). En La Serena, la
   versión fría con los tokens de su tema.
5. **Encendido por piezas:** marco, «Barber», «Royce», tijera y la letra defectuosa al final. **Salida:** el letrero se
   apaga en seco y después la pared se desvanece.
6. Tiempos nuevos (`MIN_MS` = 2200) en `neonLoader.ts` y en las variables `--neon-*`, iguales entre sí como hoy.
7. Sin JavaScript, al vencer el failsafe se ve un aviso mínimo en lugar de la página vacía (`<noscript>`).

Criterios de aceptación:
1. Escena de ladrillo, encendido por piezas y luz sobre la pared en Coquimbo y en La Serena (HU-EXP-004 CA-41).
2. La primera visita de la sesión dura al menos 2,2 s y nunca más que el máximo; cualquier interacción la salta; las
   recargas de la sesión salen en cuanto la página está lista (HU-EXP-004 CA-06).
3. Al entrar directo a `/coquimbo`, `/la-serena` y `/servicios`, en la primera carga y en una recarga, no se ve una
   pantalla vacía ni el indicador genérico entre el letrero y la página (HU-EXP-004 CA-42, CP-CONF-004).
4. Con reducir movimiento, el letrero y la pared aparecen encendidos y quietos, y el letrero sale sin parpadeo; en
   ninguna secuencia hay más de 3 destellos por segundo (HU-EXP-004 CA-07, CP-A11Y-003, CP-A11Y-005).
5. Los colores de la escena son tokens (el test de `neonLoaderHtml.test.ts` sigue en verde), sin peticiones de red
   nuevas antes del JavaScript.
6. Lighthouse móvil de `/coquimbo`, mediana de 3, contra la línea base de `master`: CLS sigue en 0, TBT sin regresión,
   y la diferencia de LCP queda anotada (CP-PERF-001 a CP-PERF-003).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-123).

#### BR-154 — Ficha de producto en tres planos

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-152 (productos y fotos reales), BR-144 (flujo de imágenes)
- Estado: Bloqueada (fotos de producto con permiso del dueño; `BR-152`)
- Historia de usuario: HU-INFO-004 (CA-06)
- RF/RNF: `RF-INFO-013` (nuevo), `RF-INFO-011`, `RNF-PERF-004`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-12-12, decisión del usuario):** el usuario quiere romper la monotonía de las tarjetas de producto.
Trajo de referencia la ficha de un producto diseñada "en tres planos" en lugar de plana:
1. un fondo de color sólido propio del producto;
2. el nombre en letras gigantes detrás;
3. el producto recortado, sin fondo, al frente y montado sobre las letras.

Debajo va un panel claro con el precio y las variantes. El catálogo de Agiva (`BR-152`) se presta para esto: cada cera
tiene su color y su número (naranja 01, azul marino 02, verde 03…), y las fotos son de estudio sobre fondo blanco,
fáciles de recortar.

> **Decisión del usuario (2026-12-12):** el diseño en tres planos va **en la ficha** del producto (`ProductDialog`),
> no en el listado. El panal de Coquimbo (`BR-067`) y la grilla de La Serena (`BR-124`) no cambian. El usuario acepta
> recortar fotos a mano.

Alcance:
1. **Dirección visual con la skill `diseno-visual`:** tres direcciones dentro del esquema de tres planos y la
   variante de cada sucursal, antes de tocar código. Incluye el movimiento de entrada (planos que llegan con un
   desfase) y su versión con `prefers-reduced-motion`.
2. **Fotos recortadas:**
   - PNG con fondo transparente como original, en `src/assets/photos/products/<proveedor>/`;
   - variantes WebP con alfa, y AVIF si `BR-144` lo adopta, generadas en el build;
   - un procedimiento documentado para recortar (herramienta y criterios de borde y sombra), para que se pueda
     repetir con fotos nuevas.
3. **Color del producto:**
   > **Decisión del usuario (2026-12-12):** columna `color` en la pestaña `productos`, con un nombre de una
   > **paleta cerrada** extraída de los colores de los envases del catálogo.

   - **La paleta** sale de los colores de las páginas 3 a 20 del PDF de Agiva. Propuesta inicial: `naranja`,
     `azul-marino`, `verde`, `negro`, `rojo`, `turquesa`, `celeste`, `dorado`, `magenta`, `arena`, `morado`, `cafe`
     y `plata`. Se ajusta al medir los envases.
   - Cada nombre es un token en `src/styles/tokens/`, con su color de fondo y su color de texto con contraste AA.
     Nunca hay hex en los módulos ni en la hoja (`ADR-002`).
   - **La columna es opcional.** Un nombre fuera de la paleta se rechaza con un aviso del lector, y un producto
     sin `color` usa el color neutro de la sucursal. Se documenta en `docs/contenido-hoja.md` con la lista de
     nombres válidos.
   - Se verifica el contraste del nombre y del texto sobre cada color (`RNF-A11Y-003`).
4. **`ProductDialog`:** arma los tres planos cuando el producto tiene foto recortada. El nombre gigante es texto real
   y decorativo (`aria-hidden`), y el nombre accesible sigue en el título del diálogo. Sin foto recortada, la ficha
   queda como hoy.

Fuera de alcance: el listado (`BR-067`, `BR-124`), variantes de color seleccionables y botón de compra (`BR-009`).

Criterios de aceptación:
1. La ficha de un producto con foto recortada se ve en tres planos en las dos sucursales, y la de uno sin foto
   recortada se ve como antes (HU-INFO-004 CA-06, `CP-INFO-013`).
2. Foco, Escape y lectura del título funcionan igual que en `CP-INFO-011` (`RNF-A11Y-002`).
3. El texto sobre cada color de fondo cumple el contraste AA (`RNF-A11Y-003`); con `prefers-reduced-motion` no hay
   animación de entrada (`RNF-A11Y-004`).
4. Cada foto recortada cumple el peso de `RNF-PERF-004` y la ficha no agrega peticiones antes de abrirse
   (`CP-PERF-004`).
5. Capturas a 390 y 1440 px de tres productos de colores distintos, aprobadas por el usuario en el preview.
6. Un test recorre la paleta y falla si un color no tiene su token en `src/styles/tokens/` o si su texto no cumple
   AA sobre su fondo. Una fila de la hoja con un `color` fuera de la paleta se rechaza con un aviso del lector.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-154).

#### BR-156 — Archivo de Figma: los tokens como variables y las dos portadas editables

- Prioridad: P2 · Esfuerzo: M · Depende de: —
- Estado: Propuesta
- Historia de usuario: no aplica — herramienta de diseño interna; el sitio no cambia en este ticket.
- RF/RNF: no aplica — no implementa ni verifica un requisito del sitio.

**Origen (2026-12-12):** el usuario conectó el servidor MCP oficial de Figma
y quiere tener las vistas del sitio en Figma para editarlas y mejorarlas, y
después llevar las mejoras al código. Hasta ahora los Figma los dibujaba el
usuario a mano por sección (`BR-061`, `BR-064`, `BR-065`), sin un archivo que
reflejara el sitio completo.

Decisión del usuario (2026-12-12): **camino (a)**. Claude crea las vistas
directamente en Figma con las herramientas del MCP. Se descarta importarlas
con el plugin html.to.design, porque deja capas planas con valores sueltos
y no sirve para volver al código.

Decisión del usuario (2026-12-12): prioridad P2, y el trabajo se parte en
dos. Este ticket monta el archivo, las variables y las dos portadas; las
demás rutas van en `BR-157`.

Alcance:
1. Un archivo de diseño nuevo en Figma (`create_new_file`), en el plan que
   indique el usuario.
2. Variables de Figma desde `src/styles/tokens/` (colores, espaciado,
   tipografía, radios y sombras), con el mismo nombre que el token CSS para
   que la vuelta al código sea directa.
3. Captura de referencia de las portadas `/` (Coquimbo) y `/la-serena` con
   `generate_figma_design`, desde el build servido en localhost
   (`npm run preview`), a 375, 769 y 1280 px.
4. Reconstrucción de cada portada con `use_figma`: un frame por ruta y ancho,
   auto-layout, variables enlazadas en lugar de valores sueltos, y textos y
   fotos reales del contenido actual. La barra de navegación y el pie quedan
   como componentes de Figma, para reutilizarlos en `BR-157`. Al terminar se
   borra la captura, que solo sirve de referencia.
5. Fuera de alcance: cambiar el código del sitio. Cada mejora que salga del
   diseño se hace en su propio ticket, leyendo el frame con
   `get_design_context` y `get_variable_defs`.

Criterios de aceptación:
1. `/` y `/la-serena` tienen tres frames cada una, a 375, 769 y 1280 px, y el
   usuario aprueba que reflejan el sitio actual al compararlos con el build.
2. Ningún color, espaciado ni radio de los frames es un valor suelto: todos
   apuntan a una variable que existe como token en `src/styles/tokens/`.
3. Un cambio en una variable de Figma se propaga a todos los frames que la
   usan; se prueba con un color.
4. `get_design_context` sobre un frame cualquiera devuelve los nombres de los
   tokens, no valores literales.
5. El enlace al archivo de Figma queda anotado en `architecture.md`, en la
   tabla «dónde ir para…».

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-156).

#### BR-157 — Vistas en Figma de las rutas interiores

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-156
- Estado: Propuesta
- Historia de usuario: no aplica — herramienta de diseño interna; el sitio no cambia en este ticket.
- RF/RNF: no aplica — no implementa ni verifica un requisito del sitio.

**Origen (2026-12-12):** sale de partir `BR-156` (decisión del usuario).
Completa el archivo de Figma con las rutas que no son portada.

Alcance:
1. Con el mismo método de `BR-156` (captura de referencia con
   `generate_figma_design` desde `npm run preview` y reconstrucción con
   `use_figma`), un frame a 375, 769 y 1280 px para cada una de estas rutas
   de `src/config/routes.ts`: `/nosotros`, `/equipo`, `/productos`,
   `/servicios`, `/ubicacion`, `/privacidad` y `/preguntas-frecuentes`.
2. Se reutilizan las variables y los componentes (barra de navegación y pie)
   de `BR-156`; lo que se repita entre rutas (tarjetas, acordeones,
   hexágonos) pasa a ser un componente de Figma.
3. Fuera de alcance: cambiar el código del sitio.

Criterios de aceptación:
1. Cada una de las siete rutas tiene tres frames, a 375, 769 y 1280 px, y el
   usuario aprueba que reflejan el sitio actual al compararlos con el build.
2. Ningún color, espaciado ni radio de los frames es un valor suelto: todos
   apuntan a una variable de `BR-156`.
3. La barra de navegación y el pie de cada frame son instancias del
   componente de `BR-156`, no copias.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-157).

### Épica M — Multi-sucursal

Coquimbo y La Serena en la misma app y el mismo dominio, cada una con su
identidad, y un control para cambiar de una a otra (pedido del usuario el
2026-11-23). Arquitectura en `ADR-010`. Esta etapa deja el mecanismo y
páginas básicas (`BR-103` a `BR-106`); `BR-107` y `BR-108` empiezan las
vistas propias de La Serena.

#### BR-103 — Sucursal activa: `BranchProvider`, rutas y reserva por sucursal

- Prioridad: P1 · Esfuerzo: M · Depende de: —
- Estado: Hecho (2026-11-23, rama `feat/br-103-sucursal-activa` → master, PR #49 y #57)
- Historia de usuario: HU-SUC-001 (CA-02 .. CA-04, CA-09, CA-10), HU-RES-001 (CA-04)
- RF/RNF: `RF-SUC-001`, `RF-SUC-002`, `RF-RES-008`, `RF-CNT-009`, `RNF-PERF-008`, `RNF-SEG-005`, `RNF-DATOS-001`

**Origen (2026-11-23):** el usuario pidió integrar La Serena en la misma app
con enrutamiento y un toggle. No existe la noción de sucursal activa: las
rutas son planas (`src/App.tsx:43-54`) y hay una sola URL de reserva
(`BOOKING.url` en `src/config/constants.ts:31` y `reservas.url` en la
pestaña `negocio`), que se usa directo en Navbar, CTA1, CTA2, NotFoundPage,
WelcomePromo y BarberProfileDialog. El usuario confirmó la URL de La Serena:
`https://roycespa.site.agendapro.com/cl/sucursal/98243`.

Alcance:
1. `src/config/branches.ts`: `BRANCHES`, `Branch`, `DEFAULT_BRANCH`,
   `BRANCH_STORAGE_KEY`, `isBranch` y el mapa slug → id de la fila de
   `sucursales` (`barberia-royce-coquimbo`, `barberia-royce-la-serena`).
2. `src/branch/`: `resolveBranch.ts` (`branchFromPath`, `resolveBranch`,
   `swapBranchInPath`), `branchStorage.ts` (tolerante a `localStorage`
   bloqueado), `BranchContext.ts`, `BranchProvider.tsx` y `useBranch.ts`,
   según `ADR-010` puntos 2 y 3.
3. `BranchProvider` dentro de `<BrowserRouter>` envolviendo `<Routes>`;
   rutas `coquimbo` y `la-serena` generadas desde `BRANCHES`, por ahora con
   `HomePage`; entradas en `ROUTES`. `/` no cambia hasta `BR-106`.
4. Script de arranque en el `<head>` de `index.html` y su hash `sha256` en
   el `script-src` de `vercel.json`, con un test de paridad contra
   `branches.ts` y del hash (`ADR-010` punto 7).
5. Reserva por sucursal: `bookingUrl?` en `Location`, columna opcional
   `reserva` en `readLocations` (validada `https://`), respaldo en
   `locationsData.ts` y en el snapshot, y un hook `useBookingUrl()` que
   reemplaza `business.booking.url` en todos los botones de reserva.
6. Avisarle al dueño que agregue la columna `reserva` a la pestaña
   `sucursales` (el sitio funciona sin ella, con el respaldo).

Criterios de aceptación:
1. `/la-serena` y `/coquimbo` responden 200 al entrar directo y al recargar
   en el preview; `/la-serena-x` muestra «no encontrada» (HU-SUC-001 CA-10,
   CP-SUC-002).
2. La prioridad URL > guardada > Coquimbo se cumple en cada caso de
   CP-SUC-001, con tests de `resolveBranch` y del provider (HU-SUC-001 CA-02,
   CA-04).
3. Con La Serena guardada, recargar `/servicios` no deja ver ni un cuadro con
   `data-branch="coquimbo"` (HU-SUC-001 CA-03, CP-PERF-008).
4. La consola del preview no muestra violaciones de CSP y el test del hash
   pasa (CP-SEG-005).
5. Con `localStorage` bloqueado el sitio funciona (HU-SUC-001 CA-09).
6. «Reservar» abre `…/98243` con La Serena y `…/400965` con Coquimbo en
   todos los botones; sin `reserva` en la fila, abre `reservas.url`
   (HU-RES-001 CA-04, CP-RES-008, CP-CNT-009).
7. `datos-negocio-auditor` sin hallazgos (CP-DATOS-001).

> **Alcance ajustado (2026-11-23, al iniciar el ticket):**
> - El script de arranque va en `index.html` con su hash en la CSP (decisión del
>   usuario); `RNF-SEG-004` se enmienda para admitir exactamente ese hash.
> - Las portadas `/coquimbo` y `/la-serena` **no** suman entradas en `ROUTES` en
>   este ticket: renderizan `HomePage` con su `canonical` en `/`. Sus entradas,
>   título y sitemap llegan con `BR-106`, junto con su `SEOHelmet`.
> - Además de los botones del alcance, `Footer` usa `useBookingUrl()` y no monta
>   su franja de cierre en las portadas de sucursal (la portada ya termina con
>   `CTA2`, `BR-098`). El JSON-LD (`structuredData.ts`) sigue con el enlace general:
>   es estático.
> - La hoja reemplaza la lista de sucursales entera, así que una fila sin `reserva`
>   conserva el enlace de respaldo de esa sucursal; sin esto, la reserva de La
>   Serena abriría la de Coquimbo hasta que el dueño agregue la columna.
> - `useBranch()` fuera del provider devuelve Coquimbo (como `ContentContext`) en
>   vez de lanzar un error, para no romper los tests que montan un componente suelto.

> **Alcance ajustado (2026-11-23, decisión del usuario, al cerrar):** el criterio 7 (`datos-negocio-auditor` sin hallazgos) se
> cumple para lo que este ticket tocó (la reserva por sucursal, incluido el JSON-LD, corregido en el PR #57). Los hallazgos que
> quedan no son de este ticket y pasan a `BR-005`: el teléfono de relleno del pie, el mapa de Coquimbo que apunta a Bogotá, los
> horarios que se contradicen, los correos de sucursal y el WhatsApp del pie, que no cambia con la sucursal activa.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-103).

#### BR-104 — Tema La Serena en tokens y figuras por sucursal

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-103, BR-022
- Estado: Hecho (2026-11-23, rama `feat/br-104-tema-la-serena` → master, PR #51)
- Historia de usuario: HU-SUC-002 (CA-01 .. CA-03)
- RF/RNF: `RF-SUC-005`, `RNF-A11Y-004`, `RNF-A11Y-003`, `RNF-MANT-004`

**Origen (2026-11-23):** el usuario describió La Serena: blanco, café tierra,
madera, plantas, capas con estampado de árboles y logo ámbar, y cuadrados de
neón solapados en el techo en lugar de hexágonos. Los colores pasan hoy por
alias semánticos (`--color-brand-*` en `src/styles/tokens/colors.css`) y las
figuras son datos (`fixedShape` en `sp1Hexagons.ts`, `ctaShapes.ts`,
`reviewsShapes.ts` y, dentro del componente, `SocialProof2.tsx:17`) que dibuja
`<FixedShape>`.

Alcance:
1. Bloque `[data-branch="la-serena"]` en los tokens con la paleta aprobada
   (2026-11-23): hueso `#F7F3EC`, blanco `#FFFFFF`, arena `#EDE4D6`, línea
   `#DDD3C6`, espresso `#2B211B`, corteza `#6B5A4C`, tierra `#7A4F2E` y
   `#5E3B22` (hover), madera `#B5824E` (solo decorativo), hoja `#4E6347`,
   neón `#EAF4FF` y un acento ámbar tomado del logo de las capas (valor
   exacto y uso en texto según su contraste). Reasigna los alias existentes.
2. El loader de neón de `index.html` y `<meta name="theme-color">` toman el
   tema por `[data-branch]`.
3. Mapas `Record<Branch, FixedShapeGeometry>` con `satisfies` en los
   archivos de figuras; el hexágono de `SocialProof2` sale a su propio
   archivo. La Serena: cuadrados en los fondos, el octógono de Reviews como
   cuadrado girado 45° y los hexágonos irregulares de CTA1 como rectángulos
   solapados y levemente rotados, todos con la misma cantidad de puntos que
   su par de Coquimbo, y el trazo de neón por tokens.
4. Interpolación de los puntos al cambiar de sucursal (framer), sin animación
   con reducir movimiento.

Criterios de aceptación:
1. Con La Serena activa, todo texto cumple 4,5:1 (3:1 si es grande), con un
   test de contraste de los pares del tema (HU-SUC-002 CA-01, CP-A11Y-004).
2. Las cuatro secciones con figuras muestran cuadrados o rectángulos con La
   Serena, y un test verifica la misma cantidad de puntos por par
   (HU-SUC-002 CA-02, CP-SUC-005).
3. Al cambiar de sucursal las figuras se transforman; con
   `prefers-reduced-motion`, cambian de golpe (HU-SUC-002 CA-03).
4. `design-tokens-auditor` sin hallazgos: ningún hex fuera de los tokens.

> **Alcance ajustado (2026-11-23, decisión del usuario):** al iniciarlo se midió que era de tamaño L y se partió.
> Pasar los `rgba()` y demás colores escritos a mano a tokens es `BR-022` (ampliado, P1) y va **primero**; este
> ticket depende de él y solo define los valores de La Serena.
> - **Features** entra aquí: son **cinco** secciones con figuras (SocialProof1, SocialProof2, CTA1, Reviews y
>   Features, cuyo pentágono pasa a cuadrado). Donde dice «cuatro secciones», léase cinco.
> - Los triángulos del Hero (`heroShapes.ts`) no se tocan aquí: los reemplaza `HeroLaSerena` en `BR-106`.
> - `BR-022` deja la capa que aclara y la que oscurece como `--color-tint` y `--color-shade`; aquí se les da su valor
>   para La Serena.
> - `index.html` no tiene `<meta name="theme-color">`: se agrega y `BranchProvider` lo actualiza con la sucursal.
> - Framer interpola los puntos solo si ambas figuras tienen la **misma cantidad**; con distinta cantidad salta al
>   destino sin error (comprobado el 2026-11-23), por eso el test de puntos es obligatorio.
> - Verificación extra: capturas de cada ruta con La Serena activa, para ver qué queda mal además del contraste.

> **Resultado de la construcción (2026-11-23):**
> - **Tema:** bloque `:root[data-branch="la-serena"]` en `colors.css` con la paleta, los alias de marca y las escalas que los
>   módulos usan directamente. Invierte el sitio: el «blanco» de Coquimbo (texto) es espresso y el fondo es hueso, así que cada
>   par se mantiene junto. Ámbar muestreado de la foto del local: `#DC8018` (2,7:1 sobre el hueso, 5,3:1 sobre el espresso:
>   solo adorno o sobre fondo oscuro).
> - **Roles de color nuevos**, con el valor de hoy en Coquimbo: `--color-on-primary` (12 reglas de texto sobre un relleno de
>   marca), `--color-on-image` (texto sobre fotos con velo), `--color-accent-on-inverse` (acento sobre el botón «blanco»),
>   `--color-detail` y `--color-hover-text` (el **verde hoja mate** que pidió el usuario para detalles y hovers).
> - **Figuras:** un mapa por sucursal en las cinco secciones (misma caja y mismos puntos, con test), `SocialProof2` sale a
>   `sp2Shapes.ts`, `tiltedRect()` para los rectángulos girados de CTA1, y `FixedShape` las transforma al cambiar de
>   sucursal (inmediato con reducir movimiento).
> - **`theme-color`** (nuevo en `index.html`, lo ajusta `BranchProvider`) y **loader** oscuro con neón frío por sucursal; un
>   test compara ambos con los tokens.
> - **Verificación local:** contraste del tema con 24 pares de texto; capturas de las 8 rutas con La Serena activa a 390 y
>   1280 px, revisadas a ojo; Coquimbo idéntico píxel a píxel a como quedó tras `BR-022` (ventana normal, 6 de 6; en página
>   completa 14 de 16, y las 2 restantes son el artefacto ya conocido del logo del footer). El e2e de contraste corre ahora
>   en las dos sucursales (solo en el CI).
>
> **Pendiente, fuera del alcance de este ticket (a decidir con el usuario):**
> - **Logo:** el de la barra tiene fondo negro (un cuadrado oscuro sobre la barra clara) y el del footer es claro y casi no
>   se ve. La Serena tiene su propia marca (letrero naranja en las capas): hace falta su logo.
> - **Formas con `clip-path`** que siguen siendo hexágonos o chaflanes: la tarjeta de testimonio y el fondo de la foto de
>   `CTA1`, el panal de `/equipo` y `/productos` (`Honeycomb`) y las tarjetas con esquinas cortadas. `BR-107` cubre el equipo.
> - El `theme-color` y el letrero se ajustan al cargar React, no antes: quien entra por La Serena ve un instante el de Coquimbo.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-104).

#### BR-105 — Control para cambiar de sucursal, con transición

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-103, BR-104
- Estado: Hecho (2026-11-23, rama `feat/br-105-selector-sucursal` → master, PR #52)
- Historia de usuario: HU-SUC-001 (CA-05 .. CA-08)
- RF/RNF: `RF-SUC-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-PERF-003`

**Origen (2026-11-23):** el usuario quiere un toggle para navegar entre
sucursales y pidió analizar si se entiende para qué sirve. Un interruptor
mudo entre un tema oscuro y uno claro se lee como «modo claro/oscuro»; se
decidió un control con los nombres de las dos sucursales.

Alcance:
1. `BranchSwitch` en el Navbar (escritorio y menú móvil): `radiogroup`
   «Coquimbo | La Serena» con un ícono de ubicación; el indicador se
   transforma de hexágono a cuadrado con framer.
2. `withBranchTransition` (`ADR-010` punto 8): cortina en diagonal con
   `clip-path` sobre `::view-transition-new(root)`; sin soporte o con reducir
   movimiento, el cambio es directo.
3. Conectar con `setBranch` del `BranchProvider`.

Criterios de aceptación:
1. En `/servicios`, elegir La Serena cambia el tema sin cambiar la URL ni el
   scroll y guarda la elección (HU-SUC-001 CA-05, CP-SUC-003).
2. En `/coquimbo`, elegir La Serena navega a `/la-serena` (HU-SUC-001 CA-06).
3. El control se anuncia como grupo de opciones con la activa marcada, se
   opera con teclado y sus objetivos miden al menos 44 px (HU-SUC-001 CA-07);
   `accesibilidad-auditor` sin hallazgos.
4. Con `prefers-reduced-motion` o sin View Transitions, no hay animación
   (HU-SUC-001 CA-08).
5. El TBT móvil de la home no empeora frente a la línea base (CP-PERF-003).

> **Resultado de la construcción (2026-11-23):**
> - `BranchSwitch`: `radiogroup` «Sucursal» con dos `radio` (Coquimbo, La Serena), una sola parada de tabulación, flechas con
>   vuelta y objetivos de 44 px. El indicador de cada opción es la figura del tema (`SP2_HEXAGON_BY_BRANCH`): hexágono en
>   Coquimbo, cuadrado en La Serena, y `FixedShape` lo transforma. Va en la barra (desde 1280 px, compacto) y en el menú móvil
>   (con el ícono de ubicación).
> - `withBranchTransition` + `branchTransition.css`: `document.startViewTransition` con una cortina diagonal por `clip-path`
>   sobre `::view-transition-new(root)`. `BranchProvider.setBranch` devuelve a la transición una promesa que se resuelve cuando la
>   sucursal nueva ya está en `<html>` (sin `flushSync`: el router navega dentro de `startTransition`). Sin soporte o con reducir
>   movimiento, el cambio es directo.
> - **Decisión del usuario (2026-11-23):** la barra completa empieza ahora en 1280 px (antes 1025 px, BR-086); de 769 a 1279 px
>   se mantiene la hamburguesa, con el control de sucursal dentro del menú. A 1280 px los huecos entre enlaces son de 16 px.
> - Pendiente: verificar la cortina en el preview de Vercel (Chrome; Firefox no tiene View Transitions) y `accesibilidad-auditor`.

> **Alcance ajustado (2026-11-23, decisión del usuario, al cerrar):** el criterio 3 (`accesibilidad-auditor` sin hallazgos) se
> cumple para el control en sí (`radiogroup`, teclado, 44 px, foco). Lo que queda pasa a `BR-033`: Escape y foco del menú móvil,
> el nombre fijo del botón del menú, las teclas Inicio y Fin del control y documentar que las flechas navegan al mover el foco.
> **Decisión de diseño de este ticket (2026-11-23):** la barra completa empieza en 1280 px, con hamburguesa por debajo.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-105).

#### BR-106 — Portada partida y portadas básicas de cada sucursal

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-103, BR-104, BR-105
- Estado: Hecho (2026-11-23, rama `feat/br-106-portadas-por-sucursal` → master, PR #53, #57, #58 y #63)
- Historia de usuario: HU-SUC-001 (CA-01), HU-SUC-002 (CA-04, CA-07, CA-08)
- RF/RNF: `RF-SUC-002`, `RF-SUC-004`, `RNF-PERF-001` .. `RNF-PERF-003`, `RNF-SEO-001`, `RNF-A11Y-003`, `RNF-A11Y-005`

**Origen (2026-11-23):** en esta etapa no se construyen las vistas completas
de La Serena; el usuario pidió «unas páginas básicas para mostrar la
diferencia». Para el hero propuso «jugar con svgs de hojas, madera, cuadrados
de neón solapados completándose desde cero».

Alcance:
1. `/` → `BranchPicker`: dos mitades (Coquimbo con hexágonos rojos, La Serena
   con cuadrados de neón), con enlaces reales a cada portada.
2. `/coquimbo` → la `HomePage` actual.
3. `/la-serena` → composición básica: `HeroLaSerena` con cuadrados de neón
   solapados que se dibujan desde cero (`edgeDraw` / `pathLength`, retraso
   escalonado, halo al cerrarse), hojas SVG con un balanceo leve, textura de
   madera en WebP, y el bloque de la sucursal (dirección, horario, reservar).
   Se sigue la skill `svg-workflow`.
4. Imagen del local: el original lo pide el usuario al dueño; mientras tanto,
   la captura de Instagram recortada (sin el avatar) como provisional, por
   `npm run optimize:images` (`scripts/optimize-images.js`).
5. SEO: título y descripción de `/`, `/coquimbo` y `/la-serena` en `ROUTES`;
   `sitemap.xml` con las dos portadas. El JSON-LD de cada portada reutiliza
   `src/seo/structuredData.ts` (`BR-006`), con la sucursal de esa portada.

Criterios de aceptación:
1. `/` muestra las dos mitades con enlaces a `/coquimbo` y `/la-serena`, y su
   título nombra las dos sucursales (HU-SUC-001 CA-01, CP-SUC-004).
2. El hero de `/la-serena` dibuja los cuadrados desde cero; con reducir
   movimiento aparecen completos (HU-SUC-002 CA-04, CP-A11Y-003).
3. Con Coquimbo activo no se descarga el código del hero de La Serena
   (HU-SUC-002 CA-07).
4. Lighthouse móvil de `/` y `/la-serena` en el preview cumple LCP, CLS, TBT
   y SEO ≥ 95 (HU-SUC-002 CA-08, CP-PERF-001 .. CP-PERF-003, CP-SEO-001-N);
   `seo-performance-auditor` sin hallazgos.

> **Alcance ajustado (2026-11-23, decisión del usuario):** `HeroLaSerena` reemplaza los triángulos del Hero
> (`HERO_SHAPES`); no se interpolan con una forma de Coquimbo, porque el Hero de La Serena es otra composición.

> **Resultado de la construcción (2026-11-23):**
> - `/` es `BranchPicker` (dos mitades con su paleta fija, enlaces reales); `/coquimbo` es la `HomePage` de siempre, con el JSON-LD
>   de su sucursal; `/la-serena` es `LaSerenaPage` (`HeroLaSerena` + `BranchVisit`), cargada con `lazy`: es otro trozo del build.
> - Las paletas crudas de las dos sucursales (`--color-charcoal`, `--color-ember`, `--color-bone`…) pasaron a `:root` para que `/` muestre las
>   dos identidades a la vez; los alias de marca siguen cambiando con la sucursal activa.
> - `ROUTES` suma `coquimbo` y `laSerena` (título y descripción propios) y el sitemap, las dos portadas. `/` nombra las dos sucursales.
> - Los cuatro cuadrados usan `edgeDraw` con desfase y se encienden con un halo CSS; con reducir movimiento aparecen completos y
>   las hojas no se mueven. Sin imagen del local (decisión del usuario): la madera es una veta dibujada.
> - **Ajuste (2026-11-23, decisión del usuario):** `/` se muestra una sola vez; quien ya eligió pasa directo a su portada
>   (`BranchPickerPage` redirige si la sucursal viene de la elección guardada). Cada mitad lleva la foto de su local
>   (`royce_cqbo.png`, `royce_ls.png`, optimizadas a WebP) en escala de grises, con las figuras, y se ilumina con el cursor o el
>   foco; sin etiqueta, frase, dirección ni «Entrar». En pantallas táctiles no hay cursor: las fotos quedan en grises.
> - **Ajuste (2026-11-23, decisión del usuario):** `/la-serena` reutiliza bajo su hero las secciones de la home (CTA1, SocialProof1,
>   Benefits, Reviews, Features, SocialProof2, el bloque de la sucursal y CTA2), con el tema de La Serena. Las fotos y los textos
>   son los de Coquimbo hasta que haya propios; eso pide un ticket aparte.
> - **Pendiente:** Lighthouse móvil de `/` y `/la-serena` en el preview y `seo-performance-auditor`; los textos del hero y del picker
>   están en el código, no en la hoja de textos (decidir si se mueven); la imagen del local cuando llegue el original.

> **Alcance ajustado (2026-11-23, decisión del usuario, al cerrar):**
> - El LCP móvil de `/` y `/la-serena` (5,6 y 5,3 s, frente a 2,5 s) no es de este ticket: es igual en `/coquimbo` y viene de que la
>   página se arma en el navegador. Pasa a `BR-034` (prerender). El resto del criterio 4 se cumple: SEO 100, TBT 35 y 103 ms, CLS 0.
> - Los hallazgos de `seo-performance-auditor` (preload del hero de Coquimbo en todas las rutas, `HomePage` con `lazy`, la espera de
>   `/` con elección guardada, textos de `ROUTES` que dicen solo «Coquimbo» y la URL del JSON-LD) pasan a `BR-111`.
> - **La sección «Visítanos» (alcance 3, «bloque de la sucursal») se retiró de `/la-serena` por pedido del usuario (2026-11-23, PR #63)**,
>   y con ella `BranchVisit` y `useBranchLocation`. El selector de `/` quedó sin dirección ni etiquetas, solo el nombre y la foto.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-106).

#### BR-107 — Equipo de La Serena: tarjetas rectangulares en carrusel con botones de vidrio

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-103, BR-104
- Estado: Hecho (2026-11-23, rama `feat/br-107-equipo-la-serena` → master, PR #54 y #56)
- Historia de usuario: HU-SUC-002 (CA-05, CA-07)
- RF/RNF: `RF-SUC-006`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-PERF-006`

**Origen (2026-11-23):** el usuario quiere que la vista del equipo en La
Serena cambie «la shape de las cards a un carrusel bien smooth, moderno y
elegante, así super minimalista y con efectos de vidrio semi transparente
gris en los botones». Ya existe `CardCarousel`
(`src/components/common/CardCarousel/`: `scroll-snap`, botones y
`desktopVisible`, `BR-070` y `BR-073`), que se reutiliza en vez de crear otro.

Alcance:
1. Variante de nivel 3 (`ADR-010`): `TeamPage` elige la vista por sucursal;
   Coquimbo conserva la grilla, La Serena usa `TeamCarouselLaSerena`
   (`lazy()`), construido sobre `CardCarousel`.
2. Tarjetas de La Serena: rectángulos verticales de esquinas rectas, foto a
   sangre, nombre y especialidad en una franja inferior, y un borde fino de
   neón solo en la tarjeta activa.
3. Tarjeta activa a escala 1 y opacidad 1, vecinas a 0,92 y 0,5, ligadas al
   scroll con `MotionValue` (sin `setState` por scroll); `data-lenis-prevent`
   en el eje horizontal.
4. Botones de vidrio: `backdrop-filter: blur()` sobre un gris translúcido de
   tokens (`--glass-bg`, `--glass-border`); fondo sólido sin soporte o con
   `prefers-reduced-transparency`.
5. `BarberProfileDialog` es el mismo en las dos sucursales.
6. Fuera de alcance, salvo que el usuario lo pida: filtrar el equipo por
   sucursal con la columna `sucursal` que ya existe en la pestaña `equipo`
   (`BR-063`).

Criterios de aceptación:
1. Con La Serena, `/equipo` muestra el carrusel con «Barbero N de M»,
   operable con arrastre, teclado y botones; con Coquimbo, la grilla
   (HU-SUC-002 CA-05, CP-SUC-006).
2. Con Coquimbo no se descarga el código del carrusel (HU-SUC-002 CA-07).
3. Ningún re-render por evento de scroll (CP-PERF-006); con reducir
   movimiento no hay escala animada.
4. `accesibilidad-auditor` sin hallazgos.

> **Resultado de la construcción (2026-11-23):**
> - `TeamPage` elige la vista por sucursal (`TEAM_VIEW`): `TeamHoneycombView` (Coquimbo, el panal de siempre) y `TeamCarouselLaSerena`
>   (`lazy`, otro trozo del build). Se reutiliza `CardCarousel`, que suma la variante `glass` (flechas y puntos de vidrio gris
>   semitransparente; fondo sólido sin `backdrop-filter` o con `prefers-reduced-transparency`); tokens `--glass-bg` y `--glass-border`.
> - Tarjetas rectangulares de esquinas rectas con la foto a sangre y la franja con nombre y especialidades. La escala 1 / 0,92 y
>   la opacidad 1 / 0,5 salen de `data-active`, que marca el `IntersectionObserver` del carrusel: sin `setState` por scroll
>   (en vez de `MotionValue`). Con reducir movimiento no hay escala.
> - **Desviación:** el borde de neón es de la tarjeta visible en móvil; en escritorio, con tres tarjetas a la vez, es de la que
>   toca el cursor o el foco (el carrusel no distingue una «activa» entre varias visibles).
> - Pendiente: `accesibilidad-auditor`, y verlo en el preview.

> **Alcance ajustado (2026-11-23, decisión del usuario, al cerrar):** el criterio 4 (`accesibilidad-auditor` sin hallazgos) se cumple
> tras corregir los puntos de vidrio, la atenuación, el foco en móvil y el nombre de la tarjeta. Lo que queda pasa a `BR-033`: el foco
> que se pierde al deshabilitarse la flecha del borde y el aviso de «se abre en una pestaña nueva» en los enlaces a AgendaPro.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-107).

#### BR-108 — Enredaderas laterales del tema La Serena

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-104
- Estado: Hecho (2026-11-23, rama `feat/br-108-enredaderas` → master, PR #55)
- Historia de usuario: HU-SUC-002 (CA-06, CA-07)
- RF/RNF: `RF-SUC-007`, `RNF-A11Y-003`, `RNF-PERF-003`, `RNF-PERF-006`

**Origen (2026-11-23):** el usuario quiere «colocar algunas plantas en los
costados, en algunas secciones, con unas enredaderas». Decidió que la
primera versión la dibuje Claude en SVG y después evaluar rehacerla en Figma
o Illustrator.

Alcance:
1. `<SideVines side="left|right">` decorativo (`aria-hidden`), registrado en
   un mapa por sucursal: con Coquimbo no se renderiza ni se descarga.
2. Tallos con curvas y hojas estilizadas (inspiradas en el estampado de las
   capas) en los tokens hoja y madera. Las formas van en un archivo de datos
   aparte, para reemplazarlas por un SVG de Figma o Illustrator sin tocar el
   componente; la skill `svg-workflow` explica cómo exportarlo.
3. El tallo crece con `pathLength` ligado al scroll (`MotionValue`) y las
   hojas aparecen escalonadas; en móvil, una versión reducida u oculta.
4. Las secciones donde van las elige el usuario al revisar la primera
   versión.

Criterios de aceptación:
1. Con La Serena, las enredaderas crecen con el scroll sin tapar contenido
   ni recibir clics; con reducir movimiento se ven completas y quietas
   (HU-SUC-002 CA-06, CP-SUC-007).
2. Con Coquimbo no se renderizan ni se descargan (HU-SUC-002 CA-07).
3. Ningún re-render por scroll (CP-PERF-006) y el TBT móvil no empeora
   (CP-PERF-003).

> **Resultado de la construcción (2026-11-23):**
> - `BranchVines` envuelve una sección y le suma `SideVines` (izquierda, derecha o ambas) según un mapa `Record<Branch, …>`: con Coquimbo
>   es `null` y el trozo de La Serena (`lazy`) no se pide. La geometría (tallo y 11 hojas) está en `vineShapes.ts`, aparte del componente,
>   para reemplazarla por un SVG de Figma o Illustrator sin tocarlo.
> - El tallo se dibuja con `pathLength` y cada hoja se abre (escala y opacidad) al llegar el tallo a su altura; todo con `MotionValue`
>   de `useScroll`, sin estado. Con reducir movimiento se ve completa y quieta. `aria-hidden` y `pointer-events: none`.
> - En móvil, una franja de 24 px (el margen del contenido); en escritorio, 7,5 rem.
> - **Secciones de la primera versión (a elegir por el usuario):** Features y el bloque «Visítanos», con enredadera a los dos lados. En
>   Benefits y Reviews el contenido llega al borde izquierdo y la enredadera lo tapaba; quedaron sin ella.
> - Pendiente: verlas en el preview y elegir las secciones.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-108).

#### BR-110 — Textos por sucursal: una pestaña para cada landing

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-042, BR-106
- Estado: Hecho (2026-12-12; código en `feat/br-110-textos-por-sucursal` → master, PR #62; textos de La Serena en
  `docs/br-110-textos-la-serena` → master, PR #123; verificado en producción el 2026-12-12). Ver el
  [registro](registro-construccion.md#br-110).
- Historia de usuario: HU-CNT-002 (CA-04 .. CA-06)
- RF/RNF: `RF-CNT-010`, `RNF-CONF-003`, `RNF-DATOS-002`

**Origen (2026-11-23):** la portada de La Serena reutiliza los textos de la home de Coquimbo porque no existen
los suyos, y cada landing tiene textos distintos. El usuario decidió una pestaña por sucursal, con `textos` como
base común de lo que es igual.

Alcance:
1. Hoja: pestañas `textos-coquimbo` y `textos-la-serena` (`clave`, `valor`, como `textos`) y `textos` como base común.
2. Plugin de build (`vite-plugins/`), `schemas.ts` y `resolveContent.ts`: leer las tres pestañas, con el largo máximo por
   clave de siempre, y dejar en el contenido los textos de cada sucursal (ADR-008: se lee al construir).
3. `useSiteText()` resuelve la clave en este orden: pestaña de la sucursal activa, `textos`, valor por defecto del
   código (`ADR-010` nivel 2: un mapa por sucursal).
4. Migración sin romper producción: si `textos-coquimbo` no existe, Coquimbo usa `textos`. Orden: primero el código;
   después el dueño crea las pestañas y mueve a `textos-coquimbo` las filas que hoy están en `textos` y son de Coquimbo.
5. Respaldo en el repo (`src/content/snapshot/`) y guía de la hoja (`docs/`, con su test) al día.
6. El dueño escribe los textos de La Serena (las claves de la home: `hero.*`, `cta1.*`, `cta2.*`, etc.).

> **Alcance ajustado (2026-12-12, decisión del usuario):** el desarrollador escribe una propuesta de los textos de La
> Serena en `docs/contenido/textos-la-serena.csv`, apoyada en las fotos de la sesión (`BR-121`); el usuario o el dueño
> la revisa y la pega en la hoja. `docs/contenido/textos.csv` queda solo con la promo (`promo.*`): el resto ya estaba
> en las pestañas de cada sucursal. La pestaña `textos` publicada repite `promo.activa` en las cuatro filas de la
> promo, y el usuario la corrige en la hoja.

Fuera de alcance: las fotos de cada landing (ticket aparte, con el mismo criterio de pestaña por sucursal) y el
prerender (`BR-034`).

Criterios de aceptación:
1. Una clave en `textos-la-serena` cambia solo la portada de La Serena (HU-CNT-002 CA-04, CP-CNT-010).
2. Una clave que solo está en `textos` se ve en las dos sucursales (HU-CNT-002 CA-05).
3. Sin la pestaña `textos-coquimbo`, Coquimbo se ve igual que antes, sin textos vacíos (HU-CNT-002 CA-06).
4. Un valor sobre el largo máximo se rechaza con aviso en el build y se usa el siguiente de la cadena (HU-CNT-002 CA-03).
5. Verificado de punta a punta con una hoja local de tres pestañas, como el test de `BR-042`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-110).

#### BR-111 — Rendimiento y SEO de las portadas: lo que dejó la auditoría de la épica M

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-106, BR-133 (desde 2026-11-30)
- Estado: Hecho (2026-12-10, ramas `fix/br-111-rendimiento-seo-portadas` y `fix/br-111-titulos-sucursales` → master, PR #112).
  Construcción y verificación en el [registro](registro-construccion.md#br-111).
- Historia de usuario: no aplica — deuda técnica de rendimiento y SEO.
- RF/RNF: `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-SEO-001`, `RNF-SEO-002`

**Origen (2026-11-23):** `seo-performance-auditor` sobre la épica M y el Lighthouse móvil de producción. El LCP de fondo (5,3 a 5,6 s
en las tres rutas) no es de este ticket: es `BR-034`.

Alcance (cada punto con su medición antes y después, y de a uno):
1. Quitar el preload de las imágenes del hero de Coquimbo de `index.html` para `/` y `/la-serena`, donde se descargan sin usarse
   (100 a 198 KB, con `fetchpriority="high"`). Si se inyecta desde el script de arranque, cambia su hash en la CSP de `vercel.json`
   y hay que actualizar `src/test/vercelConfig.test.ts`.
2. `HomePage` con `lazy` en `src/App.tsx`, como `LaSerenaPage`, para que `/` y `/la-serena` no bajen el hero ni CTA1 de Coquimbo.
3. `/` con elección guardada: precargar el trozo de la portada de esa sucursal, para acortar la cadena de redirección.
4. Neutralizar título y descripción de `location` y `about` en `ROUTES`, que dicen solo «Coquimbo».
5. `url` y `@id` del `HairSalon` de cada sucursal en `structuredData.ts`: apuntan siempre a `/ubicacion`; usar la ruta de cada portada
   o documentar que `/ubicacion` es la ficha canónica.
6. Menores: `srcset` en las fotos del selector, y un test que compare los precios del `ItemList` de `index.html` con los servicios.

> **Alcance ajustado (2026-11-30, decisión del usuario, auditoría SEO del selector):** el punto 1 suma, en `/`, precargar
> las fotos del selector (`branch_coquimbo_697w`, `branch_la_serena_874w`), que son el LCP de esa ruta, en lugar del hero
> de Coquimbo. Solo en `/` y para quien no tiene sucursal guardada (quien la tiene pasa a su portada, punto 3). Si el preload
> se inyecta desde el script de arranque, aplica la misma nota del punto 1 sobre el hash de la CSP. Se adopta solo si la
> medición mejora el LCP de `/` sin empeorar el de `/coquimbo` ni el de `/la-serena`. Criterio extra: en `/` sin sucursal
> guardada, las dos fotos del selector se piden con prioridad alta antes que el JS de la app (pestaña Network en el preview),
> y el LCP de `/` (mediana de 3) no empeora frente a la línea base de `BR-106` (`RNF-PERF-001`).
>
> **Alcance ajustado (2026-11-30, decisión del usuario, después de la nota anterior):** `/` pasa a ser la portada de
> Coquimbo (`BR-133`), así que:
> - **Punto 1:** en `/` el preload del hero de Coquimbo pasa a ser el correcto y se mantiene. Solo queda quitarlo de
>   `/la-serena`. La nota anterior (precargar las fotos del selector en `/`) queda **retirada**: el selector solo se ve
>   en el modal de `BR-134`, que se abre con un clic y no es el LCP de ninguna ruta.
> - **Punto 2:** `HomePage` es la portada de `/` y sigue cargándose sin `lazy`. Queda solo que `/la-serena` no baje el
>   hero ni CTA1 de Coquimbo.
> - **Punto 3:** aplica solo a `/` con La Serena guardada (pasa a `/la-serena`): precargar el trozo de `LaSerenaPage`.
> - **Punto 6:** el `srcset` de las fotos del selector sigue vigente, ahora dentro del modal.
> - Los criterios 1 a 3 se leen con `/` como portada de Coquimbo: en `/la-serena` no se descarga ninguna imagen del hero
>   de Coquimbo, y Lighthouse se mide en `/` y `/la-serena`. Depende además de `BR-133`.

> **Alcance ajustado (2026-12-10, decisión del usuario, al arrancar):**
> - **Punto 1:** desde `BR-138`, el LCP móvil de `/la-serena` es la foto del local. El preload que se quita de esa ruta
>   se reemplaza, si la medición lo respalda, por el de esa foto.
> - **Punto 3:** además de la redirección, con La Serena guardada `HomePage` alcanza a montarse bajo la cortina antes de
>   `/la-serena` (hallazgo del cierre de `BR-133`). Precargar el trozo de `LaSerenaPage` apunta también a eso.
> - **Punto 4:** `/ubicacion` y `/nosotros` nombran las dos sucursales en el título y la descripción.
> - **Punto 5:** el `url` de cada `HairSalon` es la portada de su sucursal (`/` y `/la-serena`), y su `@id` sale de
>   esa URL.
> - **Punto 6:** el `ItemList` de servicios sale de `index.html`. Lo genera `routeHead` desde los servicios de la hoja,
>   solo en `/servicios`, que es donde se ven, en vez de compararlo con un test. El `srcset` de las fotos del selector
>   pasa a `BR-134`, que decide el tamaño del modal; hoy el selector no se monta en ninguna ruta.
>
> **Alcance ajustado (2026-12-10, al medir):** el **punto 2 no aplica**. Desde `BR-138` la portada de La Serena usa `CTA1`
> y `SocialProof2`, así que no es código de Coquimbo. Lo exclusivo de `HomePage` pesa 4,6 KB de JS y 3,1 KB de CSS
> comprimidos, y sacarlo de `/la-serena` obliga a cargar `HomePage` con `lazy`, lo que la nota del 2026-11-30 descarta.
> Por lo mismo, el criterio 2 y la mención de `CTA1` en el criterio 1 se leen sin `CTA1`: `/la-serena` baja su foto
> `hero_model_left_profile` porque `CTA1` es parte de esa portada.

Criterios de aceptación:
1. En `/` y `/la-serena` no se descarga ninguna imagen del hero de Coquimbo (pestaña Network en el preview) (RNF-PERF-001).
2. `/` no baja el JS de la home de Coquimbo, y el tamaño del trozo inicial no sube (RNF-PERF-003).
3. Lighthouse móvil de `/`, `/la-serena` y `/coquimbo` (mediana de 3): TBT y CLS no empeoran frente a la línea base del registro de `BR-106`
   y el SEO se mantiene en 100 (RNF-SEO-001).
4. `seo-performance-auditor` sin hallazgos sobre estos puntos.

El detalle y las rutas de los archivos están en [`handoff-excepciones-epica-m-2026-11-23.md`](./handoff-excepciones-epica-m-2026-11-23.md).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-111).

#### BR-112 — Verde hoja mate para los hover y los contornos del tema La Serena

- Prioridad: P2 · Esfuerzo: XS · Depende de: BR-104
- Estado: En curso
- Historia de usuario: HU-SUC-002 (CA-01)
- RF/RNF: `RF-SUC-005`, `RNF-A11Y-004`

**Origen (2026-11-24):** el usuario ya había pedido un verde opaco, como el de las hojas, para algunos detalles (`BR-104` lo aplicó a los
enlaces de la barra y del pie y al botón fantasma de CTA2). Ahora pide extenderlo a los contornos y a los hover, que le parecen
más interesantes que el café de hoy (`--color-brand-primary-hover`, el café tierra oscuro).

Alcance:
1. En `:root[data-branch="la-serena"]`, `--color-brand-primary-hover` pasa de `--color-earth-deep` a `--color-leaf`. Es el alias de todo lo que
   se enciende o se contornea con el color de hover: fondo de los botones en hover, bordes de la barra, trazos de los hexágonos de CTA1, láseres y
   destellos de SocialProof1, cola de la barra de progreso y el spinner.
2. Token nuevo `--color-hover-fill`: en `:root` vale `--color-brand-primary` (Coquimbo no cambia) y en La Serena, el verde hoja. Lo usan los hover que se
   rellenan o se contornean con el color de marca (botón de la barra y su brillo, pie, diálogo, filtros de vidrio, botones de CTA2, Nosotros y FAQ).
3. Botones del hero de La Serena y de CTA1 en hover: verde hoja con texto hueso. El `a:hover` global pintaba el texto de café (de ~2:1 sobre el fondo oscuro, y casi invisible en el botón fantasma); ahora el color del texto se fija. En CTA1, tokens `--color-cta-hover-*` y `--color-cta-ghost-hover-*`, que en Coquimbo valen lo que ya tenían.
4. **Decisión del usuario (2026-11-26):** el texto de los botones «Agendar» en hover es ámbar (`#dc8018`) y su relleno, un **verde hoja oscuro** (`--color-leaf-deep`, `#283224`): sobre el verde hoja el ámbar daba 2,2:1; sobre el oscuro, 4,5:1. El hover del botón principal de CTA2, que no fijaba el color del texto (quedaba café sobre verde), usa los tokens `--color-btn-hover-*`, que en Coquimbo valen lo de siempre.
5. La barra de progreso va de verde hoja a ámbar en La Serena (tokens `--color-progress-from` y `--color-progress-to`); en Coquimbo, de rojo a rojo vivo como antes.
6. Los pares de contraste del hover quedan cubiertos en `laSerenaTheme.test.ts`.

Criterios de aceptación:
1. Con La Serena, el hover de los botones, los bordes en hover y los contornos decorativos usan el verde hoja; con Coquimbo, el rojo de siempre
   (HU-SUC-002 CA-01).
2. El texto del botón sobre el verde cumple 4,5:1 y el verde, como contorno o gráfico, 3:1 sobre el fondo y sobre las secciones alternas (RNF-A11Y-004).
3. `design-tokens-auditor` sin colores fuera de los tokens, y el e2e de contraste pasa en las dos sucursales.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-112).

#### BR-113 — Tema La Serena «Taller verde»: serif de display, verde hoja como marca y café de apoyo

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-104, BR-112
- Estado: Hecho (2026-11-27, rama `feat/br-113-tema-la-serena-taller-verde` → master, PR #68)
- Historia de usuario: HU-SUC-002 (CA-01, CA-09)
- RF/RNF: `RF-SUC-005`, `RF-SUC-008`, `RNF-A11Y-004`, `RNF-PERF-001` .. `RNF-PERF-003`

**Origen (2026-11-27):** el usuario pidió style tiles para las dos sucursales. El estado actual mostró que La Serena solo se
diferencia de Coquimbo por el color (misma tipografía Anton + Montserrat). Se compararon cuatro variantes (A «Taller», B «Ámbar
encendido», C «Jardín luminoso», D «Taller verde») y el usuario eligió **D**: la serif cálida de A con el verde hoja de C como
marca. Los tiles están en el lienzo «Royce · Style tiles» (variante D).

> **Alcance ajustado (2026-11-27, decisión del usuario):** el color de marca de La Serena pasa de café tierra a verde hoja. Esto
> reemplaza lo fijado el 2026-11-23 en `HU-SUC-002` («café tierra, color de marca de los botones») y el café tierra deja de ser
> `--color-brand-primary`. Se mantiene lo decidido el 2026-11-26 en `BR-112`: el hover de «Agendar» es ámbar sobre verde hoja oscuro.

Alcance:
1. Bajo `:root[data-branch="la-serena"]`: `--color-brand-primary` pasa de `--color-earth` a `--color-leaf` y
   `--color-brand-primary-hover` pasa de `--color-leaf` a `--color-leaf-deep` (con la marca en verde, el hover no puede seguir
   siendo el mismo verde). El café tierra queda como alias nuevo de apoyo (etiquetas, subrayado de enlaces y contorno del foco del
   teclado). Revisar los tokens de `BR-112` que dependían de que la marca fuera café (`--color-hover-fill`, `--color-detail`,
   `--color-hover-text`, `--color-progress-from`).
2. Tipografía: `--font-family-display` bajo La Serena pasa a Fraunces, para titulares, títulos de tarjeta y precios (Montserrat sigue
   en el cuerpo). Coquimbo conserva Anton. La fuente se autoaloja (hoy hay `@fontsource/anton` y `@fontsource-variable/montserrat`):
   **dependencia nueva `@fontsource-variable/fraunces`, a confirmar con el usuario antes de instalarla**, y debe cargarse solo con
   La Serena y con una fuente de respaldo de métricas parecidas para no mover el layout.
3. Esquinas de 4 px en botones y tarjetas de La Serena (los tokens `--radius-*` actuales llegan a 8 y 12 px); Coquimbo no cambia.
4. Veta de madera como remate fino: token de gradiente CSS (sin imágenes) para el filo de bandas y el pie, solo en La Serena.
5. Pares de contraste nuevos en `laSerenaTheme.test.ts`, y una prueba de que los tokens de `:root` (Coquimbo) no cambian.
6. Nota en `ADR-010` con la decisión y la fecha, y actualizar el tile si algún valor cambia al implementar.

Criterios de aceptación:
1. Con La Serena, el texto blanco sobre el botón de marca (verde hoja) da ≥ 6,6:1; el hover (ámbar sobre verde hoja oscuro), ≥ 4,5:1;
   el verde hoja como texto da ≥ 5,9:1 sobre el hueso y ≥ 5,2:1 sobre la arena (HU-SUC-002 CA-01, RNF-A11Y-004).
2. El anillo de foco del teclado en La Serena se ve (≥ 3:1 contra el fondo) en botones y enlaces (RNF-A11Y-004).
3. Con La Serena, titulares y precios se muestran en Fraunces; con Coquimbo, en Anton, sin cambios visuales (HU-SUC-002 CA-09,
   `CP-SUC-008`).
4. Con Coquimbo no se descarga Fraunces, y `/la-serena` en Lighthouse móvil cumple `RNF-PERF-001` .. `RNF-PERF-003` (CLS sin cambio
   por el cambio de fuente) (HU-SUC-002 CA-07, CA-08).
5. `design-tokens-auditor` sin colores ni radios fuera de los tokens, y el e2e de contraste pasa en las dos sucursales.
6. Verificado en el preview de Vercel, no solo en `npm run dev` (DoD, `engineering-guidelines.md` §6).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-113).

#### BR-114 — Hero cinematográfico de `/la-serena`: título que sube, subtítulo letra por letra y carruseles laterales

- Prioridad: P2 · Esfuerzo: L (se propone partir: intro y carruseles) · Depende de: BR-113 (fuente y colores del tema)
- Estado: En curso (rama `feat/br-114-hero-cinematografico-la-serena`; faltan las fotos del dueño y recuperar el rendimiento, ver registro)
- Historia de usuario: HU-SUC-002 (CA-04 ajustado, CA-08, CA-10)
- RF/RNF: `RF-SUC-009`, `RNF-PERF-001` .. `RNF-PERF-003`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-DATOS-002`

**Origen (2026-11-27, decisión del usuario):** con dos mockups («Resumen», versión Coquimbo y versión La Serena) el usuario pidió
para la portada de La Serena un hero «super cinematográfico»: empieza en blanco, con un símbolo que invita a hacer scroll; las
palabras aparecen con efectos de entrada distintos; el título grande entra desde abajo y se acomoda arriba al centro; el subtítulo
aparece letra por letra; después los bordes se encogen hacia adentro para dar espacio a dos carruseles laterales de fotos, uno que
sube y otro que baja solos, con tarjetas que aparecen animadas, y de ahí se pasa a la siguiente sección. Va **solo en `/la-serena`**
y reemplaza a `HeroLaSerena` (`BR-106`). El subtítulo del mockup («donde la calidad se la roba») se cambia por un texto sin
chilenismo (decisión del usuario, 2026-11-27).

> **Alcance ajustado (2026-11-27, decisión del usuario):** de las tres direcciones de `diseno-visual` el usuario eligió la A
> («intro y telón») con dos cambios: (1) la secuencia **entera** depende del scroll, y (2) empieza con **«Barbería Royce»** en grande
> con el estilo del tema (de `SITE.brand`), que al hacer scroll se deshace en partículas que salen en todas direcciones hasta dejar
> la pantalla en blanco; recién entonces suben el título, el subtítulo letra por letra, las tarjetas y, al final, los carruseles.
> La marca es el `h1`: se ve al cargar sin scroll, así que el LCP no depende de la secuencia. El punto 2 del alcance queda así.

Alcance:
1. Contenido del mockup, editable desde la hoja con `useSiteText()` (claves nuevas con respaldo en `texts.ts`, `ADR-008`): título
   «Tu estilo, nuestra pasión», subtítulo «En nuestra barbería transformamos tu corte en una expresión personal. Disfruta de un
   servicio premium y exclusivo, donde la calidad es lo primero.» y tres puntos con ícono (cortes que marcan tendencia, experiencia
   premium, atención personalizada). Más el botón «Agendar Sesión» con la URL de la sucursal (`useBookingUrl`).
2. Secuencia: fondo claro con indicador de scroll; título que sube y se fija arriba al centro; subtítulo letra por letra; puntos
   con entradas distintas. Bordes que se encogen hacia el centro y abren dos carruseles verticales automáticos (uno sube y otro
   baja) con tarjetas que entran animadas; al terminar, la página sigue a la siguiente sección. El ritmo (qué parte va sola al
   cargar y qué parte depende del scroll) se elige entre las direcciones que propone la skill `diseno-visual`.
3. Móvil primero (`ADR-009`): en celular los carruseles van arriba y abajo del texto, o uno solo, en vez de a los costados.
4. Animación con `MotionValue` (nunca `setState` por scroll), sin leer `window.lenis`; con «reducir movimiento», todo aparece
   completo y quieto, y los carruseles no se mueven solos.
5. El código se carga con `lazy()` solo en La Serena (`HERO_VARIANTS`), como el hero actual.

Criterios de aceptación:
1. Con JavaScript activo o no, y sin hacer scroll, el título y el subtítulo existen en el DOM y quedan visibles en menos de 1 s
   desde la carga; el `h1` es único (HU-SUC-002 CA-10, `CP-SUC-009`).
2. El título entra desde abajo y queda arriba al centro; el subtítulo aparece letra por letra, pero un lector de pantalla lo lee
   entero de una vez (HU-SUC-002 CA-10).
3. Al hacer scroll, los bordes se cierran y aparecen los dos carruseles, uno subiendo y otro bajando, que se pausan con el
   cursor encima o con el foco, y se detienen con «reducir movimiento» (`RNF-A11Y-003`).
4. Sin `setState` por evento de scroll (test), y textos leídos con `useSiteText()` (`RNF-DATOS-002`).
5. `/la-serena` en Lighthouse móvil: LCP, CLS y TBT no empeoran contra la línea base medida antes del cambio (HU-SUC-002 CA-08).
6. Con Coquimbo no se descarga el código del hero (HU-SUC-002 CA-07).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-114).

#### BR-115 — Logo BR en SVG en la barra y el pie, con el color de marca de cada sucursal

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-104 (los alias de marca por sucursal)
- Estado: En curso (rama `feat/br-115-logo-svg`, montada sobre la de BR-114 hasta que se fusionen BR-113 y BR-114)
- Historia de usuario: HU-SUC-002 (CA-01)
- RF/RNF: `RF-NAV-001`, `RNF-A11Y-004`

**Origen (2026-11-27, decisión del usuario):** el dueño entregó el monograma BR en vector (`src/assets/logo-RB.svg`, dos trazados
dorados `#c8a746`). El logo de hoy es un PNG rojo con fondo negro (`royce-barber-logo.png`): en la barra y el pie hay que ocultar su
recuadro con `mix-blend-mode: lighten`, y sobre el fondo claro y el verde de La Serena queda como un parche. El usuario pidió
implementar el SVG en la barra y el pie, en las dos sucursales, y **con el color de marca de cada tema** (verde hoja en La Serena, rojo
en Coquimbo) en vez de su dorado original; el dorado no entra a las paletas.

Alcance:
1. Componente `BrandMark` (`src/components/common/BrandMark/`): SVG en línea con los dos trazados del archivo de origen, sin color
   propio (`currentColor`) y con nombre accesible que sale de `SITE.name`.
2. La barra y el pie lo usan en lugar de las imágenes `royce-barber-logo_*.webp`, con el color `--color-brand-primary`; se quita el
   `mix-blend-mode`. Las imágenes `.webp` y el PNG se quedan en el repo si algo más los usa (favicon, JSON-LD, manifest, OG).
3. Un test comprueba que los trazados del componente son los del archivo `src/assets/logo-RB.svg`.

Criterios de aceptación:
1. En la barra y el pie, el logo se ve con el color de marca de la sucursal activa y sin recuadro (HU-SUC-002 CA-01).
2. El logo tiene nombre accesible y contraste ≥ 3:1 contra el fondo de la barra y del pie en las dos sucursales (RNF-A11Y-004).
3. Ningún hex nuevo en componentes ni en CSS (`design-tokens-auditor`), y no se pide ninguna imagen del logo en la barra ni en el pie.
4. Verificado en el preview de Vercel (DoD).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-115).

#### BR-116 — Contraste de «Respaldados por los mejores» y de CTA1 en La Serena

- Prioridad: P1 · Esfuerzo: S · Depende de: BR-113
- Estado: Hecho (2026-12-11, commits `816e304` y `28ef529` en master; verificado el 2026-12-11). Ver el
  [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-SUC-002 (CA-01)
- RF/RNF: `RNF-A11Y-004`

**Origen (2026-11-27):** revisión visual de `/la-serena` sección por sección (capturas a 1440 px). En SocialProof1 el testimonio
sobre el pentágono oscuro se lee mal y «Artista Urbano Chileno» casi no se ve; en CTA1 el título queda sobre una capa translúcida
café-oliva que lo ensucia. Es un posible incumplimiento de `RNF-A11Y-004`.

**Causa:** (confirmada leyendo los CSS) tokens pensados para el fondo de Coquimbo. En CTA1, en escritorio el texto va sobre el hexágono
de marca pero usa `--color-brand-white`, que en La Serena es espresso: ≈2,4:1 sobre el verde. En SocialProof1, la tarjeta es
`--color-brand-white` (espresso) y el cargo del autor usa `--color-text-secondary` y «Cliente hace N años», `--color-neutral-600`, grises para
tarjeta blanca: ≈2:1.

**Arreglo:** CTA1 usa `--color-on-primary` (el texto sobre un relleno de marca) en escritorio; SocialProof1 deriva el cargo y el distintivo de
`--color-brand-background` (75 % y 70 %). Coquimbo no cambia de valor. Pares y reglas en `src/test/laSerenaContrast.test.ts`.

Criterios de aceptación:
1. Todo texto de SocialProof1 y CTA1 cumple 4,5:1 (3:1 si es grande) en las dos sucursales (HU-SUC-002 CA-01, `RNF-A11Y-004`).
2. El e2e de contraste cubre esas dos secciones con La Serena activa.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-116).

#### BR-117 — Beneficios de La Serena: carrusel horizontal automático con tarjetas y textos encima

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-113, BR-121 (fotos; mientras, encuadres de la foto disponible)
- Estado: En curso (rama `feat/br-117-beneficios-la-serena`; código y tests listos con una dirección elegida por mí, falta que la veas y el preview de Vercel)
- Historia de usuario: HU-SUC-002 (CA-11)
- RF/RNF: `RF-SUC-010`, `RNF-A11Y-003`, `RNF-PERF-003`

**Origen (2026-11-27, decisión del usuario):** después del hero, `/la-serena` repite las secciones de Coquimbo y tres de ellas dicen
casi lo mismo (hero, Beneficios y Features). El usuario no quiere sacar Beneficios: quiere una **variante para La Serena**, parecida
a Beneficios y a los carruseles del hero, con un **carrusel horizontal automático de fotos y, encima, tarjetas y textos**. Es el
nivel 3 de `ADR-010` (variante de sección, cargada con `lazy()` solo en La Serena). Coquimbo conserva su Beneficios.

> **Alcance ajustado (2026-11-27, decisión del usuario, tras ver la primera versión):** (1) la sección ocupa el alto del espacio visible
> (la ventana menos la barra) y la franja de fotos solo empieza a moverse cuando la sección encaja en él, no antes, y desde entonces sigue
> girando aunque se scrollee a otra sección (segundo pedido del mismo día); (2) lleva animaciones
> con el scroll para que el conjunto sea acorde y deleite, y (3) el scroll deja la vista quieta unos segundos antes de pasar a la
> siguiente sección. Se resolvió como una escena fija en escritorio (como la de Coquimbo, `usePinnedScene`): el contenedor mide 2,9 pantallas,
> el scroll arma la escena en la primera mitad (velo, zoom de la franja, título, subtítulo y las tres tarjetas en secuencia) y la segunda
> mitad asienta la vista con la franja corriendo. En el celular no se fija: las tarjetas entran una vez al llegar a la vista.

Alcance:
1. Variante de Beneficios para La Serena: una franja de fotos pegadas, sin marco, que avanza sola en horizontal (como los carruseles
   del hero), y sobre ella el título, el texto y las tarjetas de beneficios (los mismos textos editables de hoy).
2. Se pausa con un botón; con «reducir movimiento» queda quieta. **No se pausa con el cursor ni con el foco** (corrección del 2026-11-27: la sección llena la ventana, así que el puntero casi siempre está encima y la franja casi nunca corría).
3. La dirección visual exacta se elige con la skill `diseno-visual` (tres direcciones) antes de escribir código.

Criterios de aceptación:
1. Con La Serena, Beneficios muestra la franja de fotos en movimiento con las tarjetas encima; con Coquimbo, la sección de siempre, y
   su código no se descarga (HU-SUC-002 CA-11, `CP-SUC-010`).
2. La franja se puede pausar con el botón y queda quieta con «reducir movimiento» (`RNF-A11Y-003`); el cursor encima no la pausa.
3. Los textos sobre las fotos cumplen 4,5:1 (`RNF-A11Y-004`), y el TBT de `/la-serena` no empeora (`RNF-PERF-003`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-117).

#### BR-118 — CTA1 de La Serena: variante propia

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-113, BR-116
- Estado: Propuesta
- Historia de usuario: HU-SUC-002 (CA-01, CA-02)
- RF/RNF: `RF-SUC-005`, `RNF-A11Y-004`

**Origen (2026-11-27):** revisión de `/la-serena`: CTA1 es el de Coquimbo recoloreado, con la foto de un cliente de Coquimbo y
cuadrados verdes y oliva superpuestos. Es lo primero que se ve después del hero.

Alcance:
1. Rediseño con la skill `diseno-visual` (tres direcciones), usando el lenguaje del hero (neón de rectángulos, Fraunces, filo de
   madera, fotos pegadas a los bordes).
2. Foto del local de La Serena cuando llegue (`BR-121`).

Criterios de aceptación:
1. Con La Serena, CTA1 tiene una composición propia, distinta de la de Coquimbo; con Coquimbo no cambia (HU-SUC-002 CA-02).
2. Contraste según `RNF-A11Y-004` y botón de reserva con la URL de la sucursal.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-118).

#### BR-119 — «Respaldados por los mejores» (SocialProof1) de La Serena: variante propia

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-113, BR-116
- Estado: Propuesta
- Historia de usuario: HU-SUC-002 (CA-01, CA-02)
- RF/RNF: `RF-SUC-005`, `RNF-A11Y-004`

**Origen (2026-11-27):** revisión de `/la-serena`: la escena fija de SocialProof1 es la de Coquimbo con un pentágono oscuro y cuadrados
tenues; el testimonio es el de Coquimbo.

Alcance:
1. Rediseño con la skill `diseno-visual` (tres direcciones), con el lenguaje del hero.
2. Testimonios de clientes de La Serena cuando el dueño los entregue (pestaña `textos-la-serena` o la de opiniones).

Criterios de aceptación:
1. Con La Serena, la sección tiene una composición propia; con Coquimbo no cambia (HU-SUC-002 CA-02).
2. Contraste según `RNF-A11Y-004`.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-119).

#### BR-120 — Features en La Serena: decidir si se mantiene, cambia o se reemplaza

- Prioridad: P3 · Esfuerzo: S · Depende de: BR-117
- Estado: Bloqueada (decisión del usuario)
- Historia de usuario: HU-SUC-002 (CA-02)
- RF/RNF: `RF-SUC-005`

**Origen (2026-11-27):** «Innovación y calidad en cada detalle» repite lo que ya dicen el hero y Beneficios, y sus textos son de
relleno («Masajes relajantes», «Atención de chef»). El usuario prefirió no sacar secciones por ahora (2026-11-27).

Alcance:
1. Con Beneficios ya rehecho (`BR-117`), decidir con el usuario si Features se queda, cambia de forma o se reemplaza en `/la-serena`
   por otra sección (servicios destacados con precio, ubicación y horario, o galería del local).

Criterios de aceptación:
1. La decisión queda registrada con fecha en esta ficha y, si hay cambio, en un ticket propio.

#### BR-121 — Fotos y textos propios de La Serena

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-110
- Estado: Hecho (2026-12-12, ramas `refactor/br-144-imagenes` y `fix/br-121-velo-cta2` → master, PR #120 y #121; textos con
  `BR-110`, PR #123; verificado en producción el 2026-12-12). Ver el [registro](registro-construccion.md#br-121).
- Historia de usuario: HU-SUC-002 (CA-01), HU-CNT-002 (CA-04 .. CA-06)
- RF/RNF: `RF-CNT-010`, `RNF-PERF-004`

**Origen (2026-11-27):** `/la-serena` usa fotos de Coquimbo (CTA1, SocialProof2, CTA2) y una sola foto del local repetida en los
carruseles del hero (`heroLaSerenaImages.ts`). Sin contenido propio, ningún rediseño evita que parezca la otra sucursal.

> **Alcance ajustado (2026-12-11, decisión del usuario):** las fotos ya no se optimizan con `npm run optimize:images`, que `BR-144`
> elimina. Los originales entran a `src/assets/photos/la-serena/` y se registran en `photos.ts`; las variantes las genera el build.
> Si las fotos llegan antes de que `BR-144` esté Hecho, se espera a ese ticket o se usa el script actual y se migran después dentro
> de `BR-144`.

> **Alcance ajustado (2026-12-12, decisión del usuario):**
>
> **Las fotos llegaron.** Es una sesión profesional del local de La Serena: 350 fotos verticales de 3072 × 4608 px (3,5 GB), en
> `Downloads\wetransfer_royce-space_2026-11-20_0040` del equipo del desarrollador. **No entran todas al repo:** solo las elegidas,
> como originales reducidos a 2400 px en el lado mayor.
>
> **Cómo se eligieron.** Por composición (un solo foco, mirada y gesto hacia el mensaje, espacio limpio para el texto, sin repetir la
> misma ráfaga) y con mapas de saliencia de DeepGaze IIE. La herramienta está fuera del repo (`AppData\Local\saliency-tools`); la
> concentración es la parte de la atención que cae en el 10 % más caliente de la foto.
>
> | Sección | Foto | Lo que muestra el mapa de saliencia |
> |---|---|---|
> | Hero | `DSC05202` (alternativa `DSC05204`) | Las dos caras; el cliente es lo más caliente; 76 % |
> | CTA1 | `DSC05235` | La cara del barbero y después el producto; 79 % |
> | SocialProof2 | `DSC05290` (resultado) y `DSC05406` (navaja) | Perfil y fade, 78 %; la navaja en el centro, 59 % |
> | CTA2 | `DSC05249` (el barbero mira a cámara) | La cara del barbero; 74 % |
> | Beneficios (`BR-117`) | `DSC05508` (la capa con el logo) | El logo; 83 % |
>
> **Descartadas:**
> - fotos con gorros de Navidad (estacionales);
> - la lata de una marca ajena;
> - el barbero apuntando una cámara;
> - la vitrina como tarjeta, porque la atención se dispersa (47 %);
> - `DSC05409` y `DSC05518`, por la misma razón.
>
> Cada recorte final (móvil y escritorio) se vuelve a pasar por el modelo **sobre una captura de la página**, con el texto encima;
> la tabla es de la foto completa.
>
> **El dueño confirma antes de publicar** la autorización de las personas que aparecen. El cliente del corte parece menor de edad,
> así que hace falta la de sus padres (`HU-INFO-007` RN-03). Las fotos de los barberos también tocan `BR-142`.
>
> **Autorización (2026-12-12, informada por el usuario):** hay autorización para publicar las fotos de la sesión.

> **Criterio 3 (2026-12-12, decisión del usuario):** se cierra con la tabla de resultados de la saliencia en el registro;
> las capturas y los mapas no entran al repo.

> **Alcance ajustado (2026-12-12):** `SocialProof2` no muestra fotos, así que `DSC05290` y `DSC05406` van a las tarjetas de
> los carruseles y a `BR-159`. Las tarjetas de los carruseles del hero y de Beneficios usan 8 fotos de la sesión. En CTA2, el
> velo funde hacia el fondo de la sección: `--color-brand-white` es oscuro en La Serena y dejaba el texto oscuro sobre fondo
> oscuro (el defecto ya existía con la foto de Coquimbo).

Alcance:
1. Recibir del dueño de 8 a 12 fotos del local de La Serena y algunas del equipo, optimizarlas (`npm run optimize:images`) y usarlas en
   el hero, CTA1, SocialProof2, CTA2 y la variante de Beneficios (`BR-117`), por sucursal (nivel 2 de `ADR-010`).
2. Textos de La Serena en la pestaña `textos-la-serena` de la hoja (`BR-110`).

Criterios de aceptación:
1. Con La Serena no se ve ninguna foto del local de Coquimbo (HU-SUC-002 CA-01).
2. Las fotos nuevas cumplen el peso y las dimensiones de `RNF-PERF-004`.
3. (2026-12-12) Las capturas de cada sección con su foto nueva, a 390 y 1440 px, pasan por el mapa de saliencia y el foco cae en el
   sujeto de la foto o en el titular, no en el fondo ni en una ventana brillante. Las capturas y los mapas quedan en el registro de
   construcción.
4. (2026-12-12) La autorización de las personas que aparecen está confirmada por el dueño, con fecha, en esta ficha.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-121).

#### BR-159 — Sección de promesa y garantías de calidad con fotos reales

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-121 (las fotos elegidas y su autorización), BR-110 (textos por sucursal)
- Estado: En curso (2026-12-12, rama `feat/br-159-seccion-promesa`, PR #126; implementada el 2026-12-14. No pasa a Hecho hasta
  tener el criterio 4 (confirmación del dueño de cada pilar y autorización de las personas de las fotos nuevas) y la revisión
  del usuario en el preview de Vercel, que pide inicio de sesión)

> **Pilares (2026-12-12, decisión del usuario):** el trofeo es de la barbería y por ahora se publican los cuatro pilares.
> Si el dueño retira alguno, se quita de la hoja sin tocar el código.

> **Dirección visual (2026-12-12, decisión del usuario):** de tres direcciones (A: grilla de cuatro tarjetas; B: promesa y
> pruebas editorial; C: escena fija con fotos a sangre), eligió la **B**. En el celular, la frase arriba y cuatro filas con la
> foto vertical al 40 % del ancho, número 01–04 (como las tarjetas del hero), título y una línea; en escritorio, la frase
> fija con `position: sticky` mientras pasan las pruebas. Un solo gesto: cada foto se revela con un corte diagonal
> (`clip-path`), sin animación con `prefers-reduced-motion`. El usuario remarcó que lo importante es darle una nueva cara a
> `/nosotros`; el alcance sigue siendo solo la sección de promesa (2026-12-12): en `/nosotros`, con La Serena, **reemplaza
> a «¿Por qué elegirnos?»** (`WHY_US`); con Coquimbo esa página queda igual. El resto de `/nosotros` no cambia en este ticket.
> La intención (palabras del usuario): «darle una nueva cara estética, un estilo más moderno».
>
> **Fotos repetidas (2026-12-12, decisión del usuario):** los pilares conservan sus cuatro fotos, porque son la prueba. En
> los carruseles de la landing de La Serena, el trofeo, el fade y la navaja se reemplazan por otras tres fotos de la sesión,
> elegidas con el mapa de saliencia. CTA1 conserva la suya. Con eso, la franja va entre los carruseles y las reseñas.
>
> **Retirar un pilar desde la hoja (2026-12-12, decisión del usuario):** una fila `SI`/`NO` por pilar en la pestaña
> `textos-la-serena` (`promesa.premiados.activo`, `promesa.higiene.activo`, `promesa.precision.activo`,
> `promesa.productos.activo`), con `SI` por defecto, igual que `promo.activa`. Una celda vacía deja el valor por defecto.
>
> **Coquimbo también (2026-12-14, decisión del usuario):** reemplaza lo decidido el 2026-12-12 («Coquimbo la recibe cuando
> tenga fotos propias»). Coquimbo muestra la sección con las mismas fotos del local de La Serena, para que exista: en su
> landing, entre Beneficios y las reseñas, y en `/nosotros`, donde reemplaza a «¿Por qué elegirnos?» en las dos sucursales
> (`WHY_US` se eliminó). Los textos van también en `textos-coquimbo`. Los colores pasan a alias de rol por sucursal
> (`--color-brand-white` y los nuevos `--color-section-*`). Cuando haya fotos propias de Coquimbo, se cambian por sucursal.
> El peso y el tracking de los titulares también pasan a tokens por sucursal (`--font-weight-display`,
> `--letter-spacing-display`): Anton tiene un solo peso y con 600 y tracking negativo se veía empastada.
>
> **Alcance ajustado (2026-12-14, decisión del usuario):** entra «a la pasada» el encuadre de la foto del CTA1 de La Serena en
> celulares angostos: con la foto corrida −94 % a la derecha, a 320–390 px solo se veían la mano y el producto. La Serena la
> corre −30 % (`--cta-photo-right`) y se ven el barbero y el cliente; Coquimbo y el escritorio no cambian. El resto de las
> fotos pixeladas va en `BR-160`.
- Historia de usuario: HU-INFO-007
- RF/RNF: `RF-INFO-014` (nuevo), `RNF-PERF-004`, `RNF-A11Y-003`, `RNF-A11Y-004`

**Origen (2026-12-12, decisión del usuario):** el usuario pidió mejorar `/nosotros` o la landing con algo alusivo a la promesa de
valor y las garantías de calidad, aprovechando la sesión de fotos del local de La Serena. Las fotos traen pruebas concretas
para cuatro pilares; cada uno tiene su foto, elegida con el mapa de saliencia:

| Pilar | Foto | Lo que muestra el mapa de saliencia |
|---|---|---|
| **Premiados** | `DSC05372`, un trofeo «Aconcagua Barber Awards» | El trofeo y su texto; 80 % |
| **Higiene** | `DSC05406`, guantes negros y navaja | La navaja en el centro; 59 % |
| **Precisión** | `DSC05290`, el detalle del fade | El perfil y el fade; 78 % |
| **Productos profesionales** | `DSC05235`, el barbero aplicando producto | La cara y luego el producto; 79 % |

Para el pilar de productos se descartó la foto de la vitrina: la atención se reparte (47 %).

Alcance:
1. **Dirección visual con la skill `diseno-visual`:** tres direcciones para la sección (la frase de la promesa, los pilares y el
   botón de reserva), con la variante de cada sucursal. Es mobile-first y lee en menos de 5 segundos: una frase y un título de dos o
   tres palabras por pilar.
2. **Dónde va (decisión del usuario, 2026-12-12): en las dos.** Como franja en la landing de La Serena y como sección en
   `/nosotros`. Es un solo componente con los mismos pilares; cada página decide su encuadre (en la landing, el botón de reserva
   de La Serena; en `/nosotros`, la marca). Coquimbo la recibe cuando tenga fotos propias de cada pilar; mientras, no la muestra.
3. **Textos** (frase, títulos y líneas de cada pilar) en la pestaña de textos de la sucursal (`BR-110`), con su respaldo en el repo.
   Las fotos se registran en el catálogo de `BR-144`.
4. **Verificación con saliencia:** capturas de la sección a 390 y 1440 px pasadas por DeepGaze IIE. Si el foco cae en el fondo, se
   cambia el recorte o la foto antes de cerrar.
5. **Fuera de alcance:** inventar pilares, cifras o testimonios (`HU-INFO-007` RN-01); las reseñas de Google (`BR-052`).

Criterios de aceptación:
1. La sección muestra la frase, de tres a cuatro pilares con foto real y el botón de reserva de la sucursal (HU-INFO-007 CA-01, CA-03,
   `CP-INFO-014`).
2. El mapa de saliencia de las capturas pone el foco en las fotos y en los títulos de los pilares (HU-INFO-007 CA-02). Las capturas y
   los mapas quedan en el registro.
3. Cambiar un texto en el respaldo de la hoja lo cambia en la página (HU-INFO-007 CA-04).
4. Cada pilar publicado tiene la confirmación del dueño anotada con fecha en esta ficha, y cada persona reconocible su autorización
   (HU-INFO-007 RN-01, RN-03).
5. Contraste AA del texto sobre cada foto y sin animación con `prefers-reduced-motion` (`RNF-A11Y-003`, `RNF-A11Y-004`). Las fotos
   cumplen `RNF-PERF-004`, y el LCP móvil de la página no empeora frente a su línea base.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-159).

#### BR-122 — El lettering del dueño en el hero de Coquimbo y en el pie de página

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-114
- Estado: Hecho (2026-12-11, ramas `feat/br-122-lettering-coquimbo-y-pie` y `fix/br-122-lettering-desde-svg` → master, PR #75 y #76;
  verificado en producción el 2026-12-11). Ver el [registro](registro-construccion.md#cierre-visuales).
- Historia de usuario: HU-SUC-002 (CA-12)
- RF/RNF: `RF-SUC-011`, `RNF-A11Y-003`, `RNF-PERF-002`

**Origen (2026-11-28):** el dueño entregó el lettering «Barbería Royce» (`src/assets/lettering.svg`) y `BR-114` ya lo usa en el
hero de La Serena (`letteringWordmark.ts`). El usuario pidió usarlo también en el hero de Coquimbo, que sigue con «BARBERÍA ROYCE»
en texto Anton (`Hero.tsx`), y en el pie, que muestra «ROYCE BARBERÍA» en texto y en La Serena parte el nombre en dos líneas.

> **Alcance ajustado (2026-11-28, decisión del usuario):** esto reemplaza lo fijado en `BR-113` («Coquimbo conserva Anton, sin
> cambios visuales») solo para la marca del hero y del pie; los titulares y precios de Coquimbo siguen en Anton.

Alcance:
1. Hero de Coquimbo: reemplazar el texto «BARBERÍA» + «ROYCE» por el lettering (un SVG con un trazado por letra), con el color de
   marca de Coquimbo (blanco sobre el fondo oscuro, rojo de apoyo).
2. Pie de página: reemplazar el texto «ROYCE BARBERÍA» junto al monograma por el lettering, en las dos sucursales, con el color de
   marca de cada una; que no parta el nombre en dos líneas en el celular.
3. Compartir los trazados con `HeroLaSerena` (hoy en `letteringWordmark.ts`, dentro de su carpeta): moverlos a un componente común
   (por ejemplo `BrandLettering`) que el hero de La Serena también use, sin duplicar los datos.
4. El texto «Barbería Royce» sigue accesible (`sr-only`) y los datos de la marca siguen saliendo de `SITE.brand`.
5. Fuera de alcance: la barra de navegación (queda el monograma y el texto) y las partículas de Coquimbo.

Criterios de aceptación:
1. En el hero de Coquimbo y en el pie de ambas sucursales la marca es un SVG decorativo (`aria-hidden`) con un trazado por letra, y el
   nombre queda en texto para lectores de pantalla (HU-SUC-002 CA-12, `CP-SUC-011`).
2. En el celular el pie no parte la marca en dos líneas (HU-SUC-002 CA-12).
3. Con `prefers-reduced-motion` la marca aparece completa y sin animación (RNF-A11Y-003).
4. El CLS de las portadas no sube (RNF-PERF-002) y Coquimbo no pide ningún archivo de fuente nuevo por la marca.
5. Verificado en el preview de Vercel, no solo en `npm run dev` (DoD, `engineering-guidelines.md` §6).

#### BR-124 — Productos de La Serena: tarjetas de taller en grilla en vez del panal

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-104, BR-113, BR-068
- Estado: Propuesta
- Historia de usuario: HU-SUC-002 (CA-13, CA-07)
- RF/RNF: `RF-SUC-012` (nuevo), `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`

**Origen (2026-11-28):** el usuario pidió revisar la vista de productos de La Serena, que no tenía ticket. La revisión
con la skill `diseno-visual` (capturas a 1440 y 390 px) encontró que `/productos` es la misma vista en las dos
sucursales (`ProductsPage.tsx`, el panal de `BR-067` y `BR-068`):
1. **El panal es el lenguaje de Coquimbo** (los hexágonos salen de las luces del techo de esa barbería). En La Serena
   solo cambian los colores: siguen el borde espresso grueso, las sombras oscuras y los hexágonos grises de relleno, que
   pesan sobre el hueso. La nota de `BR-104` ya lo dejaba pendiente («el panal de `/equipo` y `/productos`»), pero
   `BR-107` solo cubrió el equipo.
2. **En el celular no se ve el nombre ni el precio:** aparecen al pasar el cursor o al enfocar, así que en el móvil se
   ven solo fotos.
3. Los filtros son los chips grises con chaflán de Coquimbo.
4. En la misma sucursal, `/equipo` ya usa tarjetas rectangulares con foto a sangre y nombre en Fraunces (`BR-107`).

> **Decisión del usuario (2026-11-28):** de tres direcciones (A: tarjetas de taller en grilla; B: la misma grilla sobre
> estantes de madera con el precio en una etiqueta kraft; C: carruseles por categoría, como el equipo), eligió la
> **A**. Se descartó la B por el riesgo de verse recargada (en `BR-117` pidió quitar la franja de madera de las
> tarjetas) y la C porque con 50 productos esconde casi todo y choca con el buscador y la carga progresiva.

Alcance:
1. **Variante de nivel 3 (`ADR-010`)**, como `BR-107`: `ProductsPage` elige la vista por sucursal. Coquimbo conserva
   el panal; La Serena usa una grilla propia, cargada con `lazy()` para que su código no se descargue con Coquimbo.
2. **Tarjeta:** rectangular, de esquinas rectas, de la misma familia que las del equipo. Foto en 4:3 sobre arena;
   debajo, la categoría en café tierra, el nombre en Fraunces y el precio en verde hoja, **siempre visibles**. Con el
   cursor o el foco, la foto se acerca apenas (`transform`) y aparece el borde fino de neón del equipo. Sin franja de
   madera (decisión de `BR-117`).
3. **Grilla mobile-first (ADR-009):** 2 columnas a 390 px, 3 desde 769 px y 4 desde 1280 px.
4. **Filtros de La Serena:** pastillas rectas en verde hoja en lugar de los chips con chaflán; el buscador se mantiene.
5. **Carga progresiva (`BR-068`):** el mismo lote, centinela, botón «Ver más productos» y aviso `aria-live`; el
   relleno son tarjetas grises en vez de hexágonos. Se reutiliza la lógica del catálogo, sin copiarla.
6. **Ficha:** la misma `ProductDialog` de las dos sucursales.
7. Colores, tipografías y espacios desde los tokens del tema; ningún hex en los módulos (`ADR-002`).

Criterios de aceptación:
1. Con La Serena, `/productos` muestra tarjetas rectangulares con foto, categoría, nombre y precio visibles sin pasar el
   cursor, a 390 px y en escritorio (HU-SUC-002 CA-13, `CP-SUC-012`).
2. La grilla tiene 2 columnas a 390 px, 3 desde 769 px y 4 desde 1280 px, sin desbordes a 320 px.
3. El buscador, los filtros, la carga progresiva (con el aviso para lectores de pantalla) y la ficha funcionan igual que
   en Coquimbo; cada tarjeta es un botón con nombre accesible y se opera con teclado (`CP-A11Y-002`).
4. Con Coquimbo, `/productos` sigue mostrando el panal y no descarga el código de la grilla (HU-SUC-002 CA-07).
5. Con reducir movimiento no hay acercamiento de la foto ni transiciones (`CP-A11Y-003`); el texto de las tarjetas
   cumple el contraste de `RNF-A11Y-004` (`contrast.e2e.test.ts`).
6. Lighthouse móvil de `/productos` con La Serena, mediana de 3 contra la línea base de `master`: CLS no sube y LCP y TBT
   no empeoran (`CP-PERF-001` a `CP-PERF-003`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-124).

#### BR-125 — Barra de navegación en la portada de La Serena: que no compita con el lettering

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-114, BR-115
- Estado: Hecho (2026-11-29, rama `feat/br-125-barra-la-serena` → master, PR #79)
- Historia de usuario: HU-SUC-002 (CA-14, CA-07)
- RF/RNF: `RF-SUC-009`, `RF-SUC-003`, `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-PERF-002`, `RNF-PERF-003`

**Origen (2026-11-28):** el usuario compartió una captura del hero de `/la-serena` (el lettering «Barbería Royce» solo,
al centro, sobre el hueso) y preguntó si ahí debería verse la barra. Lectura estética:
1. **Compite con la marca:** siete enlaces con separadores «|», el control de sucursal en una caja y el botón con borde
   son lo más denso de la pantalla, justo cuando la protagonista es la marca.
2. **La marca aparece dos veces:** el monograma BR de la barra repite lo que el lettering dice en grande.
3. **La línea inferior** (`Navbar.module.css`, `.navbar { border-bottom }`) corta en dos un fondo que es un solo plano.
4. **Es el estilo de Coquimbo:** mayúsculas finas con «|», la caja del control y el botón con borde, sin la calidez de
   Fraunces y el verde de La Serena.
No conviene esconderla del todo: el sitio es de captación y «Agendar Sesión» tiene que seguir a la vista. En el
móvil pasa lo mismo: la marca en texto («ROYCE / BARBERÍA») queda justo encima del lettering, y el botón espresso con
texto ámbar es un bloque oscuro que tira la vista hacia arriba.

> **Decisión del usuario (2026-11-28):** de tres direcciones (A: la misma barra, más liviana; B: solo lo esencial
> mientras está la marca; C: una píldora flotante con menú editorial a pantalla completa), eligió la **B**.
>
> **Alcance ajustado (2026-11-28, decisión del usuario, tras verla en movimiento):** con la primera versión (barra con
> el fondo del hero y solo «Agendar Sesión»), la franja de la barra **cortaba las partículas por arriba**: el escenario
> del hero empieza bajo la barra (y = 80) y las partículas nunca subían a esos 80 px. Además, la barra completa
> aparecía con un fundido en su lugar, y el usuario quiere que **baje** deslizándose. Eligió la opción A: (1) mientras
> el hero no se asienta, **la barra entera queda escondida arriba**, fuera de la pantalla, junto con **la barra de
> progreso del scroll**; (2) el lienzo de partículas y el fondo del hero **suben detrás de la zona de la barra**, para que
> nada corte el hero; (3) mientras tanto, el hero muestra **su propio «Agendar Sesión»** abajo, junto a «Desliza para
> descubrir», y cuando la barra baja ese botón se desvanece (nunca hay dos a la vez); (4) la barra **baja cuando
> termina de llegar el título** «Tu estilo, nuestra pasión.» (`HERO_SERENA_TIMELINE.title[1]`), no al terminar la
> explosión. Se descartó una píldora flotante con el botón sobre las partículas. Reemplaza los puntos 1 a 3 de abajo.
>
> **Alcance ajustado (2026-11-28, decisión del usuario, al ver el botón de la introducción):** el botón le molesta en
> el diseño y quiere que el hero de La Serena **no tenga botones de agendar, como el de Coquimbo**. Se quitan el botón
> de la introducción (punto 3 del ajuste anterior) y el «Agendar Sesión» que aparecía al final, con las tarjetas
> (`BR-114`). Reservar queda en la barra, que baja cuando llega el título. Queda aceptado que, durante la introducción,
> no hay ningún botón de agendar a la vista. Reemplaza «"Agendar Sesión" siempre visible» del punto 5 y del criterio 1.

> **Cambio de decisión (2026-12-10, usuario, `BR-143`):** la barra de navegación se ve siempre en `/la-serena`, también
> durante la introducción del hero, para que «Agendar Sesión» esté siempre a la vista. Reemplaza el punto (1) y el (4)
> del ajuste del 2026-11-28: la barra y la de progreso ya no se esconden. Las partículas siguen subiendo por detrás de
> la barra.

Alcance:
1. **Mientras el lettering está entero**, la barra queda transparente, sin línea inferior, y muestra solo «Agendar
   Sesión» (y la hamburguesa en el móvil). **Cuando la marca termina de deshacerse en partículas**, entran con un
   fundido corto el monograma (o la marca en texto en el móvil), los enlaces y el control de sucursal.
2. El hero marca el cambio con un atributo en el DOM al cruzar el umbral de su línea de tiempo (una vez por cruce, en
   los dos sentidos), no con `setState` por scroll; la barra lo lee con CSS.
3. Los enlaces siguen en el DOM y en el orden de tabulación: si el foco llega a la barra, se muestra completa al tiro
   (`:focus-within`).
4. Solo en la portada de `/la-serena` mientras se ve el hero (BR-114). En las demás páginas y en Coquimbo, la barra
   no cambia (HU-SUC-002 CA-07).
5. «Agendar Sesión» siempre visible, y la navegación completa siempre al alcance del teclado y del lector de pantalla.
6. Lo que dependa del scroll, con `MotionValue` (nunca `setState` por evento de scroll); con reducir movimiento, sin
   animación.
7. El layout no salta al cambiar la barra (CLS).

Criterios de aceptación:
1. En `/la-serena`, con el hero a la vista, la barra no repite el monograma ni corta el fondo, y «Agendar Sesión» se ve
   (HU-SUC-002 CA-14).
2. Con teclado, el primer Tab llega a la barra y todos sus enlaces y el control de sucursal son alcanzables y anunciados
   (`CP-A11Y-002`).
3. En las demás páginas, en `/coquimbo` y en el menú móvil, la barra se ve como hoy (HU-SUC-002 CA-07).
4. Con reducir movimiento no hay transición de la barra (`CP-A11Y-003`).
5. Lighthouse móvil de `/la-serena`, mediana de 3 contra `master`: CLS no sube y TBT no empeora (`CP-PERF-002`,
   `CP-PERF-003`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-125).

#### BR-126 — Hero de La Serena: el título entra por partes, en arco y con overshoot

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-114
- Estado: Hecho (2026-11-29, ramas `feat/br-126-titulo-en-arco` y `feat/br-126-escala-en-arco` → master, PR #81 y #82)
- Historia de usuario: HU-SUC-002 (CA-15, CA-10)
- RF/RNF: `RF-SUC-009` (ajustado), `RNF-A11Y-003`, `RNF-A11Y-004`, `RNF-PERF-002`, `RNF-PERF-003`

**Origen (2026-11-28):** pedido del usuario: en el hero de `/la-serena`, el título (`heroserena.titulo`) debería
**componerse con las partículas** en lugar de aparecer subiendo. Hoy, con el scroll, la marca «Barbería Royce» se deshace
en partículas que salen disparadas hacia afuera (`brandParticles.ts`, `HERO_SERENA_TIMELINE.explode`, del 0 al 0,3) y
después el título sube desde abajo de la pantalla (`HeroLaSerena.tsx:84-85`, `titleY` y `titleScale`, del 0,34 al 0,44).
Las partículas y el título son dos gestos separados; el usuario quiere que sean uno: la marca se deshace y sus
partículas se reúnen en el título. Después pidió que se formara por partes: primero «Tu estilo,» y luego «nuestra
pasión.».

> **Alcance ajustado (2026-11-28, decisión del usuario):** se descarta componer el título con las partículas. Al
> pensarlo mejor, al usuario le gusta que el título **venga desde abajo**, pero le falta dinamismo: quiere que suba
> siguiendo un **arco** y que, mientras sube, **crezca** hasta pasarse de su tamaño final al llegar, para después
> **achicarse** hasta su tamaño real (un *overshoot* de escala; en curvas de animación, *ease-out back*). Las dos ideas
> no convivían: si el título sube y crece, las partículas no tienen dónde reunirse. De tres caminos (subida en arco en
> lugar de las partículas; las dos a la vez; partículas en el título y el arco para otro texto), eligió el primero. Las
> partículas siguen como hoy: solo deshacen la marca. Se conserva lo de **entrar por partes**. Esfuerzo de M a S.

> **Alcance ajustado (2026-11-29, decisión del usuario, tras ver el primer resultado en el preview):** el arco y el
> overshoot casi no se notaban (pico de ~1,15 recién al llegar y un desvío lateral). Con un dibujo, el usuario aclaró la
> idea: la trayectoria es **vertical, sin desvío lateral**, y el arco lo dibuja el **tamaño**, como un objeto que se
> acerca y se aleja: la frase parte chica abajo, **crece mientras sube hasta un máximo claramente mayor** (~1,8, a media
> subida, antes de llegar) y **se achica hasta su tamaño real** mientras termina de llegar a su lugar. Cambian los puntos
> 2 y 3 del alcance y los criterios 1 y 2: el pico ya no es al llegar ni de ~1,15, y no hay `x`.

Alcance:
1. **Por partes:** el título entra en dos tiempos, primero «Tu estilo,» y, cuando esa parte ya se asentó, «nuestra
   pasión.». Las partes son las líneas del título en la hoja (hoy viene con un salto de línea tras la coma): así, si el
   dueño lo cambia, el corte sigue al texto. Una parte por línea; con una sola línea, entra de una vez.
2. **Trayectoria en arco:** cada parte sube desde abajo de la pantalla siguiendo una curva (desplazamiento vertical y
   un leve desplazamiento lateral que vuelve a cero), no en línea recta.
3. **Overshoot de escala:** mientras sube, la parte crece de más chica a más grande que su tamaño final (~1,15) justo al
   llegar a su lugar, y luego se achica hasta 1. Reemplaza la escala actual, que solo achica (`titleScale`, de 1,25 a 1).
4. Todo atado al scroll con `MotionValue` y `useTransform` con tres o más puntos por tramo, nunca `setState` por scroll.
   Los tramos y los valores, en `HERO_SERENA_TIMELINE` (`animations.config.ts`). Solo `transform`.
5. Con reducir movimiento, sin secuencia: el título completo y quieto, como hoy.

Criterios de aceptación:
1. Con el scroll, «Tu estilo,» sube en vertical: parte chica, crece hasta un máximo notorio (~1,8) a media subida y se
   achica hasta su tamaño real al llegar; después hace lo mismo «nuestra pasión.» (HU-SUC-002 CA-15).
2. Cada parte termina exactamente en su posición y su tamaño finales, sin saltos al terminar el tramo.
3. El `<h2>` está siempre en el DOM con todo su texto (lectores de pantalla y SEO), y su texto final cumple el contraste
   (`RNF-A11Y-004`).
4. Si el dueño cambia el título en la hoja, las partes siguen a sus líneas sin cambiar código.
5. Con reducir movimiento, el título aparece completo y quieto (`CP-A11Y-003`).
6. CLS y TBT móviles de `/la-serena`, mediana de 3 contra `master`, no empeoran (`CP-PERF-002`, `CP-PERF-003`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-126).

#### BR-127 — Partículas del hero de La Serena: separar responsabilidades, legibilidad y costo por cuadro

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-114
- Estado: Hecho (2026-11-30, rama `refactor/br-127-particulas-hero-ordenar` → master, PR #85; cerrado con CA-1, CA-4 y CA-10 sin verificar por decisión del usuario)
- Historia de usuario: no aplica — deuda técnica: refactor sin cambio visible; el efecto lo cubre HU-SUC-002 a través de `BR-114`
- RF/RNF: `RNF-PERF-006`, `RNF-PERF-003`, `RNF-MANT-002`, `RNF-MANT-003`

**Origen (2026-11-28, decisión del usuario):** una auditoría de las partículas de la marca del hero de La Serena
(`BR-114`) confirmó que no usan librería (Canvas 2D propio sobre un `MotionValue`) y que esa es la opción correcta para
este efecto: tsParticles está pensada para fondos ambientales con su propio reloj, y three.js o PixiJS pesan de 100 a
150 KB para un solo efecto. Pero el usuario encuentra el código «muy técnico y difícil de entender», y la auditoría dejó
tres hallazgos:
- **Costo por cuadro:** en escritorio se pintan hasta 20.000 `fillRect`, cada uno con su propio `globalAlpha`
  (`useBrandParticles.ts:152-166`). En un equipo modesto puede pasar del presupuesto de un cuadro.
- **Saltos al cambiar el tamaño:** cada cambio de tamaño del escenario vuelve a muestrear con `Math.random`
  (`useBrandParticles.ts:122`, `:218`), así que en mitad de la explosión todas las partículas cambian de trayectoria de golpe.
- **Código sobrante:** se vuelve a muestrear con `document.fonts.ready` (`useBrandParticles.ts:121`), pero la marca ya no
  es texto sino el SVG de `BrandLettering`.

El usuario pidió un solo ticket con legibilidad (buenas prácticas, DRY, KISS y, sobre todo, separar responsabilidades) y
rendimiento.

Alcance:
1. **Separar responsabilidades.** Una pieza por tarea, cada una con un nombre que diga qué hace:
   - **calcar la marca:** convertir los trazados del SVG en píxeles, en un lienzo fuera de pantalla con el mismo encaje
     que el `viewBox`;
   - **crear las partículas** a partir de esos píxeles: función pura;
   - **mover una partícula** en el instante `t`: función pura;
   - **pintar un cuadro** en el lienzo;
   - **el hook**, que solo orquesta: cuándo muestrear, la suscripción al `MotionValue`, el cambio de tamaño y la limpieza.

   La función `sample` actual, que hace todo eso junto en unas 50 líneas, desaparece.
2. **Legibilidad.**
   - Nombres descriptivos en lugar de `dx`, `sx`, `bow`, `eased`, `local`, `gap`, `ink` y `stride`.
   - Cada constante con su unidad y su efecto.
   - La matemática repetida (el ángulo y el vector de salida, el encaje del `viewBox`) en funciones con nombre.
   - Un comentario de cabecera con la idea en pocos pasos: calcar, pinchar, dar destino, el scroll como línea de tiempo,
     pintar.
3. **Semilla fija.** El azar sale de un generador con semilla: el mismo que hoy está solo en `brandParticles.test.ts`,
   llevado a un módulo compartido (DRY). Así, volver a muestrear por un cambio de tamaño reparte el mismo azar y las
   trayectorias no saltan.
4. **Pintar en lotes.** Redondear la opacidad a unos pocos niveles y agrupar por color y nivel, para cambiar `fillStyle`
   y `globalAlpha` una vez por lote y no una vez por partícula. Antes, medir la línea base. Si los lotes no bastan,
   bajar el tope de partículas de escritorio.
5. **Quitar lo que sobra:** el muestreo con `document.fonts.ready` y los comentarios que hablan de la fuente Fraunces.
6. **KISS:** sin dependencias nuevas ni WebGL. Se mantienen la API del hook hacia `HeroLaSerena.tsx`, el muestreo
   diferido hasta que empieza la explosión y el respeto a reducir movimiento.

Criterios de aceptación:
1. El efecto se ve igual: comparadas lado a lado con `master` en `t` = 0,25, 0,5 y 0,75, en el móvil y en el escritorio,
   no hay diferencia visible en forma, colores, remolino ni chispas.
2. Cada pieza del alcance 1 vive en su propia función con nombre. El hook no tiene matemática de partículas ni de canvas:
   solo orquesta.
3. Con el escenario a mitad de la explosión, cambiar el tamaño de la ventana no hace saltar las trayectorias, y el mismo
   tamaño con la misma semilla da las mismas partículas (test).
4. En el escritorio, con la CPU 4x en el panel Performance, el pintado de un cuadro durante la explosión baja respecto de
   la línea base medida al empezar (ambas cifras en el registro), y no hay tareas de más de 50 ms durante el scroll
   (`CP-PERF-006`).
5. Las funciones puras tienen tests (la creación, el movimiento, el generador con semilla y el agrupado en lotes), y la
   cobertura no baja (`CP-MANT-002`). No queda código sin uso (`CP-MANT-003`).
6. Con reducir movimiento no se monta el lienzo, como hoy (`CP-A11Y-003`).
7. TBT móvil de `/la-serena`, mediana de 3 contra `master`, no empeora (`CP-PERF-003`).

> **Alcance ajustado (2026-11-29, decisión del usuario):** una segunda auditoría, hecha después de `BR-125` y `BR-128`,
> sumó tres puntos. El usuario pidió que el foco del ticket sea **ordenar el código** (refactor), y que el rendimiento
> acompañe sin cambiar el efecto.
> 7. **No muestrear fuera de la explosión.** `onProgress` muestrea con cualquier `t > 0`, incluso `t >= 1`
>    (`useBrandParticles.ts:126`). Con `BR-128`, el logo de la barra salta al hero completo (`complete: 0.885`) y paga
>    el muestreo (lectura de píxeles y hasta 20.000 partículas) para un efecto que ya terminó. Solo se muestrea con
>    `0 < t < 1`.
> 8. **Vigilar lo que se mide.** El `ResizeObserver` observa el escenario (`useBrandParticles.ts:124`), pero desde
>    `BR-125` las medidas salen del lienzo, que ahora es una capa `sticky` de pantalla completa. Se observa el lienzo.
>    El supuesto del que depende la posición de las partículas (el lienzo fijo arriba en 0 y el escenario fijo a 80 px
>    dejan de quedar fijos a la vez, porque terminan a la misma altura) queda escrito junto al código y cubierto por un
>    test.
> 9. **Muestrear antes del primer scroll.** Con `explode: [0, 0.3]`, el muestreo cae justo con el primer movimiento del
>    scroll. Se adelanta a un momento libre (`requestIdleCallback` con respaldo, como `railsReady` en `HeroLaSerena.tsx`),
>    sin sumar tareas largas en la carga.
>
> Criterios que se suman:
> 8. Llegar desde el logo al hero completo, o volver atrás con la página desplazada más allá de la explosión, no
>    muestrea (test con un `progress` ≥ 1 y un espía sobre el muestreo).
> 9. El lienzo es el elemento observado. Si cambia su tamaño, las partículas vuelven a salir de la marca (test).
> 10. El primer cuadro de scroll de la explosión no tiene tareas de más de 50 ms atribuibles al muestreo, y el muestreo
>     adelantado no aparece como tarea larga en la carga: TBT no empeora (`CP-PERF-006`, `CP-PERF-003`).

> **Mediciones omitidas (2026-11-30, decisión del usuario):** el usuario decidió no medir el costo por cuadro ni el TBT de
> `/la-serena` contra `master`. Los criterios 4 y 10 quedan **sin medir**: el pintado en lotes y el cálculo adelantado se
> entregan por diseño, sin una cifra que los respalde. Si luego el scroll se traba en escritorio, o el TBT empeora, se
> retoma aquí.

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-127).

#### BR-128 — El logo lleva a la portada de la sucursal y, en La Serena, con el hero completo

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-114, BR-125
- Estado: Hecho (2026-11-29, rama `feat/br-128-logo-hero-completo` → master, PR #80)
- Historia de usuario: HU-SUC-002 (CA-16)
- RF/RNF: `RF-SUC-013` (nuevo), `RNF-A11Y-002`, `RNF-A11Y-003`, `RNF-PERF-002`

**Origen (2026-11-28):** el usuario preguntó cómo hacer que el logo de la barra lleve al inicio «con el hero completado».
Hoy el logo enlaza a `/` (`Navbar.tsx:60`), que redirige a la portada de la sucursal guardada
(`BranchPickerPage.tsx:19`), y `ScrollToTop` la deja arriba del todo: en La Serena, el visitante vuelve al comienzo de la
secuencia del hero (`BR-114`) y tiene que recorrerla entera otra vez. Solo quien nunca eligió sucursal ve la portada
para elegir.

> **Decisión del usuario (2026-11-28):** aterrizar con el **hero completo**: título, subtítulo, tarjetas y fotos de los
> costados ya en su lugar. Se descartó aterrizar justo cuando se asienta el título y baja la barra (`BR-125`).

Alcance:
1. **Destino:** con una sucursal elegida (en la URL o guardada), el logo enlaza directo a su portada (`/coquimbo` o
   `/la-serena`), sin pasar por la redirección de `/`. Sin sucursal elegida, sigue llevando a `/` para elegir.
2. **Hero completo en La Serena:** el enlace lleva una marca en el estado de la navegación. Con ella, el hero de La
   Serena salta en seco (Lenis, `immediate`) a la posición donde la secuencia terminó; el punto se guarda en
   `HERO_SERENA_TIMELINE` (fin de los carruseles laterales) y la posición se calcula con el inicio de la sección más esa
   fracción de su recorrido. `ScrollToTop` no actúa en esa navegación. El cálculo es puro y con test.
3. **Si ya estás en `/la-serena`,** el clic hace el mismo salto en el lugar, sin navegar.
4. **Coquimbo** no tiene secuencia: su logo lleva a su portada, arriba, como hoy.
5. Con reducir movimiento el hero de La Serena no tiene secuencia: el logo lleva a la portada, arriba.

Criterios de aceptación:
1. Con La Serena elegida, desde cualquier página, el logo lleva a `/la-serena` con el título, el subtítulo, las
   tarjetas y las fotos de los costados a la vista, la barra abajo y sin recorrer la secuencia (HU-SUC-002 CA-16,
   `CP-SUC-013`).
2. Estando en `/la-serena` (arriba o a mitad del hero), el logo salta al mismo punto.
3. Con Coquimbo elegida, el logo lleva a `/coquimbo`, arriba; sin sucursal elegida, a `/`.
4. El logo sigue siendo un enlace con nombre accesible, operable con teclado (`CP-A11Y-002`); con reducir movimiento,
   aterriza arriba de la portada (`CP-A11Y-003`).
5. El salto no produce desplazamientos de layout (CLS sin cambios, `CP-PERF-002`).

**Notas de construcción:** ver [`registro-construccion.md`](./registro-construccion.md#br-128).

#### BR-129 — Al salir del hero de La Serena a mitad de scroll, el pie salta (CLS ~0,8)

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-114, BR-018
- Estado: Propuesta
- Historia de usuario: no aplica — deuda técnica de rendimiento sin cambio visible para el visitante; protege `RNF-PERF-002`
- RF/RNF: `RNF-PERF-002`

**Origen (2026-11-29):** hallazgo del cierre de `BR-123`, `BR-018`, `BR-125`, `BR-126` y `BR-128`, medido en producción
con Chrome real (1440 px, La Serena elegida) con un `PerformanceObserver` de `layout-shift`. Al navegar a otra ruta
desde la mitad del hero de `/la-serena` (scroll en 1.500 y en 4.000 px), el CLS suma **~0,8** de una sola vez, y la única
fuente del desplazamiento es el `<footer>`. Pasa con la cortina (primera visita a la ruta) y sin ella (visita repetida),
así que `BR-018` no lo causa. Al entrar directo a `/servicios` el CLS es 0,001, y Lighthouse sobre la carga de
`/la-serena` mide 0 (`BR-125`, `BR-126`): por eso `CP-PERF-002` no lo ve, porque solo mide la carga. Sí cuenta en la
vida de la página abierta (CLS de campo).

**Causa (hipótesis a confirmar):** el hero de La Serena es una sección de ~710 svh. Al cambiar de ruta, el documento
pasa a ser mucho más corto mientras el scroll sigue donde estaba (miles de píxeles); el navegador lo ajusta y el pie,
que queda a la vista, se mueve. El reinicio del scroll (`resetScroll`, `ScrollToTop` o `CurtainOutlet`) llega después del
cambio de contenido, y los desplazamientos de más de 500 ms tras el clic no quedan excluidos del CLS.

Alcance:
1. Reproducir el desplazamiento con un `PerformanceObserver` de `layout-shift` en Chrome real y confirmar la causa:
   desde la mitad del hero, y desde otra ruta larga, hacia una ruta corta.
2. Que el scroll vuelva arriba en el mismo cuadro en que cambia el contenido (o antes), de modo que el pie no se vea
   desplazado. Revisar el orden entre `resetScroll`, `ScrollToTop` y `CurtainOutlet`, y el caso sin cortina.
3. Si el arreglo es un ajuste de orden, un test lo fija (el reinicio ocurre antes que el cambio de contenido, o en el
   mismo efecto). Sin `setState` por scroll ni `window.lenis`.

Criterios de aceptación:
1. Navegando de `/la-serena` (scroll a mitad del hero) a `/productos`, y de vuelta, el CLS que suma cada navegación es
   ≤ 0,1, con y sin cortina (`CP-PERF-002`).
2. Ninguna otra navegación entre rutas, con la cortina y sin ella, suma más de 0,1.
3. La cortina, el aterrizaje del logo (`BR-128`) y el reinicio del scroll al cambiar de ruta siguen funcionando como hoy.
4. Lighthouse móvil de `/la-serena` y de `/servicios`, mediana de 3 contra `master`: CLS y TBT no empeoran
   (`CP-PERF-002`, `CP-PERF-003`).

#### ~~BR-132 — Contenido indexable en `/` debajo del selector de sucursal~~

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-106
- Estado: Descartado (2026-11-30, decisión del usuario, el mismo día en que se abrió: `/` pasa a ser la portada de Coquimbo
  y ya tiene contenido, `BR-133`; ver la enmienda del 2026-11-30 de `ADR-010`)
- Historia de usuario: HU-SUC-001 (CA-11)
- RF/RNF: `RF-SUC-014`, `RNF-SEO-001`, `RNF-SEO-002`, `RNF-DATOS-001`

**Origen (2026-11-30):** auditoría SEO del selector de sucursal pedida por el usuario. `/` es la URL que recibe las búsquedas
de marca y la mayoría de los enlaces externos, y para Google es siempre el selector: la redirección a la sucursal guardada
solo ocurre con `localStorage` (`BranchPickerPage.tsx:19`), y un buscador nunca lo tiene. Su contenido visible es un H1
(«Royce Barbería: elige tu sucursal»), dos H2 con el nombre de cada ciudad y dos fotos con `alt=""`
(`BranchPicker.tsx:15-46`): unas cinco palabras. El pie suma teléfono, email y un horario general, pero ninguna dirección.
Una home con tan poco texto puede leerse como de poco valor y deja sin apoyo la búsqueda de marca. Lo que el usuario
quiere conservar es la experiencia: la primera pantalla con las dos mitades no cambia.

Alcance:
1. Debajo de la portada partida, una sección con: una introducción breve de Royce (dos o tres frases) y una tarjeta por
   sucursal con su dirección, su horario y un enlace a su portada cuyo texto incluye la marca y la ciudad («Royce
   Barbería Coquimbo»).
2. Los datos salen de `useSiteContent()` (`locations`, `business`), nunca escritos en el componente (`RNF-DATOS-001`). Son
   los mismos que ya se usan en el `HairSalon` de `/`, así el texto y el JSON-LD no divergen (`RNF-SEO-002`).
3. Estilos con CSS Modules y tokens, mobile-first, con los cortes de `ADR-009`. La sección toma el tema activo
   (Coquimbo por defecto) por `data-branch`, sin variante por sucursal.
4. **A decidir al iniciar (pregunta al usuario):** si el texto de la introducción es una clave nueva de la pestaña `textos`
   (agregar un campo a la hoja requiere su confirmación) o reutiliza un texto que ya existe.

Fuera de alcance: los metadatos de `/ubicacion` y `/nosotros` y el preload del hero de Coquimbo en `/` (los dos ya están en
`BR-111`, puntos 4 y 1), y el prerender (`BR-034`), sin el cual este texto solo lo ven los buscadores que ejecutan
JavaScript.

Criterios de aceptación:
1. Bajo la primera pantalla de `/` se ven la introducción y, por sucursal, la dirección, el horario y el enlace a su
   portada (HU-SUC-001 CA-11).
2. Un test compara la dirección y el horario que muestra la sección con los de `useSiteContent()`, y comprueba que los
   enlaces son `<a href>` a `/coquimbo` y `/la-serena` (`CP-SUC-014`).
3. Capturas antes y después de `/` a 390 y 1280 px: la primera pantalla es idéntica (HU-SUC-001 CA-01).
4. Quien ya eligió sucursal sigue pasando directo a su portada sin ver la sección (HU-SUC-001 CA-01).
5. Lighthouse móvil de `/` (mediana de 3): SEO 100 y accesibilidad 100 se mantienen, y CLS y TBT no empeoran frente a la
   línea base de `BR-106` (`CP-SEO-001`). La jerarquía de encabezados sigue siendo válida (un solo H1).

#### BR-133 — `/` es la portada de Coquimbo y `/coquimbo` redirige con un 301

- Prioridad: P1 · Esfuerzo: M · Depende de: BR-106, BR-130
- Estado: Hecho (2026-12-10, rama `feat/br-133-portada-coquimbo` → master, PR #91; criterio 6 con excepción, decisión del
  usuario). Construcción en el [registro](registro-construccion.md#br-133).
- Historia de usuario: HU-SUC-001 (CA-06 actualizada, CA-12, CA-13)
- RF/RNF: `RF-SUC-015`, `RF-SUC-001`, `RNF-SEO-001`, `RNF-SEO-002`, `RNF-PERF-008`

**Origen (2026-11-30):** auditoría SEO del selector de sucursal y decisión del usuario: Coquimbo es la sucursal
principal. `/` concentra la búsqueda de marca y los enlaces externos, y como portada partida tenía unas cinco palabras de
texto (`BranchPicker.tsx:15-46`). Para Google era siempre el selector, porque la redirección a la sucursal guardada solo
ocurre con `localStorage` (`BranchPickerPage.tsx:19`). Enmienda del 2026-11-30 de `ADR-010`, que reemplaza a `BR-132`.

Alcance:
1. **Rutas:** `/` muestra la portada de Coquimbo (`HomePage`, sin `lazy`). `/coquimbo` deja de ser una ruta de la SPA y
   `vercel.json` la redirige con un 301 a `/` (`redirects`, que Vercel evalúa antes del rewrite). `/la-serena` no cambia.
   `/coquimbo/` y `/COQUIMBO` siguen la regla actual: se comprueba qué responden y se documenta.
2. **Sucursal guardada:** con La Serena guardada, `/` lleva a `/la-serena` con `replace` antes de pintar la portada de
   Coquimbo. El script de arranque de `index.html` ya pone `data-branch="la-serena"` en ese caso, así que no cambia ni
   su hash en la CSP; si cambiara, se actualiza `src/test/vercelConfig.test.ts`.
3. **Cambio de sucursal:** en `/`, elegir La Serena navega a `/la-serena`. En `/la-serena`, elegir Coquimbo guarda
   Coquimbo y navega a `/`, con la marca de la cortina de `BR-105`. `swapBranchInPath` pasa a convertir `/` ↔
   `/la-serena`. Las páginas comunes no cambian (CA-05). Funciona con el control actual (`BranchSwitch`): `BR-134` solo
   cambia el control.
4. **SEO:** `ROUTES.home` toma el título y la descripción de la portada de Coquimbo, canonical a `/` y el `HairSalon` de
   Coquimbo. `sitemap.xml` sin `/coquimbo`, y su test atado a `ROUTES`. Los enlaces internos a `/coquimbo` (logo de
   `BR-128`, `logoTarget`, el pie) pasan a `/`.
5. **Lo que deja de usarse:** `BranchPickerPage` deja de ser la página de `/`. `BranchPicker` se conserva para el modal
   de `BR-134`.
6. **Tests:** se ajustan a la regla nueva `portadas.test.tsx`, `routes.test.ts`, `seoStatic.test.ts`,
   `resolveBranch.test.ts`, `BranchProvider.test.tsx`, `logoTarget.test.ts`, `Navbar.test.tsx`, `Footer.test.tsx` y
   `vercelConfig.test.ts` (la redirección).

Fuera de alcance: el botón con el modal (`BR-134`), el prerender (`BR-034`) y los ajustes de rendimiento de `BR-111`.
Después del despliegue, el usuario cambia el enlace de la ficha de Google Business Profile de Coquimbo a `/` si apunta a
`/coquimbo`, y el de La Serena a `/la-serena`. El 301 cubre los enlaces viejos, pero conviene que la ficha apunte directo.

Criterios de aceptación:
1. Sin elección guardada, `/` muestra la portada de Coquimbo con su título, su descripción, canonical a `/` y el
   `HairSalon` de Coquimbo (HU-SUC-001 CA-12, `CP-SUC-015`).
2. `curl -I https://<preview>/coquimbo` responde 301 con `Location: /` (HU-SUC-001 CA-12).
3. Con La Serena guardada, entrar a `/` termina en `/la-serena`, sin pintar la portada de Coquimbo ni un destello de su
   tema (test del provider y comprobación en Chrome real del preview) (HU-SUC-001 CA-13, `RNF-PERF-008`).
4. Desde `/la-serena`, elegir Coquimbo deja la URL en `/` y `royce:branch` en `coquimbo`. Desde `/`, elegir La Serena
   lleva a `/la-serena` (HU-SUC-001 CA-06).
5. `sitemap.xml` no incluye `/coquimbo` y su test pasa. La prueba de resultados enriquecidos de `/` no da errores
   (`CP-SEO-002`).
6. Lighthouse móvil de `/` y `/la-serena` (mediana de 3): SEO 100, y TBT y CLS no empeoran frente a la línea base de
   `BR-106` (`CP-SEO-001`).

#### BR-134 — El control de sucursal pasa a ser un botón que abre el selector en un modal

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-133
- Estado: Hecho (2026-12-10, ramas `feat/br-134-selector-modal` y `fix/br-134-foco-menu-movil` → master, PR #111). Construcción
  y verificación en el [registro](registro-construccion.md#br-134).
- Historia de usuario: HU-SUC-001 (CA-14, CA-05, CA-08, CA-09)
- RF/RNF: `RF-SUC-016`, `RNF-A11Y-002`, `RNF-A11Y-003`

**Origen (2026-11-30):** decisión del usuario junto con `BR-133`. Con `/` como portada de Coquimbo, el selector de dos
mitades deja de tener una página propia. El usuario quiere que el control de la barra sea un botón que lo abra como
modal, en lugar del control actual con los dos nombres a la vista (`BranchSwitch`, `RF-SUC-003`, que queda retirado).

Alcance:
1. **Botón** en la barra, en escritorio y en el menú móvil, en el lugar de `BranchSwitch`. Muestra la figura de la
   sucursal activa junto a su nombre (decisión del usuario, 2026-12-01; ver punto 6). Tiene `aria-haspopup="dialog"` y
   `aria-expanded`.
2. **Modal** con `<dialog>` nativo (`showModal()`), sin dependencias nuevas (`ADR-001`). Lleva un título visible o
   accesible, las dos mitades de `BranchPicker` con la activa marcada (`aria-current`) y un botón de cerrar. Se cierra con
   Escape, con ese botón y al tocar el fondo. Bloquea el scroll de Lenis mientras está abierto (por `LenisContext`, nunca
   `window.lenis`), y al cerrarse devuelve el foco al botón.
3. **Elegir** cierra el modal y llama a `setBranch`: la navegación de `BR-133` en las portadas y el cambio de tema sin
   navegar en las páginas comunes, con la cortina de `BR-105`. Con reducir movimiento, sin la cortina ni la animación de
   apertura. Elegir la sucursal activa solo cierra el modal.
4. **Nunca se abre solo:** ninguna ruta ni carga lo abre. Un modal que tapa el contenido al llegar desde Google cuenta
   como interstitial intrusivo (decisión del 2026-11-30).
5. Estilos con CSS Modules y tokens, mobile-first (`ADR-009`). En el móvil, las mitades se apilan. Toma el tema activo por
   `data-branch`.
6. `BranchSwitch` y sus tests se retiran o se reescriben para el botón nuevo. **Decidido (2026-12-01, decisión del
   usuario):** el botón conserva la figura del indicador actual, hexágono en Coquimbo y cuadrado en La Serena, que se
   interpola al cambiar de sucursal (`RF-SUC-005`), junto al nombre de la sucursal activa. Con reducir movimiento, la
   figura cambia sin interpolar. La figura es decorativa (`aria-hidden`): el nombre accesible lo da el texto.

> **Decidido (2026-12-01, decisión del usuario):** sin aviso para visitantes nuevos («¿Vas a La Serena?»). El único
> camino para cambiar de sucursal es el botón de la barra.

> **Alcance ajustado (2026-12-10, decisión del usuario, desde `BR-111` punto 6):** las fotos del selector llevan
> `srcset` y `sizes` según el ancho que tengan en el modal; hoy hay un solo tamaño de cada una
> (`branch_coquimbo_697w`, `branch_la_serena_874w`).

Criterios de aceptación:
1. En cualquier página, tocar el botón abre el modal con las dos mitades y la sucursal activa marcada. Elegir la otra lo
   cierra y cambia la sucursal como en CA-05 y CA-06 (HU-SUC-001 CA-14, `CP-SUC-016`).
2. Con teclado: el foco queda atrapado en el modal, Escape lo cierra y el foco vuelve al botón. El lector de pantalla
   anuncia el botón como uno que abre un diálogo, y el diálogo con su título (HU-SUC-001 CA-14, `RNF-A11Y-003`).
3. Un test comprueba que ninguna ruta abre el modal al cargar (HU-SUC-001 CA-14).
4. Con `prefers-reduced-motion`, el cambio es inmediato y el modal no se anima (HU-SUC-001 CA-08).
5. axe sin violaciones con el modal abierto, en Coquimbo y en La Serena (`RNF-A11Y-002`), y `accesibilidad-auditor` sin
   hallazgos sobre el botón y el modal.
6. Capturas del botón y del modal a 390, 769 y 1280 px en las dos sucursales, y Lighthouse móvil de `/` sin bajar
   accesibilidad ni subir TBT frente a `BR-133`.

#### BR-138 — Hero de La Serena en el móvil con la estructura del de Coquimbo: partículas y secuencia solo en escritorio

- Prioridad: P2 · Esfuerzo: M · Depende de: BR-114, BR-127, BR-128
- Estado: Hecho (2026-12-10, rama `feat/br-138-hero-movil-la-serena` → master, PR #101). Construcción en el
  [registro](registro-construccion.md#br-138).
- Historia de usuario: HU-SUC-002 (CA-17, CA-08)
- RF/RNF: `RF-SUC-017`, `RF-SUC-009`, `RF-SUC-013`, `RNF-PERF-001`, `RNF-PERF-002`, `RNF-PERF-003`, `RNF-A11Y-004`

**Origen (2026-12-06):** auditoría SEO pedida por el usuario. En el celular, `/la-serena` repite la secuencia de
escritorio (`HeroLaSerena.tsx`):
- una sección de unos 710 svh con escenario fijo;
- la marca que se deshace en partículas (`useBrandParticles`, que también muestrea en el móvil con
  `PARTICLE_SETTINGS.mobile`);
- el título y el subtítulo que dependen del scroll;
- carruseles laterales;
- las barras escondidas hasta que el hero se asienta (`useHeroIntroFlag`).

El móvil es lo que más pesa en SEO (indexación mobile-first) y en las mediciones de campo. Con esta secuencia, el título y
las tarjetas solo se ven después de varias pantallas de scroll, y en ese tramo no hay ninguna navegación a la vista. El
hero de Coquimbo en el móvil es una sección de alto normal: foto a pantalla completa, el lettering como `h1`, el lema, el
subtítulo y tres tarjetas, todo a la vista al cargar (`Hero.tsx:168-221`, `BR-061`).

> **Decidido (2026-12-06, decisión del usuario):** la portada móvil de La Serena tiene la misma estructura que la de
> Coquimbo. La presentación con partículas queda solo para escritorio.

Alcance:
1. **Variante móvil** (por debajo de `MEDIA.desktop`, mobile-first según `ADR-009`): una sección de alto normal con la
   estructura del hero de Coquimbo.
   - Fondo: la foto del local de La Serena (`LA_SERENA_PHOTOS`, hoy una sola, `BR-121`), a pantalla completa y con una
     capa que asegura el contraste del texto.
   - El lettering como `h1`, con el texto accesible «Barbería Royce en La Serena».
   - El título (`heroserena.titulo`), el subtítulo completo (`heroserena.subtitulo`, sin escribirse letra por letra) y las
     tres tarjetas (`heroserena.punto1` a `punto3`).
   - Entrada con la misma coreografía que Coquimbo: aparece cuando sale el neón y respeta reducir movimiento. Todo con el
     tema de La Serena (tokens, `ADR-002`) y los textos de la hoja (`useSiteText()`).
2. **Nada de la secuencia en el móvil:** no se monta el lienzo ni `useBrandParticles`, ni los carruseles, el botón de
   pausa, el indicador de scroll o los estilos atados al avance. Tampoco `useHeroIntroFlag` (las barras se ven desde el
   inicio) ni `useHeroCompleteJump`.
3. **Escritorio sin cambios:** desde 769 px, la secuencia de `BR-114`, `BR-126` y `BR-127` sigue igual, y con reducir
   movimiento sigue la versión quieta de hoy.
4. **Código:** dos componentes (escritorio y móvil) que se eligen con `useMediaQuery(MEDIA.desktop)`, sin `innerWidth`.
   El módulo de partículas se carga con `lazy` / `import()` solo en escritorio, si la medición muestra que baja el JS de
   `/la-serena` en el móvil. Si no, se documenta por qué no.
5. **Logo de la barra (`BR-128`):** en el móvil, el logo lleva a `/la-serena` arriba, porque no hay secuencia que saltar.
   `RF-SUC-013` se ajusta con esa nota.
6. **Tests:**
   - con `MEDIA.desktop` falso, no se monta el lienzo y las tarjetas y el título están en el DOM al cargar;
   - con `MEDIA.desktop` verdadero, la secuencia sigue igual (los tests actuales);
   - el texto accesible del `h1` es el mismo en las dos variantes.

Fuera de alcance: las fotos nuevas del local (`BR-121`) y el preload de la imagen del hero de La Serena en el móvil. Ese
preload va con `BR-111` punto 1, que ya quita el preload de Coquimbo en `/la-serena`. Se anota allí si esta foto pasa a
ser el LCP.

Criterios de aceptación:
1. A 390 px, `/la-serena` muestra al cargar, sin hacer scroll, la foto del local, el lettering, el título, el subtítulo
   completo y las tarjetas (o la primera, si no caben), con la barra visible (HU-SUC-002 CA-17, `CP-SUC-017`).
2. A 390 px no hay ningún `<canvas>` en el DOM y la sección de Beneficios empieza justo después del hero, sin un tramo de
   scroll vacío (test y captura).
3. A 1280 px, la secuencia con partículas se ve como hoy (capturas antes y después) (HU-SUC-002 CA-10, CA-15).
4. El texto sobre la foto cumple 4,5:1 (3:1 en texto grande) en `contrast.e2e.test.ts` (`RNF-A11Y-004`).
5. Lighthouse móvil de `/la-serena` (mediana de 3) frente a `master`: el LCP y el TBT bajan o no empeoran, y el CLS es
   ≤ 0,1 (HU-SUC-002 CA-08, `CP-PERF-001` .. `CP-PERF-003`).
6. En el móvil, el logo de la barra desde `/servicios` deja `/la-serena` arriba. En escritorio sigue aterrizando con el
   hero completo (HU-SUC-002 CA-16).

#### BR-139 — Hero de La Serena en escritorio: sin tramo en blanco entre las partículas y el título

- Prioridad: P2 · Esfuerzo: S · Depende de: BR-114, BR-126, BR-127
- Estado: Hecho (2026-12-09, rama `fix/br-139-hueco-hero-la-serena` → master, PR #92). Construcción en el
  [registro](registro-construccion.md#br-139).
- Historia de usuario: HU-SUC-002 (CA-18, CA-10, CA-15)
- RF/RNF: `RF-SUC-018`, `RF-SUC-009`

**Origen (2026-12-06):** el usuario ve que, en `/la-serena` en escritorio, después de que la marca explota en partículas
hay unas 3 o 4 vueltas de rueda con la pantalla en blanco antes de que suba la primera línea del título. Es un hueco de
UX: el scroll no da ninguna señal de que algo viene.

**Causa (confirmada con Chrome real, ver «Medición»):** `HERO_SERENA_TIMELINE`
(`animations.config.ts:368`) reparte el avance de la sección (710 svh en escritorio, unos 610 svh de recorrido):
- `explode: [0, 0,30]` y `title: [0,34, 0,44]`: entre el fin de la explosión y el inicio del título hay **0,04** sin
  ningún movimiento;
- las partículas se apagan antes del fin de su tramo: `particleAt` (`brandParticles.ts:114`) les da opacidad
  `(1 − t)^1,4` al polvo y `(1 − t)^0,8` a las chispas, así que el polvo baja del 10 % hacia `0,24` y la chispa hacia
  `0,28`; de ahí a `0,30` no se ve nada;
- la primera parte del título (`titlePartMotion`) nace 100 vh abajo y a escala 0,3, y recién asoma un poco después de
  `0,34`.

Con 0,10 de avance sobre 610 svh, el tramo en blanco ronda los 60 svh: unos 500 a 600 px en una pantalla de 900 px de
alto. Viene de cuando se alargó la explosión de 70 a 190 svh (comentario en `animations.config.ts:370`) sin correr la
entrada del título.

**Medición (2026-12-06, Chrome real, `src/test/heroSerenaGap.e2e.test.ts`):** se baja por la sección en pasos de 0,002 de
avance; «última partícula» es el último punto con un píxel del lienzo con opacidad ≥ 10 %, y «título» el primero en que la
primera línea asoma por el borde de abajo. Recorrido de 610 svh en las dos pantallas.

| `title` | Pantalla | Última partícula | Título asoma | En blanco | Vueltas de rueda (100 px) |
|---|---|---|---|---|---|
| `[0,34, 0,44]` (hoy) | 1440x900 | 0,250 | 0,346 | 58,6 svh | 5,3 |
| `[0,34, 0,44]` (hoy) | 1280x720 | 0,258 | 0,348 | 54,9 svh | 4,0 |
| `[0,26, 0,44]` | 1440x900 | 0,250 | 0,272 | 13,4 svh | 1,2 |
| `[0,26, 0,44]` | 1280x720 | 0,258 | 0,274 | 9,8 svh | 0,7 |
| `[0,24, 0,44]` | 1440x900 | 0,250 | 0,252 | 1,2 svh | 0,1 |
| `[0,24, 0,44]` | 1280x720 | 0,258 | 0,254 | −2,4 svh | −0,2 |

Las partículas dejan de verse hacia 0,25 (antes del 0,30 en que termina su tramo) y el título asoma unos 0,015 a 0,02
después de su inicio, porque nace 100 vh abajo. Por eso `0,26` no alcanza a 1440x900 y `0,24` sí.

**Cuánto queda de las partículas** (2026-12-06, a pedido del usuario: que el texto entre «cuando queden pocas partículas»).
La cantidad de partículas visibles (píxeles del lienzo con opacidad ≥ 10 %, como % del máximo, que está hacia 0,03) cae
rápido: quedan ≤ 50 % hacia 0,07, ≤ 25 % hacia 0,10, ≤ 10 % hacia 0,13 y ≤ 5 % hacia 0,15; de 0,15 a 0,25 solo queda la cola
de chispas. Con `0,24` el título asomaba cuando ya no quedaba ninguna.

| `title` | Asoma en | Partículas que quedan (1440x900 / 1280x720) |
|---|---|---|
| `[0,24, 0,44]` | 0,252 / 0,254 | 0 % / 0 % |
| `[0,16, 0,44]` | 0,176 / 0,180 | 3 % / 2 % |
| `[0,14, 0,44]` | 0,158 / 0,162 | 5 % / 3 % |
| `[0,12, 0,44]` | 0,140 / 0,144 | 8 % / 5 % |

**Arreglo (decisión del usuario, 2026-12-06):** que el título entre cuando quedan pocas partículas, con
`title: [0,14, 0,44]` (asoma con el 3 a 5 % de las partículas a la vista; `0,12` deja 5 a 8 % si se quiere más temprano).
Cada línea del título dura más (0,15 de avance, unos 90 svh, contra los 61 de antes). El fin del tramo no cambia, así que `subtitle`, `cards`, `neon`, `rails`, `navbar` (`0,44`) y
`complete` (`0,885`) quedan donde están. Cada línea del título dura más y el arco se ve más suave. Alternativas si la
medición no alcanza: acortar `explode` a `[0, 0,26]` (es lo que el usuario alargó antes) o bajar la altura de la sección.

Alcance:
1. **Línea base:** hecha (tabla de «Medición»). El test e2e `heroSerenaGap.e2e.test.ts` mide a 1440x900 y 1280x720 el
   scroll en que el lienzo deja de tener un píxel con opacidad ≥ 10 % y el scroll en que la primera línea del título entra
   en pantalla, y falla con más de 10 svh en blanco. Hoy falla (58,6 y 54,9 svh): queda en rojo hasta el ajuste.
2. **Ajuste** de `HERO_SERENA_TIMELINE.title` (y, si hace falta, de `explode`), de a un valor y volviendo a medir.
3. **Test** que fije la relación entre tramos: el título arranca antes del fin visible de las partículas, y `subtitle`,
   `cards`, `rails`, `navbar` y `complete` no cambian.
4. **Con reducir movimiento** no hay secuencia: no cambia nada.

Fuera de alcance: el móvil (`BR-138` lo deja sin secuencia) y el tamaño o la duración de la explosión, que son decisión del
usuario. Si `BR-138` entra antes, su captura «como hoy» a 1280 px se compara con la secuencia ya ajustada.

Criterios de aceptación:
1. En escritorio, entre la última partícula visible y la primera línea del título hay como máximo 10 svh de scroll, y
   cuando asoma el título queda como máximo el 15 % de las partículas, medido con Chrome real a 1440x900 y 1280x720
   (HU-SUC-002 CA-18, `CP-SUC-018`). Los dos topes son decisión del usuario (2026-12-06): el de 10 svh, confirmado; el de
   15 %, su «cuando queden pocas partículas».
2. El título termina de entrar en el mismo punto que hoy (`0,44`), y el subtítulo, las tarjetas, la barra, los carruseles y
   el aterrizaje del logo (`BR-128`) no se mueven (test de la línea de tiempo y capturas a 1280 px) (HU-SUC-002 CA-10,
   CA-15, CA-16).
3. Con `prefers-reduced-motion` el hero se ve completo y quieto, como hoy (HU-SUC-002 CA-10).
4. Lighthouse móvil y de escritorio de `/la-serena` (mediana de 3): sin cambios en TBT ni CLS frente a `master`
   (`CP-PERF-002`, `CP-PERF-003`).

#### BR-142 — Prueba social de La Serena con las fotos nuevas del dueño

- Prioridad: P3 · Esfuerzo: M · Depende de: BR-116
- Estado: En curso (2026-12-10, integrado en master con el PR #108 y verificado en producción; falta el permiso del dueño
  y la confirmación de nombres y oficios). Construcción en el [registro](registro-construccion.md#br-142).
- Historia de usuario: HU-SUC-002, HU-EXP-004
- RF/RNF: `RNF-PERF-002`, `RNF-PERF-004`, `RNF-A11Y-004`

**Origen (2026-12-07, pedido del usuario):** hay cinco imágenes nuevas, todavía sin versionar, en `src/assets/`:
`nico_og.png`, `almighty.png`, `dref.png`, `platense_jugadores.png` y `lettering.png`. El usuario quiere usarlas para
«hacer algo interesante» con la prueba social de la portada de La Serena (`SocialProof1` y `SocialProof2` en
`LaSerenaPage.tsx`). Se descartaron como fondo de las imágenes para compartir de `BR-137`.

> **Dirección elegida (2026-12-10, decisión del usuario):** en La Serena, «Respaldados por los mejores» (`SocialProof1`)
> pasa a ser un **bento** que ocupa casi todo el alto de la pantalla, con las fotos de los artistas (`nico_og`,
> `almighty`, `platense_jugadores` y `dref`). Los textos van **sobre** las fotos, en paneles con efecto de vidrio
> (`backdrop-filter`), en vez de ir al lado. Los adornos de fondo de la sección (los cuadrados) se cambian por otros
> más minimalistas, el estilo principal de La Serena. El lenguaje de adornos del resto de la portada lo define otra
> sesión, con su propio ticket; esta sección lo adopta cuando esté decidido.

Alcance:
1. **Dirección visual primero:** con la skill `diseno-visual`, tres propuestas para la prueba social de La Serena con
   esas fotos. El usuario elige una antes de escribir código, y la decisión se anota en esta ficha con fecha.
2. **Imágenes optimizadas:** las fotos (de 1,4 a 1,9 MB en PNG) se publican en `src/assets/optimized/` en AVIF/WebP
   con varios anchos, con `width` y `height`, y ninguna pesa más de 300 KB (`RNF-PERF-004`).
3. Solo cambia La Serena: con Coquimbo, las secciones se ven igual que hoy.

> **Alcance ajustado (2026-12-12, `BR-144`):** `src/assets/optimized/` ya no existe. El original va en
> `src/assets/photos/la-serena/`, se registra en `src/assets/photos.ts` con `?w=…&as=picture` y se muestra con `<Photo>`; el
> build genera las variantes AVIF y WebP (`ADR-012`). El límite de 300 KB sigue aplicando a cada variante.
4. Se definen el texto alternativo de cada foto y, si aparecen personas reconocibles, que el dueño tenga su permiso.

Criterios de aceptación:
1. La propuesta elegida está anotada en esta ficha y se ve en `/la-serena` del preview, en escritorio y en móvil
   (HU-SUC-002, HU-EXP-004).
2. Ninguna imagen servida pesa más de 300 KB, y el CLS de `/la-serena` sigue en 0,1 o menos (`CP-PERF-002`, `CP-PERF-004`).
3. El texto sobre las fotos tiene un contraste de 4,5:1 o más (`CP-A11Y-004`), y con `prefers-reduced-motion` la sección se
   ve quieta.
4. La portada de Coquimbo no cambia (captura antes y después).

#### BR-143 — Barra de navegación siempre visible en la portada de La Serena

- Prioridad: P2 · Esfuerzo: XS · Depende de: BR-125
- Estado: Hecho (2026-12-10, rama `fix/br-143-barra-visible-la-serena` → master, PR #109). Construcción y verificación
  en el [registro](registro-construccion.md#br-143).
- Historia de usuario: HU-SUC-002 (CA-14)
- RF/RNF: no aplica — devuelve un comportamiento que ya cubre HU-SUC-002 (CA-14); sin requisito propio.

**Origen (2026-12-10, decisión del usuario):** en `/la-serena`, en escritorio, la barra de navegación y la de progreso
quedaban escondidas arriba mientras el hero hacía su introducción (`BR-125`), y durante ese tramo no había ningún
botón de agendar a la vista. El usuario prefiere que la barra se vea siempre, por el botón de reservar.

Alcance:
1. La barra de navegación y la de progreso se ven siempre en `/la-serena`, desde que carga la página.
2. Se quitan la marca `data-hero-intro` (`useHeroIntroFlag`), las reglas CSS que escondían las barras y sus tests.
3. El hero conserva lo demás de `BR-125`: las partículas suben hasta el borde de la pantalla, ahora por detrás de la
   barra, y el hero sigue sin botón de agendar propio.

Criterios de aceptación:
1. En `/la-serena`, en escritorio, la barra y su «Agendar Sesión» están a la vista al cargar y en cualquier punto del
   scroll del hero (HU-SUC-002 CA-14, nota del 2026-12-10).
2. Coquimbo y el resto de las páginas no cambian.
3. Tests, lint y build en verde.

---

## 4. Diferido — no forma parte del despliegue

Cada ítem tiene su **disparador**: la condición que obliga a revisarlo.

| Tema | Origen | Disparador |
|---|---|---|
| Reserva propia (TanStack Query, Zustand, react-hook-form + zod, `AppError` completo de RadarOP, confeti de "reserva confirmada") | ADR-001 | Se decide dejar AgendaPro. |
| Search Console y monitoreo de uso en tiempo real | ex checklist §6 | Cuando haya datos de analítica (`BR-036`..`BR-038`) que justifiquen revisar la indexación. |
| ~~Analítica (GA4 o Vercel Analytics)~~ | ex checklist §6 | **Disparador cumplido (2026-10-12):** pasa a la épica I (`BR-036`..`BR-038`, `BR-044`). |
| Monitoreo de errores (Sentry o similar) | ADR-005 | Primer error reportado por un cliente que no se vio en los logs. |
| ~~Galería de Instagram en SocialProof2~~ | ex `B001` | **Disparador cumplido (2026-10-14):** el usuario la pidió; pasa a la épica L (`BR-051`). |
| PWA (manifest completo, service worker, offline, instalación) | ex `W001`..`W005` | Evidencia de visitas recurrentes que justifiquen la instalación. |
| React Compiler | ex `P019` | Versión estable compatible con el plugin SWC. |
| Partir componentes grandes en subcomponentes | ex `B018` | Cuando un ticket toque ese componente. |

## 5. Definition of Done

Ver [`engineering-guidelines.md`](./engineering-guidelines.md) §6. La
skill `cerrar-ticket` la aplica.

## 6. Tablero resumido

Orden sugerido: P0 de la épica B → P1 → P2 → P3.

| ID | Título | Épica | Prioridad | Esfuerzo | Estado | Depende de |
|---|---|---|---|---|---|---|
| BR-001 | Ordenar documentación y proceso | A | P1 | M | Hecho | — |
| BR-002 | Vercel: rewrite, cabeceras, caché | B | P0 | S | Hecho | — |
| BR-003 | Página 404 | B | P0 | S | Hecho | BR-030 (test) |
| BR-004 | Lint sin errores | B | P0 | S | Hecho | BR-001 |
| BR-005 | Datos del negocio: fuente única y reales | B | P0 | M | En curso (horarios hechos; resto bloqueado) | — |
| BR-006 | SEO técnico | B | P0 | S | En curso (parte sin dueño) | BR-005 |
| BR-007 | Enlaces externos seguros | B | P0 | XS | Hecho | — |
| BR-008 | Fotos propias en lugar de Unsplash | B | P0 | M | Bloqueada | — |
| BR-009 | Quitar el botón "Comprar" (decidido) | B | P1 | XS | Hecho | — |
| BR-010 | Variables de entorno | B | P1 | XS | Hecho | — |
| BR-011 | Ruta crítica del LCP | F | P1 | S | En curso | — |
| BR-012 | Imágenes pendientes | F | P1 | S | Hecho | BR-011 |
| BR-035 | Separar vendors del chunk de la app | F | P1 | S | En curso | BR-011 |
| BR-013 | CSS crítico | F | P1 | S | Hecho | — |
| BR-014 | Lenis sin fugas | E | P1 | M | Hecho | BR-004 |
| BR-015 | Cero re-renders por scroll | E | P1 | M | Hecho | BR-014 |
| BR-016 | Parallax liviano y variantes | E | P1 | M | En curso | BR-015 |
| BR-017 | Reduced motion en JS | E | P1 | S | Hecho | — |
| BR-018 | Transiciones de página (cortina diagonal de marca, ampliado el 2026-11-28) | E | P2 | M | Hecho | BR-017, BR-123 |
| BR-019 | Error boundaries | C | P1 | S | Hecho | — |
| BR-020 | Recuperación de chunks | C | P1 | S | Hecho | BR-019 |
| BR-021 | Fuente única de tokens | D | P1 | M | Propuesta | — |
| BR-022 | Hex → tokens | D | P1 | M | Hecho | BR-021 |
| BR-023 | Retirar Tailwind y shadcn | D | P2 | L | Propuesta | BR-021 |
| BR-024 | Breakpoints unificados, mobile-first (base de la migración) | D | P2 | S | Hecho | — |
| BR-025 | Código muerto y dependencias | H | P2 | M | Propuesta (alcance ajustado 2026-12-14) | BR-014 |
| BR-026 | Rutas desde `ROUTES` | H | P2 | S | Propuesta | BR-003, BR-019 |
| BR-027 | Ordenar data, types e iconos | H | P2 | S | Propuesta (íconos hechos) | — |
| BR-028 | Prettier y alias | H | P2 | S | Propuesta | BR-004 |
| BR-029 | CI en GitHub Actions | H | P1 | S | Hecho | BR-004, BR-030 |
| BR-030 | Vitest y primeros tests | H | P1 | M | Hecho | — |
| BR-031 | Lighthouse CI | H | P2 | S | Propuesta | BR-029, BR-002 |
| BR-032 | Actualizar README | A | P2 | S | En curso | BR-001 |
| BR-033 | Accesibilidad | G | P1 | S | Propuesta | — |
| BR-034 | Spike prerender (opción B: HTML completo con SSR de Vite) | G | P1 | M | Hecho (no se adopta) | BR-006, BR-140 |
| BR-036 | Vercel Analytics por variable | I | P2 | S | Hecho | BR-010 |
| BR-037 | Consentimiento y Google Analytics 4 | I | P2 | M | Hecho | BR-044, BR-030 |
| BR-038 | Eventos de conversión y vistas por ruta | I | P2 | S | En curso | BR-037 |
| BR-039 | Núcleo de contenido: CSV, validación y respaldo | J | P2 | M | Hecho | BR-030 |
| BR-040 | Descarga de la hoja al construir | J | P2 | M | Hecho | BR-039 |
| BR-041 | Catálogo desde el contenido generado | J | P2 | M | Hecho | BR-040 |
| BR-042 | Textos y títulos desde la hoja | J | P3 | M | Hecho | BR-041 |
| BR-043 | Guía para publicar desde la hoja | J | P2 | S | Hecho | BR-040 |
| BR-044 | Política de privacidad (borrador) | I | P2 | S | En curso | — |
| BR-045 | Títulos invisibles sobre fondo oscuro | C | P0 | S | Hecho | — |
| BR-046 | Leer la hoja desde `.env` y en desarrollo | J | P2 | S | Hecho | BR-040 |
| BR-047 | El navegador relee la hoja: cambios sin desplegar | J | P1 | M | Hecho | BR-040 |
| BR-048 | Datos de contacto, sucursales y redes desde la hoja | J | P1 | M | Hecho | BR-047 |
| BR-049 | Smooth scroll imperceptible y redundante | E | P1 | S | Hecho | BR-014, BR-017 |
| BR-050 | Hero: tipografía de marca | K | P3 | M | Hecho | BR-042, BR-043 |
| BR-051 | Parrilla de fotos con las publicaciones de Instagram | L | P2 | L | Bloqueada | — |
| BR-052 | Reseñas reales de Google en la home | L | P2 | M | Bloqueada | BR-006 |
| BR-053 | Skill `diseno-visual` y flujo de SVG | K | P2 | S | Hecho | BR-050 |
| BR-054 | Loader de neón (letrero «Barber Royce») | K | P3 | M | Hecho | BR-050, BR-053 |
| BR-055 | Hero: fondos con profundidad | K | P3 | M | Hecho | BR-050 |
| BR-056 | Hero: tarjetas de beneficios (vidrio con esquinas cortadas) | K | P3 | M | Hecho | BR-050, BR-055 |
| BR-057 | Loader con el letrero real en vector | K | P3 | S | Hecho | BR-054 |
| BR-058 | CTA1: barras de luz hexagonales, foto enmarcada y botón de reserva | K | P3 | M | Hecho | BR-054, BR-056 |
| BR-059 | Navbar: resplandor de neón blanco al pasar el cursor | K | P3 | XS | Hecho | BR-058 |
| BR-060 | Equipo: panal de hexágonos con el líder destacado | K | P3 | M | Hecho | BR-058 |
| BR-061 | Hero y CTA1 en móvil: fieles al Figma | K | P3 | M | Hecho | BR-056, BR-058, BR-059 |
| BR-069 | Tarjetas unificadas con el vidrio del Hero: Beneficios y Reseñas | K | P3 | M | Hecho | BR-056, BR-064 |
| BR-070 | Beneficios y Reseñas en móvil: carrusel con snap | K | P3 | M | Hecho | BR-069 |
| BR-071 | Beneficios en móvil: foto puente con dos cuñas rojas | K | P3 | XS | Hecho | BR-064 |
| BR-072 | Innovación y calidad: tarjetas de vidrio y carrusel en móvil | K | P3 | S | Hecho | BR-069, BR-070 |
| BR-073 | Reseñas: carrusel también en escritorio, con 3 visibles y profundidad | K | P3 | M | Hecho | BR-070 |
| BR-074 | Beneficios: revelado con el scroll (enfoque, giro de 360° y latido) | K | P3 | M | Hecho | BR-069 |
| BR-075 | Respaldados por los mejores: escena fija, corte láser y revelado con el scroll | K | P3 | M | Hecho | BR-062, BR-074 |
| BR-076 | Respaldados por los mejores: lens flare en lugar de los láseres | K | P3 | M | Hecho | BR-075 |
| BR-077 | Escenas fijas: scroll más pesado (la rueda más lenta en toda la página) | K | P3 | XS | Hecho | BR-074, BR-075 |
| BR-078 | Respaldados por los mejores en móvil: tarjeta con la forma de escritorio y revelado con desenfoque | K | P3 | S | Hecho | BR-075 |
| BR-079 | Hero y CTA1: zoom-in marcado de las fotos con el scroll | K | P3 | XS | Hecho | BR-061 |
| BR-080 | Mobile-first: navbar, footer y estilos globales | D | P2 | S | Hecho | BR-024 |
| BR-081 | Mobile-first: secciones de la home | D | P2 | M | Hecho | BR-024 |
| BR-082 | Mobile-first: páginas internas | D | P2 | S | Hecho | BR-024 |
| BR-083 | Mobile-first: componentes comunes | D | P2 | S | Hecho | BR-024 |
| BR-062 | SocialProof1: corte láser cinematográfico y disparos por pistas | K | P3 | M | Hecho | BR-058 |
| BR-063 | Equipo: ficha de cada barbero en un modal | K | P3 | M | Hecho | BR-060 |
| BR-064 | Benefits: fiel al Figma con íconos que se dibujan | K | P3 | M | Hecho | BR-062 |
| BR-065 | SocialProof2: parrilla bento con las proporciones del Figma | K | P3 | S | Hecho | BR-064 |
| BR-066 | El respaldo del enlace de reserva apunta a un subdominio que no existe | B | P1 | XS | Hecho | — |
| BR-067 | Productos: catálogo en panal con hover y ficha | K | P3 | M | Hecho | BR-060, BR-063, BR-009 |
| BR-068 | Productos: carga progresiva (scroll infinito) | K | P3 | M | Hecho | BR-067 |
| BR-084 | Footer: títulos invisibles, marca desde SITE y colores a tokens | K | P1 | XS | Hecho | BR-080 |
| BR-085 | Navbar móvil: área táctil de 44 px y menú desplazable | K | P1 | XS | Hecho | BR-080 |
| BR-086 | Navbar: hamburguesa hasta 1024 px | K | P1 | XS | Hecho | BR-085 |
| BR-087 | Filtros, búsqueda y fichas con un mismo lenguaje: chaflán, vidrio y brillo | K | P3 | S | Hecho | BR-067, BR-063 |
| BR-088 | Cabecera de página unificada: título en Anton y diagonales compactas | K | P3 | S | Hecho | BR-087 |
| BR-089 | Productos: encendido en ola, parallax interior, contador y botón de volver arriba | K | P3 | M | Propuesta | BR-068, BR-088 |
| BR-090 | Productos de prueba: 50 filas con fotos de stock que cargan | K | P3 | XS | Hecho | — |
| BR-091 | Hero y CTA1: figuras de fondo en SVG con geometría fija | K | P3 | M | Hecho | BR-055, BR-058 |
| BR-092 | SocialProof1 y 2: hexágonos de fondo en SVG por capa, con borde y rotación reales | K | P3 | M | Hecho | BR-091 |
| BR-093 | Hero y CTA1: fotos centradas en el rostro y alto de sección acotado | K | P3 | S | Hecho | BR-091 |
| BR-094 | Benefits: cuñas rojas con ángulo fijo | K | P3 | XS | Hecho | BR-071 |
| BR-095 | Los e2e de Chrome real no corren en paralelo | H | P2 | S | Hecho | — |
| BR-096 | Filos que se encienden: el borde de cada figura se dibuja | K | P3 | M | Hecho | BR-091, BR-092 |
| BR-097 | CTA1: los hexágonos se ensamblan con el scroll | K | P3 | M | Hecho | BR-096 |
| BR-098 | Footer: lenguaje de la marca y franja de cierre con llamado a agendar | K | P3 | M | En curso | BR-084, BR-087, BR-088 |
| BR-099 | Sucursales: la tarjeta de cada sucursal usa el ancho disponible | K | P3 | XS | En curso | — |
| BR-100 | Modal de bienvenida con una mascarilla facial gratis | K | P3 | M | En curso | BR-037, BR-042 |
| BR-101 | Canje de la mascarilla con formulario, cupón y registro en la hoja | K | P3 | L | Bloqueado | BR-100 |
| BR-102 | Poner al día `architecture.md` y las guías con lo que ya existe | A | P2 | S | Propuesta | — |
| BR-103 | Sucursal activa: `BranchProvider`, rutas y reserva por sucursal | M | P1 | M | Hecho | — |
| BR-104 | Tema La Serena en tokens y figuras por sucursal | M | P1 | M | Hecho | BR-103, BR-022 |
| BR-105 | Control para cambiar de sucursal, con transición | M | P1 | M | Hecho | BR-103, BR-104 |
| BR-106 | Portada partida y portadas básicas de cada sucursal | M | P1 | M | Hecho | BR-103 .. BR-105 |
| BR-107 | Equipo de La Serena: tarjetas rectangulares en carrusel | M | P2 | M | Hecho | BR-103, BR-104 |
| BR-108 | Enredaderas laterales del tema La Serena | M | P2 | M | Hecho | BR-104 |
| BR-110 | Textos por sucursal: una pestaña para cada landing | M | P2 | M | Hecho | BR-042, BR-106 |
| BR-111 | Rendimiento y SEO de las portadas: lo que dejó la auditoría de la épica M | M | P2 | M | Hecho | BR-106, BR-133 |
| BR-112 | Verde hoja mate para los hover y los contornos del tema La Serena | M | P2 | XS | En curso | BR-104 |
| BR-113 | Tema La Serena «Taller verde»: serif de display, verde hoja como marca y café de apoyo | M | P2 | M | Hecho | BR-104, BR-112 |
| BR-114 | Hero cinematográfico de `/la-serena`: título que sube, subtítulo letra por letra y carruseles laterales | M | P2 | L | En curso | BR-113 |
| BR-115 | Logo BR en SVG en la barra y el pie, con el color de marca de cada sucursal | M | P2 | S | En curso | BR-104 |
| BR-116 | Contraste de «Respaldados por los mejores» y de CTA1 en La Serena | M | P1 | S | Hecho | BR-113 |
| BR-117 | Beneficios de La Serena: carrusel horizontal automático con tarjetas y textos encima | M | P2 | M | En curso | BR-113, BR-121 |
| BR-118 | CTA1 de La Serena: variante propia | M | P2 | M | Propuesta | BR-113, BR-116 |
| BR-119 | «Respaldados por los mejores» (SocialProof1) de La Serena: variante propia | M | P2 | M | Propuesta | BR-113, BR-116 |
| BR-120 | Features en La Serena: decidir si se mantiene, cambia o se reemplaza | M | P3 | S | Bloqueada | BR-117 |
| BR-121 | Fotos y textos propios de La Serena | M | P2 | S | Hecho | BR-110 |
| BR-122 | El lettering del dueño en el hero de Coquimbo y en el pie de página | M | P2 | S | Hecho | BR-114 |
| BR-123 | Loader de neón: pared de ladrillo, encendido por piezas y salida con la página ya pintada | K | P2 | M | Hecho | BR-054, BR-057 |
| BR-124 | Productos de La Serena: tarjetas de taller en grilla en vez del panal | M | P2 | M | Propuesta | BR-104, BR-113, BR-068 |
| BR-125 | Barra de navegación en la portada de La Serena: que no compita con el lettering | M | P2 | M | Hecho | BR-114, BR-115 |
| BR-126 | Hero de La Serena: el título entra por partes, en arco y con overshoot | M | P2 | S | Hecho | BR-114 |
| BR-127 | Partículas del hero de La Serena: separar responsabilidades, legibilidad y costo por cuadro | M | P2 | M | Hecho | BR-114 |
| BR-128 | El logo lleva a la portada de la sucursal y, en La Serena, con el hero completo | M | P2 | S | Hecho | BR-114, BR-125 |
| BR-129 | Al salir del hero de La Serena a mitad de scroll, el pie salta (CLS ~0,8) | M | P2 | S | Propuesta | BR-114, BR-018 |
| BR-130 | Migrar la URL del sitio a `https://barberiaroyce.cl` | B | P0 | S | Hecho | BR-002, BR-006 |
| BR-131 | Contraste insuficiente del texto «Barbería» en la marca en texto de la barra (4,09:1) | G | P2 | XS | Propuesta | BR-061 |
| BR-132 | ~~Contenido indexable en `/` debajo del selector de sucursal~~ | M | P2 | S | Descartado (por BR-133) | BR-106 |
| BR-133 | `/` es la portada de Coquimbo y `/coquimbo` redirige con un 301 | M | P1 | M | Hecho | BR-106, BR-130 |
| BR-134 | El control de sucursal pasa a ser un botón que abre el selector en un modal | M | P2 | M | Hecho | BR-133 |
| BR-135 | Cortina entre rutas más simple y declarativa (refactor sin cambio de comportamiento) | E | P2 | M | Hecho | BR-018 |
| BR-136 | Actualizar `react-router` a 7.18.7 por dos alertas de seguridad altas | H | P0 | XS | Hecho | BR-029 |
| BR-137 | Íconos y OG nuevos desde el logo SVG, con una imagen para compartir por sucursal | G | P2 | M | Hecho | BR-115, BR-130 |
| BR-138 | Hero de La Serena en el móvil con la estructura del de Coquimbo: partículas y secuencia solo en escritorio | M | P2 | M | Hecho | BR-114, BR-127, BR-128 |
| BR-139 | Hero de La Serena en escritorio: sin tramo en blanco entre las partículas y el título | M | P2 | S | Hecho | BR-114, BR-126, BR-127 |
| BR-140 | Prerender del `<head>` de cada ruta en el build | G | P1 | M | Hecho | BR-006, BR-133 |
| BR-141 | Limpieza de `src/content/`: código que solo usan los tests, capas delgadas y `schemas.ts` | J | P3 | S | Hecho | BR-140 |
| BR-142 | Prueba social de La Serena con las fotos nuevas del dueño | M | P3 | M | En curso | BR-116 |
| BR-143 | Barra de navegación siempre visible en la portada de La Serena | M | P2 | XS | Hecho | BR-125 |
| BR-144 | Imágenes: originales ordenados, variantes en el build y prueba de AVIF | F | P1 | L | Hecho | — |
| BR-145 | `heroComplete` sale de `sections/`: `common/` no depende de una sección | H | P2 | XS | Propuesta | — |
| BR-146 | `DrawnIcon` pasa a una ubicación compartida | H | P2 | XS | Propuesta | — |
| BR-147 | `BookingLink`: un solo componente para el enlace de reserva | H | P1 | S | Propuesta | — |
| BR-148 | Capas de componentes: infraestructura fuera de `common/` y regla de imports en ESLint | H | P2 | M | Propuesta | BR-145, BR-146 |
| BR-149 | Coreografía de scroll de las secciones grandes en hooks de escena | H | P2 | L | Propuesta | — |
| BR-150 | Servicios y Preguntas frecuentes: las páginas componen y no calculan | H | P2 | M | Propuesta | — |
| BR-151 | Fotos rotas de Unsplash en servicios y en los trabajos del equipo | B | P0 | XS | Hecho | — |
| BR-152 | Catálogo real de Agiva: los datos del PDF a la hoja y al respaldo | J | P1 | S | Bloqueada | — |
| BR-153 | Proveedor de cada producto y filtro por proveedor | J | P2 | S | Propuesta | — |
| BR-154 | Ficha de producto en tres planos | K | P2 | M | Bloqueada | BR-152, BR-144 |
| BR-155 | Ubicación: enlaces de contacto con los helpers de `business.ts` | H | P2 | XS | Propuesta | — |
| BR-156 | Archivo de Figma: los tokens como variables y las dos portadas editables | K | P2 | M | Propuesta | — |
| BR-157 | Vistas en Figma de las rutas interiores | K | P2 | M | Propuesta | BR-156 |
| BR-158 | Tablero en GitHub Projects sincronizado por las skills del backlog | A | P2 | M | Propuesta | — |
| BR-159 | Sección de promesa y garantías de calidad con fotos reales | M | P2 | M | En curso | BR-121, BR-110 |
| BR-160 | Fotos pixeladas: variantes y `sizes` según el recorte y la densidad de la pantalla | F | P2 | M | En curso | BR-144, BR-121 |
| BR-161 | Foto propia y nítida para el CTA2 de Coquimbo | F | P2 | S | Bloqueada | — |
| BR-162 | Heroes móviles nítidos sin empeorar el LCP: acortar el tramo «foto descargada, sin pintar» | F | P2 | L | Propuesta | BR-160 |
| BR-163 | Scroll sin re-renders: el `will-change` del Hero y del CTA1 sin estado de React | E | P2 | S | Propuesta | — |
| BR-164 | `/servicios`: la fila de tarjetas no secuestra la rueda ni el trackpad | E | P2 | S | Propuesta | — |
| BR-165 | Revisión de estados del backlog: tickets En curso o Bloqueada sin avance | A | P2 | S | Propuesta | — |
| BR-166 | Estilos globales en una capa de menor prioridad | D | P2 | M | Propuesta | — |
| BR-167 | Estrategia de tests: guardas por texto que se quedan y cuáles pasan a comportamiento | H | P2 | M | Propuesta | — |
| BR-168 | Limpieza menor de la auditoría del 2026-12-14 | H | P2 | S | Propuesta | — |
| BR-169 | Accesibilidad de Preguntas frecuentes, Servicios, Ubicación y Productos | G | P1 | S | Propuesta | — |
| BR-170 | Tamaños, radios, sombras y capas a tokens, y una cabecera de página común | D | P2 | M | Propuesta | BR-021 |
| BR-171 | Precargar las fuentes de la primera pantalla y ajustar sus métricas de respaldo | F | P2 | S | Propuesta | — |
| BR-172 | Sincronizar el catálogo de requisitos y las fichas con lo que ya está hecho | A | P2 | M | Propuesta | — |
| BR-173 | Revisión de calidad dentro del flujo: lint y tipos al editar, y `calidad-codigo-auditor` al cerrar | H | P1 | M | En curso | — |
| BR-174 | Tests de propiedades con `fast-check` para el contenido de la hoja | H | P2 | S | En curso | — |

Los IDs `BR-011` a `BR-034` no siguen el orden de las épicas porque se
asignaron en el orden en que se detectaron; nunca se renumeran.

## 7. Regla de gobernanza

1. Todo bug o trabajo descubierto durante la construcción se agrega aquí
   con el siguiente ID correlativo, en su épica (skill `nuevo-ticket`).
2. Ningún ticket P0/P1 se cierra sin sus criterios de aceptación
   verificados en el preview.
3. Todo ticket cita la `HU-XXX` que lo origina, o dice por qué no aplica.
   Si la HU no existe, se escribe **antes** de cerrar.
4. Todo ticket cita su `RF/RNF`, o dice por qué no aplica. Si el
   requisito no está en el catálogo, se agrega antes de cerrar.
5. Las notas de construcción van a
   [`registro-construccion.md`](./registro-construccion.md), no a la ficha:
   la ficha es planificación, el registro es bitácora.
6. Este backlog es la fuente oficial de planificación técnica. Lo que no
   está aquí no está planificado.

## 8. Migración del backlog anterior (2026-10-12)

El backlog anterior está en [`archivo/BACKLOG.md`](./archivo/BACKLOG.md).
Destino de cada ítem abierto o con efecto vigente:

| ID anterior | Tema | Destino |
|---|---|---|
| P001, P012 | Imágenes WebP/AVIF con `<picture>` | Hecho con defectos → `BR-011` |
| P002 | Preload de fuentes | `BR-011` (evaluar con medición) |
| P003 | `width`/`height` del logo | `BR-012` |
| P004, P005, P007 | `useRAFThrottle`, `will-change` dinámico, `useOptimizedParallax` | Construidos sin conectar → se eliminan en `BR-025`; el objetivo lo cubren `BR-015`/`BR-016` |
| P006 | Consolidar `useTransform` en SocialProof1 | `BR-016` |
| P008 | Constantes de rendimiento | Hecho; lo que no se usa se elimina en `BR-025` |
| P009 | CSS containment | Hecho (`085186b`) |
| P010 | Lighthouse CI | `BR-031` |
| P011 | Monitor de rendimiento en desarrollo | Descartado: DevTools alcanza (YAGNI) |
| P013 | Precompresión Brotli | Descartado: Vercel comprime en el edge (ADR-003) |
| P014 | Imágenes responsive por ancho | `BR-012` |
| P015 | CSS crítico | `BR-013` |
| P016, P017, P018 | Quitar memo innecesarios | Hecho (`R001`..`R003`) |
| P019 | React Compiler | Diferido (§4) |
| B002, B003 | Overflow del parallax, estilos de Features/Reviews | Integrados en el PR #2; revisar en `BR-016` |
| S001, S004, S005, S009 | Meta tags, JSON-LD, sitemap, títulos | Hechos con defectos → `BR-006` |
| S002, S003, S006, S008 | OG image, favicons, robots, skip link | Hechos (manifest → `BR-006`) |
| S007 | ARIA completo | `BR-033` |
| B001 | Galería de Instagram | Diferido (§4) |
| B004, B005, B006 | Variantes y enfoque de animación | `BR-016` |
| B007 | Hover/tap de CSS a framer-motion | Descartado: las transiciones CSS son más baratas (§9 de la guía) |
| B008 | Sistema de orquestación de animaciones | Descartado: sin caso observado (regla de dos veces) |
| B009 | `useMemo` en animaciones | Hecho (`R002`) |
| B010 | Shared layout transitions | `BR-018` |
| B011 | Documentación de animaciones | `architecture.md` §5 |
| B012 | SVG inline a iconos | `BR-027` |
| B013 | Tipos en archivos propios | Hecho (`S001` de marzo) |
| B014 | Centralizar constantes | Hecho parcial → `BR-005` |
| B015, B017, B019 | Composición, hooks de presentación, compound components | Descartados como tickets genéricos: se aplican cuando un ticket concreto lo pida |
| B016 | DRY en lógica repetida | Absorbido por los tickets de cada caso |
| B018 | Partir componentes grandes | Diferido (§4) |
| B020, A003 | Utilidades de navegación | `BR-026` |
| B021 | Barrel exports | Descartado: empeoran el tree-shaking y no hay problema observado |
| B022 | Capa de data fetching | Diferido con la reserva propia (§4) |
| A001 | Configuración de navegación | Hecho (`getNavRoutes`) |
| A002 | `useScrollTracking` | `BR-015` |
| W001..W005 | PWA | Diferido (§4) |

## 9. Documentos relacionados

- [`historias-usuario.md`](./historias-usuario.md)
- [`casos-uso.md`](./casos-uso.md)
- [`rf-rnf-catalogo.md`](./rf-rnf-catalogo.md)
- [`registro-construccion.md`](./registro-construccion.md)
- [`engineering-guidelines.md`](./engineering-guidelines.md)
- [`architecture.md`](./architecture.md)
