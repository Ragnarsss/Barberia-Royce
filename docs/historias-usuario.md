# Historias de usuario — barber-royce

Fecha: 2026-10-12
Estado: activo. Fuente del **para qué** de cada ticket del
[`backlog.md`](./backlog.md).

**Origen (2026-10-12):** reconstruidas a partir de lo que el sitio ya hace,
de `docs/archivo/WEB_REQUIREMENTS_CHECKLIST.md` y de la auditoría previa al
despliegue (`BR-001`). Las HU de funcionalidades ya construidas están
`Aprobada` y sus criterios se verifican al cerrar los tickets que las
citan.

## Convenciones

- **ID:** `HU-<MOD>-NNN`. Módulos: `RES` (reserva y contacto), `INFO`
  (contenido del negocio), `SEO` (búsqueda local), `EXP` (experiencia:
  rendimiento, accesibilidad, errores), `OPS` (despliegue y calidad),
  `MED` (medición y privacidad), `CNT` (contenido editable por el dueño),
  `SUC` (multi-sucursal: elegir sucursal y su identidad visual).
- **Prioridad:** Alta · Media · Baja.
- **Estimación:** story points de Fibonacci (1, 2, 3, 5, 8, 13).
- **Estado:** `Propuesta` · `Aprobada` · `En desarrollo` · `Cerrada`.
- **Criterios de aceptación:** `CA-NN` en formato Given/When/Then. Un
  ticket los cita como `(HU-XXX CA-NN)`.
- **Reglas de negocio:** `RN-NN`.
- Un cambio a una HU nunca se reescribe en silencio: se agrega
  `> Actualizada (AAAA-MM-DD): …` debajo del título.

## Actores

| Actor | Descripción |
|---|---|
| Cliente | Persona que visita el sitio, casi siempre desde el celular, para decidir si reserva y dónde. |
| Dueño | Administra la barbería. Hasta ahora no edita el sitio: pide los cambios. Con `HU-CNT-001` edita el contenido en una hoja de cálculo. |
| Desarrollador | Mantiene y despliega el sitio. |
| Buscador | Google y otros crawlers que indexan el sitio. |

## Resumen

| ID | Módulo | Título corto | Prioridad | Valor (1-5) | SP | Dependencias | Estado |
|---|---|---|---|---|---|---|---|
| HU-RES-001 | RES | Reservar hora desde cualquier página | Alta | 5 | 3 | HU-INFO-002 | Aprobada |
| HU-RES-002 | RES | Consultar por WhatsApp o teléfono | Alta | 4 | 2 | HU-INFO-002 | Aprobada |
| HU-RES-003 | RES | Recibir una mascarilla facial gratis al entrar al sitio | Media | 4 | 5 | HU-RES-001, HU-MED-003, HU-CNT-002 | Propuesta |
| HU-RES-004 | RES | Canjear la mascarilla dejando mi nombre en un cupón | Media | 3 | 8 | HU-RES-003 | Propuesta |
| HU-INFO-001 | INFO | Ver servicios con precio y duración | Alta | 5 | 3 | — | Aprobada |
| HU-INFO-002 | INFO | Ver sucursales, horarios y contacto correctos | Alta | 5 | 3 | — | Aprobada |
| HU-INFO-003 | INFO | Conocer al equipo y la barbería | Media | 3 | 2 | — | Aprobada |
| HU-INFO-004 | INFO | Ver productos disponibles | Baja | 2 | 3 | — | Aprobada |
| HU-INFO-005 | INFO | Resolver dudas frecuentes | Media | 3 | 2 | — | Aprobada |
| HU-INFO-006 | INFO | Ver el trabajo real de la barbería en sus fotos de Instagram | Media | 4 | 5 | HU-INFO-003 | Propuesta |
| HU-INFO-007 | INFO | Saber por qué confiar en la barbería antes de reservar | Media | 4 | 5 | HU-INFO-003, HU-SUC-002, HU-CNT-002 | Propuesta |
| HU-SEO-001 | SEO | Aparecer en búsquedas locales | Alta | 5 | 5 | HU-INFO-002 | Aprobada |
| HU-EXP-001 | EXP | Sitio rápido y fluido en el celular | Alta | 5 | 8 | — | Aprobada |
| HU-EXP-002 | EXP | Sitio accesible y respetuoso con el movimiento | Media | 4 | 5 | — | Aprobada |
| HU-EXP-003 | EXP | Mensaje claro si algo falla o la página no existe | Alta | 4 | 3 | — | Aprobada |
| HU-EXP-004 | EXP | Una primera impresión visual que se recuerde | Media | 4 | 13 | HU-EXP-001, HU-EXP-002 | Propuesta |
| HU-OPS-001 | OPS | Desplegar cambios verificados sin romper producción | Alta | 5 | 5 | — | Aprobada |
| HU-MED-001 | MED | Ver cuántas personas visitan el sitio | Media | 4 | 2 | HU-OPS-001 | Propuesta |
| HU-MED-002 | MED | Saber cuántos visitantes tocan "Reservar" y de dónde llegan | Media | 4 | 5 | HU-MED-003, HU-RES-001 | Propuesta |
| HU-MED-003 | MED | Decidir si acepto que midan mi visita | Alta | 5 | 5 | — | Propuesta |
| HU-CNT-001 | CNT | Cambiar servicios, productos, equipo y preguntas desde una hoja | Alta | 5 | 8 | HU-INFO-001 | Propuesta |
| HU-CNT-002 | CNT | Cambiar títulos y textos del sitio desde la misma hoja | Baja | 3 | 5 | HU-CNT-001 | Propuesta |
| HU-CNT-003 | CNT | Cambiar datos de contacto, sucursales y redes desde la hoja | Alta | 5 | 8 | HU-CNT-001 | Propuesta |
| HU-SUC-001 | SUC | Elegir mi sucursal y cambiarla cuando quiera | Alta | 5 | 8 | HU-INFO-002, HU-RES-001 | Propuesta |
| HU-SUC-002 | SUC | Reconocer en el sitio el estilo de mi sucursal | Media | 4 | 13 | HU-SUC-001, HU-EXP-002, HU-EXP-004 | Propuesta |

## Épicas

| Épica | Historias |
|---|---|
| Captación y reserva | HU-RES-001 .. HU-RES-004 |
| Contenido del negocio | HU-INFO-001 .. HU-INFO-007 |
| Visibilidad local | HU-SEO-001 |
| Experiencia | HU-EXP-001 .. HU-EXP-004 |
| Operación | HU-OPS-001 |
| Medición y privacidad | HU-MED-001, HU-MED-002, HU-MED-003 |
| Contenido editable | HU-CNT-001, HU-CNT-002, HU-CNT-003 |
| Multi-sucursal | HU-SUC-001, HU-SUC-002 |

---

## HU-RES-001 - Reservar hora desde cualquier página

> Actualizada (2026-11-23, decisión del usuario): se responde la pregunta
> abierta de RN-02. Cada sucursal tiene su propia URL de AgendaPro: Coquimbo
> `…/sucursal/400965` y La Serena `…/sucursal/98243`. Todo botón «Reservar»
> abre la de la **sucursal activa** (HU-SUC-001). Cada URL se edita en una
> columna nueva `reserva` de la pestaña `sucursales` de la hoja, con respaldo
> en `src/data/locationsData.ts`; `reservas.url` (pestaña `negocio`) queda
> como valor por defecto si una sucursal no tiene la suya. Se agrega CA-04.
> RF nuevos: RF-RES-008, RF-CNT-009.

Como cliente, quiero un botón para reservar mi hora visible en cualquier
página, para agendar en el momento en que me decido sin buscar cómo
hacerlo.

- Epic: Captación y reserva
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 3 SP
- Fuente: objetivo del sitio (captación); ADR-001 de `architecture.md`.
- Dependencias: HU-INFO-002 (la reserva es por sucursal).
- Riesgo: Medio — la conversión depende de un enlace externo; un enlace
  roto o una URL desactualizada corta la captación sin que nadie se entere.
- Decisiones cerradas (2026-10-12): la reserva se hace en AgendaPro; el
  sitio solo deriva (ADR-001).
- RF relacionados: RF-RES-001.
- RNF impactados: RNF-SEG-002 (enlaces externos), RNF-DATOS-001 (URL única).
- Casos de uso relacionados: CU-RES-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given estoy en cualquier página, When busco cómo reservar, Then
  veo un botón "Reservar" en la barra de navegación (escritorio y menú
  móvil) sin hacer scroll.
- CA-02: Given hago clic en cualquier botón "Reservar", When se abre la
  reserva, Then se abre AgendaPro en una pestaña nueva y el sitio sigue
  abierto en la pestaña original.
- CA-03: Given la URL de AgendaPro cambia, When el desarrollador la
  actualiza, Then basta con editar un solo lugar del código.
- CA-04 (2026-11-23): Given la sucursal activa es La Serena (o Coquimbo),
  When toco cualquier botón «Reservar», Then se abre la URL de AgendaPro de
  esa sucursal; si su fila de la hoja no trae `reserva`, se abre
  `reservas.url`.

### Reglas de negocio asociadas:

- RN-01: Todo enlace a AgendaPro abre en pestaña nueva con
  `rel="noopener noreferrer"`.
- RN-02: **Pregunta abierta (2026-10-12):** hay dos sucursales (La Serena y
  Coquimbo) y una sola URL de AgendaPro (`sucursal/400965`). Falta
  confirmar con el dueño si cada sucursal tiene su propia URL de reserva.

### Datos:

- Entrada: clic del cliente.
- Salida: navegación a la URL de AgendaPro de la sucursal.

---

## HU-RES-002 - Consultar por WhatsApp o teléfono

Como cliente, quiero escribir por WhatsApp o llamar a la barbería desde el
sitio, para resolver una duda antes de reservar.

- Epic: Captación y reserva
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 2 SP
- Fuente: sitio actual (footer, ubicación).
- Dependencias: HU-INFO-002.
- Riesgo: Alto — hoy el teléfono publicado es de ejemplo
  (`(123) 456-7890`) y el número de WhatsApp mostrado no coincide con el
  del enlace.
- RF relacionados: RF-RES-002.
- RNF impactados: RNF-DATOS-001.
- Casos de uso relacionados: CU-RES-001 (flujo alternativo).

### Criterios de aceptación (Given/When/Then)

- CA-01: Given estoy en el celular, When toco el teléfono, Then se abre el
  marcador con el número real de la sucursal.
- CA-02: Given toco "WhatsApp", When se abre la conversación, Then el
  número coincide con el que el sitio muestra y el mensaje viene
  prellenado.
- CA-03: Given cualquier página del sitio, When reviso los datos de
  contacto, Then son idénticos en el footer, la página de ubicación y los
  datos estructurados.

### Reglas de negocio asociadas:

- RN-01: El número mostrado y el del enlace salen del mismo dato.

### Datos:

- Entrada: clic o toque.
- Salida: `tel:` o enlace de WhatsApp con mensaje prellenado.

---

## HU-RES-003 - Recibir una mascarilla facial gratis al entrar al sitio

> Actualizada (2026-10-27, decisión del usuario): `promo.activa` parte **encendida** (valor por defecto «SI»): una
> fila ausente o vacía en la hoja deja la promoción encendida; solo otro valor, como «NO», la apaga. Esto reemplaza
> «una clave ausente deja la promoción apagada» (CA-04 y `RF-CNT-008`, que se leen con esa salvedad).

Como cliente, quiero enterarme al entrar al sitio de que puedo llevarme una
mascarilla facial gratis en mi próxima visita si menciono «Royce web», para
decidir reservar con un motivo extra y saber cómo canjearla.

- Epic: Captación y reserva
- Actor / Persona: Cliente (y Dueño, que enciende y apaga la promoción)
- Prioridad: Media
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-10-27): «un modal que aparezca al entrar
  en la página y que ofrezca una mascarilla facial gratis mencionando "royce
  web" en su próxima visita». Insumo: `docs/handoff-modal-promocion-2026-10-27.md`.
- Dependencias: HU-RES-001 (el modal lleva a reservar), HU-MED-003 (no puede
  salir encima del aviso de privacidad), HU-CNT-002 (textos y el interruptor
  `promo.activa` viven en la pestaña `textos`).
- Riesgo: Medio — es una capa que abre sola: puede tapar la primera impresión
  (loader de neón, aviso de privacidad), costar TBT/LCP (hoy el TBT móvil de
  la home está en 192 ms, el límite es 200) y resultar agresiva para un
  lector de pantalla. Las condiciones de la oferta las confirma el dueño.
- Decisiones cerradas (2026-10-27, decisión del usuario):
  - Aparece en **cualquier ruta**, **una vez por visitante**: al cerrarlo
    queda anotado en el navegador (`localStorage`, tolerante a fallos) y no
    vuelve a salir.
  - Sale **después del loader de neón y de que el visitante responda el aviso
    de privacidad** (si el aviso existe), con unos 5 s de espera. Nunca hay
    dos capas a la vez.
  - El dueño cambia el texto y la **apaga** desde la pestaña `textos` con la
    clave `promo.activa` (clave nueva en la hoja, decisión del usuario).
  - Condiciones: la mascarilla va **con cualquier servicio pagado**, **una
    por persona**, en **ambas sucursales**, **sin vigencia ni tope de
    cupos**. En esta HU se canjea **diciendo «Royce web» al barbero** en el
    local, sin validación en el sitio (prototipo; el canje con cupón es
    HU-RES-004).
  - Diseño en **tres franjas** (imagen · titular y llamado · contenido); la
    franja de la derecha concentra los textos y botones. El diseño exacto lo
    elige el usuario con `diseno-visual`.
  - Medición con consentimiento: vistas, cierres y clic en reservar.
- RF relacionados: RF-RES-003, RF-RES-004, RF-CNT-008, RF-MED-006.
- RNF impactados: RNF-PERF-002, RNF-PERF-003, RNF-A11Y-002, RNF-A11Y-003,
  RNF-A11Y-004, RNF-A11Y-005, RNF-DATOS-001, RNF-PRIV-001.
- Casos de uso relacionados: Ninguno (el flujo es lineal; la espera del aviso
  de privacidad se cubre en CA-02).

### Criterios de aceptación (Given/When/Then)

- CA-01: Given `promo.activa` está encendida y es mi primera visita, When
  termina el loader y pasan unos 5 s, Then veo un modal que ofrece una
  mascarilla facial gratis en mi próxima visita y dice qué debo mencionar
  («Royce web»).
- CA-02: Given el aviso de privacidad está visible, When aún no respondo,
  Then el modal no aparece; y When respondo, Then aparece tras la espera.
- CA-03: Given veo el modal, When lo cierro (botón, Escape o fondo), Then el
  foco vuelve donde estaba y, al recargar o entrar a otra ruta, no vuelve a
  salir. Con `localStorage` bloqueado no falla y puede reaparecer.
- CA-04: Given `promo.activa` está apagada o falta, When abro cualquier ruta,
  Then el modal no aparece ni se descarga su código.
- CA-05: Given veo el modal, When toco «Reservar», Then se abre AgendaPro
  (`business.booking.url`) en una pestaña nueva.
- CA-06: Given uso solo teclado o lector de pantalla, When aparece, Then el
  foco queda atrapado en el modal, tiene nombre y descripción, los botones
  miden al menos 44 px y el texto cumple 4,5:1.
- CA-07: Given tengo activado reducir movimiento, When aparece, Then no hay
  animación de entrada ni de salida.
- CA-08: Given consentí la medición, When el modal se ve, se cierra o toco
  «Reservar», Then se registran `promo_view`, `promo_close` y `reserve_click`
  con sección `promo`; sin consentimiento no se envía nada.
- CA-09: Given abro la home en un celular, When el modal está cerrado u
  oculto, Then el CLS no cambia y TBT y LCP móviles no empeoran frente a la
  línea base.

### Reglas de negocio asociadas:

- RN-01: La mascarilla se canjea con cualquier servicio pagado, una por
  persona, en ambas sucursales, sin vigencia ni tope (**por confirmar con el
  dueño**).
- RN-02: Las condiciones se muestran en el modal; ninguna sale de un literal
  en el componente (textos por `useSiteText()`, URL de reserva por
  `useSiteContent()`).
- RN-03: «Ya lo vio» no es un dato personal, pero `/privacidad` lo menciona.

### Datos:

- Entrada: visita, respuesta al aviso de privacidad, clave `promo.activa`.
- Salida: modal visible o no; indicador «cerrado» en `localStorage`.

---

## HU-RES-004 - Canjear la mascarilla dejando mi nombre en un cupón

Como cliente, quiero canjear la oferta desde el mismo modal escribiendo mis
datos y obtener un cupón, para no depender de acordarme de la frase; y como
dueño, quiero un registro de los canjes en la hoja de Google para controlar
abusos.

- Epic: Captación y reserva
- Actor / Persona: Cliente y Dueño
- Prioridad: Media
- Estimación: 8 SP
- Fuente: pedido del usuario (2026-10-27): «la mejor idea sería que la
  persona escriba en el modal: primero un botón "canjear cupón" (o un texto
  más persuasivo) y que se despliegue un formulario dentro del mismo modal,
  con dos botones, uno para completar el formulario y otro para volver al
  botón anterior»; «sin backend, pero que permita llevar el seguimiento
  para evitar abusos» (registro en una pestaña de la hoja).
- Dependencias: HU-RES-003 (el modal y su franja derecha).
- Riesgo: **Alto** — (1) escribir en la hoja exige un receptor fuera del
  sitio (un script de Google Apps Script o un Google Form), es decir, un
  tercero nuevo y un cambio al ADR-001 («sin backend propio») que el usuario
  debe decidir; (2) se recogen datos personales: `/privacidad` promete que no
  se guardan, hay que actualizarla (Ley 19.628/21.719) y pedir consentimiento
  explícito; (3) la CSP debe permitir ese destino (RNF-SEG-004); (4) desde el
  navegador no se puede impedir el abuso, solo dejar registro (se puede
  repetir el canje con otro nombre): el registro ayuda a detectarlo, no a
  prevenirlo.
- Decisiones cerradas (2026-10-27, decisión del usuario):
  - Partir de la base **sin backend propio**: el formulario genera un cupón
    en pantalla (nombre + «Royce web») que la persona muestra al barbero.
  - Además se quiere **registrar cada canje en una pestaña de la hoja** para
    seguimiento. **Abierta**: qué receptor se usa (Apps Script o Google Form)
    y qué campos se piden; se decide con un ADR antes de implementar.
  - El formulario vive dentro del modal, en la franja derecha, con dos
    botones: completar y volver al botón anterior.
- RF relacionados: RF-RES-005, RF-RES-006, RF-RES-007.
- RNF impactados: RNF-PRIV-001, RNF-PRIV-002, RNF-SEG-004, RNF-A11Y-002,
  RNF-DATOS-001.
- Casos de uso relacionados: CU-RES-002.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given veo el modal, When toco «Canjear cupón», Then la franja de la
  derecha pasa del texto al formulario, sin cerrar el modal ni mover el
  resto del sitio.
- CA-02: Given estoy en el formulario, When toco «Volver», Then regreso al
  botón anterior sin perder la oferta y sin enviar nada.
- CA-03: Given completo los campos válidos y acepto el uso de mis datos,
  When toco «Obtener cupón», Then veo un cupón con mi nombre y la frase
  «Royce web» para mostrar al barbero.
- CA-04: Given dejo un campo obligatorio vacío o inválido, When intento
  enviar, Then veo el error junto al campo, anunciado al lector de pantalla,
  y no se registra nada.
- CA-05: Given obtuve el cupón, When se registra el canje, Then queda una
  fila (fecha, nombre y el dato de contacto acordado) en la pestaña de
  canjes de la hoja; y When el registro falla, Then igual veo mi cupón.
- CA-06: Given ya canjeé desde este navegador, When vuelvo al sitio, Then veo
  mi cupón y no puedo generar otro (control en el navegador; no impide el
  abuso desde otro dispositivo).
- CA-07: Given abro `/privacidad`, When leo, Then explica qué datos del canje
  se recogen, para qué, dónde se guardan y cómo pedir su borrado.

### Reglas de negocio asociadas:

- RN-01: No se envía nada antes de que la persona acepte el uso de sus datos.
- RN-02: El destino del registro y sus campos salen de configuración, nunca
  de un literal en el componente.
- RN-03: El registro es de seguimiento; la validación real del canje ocurre
  en el local, por el barbero.

### Datos:

- Entrada: nombre y el dato de contacto acordado.
- Salida: cupón en pantalla y una fila en la hoja de canjes.

---

## HU-INFO-001 - Ver servicios con precio y duración

Como cliente, quiero ver los servicios con su precio, duración y qué
incluyen, para decidir qué reservar antes de entrar a AgendaPro.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 3 SP
- Fuente: sitio actual (`/servicios`).
- Dependencias: Ninguna.
- Riesgo: Medio — un precio desactualizado genera reclamos en el local.
- RF relacionados: RF-INFO-001.
- RNF impactados: RNF-PERF-004 (imágenes).
- Casos de uso relacionados: CU-INFO-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/servicios`, When carga la página, Then veo cada
  servicio con nombre, descripción, precio en pesos chilenos y duración.
- CA-02: Given elijo una categoría, When filtro, Then solo veo los
  servicios de esa categoría y puedo volver a ver todos.
- CA-03: Given veo un servicio, When quiero reservarlo, Then tengo a mano
  el botón de reserva (HU-RES-001).

### Reglas de negocio asociadas:

- RN-01: Precios en CLP con formato `$15.000`.
- RN-02: Las imágenes son propias de la barbería o con licencia
  verificada; no se enlazan imágenes de terceros (hoy vienen de Unsplash).

### Datos:

- Entrada: categoría elegida (opcional).
- Salida: lista de servicios (`src/data/servicesData.ts`).

---

## HU-INFO-002 - Ver sucursales, horarios y contacto correctos

Como cliente, quiero ver la dirección, el mapa, el horario y el contacto de
cada sucursal, para llegar sin perderme y no encontrarla cerrada.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 3 SP
- Fuente: sitio actual (`/ubicacion`, footer); NAP consistency de
  `docs/archivo/WEB_REQUIREMENTS_CHECKLIST.md` §1.3.
- Dependencias: Ninguna.
- Riesgo: Alto — hoy hay horarios contradictorios ("Lun-Sáb 9:00-20:00"
  frente a "Lun-Vie 10:00-20:00"), dos emails distintos y redes que no
  coinciden entre el sitio y los datos estructurados.
- RF relacionados: RF-INFO-003.
- RNF impactados: RNF-DATOS-001.
- Casos de uso relacionados: CU-INFO-002.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/ubicacion`, When elijo una sucursal, Then veo su
  dirección, mapa, horario por día y contacto.
- CA-02: Given cualquier lugar del sitio donde aparece un horario, un
  teléfono, un email o una red social, When los comparo, Then son
  idénticos (incluidos los datos estructurados de `index.html`).
- CA-03: Given el mapa embebido no carga, When miro la sucursal, Then sigo
  viendo la dirección en texto y un enlace para abrirla en Google Maps.
- CA-04 (2026-10-27, `BR-099`): Given entro a `/ubicacion` en una tablet o en un escritorio, When elijo una sucursal,
  Then su tarjeta ocupa el ancho disponible (hasta 70 rem), con la dirección, los horarios y el mapa bien repartidos,
  sin quedar angosta en el centro de la pantalla.

### Reglas de negocio asociadas:

- RN-01: Sucursales vigentes: Barbería Royce La Serena (Larrain Alcalde
  3108) y Barbería Royce Coquimbo (Pdte. Alessandri 1871). Confirmar con el
  dueño antes de desplegar.
- RN-02: Horario en formato de 24 horas, por día.

### Datos:

- Entrada: sucursal elegida.
- Salida: datos de `src/data/locationsData.ts` y `src/config/constants.ts`.

---

## HU-INFO-003 - Conocer al equipo y la barbería

Como cliente, quiero conocer a los barberos y la historia de la barbería, y
ver reseñas de otros clientes, para confiar antes de reservar.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 2 SP
- Fuente: sitio actual (`/equipo`, `/nosotros`, reseñas en la home).
- Dependencias: Ninguna.
- Riesgo: Bajo.
- RF relacionados: RF-INFO-004, RF-INFO-005, RF-INFO-007, RF-INFO-010.
- RNF impactados: RNF-PERF-004.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/equipo`, When carga, Then veo a cada barbero con
  foto, nombre y especialidad.
- CA-02: Given entro a `/nosotros`, When carga, Then veo la historia y los
  valores de la barbería.
- CA-03: Given estoy en la home, When llego a la sección de reseñas, Then
  veo reseñas reales con su autor.

### Reglas de negocio asociadas:

- RN-01: Las reseñas publicadas son reales. No se publica una calificación
  agregada en los datos estructurados que no salga de una fuente
  verificable (Google).

> Actualizada (2026-10-14, pedido del usuario): las reseñas de la home pasan a
> salir de las reseñas de Google de la barbería (`BR-052`). Hoy son tres textos
> de muestra en `src/data/reviewsData.ts`, así que CA-03 no se cumple. Se
> agregan CA-04 a CA-06 y RN-02. Nota sobre RN-01: las pautas de datos
> estructurados de Google no aceptan, para un negocio local, calificaciones
> copiadas de otros sitios; por eso `BR-052` no agrega `aggregateRating` al
> JSON-LD, y el valor fijo actual (4,6 con 15 reseñas) lo quita `BR-006`.

- CA-04 (2026-10-14): Given la ficha de Google de la barbería está conectada,
  When llego a la sección de reseñas, Then veo reseñas de Google con su autor,
  su calificación y la indicación de que vienen de Google.
- CA-05 (2026-10-14): Given toco «Ver todas las reseñas», When se abre el
  enlace, Then llego a la ficha de la barbería en Google Maps.
- CA-06 (2026-10-14): Given Google no responde o la conexión no está
  configurada, When abro la home, Then la sección no se ve rota ni muestra
  reseñas inventadas: se oculta o muestra solo el enlace a la ficha de Google.
- CA-07 (2026-10-14, pedido del usuario, `BR-063`): Given estoy en `/equipo`,
  When hago clic en un barbero (o lo activo con el teclado), Then se abre su
  ficha con foto, nombre, especialidades y una descripción que el dueño edita
  en la hoja; si alguna falta, la ficha se ve completa sin ella.
- RN-02 (2026-10-14): Las reseñas de Google se muestran tal como las escribió
  su autor: sin editar el texto ni cambiar la calificación.

### Datos:

- Salida: `src/data/teamData.ts`, `aboutData.ts`, `reviewsData.ts`.

---

## HU-INFO-004 - Ver productos disponibles

> Actualizada (2026-10-12): queda `Propuesta` hasta decidir qué hace el
> botón "Comprar" (`BR-009`).
>
> Actualizada (2026-10-15, decisión del usuario): el botón «Comprar» se quita
> (`BR-009`): por ahora el sitio no vende productos. CA-03 y RN-01 se cumplen
> sin botón.
>
> Actualizada (2026-10-15, `BR-067` y `BR-068`): el catálogo pasa a un panal de
> hexágonos con carga progresiva. CA-01 se cumple así: el nombre y el precio se
> ven al pasar el cursor o enfocar, y la foto, la categoría y la descripción en
> la ficha que abre cada producto. CA-02 sigue igual: los filtros reacomodan el
> panal.
>
> Actualizada (2026-12-12, decisión del usuario): el catálogo deja de ser de
> prueba (`BR-090`) y pasa a los productos reales de los proveedores, empezando
> por el catálogo 2026 de Agiva (26 productos, `BR-152`). Cada producto declara
> su proveedor, y se puede filtrar por proveedor (`BR-153`). Se suman CA-04 y
> CA-05 y RN-02 y RN-03. La ficha del producto pasa a un diseño en tres
> planos (CA-06, `BR-154`); el usuario eligió aplicarlo en la ficha y no en el
> listado, así que `BR-067` y `BR-124` no cambian.

Como cliente, quiero ver los productos que vende la barbería con su
precio, para saber qué puedo comprar en el local.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Baja
- Estimación: 3 SP
- Fuente: sitio actual (`/productos`).
- Dependencias: Ninguna.
- Riesgo: Medio — hoy los precios están en formato de dólares (`$25`), las
  imágenes son de Unsplash y el botón "Comprar" no hace nada.
- RF relacionados: RF-INFO-002, RF-INFO-011, RF-INFO-012, RF-INFO-013.
- RNF impactados: RNF-PERF-004.
- Casos de uso relacionados: CU-INFO-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/productos`, When carga, Then veo cada producto con
  nombre, descripción, foto y precio en CLP.
- CA-02: Given filtro por categoría o busco por texto, When escribo, Then
  la lista se actualiza sin recargar la página.
- CA-03: Given toco la acción de un producto, When se ejecuta, Then hace lo
  que el texto del botón promete (decisión en `BR-009`).
  - Resuelto (2026-10-15, `BR-009`): no hay acción de compra; Given entro a
    `/productos`, When veo un producto, Then no hay ningún botón «Comprar».
- CA-04 (2026-12-12): Given abro la ficha de un producto, When se muestra,
  Then veo su proveedor (marca) junto al nombre.
- CA-05 (2026-12-12): Given el catálogo tiene productos de dos o más
  proveedores, When elijo un proveedor, Then veo solo sus productos, y el
  filtro se combina con la categoría y la búsqueda sin recargar la página.
  Con un solo proveedor no se muestra el filtro.
- CA-06 (2026-12-12, decisión del usuario): Given abro la ficha de un
  producto con foto recortada, When se muestra, Then la veo en tres planos:
  un fondo del color del producto, su nombre en letras grandes detrás y la
  foto recortada al frente, montada sobre el nombre. El precio y los
  atributos van en un panel aparte. Sin foto recortada, la ficha conserva la
  presentación actual. El listado (panal o grilla) no cambia.

### Reglas de negocio asociadas:

- RN-01: No se muestra un botón que no hace nada.
- RN-02 (2026-12-12): El sitio muestra solo el precio de venta al público de
  la barbería; nunca el precio mayorista del catálogo del proveedor.
- RN-03 (2026-12-12): Las fotos de un proveedor se usan solo con el permiso
  del dueño (el repositorio es público).

### Datos:

- Entrada: categoría, proveedor y texto de búsqueda.
- Salida: pestaña `productos` de la hoja (`ADR-008`), con su respaldo en
  `src/content/snapshot/products.ts`.

---

## HU-INFO-005 - Resolver dudas frecuentes

Como cliente, quiero leer las preguntas frecuentes agrupadas por tema, para
resolver mis dudas sin tener que escribir.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 2 SP
- Fuente: sitio actual (`/preguntas-frecuentes`).
- Dependencias: Ninguna.
- Riesgo: Bajo.
- RF relacionados: RF-INFO-006, RF-SEO-002.
- RNF impactados: RNF-A11Y-002.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/preguntas-frecuentes`, When elijo una categoría,
  Then veo solo sus preguntas.
- CA-02: Given abro una pregunta con el teclado, When presiono Enter o
  Espacio, Then se despliega la respuesta y el lector de pantalla anuncia
  que está expandida.
- CA-03: Given las preguntas de `faqData.ts`, When se generan los datos
  estructurados `FAQPage`, Then contienen exactamente las mismas preguntas
  y respuestas.

### Datos:

- Salida: `src/data/faqData.ts`.

---

## HU-INFO-006 - Ver el trabajo real de la barbería en sus fotos de Instagram

Como cliente que está decidiendo dónde cortarse, quiero ver en el sitio las
fotos reales y recientes que la barbería publica en Instagram, para juzgar su
trabajo antes de reservar.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-10-14): «que la parrilla de fotos se conecte
  a Instagram», para que la prueba social deje de ser de muestra. Hoy la
  parrilla de la home (`SocialProof2`) muestra íconos de cámara en lugar de fotos.
- Dependencias: HU-INFO-003 (misma sección de confianza), HU-EXP-001 (las
  fotos no pueden costar velocidad), HU-MED-003 (privacidad del visitante).
- Riesgo: Alto — Instagram exige una cuenta profesional y un token de acceso que
  vence y es secreto (no puede llegar al navegador); las direcciones de las fotos
  de Instagram caducan; si la integración falla, la sección no puede quedar rota
  ni vacía.
- RF relacionados: RF-INFO-008.
- RNF impactados: RNF-PERF-004, RNF-SEG-002, RNF-SEG-004, RNF-PRIV-001,
  RNF-CONF-003.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given la cuenta de Instagram está conectada, When abro la home, Then la
  parrilla muestra las publicaciones más recientes de la barbería, en su orden.
- CA-02: Given toco una foto, When se abre el enlace, Then llego a esa
  publicación en Instagram, en una pestaña nueva.
- CA-03: Given Instagram no responde o la conexión no está configurada, When
  abro la home, Then la sección no se ve rota: muestra las últimas fotos que se
  obtuvieron o, si nunca hubo, una invitación a seguir la cuenta.
- CA-04: Given abro la home en un celular de gama media, When mido con
  Lighthouse móvil, Then las fotos no empeoran LCP ni CLS y cada imagen respeta
  el peso máximo de RNF-PERF-004.
- CA-05: Given reviso el código del sitio publicado, When busco el token de
  Instagram, Then no aparece en ningún archivo que descargue el navegador.

### Reglas de negocio asociadas:

- RN-01: Solo se muestran publicaciones de la cuenta de la barbería; nada de
  fotos de banco de imágenes en esta sección.
- RN-02: Cada foto lleva un texto alternativo; si la publicación no tiene
  descripción, uno genérico («Publicación de Instagram de Royce Barbería»).

---

## HU-INFO-007 - Saber por qué confiar en la barbería antes de reservar

Como cliente que todavía no conoce la barbería, quiero ver en pocos segundos
qué me promete y qué pruebas lo respaldan (premios, higiene, precisión y
productos), con fotos reales del local, para decidir reservar sin tener que
leer mucho.

- Epic: Contenido del negocio
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-12-12): «algo alusivo a la promesa de valor
  y aseguraciones de calidad» con las fotos profesionales del local de La
  Serena (350 fotos entregadas el 2026-11-20), en la landing o en
  `/nosotros`. Las fotos se eligen con mapas de saliencia para guiar la vista
  sin cargarla.
- Dependencias: HU-INFO-003 (misma intención de confianza), HU-SUC-002 (estilo
  de cada sucursal), HU-CNT-002 (los textos se editan en la hoja), HU-EXP-001
  (las fotos no pueden costar velocidad).
- Riesgo: Medio — una promesa que el dueño no puede sostener (un premio que no
  es de la barbería, una práctica de higiene que no se cumple siempre) daña la
  confianza en lugar de sumarla; las fotos de personas necesitan su
  autorización.
- RF relacionados: RF-INFO-014.
- RNF impactados: RNF-PERF-004, RNF-A11Y-003, RNF-A11Y-004.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given llego a la sección, When la veo en el celular, Then entiendo la
  promesa en una frase y veo de tres a cuatro pilares, cada uno con un título
  corto, una línea de texto y una foto real que lo prueba.
- CA-02: Given miro la sección, When paso por cada pilar, Then la foto tiene un
  solo foco (una cara, un gesto, un objeto) y no compite con el texto: el mapa
  de saliencia de la captura pone el foco en la foto y en el título del pilar,
  no en el fondo.
- CA-03: Given la sección termina, When quiero actuar, Then tengo a mano el
  botón de reservar de mi sucursal.
- CA-04: Given el dueño cambia un título o un texto de la sección en la hoja,
  When se publica el contenido, Then el sitio muestra el texto nuevo.
- CA-05: Given tengo activada la reducción de movimiento, When llego a la
  sección, Then aparece sin animación de entrada.

### Reglas de negocio asociadas:

- RN-01: Cada pilar se publica solo si el dueño confirma que es cierto y
  vigente; por ejemplo, «premiados» solo si el premio es de la barbería o de un
  barbero que trabaja en ella hoy.
- RN-02: Solo fotos reales del local y del equipo; nada de banco de imágenes.
- RN-03: Una foto con una persona reconocible se publica solo con su
  autorización (la de sus padres si es menor de edad).

### Datos:

- Entrada: textos de la sección en la hoja (pestaña de textos de la
  sucursal); fotos originales del local.
- Salida: la sección en la landing de la sucursal y en `/nosotros`
  (decisión del usuario, 2026-12-12: en las dos).

---

## HU-SEO-001 - Aparecer en búsquedas locales

Como dueño, quiero que la barbería aparezca con datos correctos cuando
alguien busca "barbería en Coquimbo" o "barbería en La Serena", para
recibir clientes nuevos.

- Epic: Visibilidad local
- Actor / Persona: Dueño (beneficiario), Buscador (actor técnico)
- Prioridad: Alta
- Estimación: 5 SP
- Fuente: `docs/archivo/WEB_REQUIREMENTS_CHECKLIST.md` §1.
- Dependencias: HU-INFO-002 (los datos tienen que ser correctos antes de
  publicarlos a Google).
- Riesgo: Alto — hoy el JSON-LD dice país `ES`, coordenadas `0,0`, una
  imagen inexistente y una calificación fija; el sitemap omite dos rutas.
  Publicar datos erróneos a Google es peor que no publicar nada.
- RF relacionados: RF-SEO-001, RF-SEO-002, RF-SEO-003, RF-SEO-004.
- RNF impactados: RNF-SEO-001, RNF-SEO-002, RNF-SEO-003.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given cada ruta pública, When la inspecciono, Then tiene título,
  descripción, canonical y metadatos Open Graph propios.
- CA-02: Given los datos estructurados del sitio, When los paso por la
  prueba de resultados enriquecidos de Google, Then no hay errores y
  describen las dos sucursales con dirección, país `CL`, coordenadas y
  horario reales.
- CA-03: Given `sitemap.xml`, When lo comparo con `ROUTES`, Then contiene
  todas las rutas públicas.
- CA-04 (2026-12-06, `BR-137`, decisión del usuario): Given abro el sitio en
  una pestaña, lo agrego a la pantalla de inicio o comparto un enlace, When veo
  el ícono o la vista previa, Then el ícono es el monograma «RB» dorado sobre
  fondo oscuro, nítido en cualquier tamaño, y la vista previa usa una imagen
  de 1200×630: la de la sucursal en su portada y la de la marca en las demás
  páginas.

### Reglas de negocio asociadas:

- RN-01: Nada en los datos estructurados que no sea verificable
  (calificaciones, acciones de reserva a URLs inexistentes).

---

## HU-EXP-001 - Sitio rápido y fluido en el celular

Como cliente que entra desde el celular con datos móviles, quiero que el
sitio cargue rápido y el scroll sea fluido, para no abandonarlo antes de
ver los servicios.

- Epic: Experiencia
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 8 SP
- Fuente: auditoría Lighthouse del 2026-03-11
  (`docs/archivo/ANIMATION_OPTIMIZATION_PLAN.md`) y auditoría del
  2026-10-12.
- Dependencias: Ninguna.
- Riesgo: Alto — el LCP depende de un PNG de ~1 MB que se precarga y no se
  usa; cuatro componentes se re-renderizan en cada frame de scroll.
- RF relacionados: —
- RNF impactados: RNF-PERF-001 .. RNF-PERF-006, RNF-COMP-001.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given un celular de gama media con 4G (perfil móvil de
  Lighthouse), When abro la home, Then el LCP es ≤ 2,5 s y el CLS ≤ 0,1.
- CA-02: Given hago scroll por toda la home, When grabo con el panel
  Performance, Then no hay tareas largas (> 50 ms) causadas por el scroll y
  ningún componente se re-renderiza por cada evento de scroll.
- CA-03: Given un ancho de 360 px, When recorro cada página, Then no hay
  scroll horizontal ni texto cortado.

---

## HU-EXP-002 - Sitio accesible y respetuoso con el movimiento

Como cliente que navega con teclado, lector de pantalla o que tiene
activada la reducción de movimiento, quiero usar el sitio completo sin
barreras ni mareos, para reservar como cualquier otra persona.

- Epic: Experiencia
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 5 SP
- Fuente: WCAG 2.1 AA; `docs/archivo/WEB_REQUIREMENTS_CHECKLIST.md` §4.
- Dependencias: Ninguna.
- Riesgo: Medio — el parallax por JavaScript ignora hoy
  `prefers-reduced-motion`; el menú móvil usa `role="menu"` sin gestión de
  foco.
- RF relacionados: —
- RNF impactados: RNF-A11Y-001 .. RNF-A11Y-004.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given navego solo con teclado, When recorro una página, Then puedo
  llegar a todos los enlaces y botones, veo dónde está el foco y el primer
  Tab ofrece "saltar al contenido".
- CA-02: Given tengo activada la reducción de movimiento en el sistema,
  When recorro el sitio, Then no hay parallax, scroll suave ni animaciones
  de desplazamiento.
- CA-03: Given abro el menú móvil, When navego con teclado, Then el foco
  entra al menú, Escape lo cierra y el foco vuelve al botón que lo abrió.
- CA-04: Given cada ruta, When corro Lighthouse, Then la puntuación de
  accesibilidad es ≥ 95.

---

## HU-EXP-003 - Mensaje claro si algo falla o la página no existe

Como cliente, si entro a una dirección que no existe o algo falla al
cargar, quiero un mensaje claro y una forma de seguir, para no quedarme
frente a una pantalla en blanco.

- Epic: Experiencia
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 3 SP
- Fuente: auditoría del 2026-10-12 (no hay ruta 404 ni rewrite SPA).
- Dependencias: HU-OPS-001 (el rewrite vive en la configuración del
  hosting).
- Riesgo: Alto — sin rewrite, recargar `/servicios` en producción da un 404
  del hosting.
- RF relacionados: RF-NAV-002, RF-NAV-003.
- RNF impactados: RNF-CONF-001, RNF-CONF-002.
- Casos de uso relacionados: CU-EXP-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given estoy en `/servicios` en producción, When recargo la página,
  Then se muestra `/servicios`, no un error del hosting.
- CA-02: Given escribo una ruta que no existe, When carga, Then veo una
  página "no encontrada" con la identidad de la barbería, un enlace al
  inicio y el botón de reservar.
- CA-03: Given una sección falla al renderizar, When ocurre el error, Then
  veo un mensaje y un botón para reintentar; el resto del sitio (navbar y
  footer) sigue funcionando.
- CA-04: Given tenía el sitio abierto y se desplegó una versión nueva, When
  navego a una página que no había cargado, Then la página carga (con una
  recarga automática como máximo), sin pantalla en blanco.

---

## HU-EXP-004 - Una primera impresión visual que se recuerde

Como persona que llega al sitio por primera vez, quiero que lo primero que
vea transmita la marca con carácter (tipografía propia, fondos con
profundidad y pequeñas reacciones a mi cursor), para recordar la barbería
y confiar en que el servicio está a la altura.

- Epic: Experiencia
- Actor / Persona: Cliente que llega por primera vez
- Prioridad: Media
- Estimación: 13 SP (se entrega por secciones: tipografía, loader, fondos y tarjetas)
- Fuente: pedido del dueño del sitio (2026-10-14): lograr un sitio más
  llamativo con efectos visuales, micro-interacciones y fondos trabajados,
  sección por sección.
- Dependencias: HU-EXP-001 (el efecto no puede costar velocidad),
  HU-EXP-002 (ni accesibilidad ni respeto a reducir el movimiento).
- Riesgo: Medio — una tipografía de display y las animaciones de entrada
  pueden empeorar LCP, CLS y TBT; las animaciones son un riesgo para quien
  tiene activada la reducción de movimiento.
- RF relacionados: —
- RNF impactados: RNF-PERF-001, RNF-PERF-002, RNF-PERF-003, RNF-A11Y-003,
  RNF-A11Y-004, RNF-A11Y-005, RNF-PERF-009.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given abro la portada, When carga, Then el nombre de la marca es el
  elemento tipográfico dominante y el lema queda en un segundo nivel
  jerárquico claro.
- CA-02: Given abro la portada en un celular de gama media, When mido con
  Lighthouse móvil, Then LCP ≤ 2,5 s y CLS ≤ 0,1 no empeoran frente al estado
  anterior, y la fuente nueva no produce saltos de texto al cargar.
- CA-03: Given tengo activada la reducción de movimiento, When abro la
  portada, Then el texto aparece completo y estático, sin animación de
  entrada ni destellos.
- CA-04: Given el dueño cambia el lema en la hoja, When se publica, Then el
  diseño se mantiene sin desbordar ni romperse, y el nombre de la marca no
  depende de la hoja.
- CA-05: Given cada ancho de pantalla (móvil, tablet, escritorio), When veo
  la portada, Then el nombre cabe sin desbordar y el contraste del texto
  sobre el fondo cumple RNF-A11Y-004.
- CA-06: Given abro el sitio por primera vez en la sesión, When carga, Then
  veo una entrada de marca de no más de 2 s (el nombre como un letrero de neón
  que se enciende) antes de la portada, y cualquier interacción la salta;
  si recargo o cambio de ruta en la misma sesión, el letrero sale en cuanto
  carga el sitio, sin esperar.
- CA-07: Given tengo activada la reducción de movimiento, When abro el sitio,
  Then no hay entrada de marca ni parpadeos, y en ninguna animación hay más
  de 3 destellos por segundo (RNF-A11Y-003, RNF-A11Y-005).
- CA-08: Given abro la portada con ratón en escritorio, When muevo el cursor,
  Then un haz de luz suave sigue al cursor sobre el fondo sin que React vuelva
  a renderizar; en móvil o sin cursor fino el fondo es una forma geométrica
  simple y estática, no un color plano.
- CA-09: Given veo las tarjetas de beneficios de la portada, When entran en
  pantalla (o paso el cursor en escritorio), Then reaccionan con una animación
  ligada al scroll o al cursor, y su texto cumple el contraste de
  RNF-A11Y-004 en escritorio y móvil.
- CA-10: Given bajo hasta el bloque de reserva que sigue a la portada, When
  entra en pantalla, Then las barras de luz hexagonales (como las del techo
  de la barbería) se encienden una vez, la foto queda enmarcada en su figura,
  el botón de reservar es el elemento que más destaca y, en móvil, la foto no
  tapa el título.
- CA-11: Given paso el cursor o enfoco con teclado un enlace de la navegación,
  When se resalta, Then se ilumina con un resplandor de neón blanco, como las
  luces del techo, y su texto se sigue leyendo.
- CA-12 (2026-10-14, `BR-060`): Given entro a `/equipo`, When carga, Then veo
  al equipo en un panal de hexágonos (como las barras de luz del techo), con el
  líder más grande y con un marco distinto, y al pasar el cursor o enfocar un
  hexágono leo el nombre del barbero.
- CA-08 (nota 2026-10-17, `BR-061`): en móvil el fondo es ahora la foto a
  pantalla completa, no la forma geométrica; ver CA-13.
- CA-13 (2026-10-17, `BR-061`): Given abro la portada en un celular, When veo
  la navegación, la portada y el bloque de reserva, Then la marca va en texto
  junto a la hamburguesa y al botón de agendar, la foto ocupa el fondo con el
  texto alineado a la izquierda bajo una línea blanca, y nada desborda ni tapa
  el título.
- CA-14: Given bajo hasta «Respaldados por los mejores», When avanzo con el
  scroll, Then un láser corta en diagonal y revela la foto y luego la tarjeta
  del testimonio, y si subo se vuelven a tapar; con reducir movimiento todo
  aparece revelado.
- CA-15 (2026-10-14, `BR-063`): Given abro la ficha de un barbero, When uso
  solo el teclado, Then el foco queda dentro de la ficha, Escape la cierra y
  vuelvo al barbero que la abrió, sin que la página de fondo se haya movido.
- CA-16: Given llego a «Estilo que te acompaña», When las tarjetas entran en
  pantalla, Then veo la foto clara con la franja roja diagonal, las tarjetas con
  los textos del diseño, y sus íconos se dibujan con un trazo.
- CA-17: Given llego a «Clientes felices, estilos impecables», When veo la
  parrilla de fotos, Then los recuadros siguen un bento apaisado como en el
  diseño, y en móvil quedan en dos columnas sin recuadros angostos.
- CA-18 (2026-10-15, `BR-067`): Given entro a `/productos`, When carga, Then veo
  el catálogo en un panal de hexágonos a la misma distancia entre sí; al pasar
  el cursor o enfocar uno se ilumina y leo su nombre y su precio, y al
  activarlo se abre su ficha con foto, categoría, descripción y precio, sin
  botón de compra.
- CA-19 (2026-10-15, `BR-068`): Given hay más productos de los que caben en una
  carga, When llego al final del panal, Then se suman los siguientes (con
  hexágonos grises de relleno mientras llegan), sin saltos de la página, y
  puedo pedirlos también con el teclado.
- CA-20 (2026-10-17, `BR-069`): Given llego a «Estilo que te acompaña» y a «Lo
  que dicen nuestros clientes», When veo las tarjetas, Then son de vidrio oscuro
  con esquinas cortadas, como las del primer bloque, y su texto se lee en móvil
  y en escritorio.
- CA-21 (2026-10-17, `BR-070`): Given veo «Estilo que te acompaña» y «Lo que
  dicen nuestros clientes» en un celular, When deslizo las tarjetas, Then cada
  una se asienta en su lugar dejando asomar la siguiente, un indicador marca
  cuál veo y puedo cambiar de tarjeta con el teclado o con los puntos; en
  escritorio siguen en grilla.
- CA-22 (2026-10-17, `BR-071`): Given paso de «Estilo que te acompaña» a «Lo que
  dicen nuestros clientes» en un celular, When veo la foto que une las dos
  secciones, Then lleva dos cuñas rojas, una arriba a la izquierda y otra abajo a
  la derecha, y se lee la chaqueta «BARBER ROYCE».
- CA-23 (2026-10-17, `BR-072`): Given llego a «Innovación y calidad en cada
  detalle», When veo las características del servicio, Then son tarjetas de
  vidrio oscuro con esquinas cortadas, como las del primer bloque; en un celular
  se deslizan con snap, ninguna queda cortada por el borde de la sección y los
  puntos permiten cambiar de tarjeta sin arrastrar.
- CA-24 (2026-10-17, `BR-073`): Given veo «Lo que dicen nuestros clientes» en un
  computador y hay más de tres reseñas, When uso las flechas, los puntos, el
  teclado o arrastro, Then se ven tres a la vez, la del centro destacada y las de
  los lados más chicas, y se avanza de a una; con tres o menos se ven todas, sin
  flechas.
- CA-25 (2026-10-17, `BR-074`): Given bajo a «Estilo que te acompaña», When la
  sección entra en pantalla, Then el título y el subtítulo se enfocan con el
  scroll, cada tarjeta gira 360° y muestra su contenido enfocado, y el ícono da un
  latido una sola vez; con reducir movimiento todo aparece quieto y nítido.
- CA-26 (2026-10-17, `BR-075`): Given bajo a «Respaldados por los mejores» en un
  computador, When la sección entra en pantalla, Then queda fija mientras el láser
  corta la foto y la tarjeta y, al terminar, el título, la foto y el texto se
  enfocan con el scroll; después la página sigue. Con reducir movimiento no hay
  láser ni desenfoque.
- CA-27 (2026-10-17, `BR-076`): Given bajo a «Respaldados por los mejores» en un
  computador, When el corte revela la foto y la tarjeta, Then un lens flare con
  destellos hexagonales viaja con el borde del corte y se apaga al terminar, sin
  líneas láser; con reducir movimiento no hay flare.
- CA-28 (2026-10-17, `BR-077`): Given paso por una escena fija (Beneficios o
  Respaldados por los mejores) con la rueda o el trackpad, When giro, Then el
  scroll avanza más despacio que antes, para que se aprecie el efecto, sin
  sentirse trabado. (Ajustado el 2026-10-18: en lugar de un límite solo dentro de
  las escenas, la rueda es más lenta en toda la página.)
- CA-29 (2026-10-18, `BR-078`): Given llego a «Respaldados por los mejores» en un
  celular, When la sección entra en pantalla, Then la tarjeta del testimonio tiene
  la forma de escritorio y se solapa con la foto, y el subtítulo, la foto y el
  texto del testimonio se enfocan con el scroll; con reducir movimiento todo se ve
  nítido.
- CA-30 (2026-10-18, `BR-079`): Given bajo desde la portada, When la foto del Hero
  sale de la pantalla (y la de CTA1 al cruzar la sección), Then se acercan con un zoom claro, en escritorio y en móvil,
  sin dejar huecos; con reducir movimiento no hay zoom.
- CA-31 (2026-10-19, `BR-087`): Given entro a Servicios, Ubicación o Productos, When veo los
  filtros, la búsqueda y la divisoria, Then todos comparten un mismo lenguaje (chaflán, vidrio, brillo
  rojo en el activo y línea que se desvanece), y las fichas del barbero y del producto lo repiten en
  su marco; con foco de teclado el estado se ve y con reducir movimiento no hay transiciones.
- CA-32 (2026-10-19, `BR-088`): Given entro a Nosotros, Servicios, Ubicación, Preguntas frecuentes o
  Privacidad, When veo la cabecera de la página, Then el título está en Anton blanco con las diagonales
  de Equipo y Productos, ocupa poca altura en móvil y el contenido de debajo conserva un fondo liso con
  contraste suficiente; el `<h1>` sigue siendo uno solo por página.
- CA-33 (2026-10-19, `BR-089`): Given bajo por el catálogo de Productos, When llega un lote nuevo, Then
  los hexágonos se encienden en ola (marco blanco con un halo rojo, una sola vez), la foto de cada uno se
  desplaza un poco dentro de su hexágono con el scroll (solo en escritorio), veo cuántos productos llevo
  («Ves 12 de 24») y, pasada una pantalla, un botón hexagonal con un anillo de progreso me devuelve arriba;
  con reducir movimiento no hay ola ni parallax y el botón sube de golpe.
- CA-34 (2026-10-21, `BR-091`): Given abro la portada en pantallas de distinta proporción (por ejemplo
  1024×1117 y 1920×1080), When veo los triángulos del Hero y los hexágonos irregulares de CTA1, Then cada
  figura conserva su forma y sus ángulos (solo cambia cuánto recorta el borde) y el filo de luz de la
  diagonal del Hero se ve nítido.
- CA-35 (2026-10-21, `BR-092`): Given llego a «Respaldados por los mejores» o a la galería, When veo los
  hexágonos del fondo moverse con el scroll, Then cada uno conserva la rotación de su diseño y un borde
  continuo en sus seis lados, y el scroll no se siente más pesado que antes.
- CA-36 (2026-10-21, `BR-093`): Given abro la portada en escritorio en una ventana de cualquier proporción, When
  veo la foto del Hero y la de CTA1, Then cada una llena su zona sin franjas vacías, con el rostro completo y
  cerca del centro, y las secciones no se estiran en ventanas más altas que 4:3.
- CA-37 (2026-10-21, `BR-094`): Given abro la portada en una ventana de cualquier proporción, When llego a
  Beneficios, Then las dos cuñas rojas de las esquinas tienen siempre el mismo ángulo; solo cambia cuánto
  recorta el borde.
- CA-38 (2026-10-22, `BR-096`): Given abro la portada en escritorio, When veo el Hero, CTA1, «Respaldados por los
  que saben de estilo», «Innovación y calidad» y las reseñas, Then el borde de sus figuras de fondo se dibuja una
  vez (el filo de luz del Hero, el contorno de los hexágonos de CTA1, los hexágonos de SocialProof1 con el láser y
  los polígonos de las otras dos secciones al entrar); con reducir movimiento, ya aparecen dibujados.
- CA-39 (2026-10-22, `BR-097`): Given bajo hasta CTA1 en escritorio, When la sección entra en pantalla, Then sus tres
  hexágonos irregulares llegan desfasados y encajan en su sitio con el scroll, y las barras de luz se asientan junto
  al rojo; con reducir movimiento no hay ensamble.
- CA-40 (2026-10-26, `BR-098`): Given llego al final de cualquier página, When veo el footer, Then tiene el mismo
  lenguaje que el resto del sitio (divisoria roja, marca en Anton, redes de vidrio con chaflán), me ofrece agendar
  con una franja de cierre (en todas las páginas salvo la portada, que ya termina con su propio llamado) y en
  móvil cabe en menos de una pantalla con enlaces de al menos 44 px; con reducir movimiento no hay transiciones.
- CA-06 (nota 2026-11-28, `BR-123`, decisión del usuario): la entrada de marca de la primera visita de la sesión dura
  al menos 2,2 s (antes, «no más de 2 s»); el resto del criterio no cambia.
- CA-41 (2026-11-28, `BR-123`): Given abro el sitio por primera vez en la sesión, When aparece el letrero de neón,
  Then está colgado sobre una pared de ladrillo en penumbra, sus piezas se encienden en orden (marco, «Barber»,
  «Royce», tijera y la letra defectuosa al final) y su luz ilumina la pared al encenderse y parpadear; con reducir
  movimiento el letrero y la pared aparecen encendidos y quietos.
- CA-42 (2026-11-28, `BR-123`): Given entro directo a cualquier ruta (incluida `/la-serena`) o recargo en la misma
  sesión, When el letrero sale, Then debajo ya está la página pintada, sin pantalla vacía ni un indicador de carga
  genérico entre el letrero y la página (`RNF-CONF-004`).
- CA-42 (nota 2026-12-14, `BR-162`, decisión del usuario): el letrero es un loader real. Sale cuando está listo todo
  lo que se ve en la primera pantalla (la página montada, las fuentes y la foto del hero decodificada), no al cargar la
  página completa; se mantienen el mínimo de la primera visita, el salto con una interacción y el tope de 8 s.
- CA-43 (2026-11-28, `BR-018`): Given estoy en una página del sitio, When navego a otra ruta, Then una cortina diagonal
  de la marca tapa el cambio, el salto de scroll y la descarga de la página nueva, y se retira con la página nueva ya
  pintada, con el foco en su título; no aparece en la primera carga ni al cambiar de sucursal, y con reducir movimiento
  es un fundido corto.
- CA-43 (nota 2026-11-28, `BR-018`, decisión del usuario): la cortina no es diagonal ni se desplaza, porque mareaba.
  Es el letrero de neón encendido sobre la pared de ladrillo, que aparece y se desvanece con un fundido.
- CA-43 (nota 2026-11-28, `BR-018`, decisión del usuario): la cortina dura al menos 1 s y solo aparece la primera vez que
  se abre cada ruta (cuando se descarga); al volver a una ruta ya pintada no aparece. En La Serena la pared es de
  tablones de madera con cañas de bambú, no de ladrillo, y lo mismo vale para el letrero de entrada (CA-41).
- CA-44 (2026-12-14, `BR-160`): Given abro una portada en un celular de pantalla densa o en una notebook retina, When veo
  las fotos (hero, CTA1, la franja de fotos y CTA2), Then se ven nítidas, sin pixelado: el archivo que llega cubre el
  tamaño en que se muestra la foto, incluido el recorte.

---

## HU-OPS-001 - Desplegar cambios verificados sin romper producción

Como desarrollador, quiero que cada cambio se verifique automáticamente y
se pueda probar en un preview antes de llegar a producción, para desplegar
sin miedo y volver atrás rápido si algo sale mal.

- Epic: Operación
- Actor / Persona: Desarrollador
- Prioridad: Alta
- Estimación: 5 SP
- Fuente: fase de despliegue (2026-10-12); ADR-003.
- Dependencias: Ninguna.
- Riesgo: Medio — hoy `npm run lint` falla con 20 errores y no hay CI ni
  tests.
- RF relacionados: RF-OPS-001, RF-OPS-002.
- RNF impactados: RNF-MANT-001, RNF-MANT-002, RNF-SEG-001, RNF-SEG-003.
- Casos de uso relacionados: CU-OPS-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given abro un PR, When el CI corre, Then ejecuta lint, chequeo de
  tipos, tests y build, y un paso roto bloquea el merge.
- CA-02: Given abro un PR, When Vercel termina, Then hay una URL de preview
  con ese cambio.
- CA-03: Given se integra un PR a `master`, When Vercel despliega, Then
  producción queda con el cambio y las cabeceras de seguridad activas.
- CA-04: Given un despliegue rompe producción, When lo detecto, Then puedo
  volver al despliegue anterior en menos de 5 minutos.

---

## HU-MED-001 - Ver cuántas personas visitan el sitio

> Origen (2026-10-12): pedido del usuario. Sale del ítem diferido
> "Analítica" de `backlog.md` §4, cuyo disparador (primer despliegue en
> producción) ya se cumplió.

Como dueño, quiero ver cuántas personas visitan el sitio y qué páginas
miran, para saber si la web trae gente sin tener que preguntarlo.

- Epic: Medición y privacidad
- Actor / Persona: Dueño
- Prioridad: Media
- Estimación: 2 SP
- Fuente: pedido del usuario (2026-10-12); `docs/archivo/WEB_REQUIREMENTS_CHECKLIST.md` §6.
- Dependencias: HU-OPS-001 (se activa en Vercel).
- Riesgo: Bajo — Vercel Analytics no usa cookies ni identifica personas.
  Si no está habilitado en el panel de Vercel, el script responde 404 y
  ensucia la consola; por eso se carga solo con una variable explícita.
- Decisiones cerradas (2026-10-12, por defecto, **por confirmar con el
  usuario**): es opt-in con `VITE_VERCEL_ANALYTICS=true`; solo páginas
  vistas (los eventos personalizados de Vercel requieren plan de pago).
- RF relacionados: RF-MED-001.
- RNF impactados: RNF-PRIV-001, RNF-PERF-007, RNF-SEG-004.
- Casos de uso relacionados: —

### Criterios de aceptación (Given/When/Then)

- CA-01: Given `VITE_VERCEL_ANALYTICS` no está definida o no es `true`,
  When abro el sitio, Then no se carga ningún script de analítica ni se
  hace ninguna petición a `/_vercel/insights`.
- CA-02: Given la variable es `true` y Analytics está habilitado en Vercel,
  When un visitante abre cualquier página, Then el panel de Vercel
  Analytics cuenta la visita y la ruta.
- CA-03: Given la variable es `true`, When Lighthouse mide la home, Then
  LCP y TBT no empeoran respecto a la medición sin analítica.

### Reglas de negocio asociadas:

- RN-01: No se envían datos personales ni se guardan cookies.

### Datos:

- Entrada: variable de entorno de build.
- Salida: visitas y rutas en el panel de Vercel.

---

## HU-MED-002 - Saber cuántos visitantes tocan "Reservar" y de dónde llegan

Como dueño, quiero saber cuántos visitantes tocan los botones de reserva,
WhatsApp y teléfono, y de dónde llegaron, para medir si la web capta
clientes y qué canal funciona mejor.

- Epic: Medición y privacidad
- Actor / Persona: Dueño
- Prioridad: Media
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-10-12); checklist §6.3 (conversion tracking).
- Dependencias: HU-MED-003 (sin consentimiento no se mide), HU-RES-001.
- Riesgo: Medio — Google Analytics usa cookies y envía datos a Google:
  exige consentimiento previo y una política de privacidad. La reserva
  ocurre en AgendaPro (otro dominio), así que solo se mide el clic, no la
  reserva completada.
- Decisiones cerradas (2026-10-12, por defecto, **por confirmar**): GA4 con
  Consent Mode v2 en `denied` por defecto; el script de Google no se
  descarga hasta que el visitante acepta; se activa solo con
  `VITE_GA_MEASUREMENT_ID`.
- RF relacionados: RF-MED-002, RF-MED-004.
- RNF impactados: RNF-PRIV-001, RNF-PERF-007, RNF-SEG-004.
- Casos de uso relacionados: CU-MED-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given `VITE_GA_MEASUREMENT_ID` no está definida, When abro el
  sitio, Then no se carga nada de Google ni aparece ningún aviso.
- CA-02: Given el visitante aceptó, When navega entre páginas, Then GA4
  recibe un `page_view` por cada cambio de ruta (la app es una SPA).
- CA-03: Given el visitante aceptó, When toca un botón de reserva,
  WhatsApp o teléfono, Then GA4 recibe un evento (`reserve_click`,
  `whatsapp_click`, `phone_click`) con la sección donde estaba el botón.
- CA-04: Given el visitante rechazó o no ha decidido, When usa el sitio,
  Then no se envía ningún evento y el sitio funciona igual.

### Reglas de negocio asociadas:

- RN-01: Los eventos no llevan datos personales (sin teléfono, sin
  nombre, sin texto escrito por el visitante).
- RN-02: El clic en un enlace nunca se retrasa ni se bloquea por la
  analítica.

### Datos:

- Entrada: `VITE_GA_MEASUREMENT_ID` y el consentimiento del visitante.
- Salida: eventos en GA4.

---

## HU-MED-003 - Decidir si acepto que midan mi visita

Como visitante, quiero elegir si acepto o rechazo que midan mi visita y
poder leer qué datos se recogen, para decidir con información y cambiar de
opinión cuando quiera.

- Epic: Medición y privacidad
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-10-12); Ley 19.628 de Chile (protección
  de la vida privada) y su actualización (Ley 21.719); buenas prácticas
  de consentimiento.
- Dependencias: Ninguna.
- Riesgo: Medio — el texto de la política de privacidad es legal y lo debe
  validar el dueño o un abogado; el borrador del repo no es asesoría
  legal. El aviso no puede tapar el botón de reserva ni empeorar el CLS.
- Decisiones cerradas (2026-10-12, por defecto, **por confirmar**): el
  aviso solo aparece si GA está configurado; "Aceptar" y "Rechazar" con la
  misma prominencia; la elección se guarda en el navegador y se puede
  cambiar desde el footer; no hay ningún "rechazar" escondido.
- RF relacionados: RF-MED-003, RF-MED-005.
- RNF impactados: RNF-PRIV-001, RNF-A11Y-002, RNF-PERF-002.
- Casos de uso relacionados: CU-MED-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given GA está configurado y es mi primera visita, When abro el
  sitio, Then veo un aviso con "Aceptar" y "Rechazar" del mismo tamaño y
  un enlace a la política de privacidad.
- CA-02: Given hago clic en "Rechazar", When sigo navegando, Then no se
  descarga ningún script de Google y no se guardan cookies de analítica.
- CA-03: Given acepté, When abro "Preferencias de privacidad" en el
  footer y cambio a rechazar, Then la medición se detiene de inmediato.
- CA-04: Given el aviso está visible, When uso solo el teclado, Then
  puedo alcanzarlo, decidir y volver al contenido; el aviso no tapa el
  botón "Reservar" del navbar.
- CA-05: Given abro `/privacidad`, When leo, Then explica qué datos se
  recogen, con qué fin, quién los trata y cómo contactar al responsable.

### Reglas de negocio asociadas:

- RN-01: Sin elección explícita, el estado es "no medir".
- RN-02: La política de privacidad es un borrador a validar antes de
  activar GA en producción.

### Datos:

- Entrada: elección del visitante (guardada en `localStorage`).
- Salida: estado de consentimiento que habilita o no la medición.

---

## HU-CNT-001 - Cambiar servicios, productos, equipo y preguntas desde una hoja

Como dueño, quiero cambiar precios, servicios, productos, miembros del
equipo y preguntas frecuentes en una hoja de cálculo de Google y que el
sitio se actualice, para no depender de un desarrollador por cada cambio.

- Epic: Contenido editable
- Actor / Persona: Dueño
- Prioridad: Alta
- Estimación: 8 SP
- Fuente: pedido del usuario (2026-10-12). Hoy el contenido está escrito
  en `src/data/*.ts` y cada cambio exige un commit y un despliegue.
- Dependencias: HU-INFO-001 (el catálogo ya existe).
- Riesgo: Alto — una fila mal escrita (precio vacío, texto de más) no debe
  romper ni vaciar el sitio publicado; la hoja se publica en internet; un
  cambio puede tardar unos minutos en verse (hay que reconstruir el sitio).
- Decisiones cerradas (2026-10-12, por defecto, **por confirmar**): el
  sitio sigue siendo estático (`ADR-001`): la hoja se lee **al construir**,
  no en el navegador; la hoja se "publica en la web" como CSV (sin
  claves); si la hoja falla o es inválida, el sitio se construye con la
  última copia guardada en el repo; los cambios se publican con un enlace
  de despliegue de Vercel (`deploy hook`) que el dueño activa o se dispara
  solo al editar.
- RF relacionados: RF-CNT-001, RF-CNT-002, RF-CNT-003, RF-CNT-004.
- RNF impactados: RNF-CONF-003, RNF-DATOS-002, RNF-PERF-001, RNF-SEG-004.
- Casos de uso relacionados: CU-CNT-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given la hoja está configurada, When se construye el sitio, Then
  servicios, productos, equipo y preguntas salen de la hoja.
- CA-02: Given la hoja no está configurada o no responde en 10 s, When se
  construye el sitio, Then se usa la última copia guardada y el build no
  falla.
- CA-03: Given una fila inválida (por ejemplo, un servicio sin precio),
  When se construye el sitio, Then ese contenido se rechaza, se usa la
  última copia guardada de esa pestaña y el build deja escrito qué pestaña
  y qué fila falló.
- CA-04: Given edito un precio en la hoja y disparo la publicación, When
  termina el despliegue, Then el sitio muestra el precio nuevo sin
  cambios de código ni en el repo.
- CA-05: ~~Given el sitio ya publicado, When un visitante lo abre, Then no
  hace ninguna petición a Google Sheets (el contenido viaja en el sitio).~~
  **Reemplazado el 2026-10-13 por CA-06** (decisión del usuario, `BR-047`).
- CA-06 (2026-10-13): Given la hoja está configurada y el sitio publicado,
  When edito un precio en la hoja y, pasados unos minutos, un visitante abre o
  recarga el sitio, Then ve el precio nuevo sin un despliegue; y When la hoja
  no responde o una pestaña es inválida, Then ve el contenido con el que se
  construyó el sitio.
- CA-07 (2026-10-13): Given no hay hoja configurada, When un visitante abre
  el sitio, Then no se hace ninguna petición a Google ni se descarga el código
  de lectura de la hoja.

> Actualizada (2026-10-13): el dueño necesita ver sus cambios sin volver a
> desplegar. La hoja se lee en el build **y** en el navegador (`ADR-008`,
> actualización del 2026-10-13). El riesgo "un cambio puede tardar unos
> minutos" se mantiene (5 a 6 minutos, no un build). Lo publicado en la hoja
> es público, incluidas las filas con `activo = NO`.

### Reglas de negocio asociadas:

- RN-01: Los precios se escriben en pesos chilenos como número entero
  (`15000`); el sitio los muestra como `$15.000`.
- RN-02: Hay una sola fuente por contenido: la hoja, o la copia guardada
  cuando la hoja no está disponible. Nunca se editan a mano ambas.
- RN-03: Una pestaña inválida no afecta a las demás.

### Datos:

- Entrada: pestañas `servicios`, `productos`, `equipo` y `preguntas` de la
  hoja publicada.
- Salida: contenido tipado que reemplaza a `src/data/*.ts`.

---

## HU-CNT-002 - Cambiar títulos y textos del sitio desde la misma hoja

Como dueño, quiero cambiar los títulos y textos principales (por ejemplo,
el de la portada) desde la hoja, para ajustar el mensaje sin tocar código.

- Epic: Contenido editable
- Actor / Persona: Dueño
- Prioridad: Baja
- Estimación: 5 SP
- Fuente: pedido del usuario (2026-10-12): "headings, etc.".
- Dependencias: HU-CNT-001 (misma hoja y mismo mecanismo).
- Riesgo: Medio — hay textos con saltos de línea y partes en negrita
  dentro del JSX; hay que definir qué se puede editar como texto simple.
  Un título muy largo puede romper el diseño.
- Decisiones cerradas (2026-10-12, por defecto, **por confirmar**): pestaña
  `textos` con columnas `clave` y `valor`; cada texto tiene un valor por
  defecto en el código, así que una clave ausente no rompe nada; solo
  texto plano.
  > Actualizada (2026-11-23, decisión del usuario): con dos sucursales, la landing de cada una tiene sus propios textos.
  > Hay una pestaña por sucursal, `textos-coquimbo` y `textos-la-serena`, y `textos` queda como base común de lo que
  > es igual en las dos. El texto de una clave sale de la pestaña de la sucursal activa; si no está, de `textos`; si
  > tampoco, del código.
- RF relacionados: RF-CNT-005, RF-CNT-010.
- RNF impactados: RNF-CONF-003, RNF-DATOS-002.
- Casos de uso relacionados: CU-CNT-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given la pestaña `textos` define `hero.lema`, When se construye
  el sitio, Then la portada muestra ese título.
- CA-02: Given una clave no existe en la hoja, When se construye el sitio,
  Then se muestra el texto por defecto del código.
- CA-03: Given un valor supera el largo máximo definido para esa clave,
  When se construye el sitio, Then se rechaza ese valor, se usa el texto
  por defecto y queda escrito en el build.
- CA-04: Given la pestaña `textos-la-serena` define `hero.titulo`, When La Serena es la sucursal activa, Then su
  portada muestra ese texto y la de Coquimbo muestra el suyo.
- CA-05: Given una clave no está en la pestaña de la sucursal activa pero sí en `textos`, When se muestra la
  página, Then se usa el texto de `textos`.
- CA-06: Given todavía no existe la pestaña `textos-coquimbo`, When se construye el sitio, Then Coquimbo usa `textos`
  como hasta ahora y no queda ningún texto vacío.

### Reglas de negocio asociadas:

- RN-01: Los textos de la hoja son texto plano; nunca se interpretan como
  HTML.

### Datos:

- Entrada: pestañas `textos` (base común), `textos-coquimbo` y `textos-la-serena` (`clave`, `valor`).
- Salida: textos que reemplazan a los literales del código.

---

## HU-CNT-003 - Cambiar datos de contacto, sucursales y redes desde la hoja

Como dueño, quiero cambiar teléfonos, direcciones, horarios, enlaces de
WhatsApp y AgendaPro y las redes sociales en la misma hoja, para corregir
un dato de contacto sin pedir un cambio de código.

- Epic: Contenido editable
- Actor / Persona: Dueño
- Prioridad: Alta
- Estimación: 8 SP
- Fuente: pedido del usuario (2026-10-13): «necesito que los datos de
  contacto estén en una hoja, los de la página de ubicación y contacto, y los
  enlaces a WhatsApp, AgendaPro, etc.; y los del footer también, redes
  sociales».
- Dependencias: HU-CNT-001 (BR-047: lectura en el navegador).
- Riesgo: Alto — un teléfono o un enlace de reserva mal escrito rompe el
  contacto; `index.html` (JSON-LD, meta) y el sitemap son estáticos y solo se
  actualizan al construir; **cambia la regla de `CLAUDE.md` 4 y `RNF-DATOS-001`**
  (los datos del negocio vivían solo en `src/config/`).
- Decisión del usuario (2026-10-13): estos datos también salen de la hoja.
  Decisiones por defecto al construir `BR-048`, **por confirmar**: pestañas
  `negocio` y `sucursales`; el SEO estático (`index.html`, sitemap) no cambia
  con la hoja; un valor inválido rechaza la pestaña entera.
- RF relacionados: RF-CNT-007.
- RNF impactados: RNF-DATOS-001, RNF-CONF-003, RNF-SEG-004.
- Casos de uso relacionados: CU-CNT-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given la hoja está configurada, When cambio el teléfono de una
  sucursal y un visitante recarga el sitio, Then ve el teléfono nuevo en la
  página de ubicación y en el footer, sin desplegar.
- CA-02: Given edito la URL de AgendaPro o de WhatsApp, When un visitante
  pulsa «Reservar», Then llega al enlace nuevo.
- CA-03: Given un valor inválido (enlace sin `https://`, teléfono vacío),
  When se lee la hoja, Then se conserva el dato con el que se construyó el
  sitio y queda un aviso en el registro.

---

## HU-SUC-001 - Elegir mi sucursal y cambiarla cuando quiera

Como cliente, quiero elegir entre la sucursal de Coquimbo y la de La Serena
al entrar, y cambiar de una a otra desde cualquier página, para ver la
barbería a la que voy a ir y reservar en ella sin buscar otro sitio.

- Epic: Multi-sucursal
- Actor / Persona: Cliente
- Prioridad: Alta
- Estimación: 8 SP
- Fuente: pedido del usuario (2026-11-23): «integrar el estilo y contenido
  de la web de la otra sucursal, la de La Serena […] dejaremos definido y
  programado el enrutamiento y unas páginas básicas para mostrar la
  diferencia y un toggle […] todo dentro del dominio barberiaroyce.cl».
- Dependencias: HU-INFO-002 (datos de cada sucursal), HU-RES-001 (la reserva
  sigue a la sucursal activa).
- Riesgo: Alto — un interruptor entre un tema oscuro y uno claro se lee como
  «modo claro/oscuro», no como «cambiar de sucursal»; y un tema que se pinta
  tarde muestra la otra sucursal en cada recarga.
- Decisiones cerradas (2026-11-23, decisión del usuario):
  - Una sola app y un solo dominio. Las páginas cuyo contenido es el mismo en
    las dos sucursales (servicios, productos, preguntas, nosotros, equipo,
    sucursales) tienen **una sola URL sin prefijo**; solo las portadas llevan
    prefijo: `/coquimbo` y `/la-serena`. `/` es una portada partida para
    elegir.
  - La sucursal activa sale de la URL si tiene prefijo; si no, de la última
    elección guardada en el navegador; si no hay, Coquimbo.
  - El control para cambiar dice los nombres de las dos sucursales (no es un
    interruptor mudo) y se anima con una cortina en diagonal; su indicador
    pasa de hexágono a cuadrado.
  - Arquitectura en `ADR-010`.
- Decisiones cerradas (2026-11-30, decisión del usuario, auditoría SEO del
  selector; `BR-133`, `BR-134`):
  - **Coquimbo es la sucursal principal.** `/` deja de ser la portada
    partida y pasa a ser la portada de Coquimbo, para que la URL con más
    autoridad tenga contenido y sea la que Google indexa en la búsqueda de
    marca. `/coquimbo` redirige con un 301 a `/`. `/la-serena` no cambia.
  - Quien eligió La Serena y entra a `/` sigue pasando directo a
    `/la-serena`.
  - El control para cambiar de sucursal pasa a ser un botón que abre el
    selector (las dos mitades con la foto de cada local) en una ventana
    modal. El modal **nunca se abre solo**: un modal que tapa el contenido
    al llegar desde Google cuenta como interstitial intrusivo.
  - Reemplaza la decisión del 2026-11-23 de que `/` sea una portada partida
    y la del control con los dos nombres a la vista.
  - (2026-12-01, decisión del usuario) El botón muestra la figura de la
    sucursal activa (hexágono o cuadrado, interpolada al cambiar) junto a su
    nombre. No hay aviso para visitantes nuevos: el único camino para
    cambiar de sucursal es el botón.
- RF relacionados: RF-SUC-001, RF-SUC-002, RF-SUC-003 (reemplazado),
  RF-SUC-004 (reemplazado), RF-SUC-014 (retirado), RF-SUC-015, RF-SUC-016.
- RNF impactados: RNF-PERF-008, RNF-SEG-005, RNF-A11Y-002, RNF-A11Y-003,
  RNF-SEO-001, RNF-CONF-001.
- Casos de uso relacionados: CU-SUC-001.

### Criterios de aceptación (Given/When/Then)

- CA-01: Given entro a `/`, When carga la página, Then veo dos mitades, una
  por sucursal, cada una con su identidad, y cada una lleva a su portada
  (`/coquimbo`, `/la-serena`).
  > Actualizada (2026-11-23, decisión del usuario): la sucursal se elige **una sola vez**. Given ya elegí una
  > sucursal (o entré por una portada), When entro a `/`, Then paso directo a su portada y cambio de sucursal con el
  > control del menú. Las dos mitades las ven quienes nunca eligieron y los buscadores. Cada mitad muestra solo el nombre
  > de la sucursal sobre la foto de su local, en escala de grises hasta que el cursor o el foco la iluminan.
  > **Reemplazado el 2026-11-30 por CA-12 y CA-13** (decisión del usuario, `BR-133`): `/` ya no es la portada
  > partida. Las dos mitades se ven en el modal de CA-14.
- CA-02: Given entré por `/la-serena`, When abro Servicios desde el menú,
  Then la URL es `/servicios` y la página se ve con el tema de La Serena.
- CA-03: Given elegí La Serena en una visita anterior, When vuelvo a entrar
  por `/servicios` o recargo, Then la página aparece con el tema de La Serena
  desde el primer cuadro, sin un destello del tema de Coquimbo.
- CA-04: Given nunca elegí sucursal, When entro por una página sin prefijo,
  Then se ve con el tema de Coquimbo.
- CA-05: Given estoy en una página sin prefijo, When cambio de sucursal con
  el control del menú, Then cambia el tema sin cambiar la URL ni la posición
  del scroll, y la elección queda guardada.
- CA-06: Given estoy en `/coquimbo`, When cambio a La Serena, Then el sitio
  navega a `/la-serena`.
  > Actualizada (2026-11-30, decisión del usuario, `BR-133`): la portada de Coquimbo es `/`. Given estoy en `/`, When
  > cambio a La Serena, Then el sitio navega a `/la-serena`; y Given estoy en `/la-serena`, When cambio a Coquimbo, Then
  > el sitio navega a `/` y Coquimbo queda como la elección guardada.
- CA-07: ~~Given uso teclado o lector de pantalla, When llego al control, Then
  se anuncia como un grupo de opciones con los nombres de las dos sucursales
  y la activa marcada, y lo opero con el teclado.~~
  **Reemplazado el 2026-11-30 por CA-14** (decisión del usuario, `BR-134`).
- CA-08: Given tengo activado reducir movimiento o mi navegador no soporta la
  transición, When cambio de sucursal, Then el cambio es inmediato y sin
  animación.
- CA-09: Given el navegador bloquea `localStorage`, When cambio de sucursal,
  Then el sitio funciona igual, solo que no recuerda la elección.
- CA-10: Given escribo `/la-serena-x` o cualquier slug que no es una
  sucursal, When carga, Then veo la página «no encontrada».
- CA-11: ~~(2026-11-30, decisión del usuario, auditoría SEO del selector,
  `BR-132`): Given nunca elegí sucursal (o soy un buscador), When entro a
  `/` y bajo de la primera pantalla, Then encuentro un bloque de texto con
  una introducción breve de Royce y, por sucursal, su dirección, su horario
  y un enlace a su portada. La primera pantalla, con las dos mitades, no
  cambia.~~
  **Retirado el 2026-11-30** (decisión del usuario, el mismo día): `/` pasa a
  ser la portada de Coquimbo y ya tiene contenido (CA-12); `BR-132` queda
  descartado.
- CA-12 (2026-11-30, decisión del usuario, `BR-133`): Given nunca elegí
  sucursal (o soy un buscador), When entro a `/`, Then veo la portada de
  Coquimbo, con su título, su descripción y su canonical a `/`; y Given
  entro a `/coquimbo`, When carga, Then el servidor responde con un 301 a
  `/`.
- CA-13 (2026-11-30, decisión del usuario, `BR-133`): Given elegí La Serena
  en una visita anterior, When entro a `/`, Then paso directo a
  `/la-serena`, sin ver la portada de Coquimbo ni un destello de su tema.
- CA-14 (2026-11-30, decisión del usuario, `BR-134`): Given estoy en
  cualquier página, When toco el botón de sucursal de la barra (escritorio o
  menú móvil), Then se abre un modal con las dos mitades del selector, la
  sucursal activa marcada; al elegir una, el modal se cierra y la sucursal
  cambia como en CA-05 y CA-06, con la cortina en diagonal. El botón muestra
  la figura y el nombre de la sucursal activa (2026-12-01, decisión del
  usuario) y se anuncia como un botón que abre un diálogo;
  el modal atrapa el foco, se cierra con Escape, con su botón de cerrar y al
  tocar fuera, y al cerrarse el foco vuelve al botón. Ninguna página abre el
  modal sin que yo toque el botón.

### Reglas de negocio asociadas:

- RN-01: El catálogo (servicios, productos, preguntas) es el mismo en las dos
  sucursales; solo cambia cómo se ve.
- RN-02: Elegir una sucursal no es un dato personal (no identifica a nadie),
  pero `/privacidad` lo menciona junto a los demás datos del navegador.

### Datos:

- Entrada: URL, elección guardada en el navegador, uso del control.
- Salida: sucursal activa (tema, formas, URL de reserva) y elección guardada.

---

## HU-SUC-002 - Reconocer en el sitio el estilo de mi sucursal

Como cliente de la sucursal de La Serena, quiero que el sitio se vea como el
local que conozco (blanco, café tierra, madera, plantas y los cuadrados de
neón del techo), para sentir que es mi barbería y no la de otra ciudad.

- Epic: Multi-sucursal
- Actor / Persona: Cliente
- Prioridad: Media
- Estimación: 13 SP
- Fuente: pedido del usuario (2026-11-23): «tiene cuadrados neón en lugar de
  hexágonos, un estilo más clínico […] gobernado por el color blanco y los
  tonos café tierra, haciendo juego con plantas y muebles de madera, y las
  capas con diseño de hojas»; la vista del equipo «debería cambiar la shape
  de las cards a un carrusel bien smooth, moderno y elegante, así super
  minimalista y con efectos de vidrio semi transparente gris en los botones»;
  y «colocar algunas plantas en los costados, en algunas secciones, con unas
  enredaderas».
- Dependencias: HU-SUC-001, HU-EXP-002 (movimiento y contraste), HU-EXP-004.
- Riesgo: Medio — un tema claro con neón blanco puede quedar sin contraste,
  y sumar animaciones y figuras puede empeorar el TBT y el LCP móviles.
- Decisiones cerradas (2026-11-23, decisión del usuario):
  - Paleta: hueso, blanco, arena, espresso, corteza, café tierra (color de
    marca de los botones), madera, verde hoja, neón frío y un acento ámbar
    tomado del logo de las capas.
  - Donde Coquimbo tiene hexágonos, La Serena tiene cuadrados o rectángulos
    de neón solapados; al cambiar de sucursal, cada figura se transforma en
    la otra.
  - El equipo de La Serena se ve en un carrusel de tarjetas rectangulares con
    botones de vidrio gris semitransparente; Coquimbo conserva su grilla.
  - Enredaderas a los costados de algunas secciones de La Serena, que crecen
    con el scroll. Primero las dibuja Claude en SVG; después se evalúa
    rehacerlas en Figma o Illustrator.
- Decisión (2026-11-27, decisión del usuario, `BR-113`): tras comparar
  cuatro variantes de style tile, el color de marca de La Serena pasa de
  café tierra a **verde hoja**, el café queda como apoyo, y los titulares y
  precios van en una serif cálida (Fraunces). Esto reemplaza lo de la
  paleta del 2026-11-23 respecto del color de los botones.
- RF relacionados: RF-SUC-018, RF-SUC-005, RF-SUC-006, RF-SUC-007, RF-SUC-008, RF-SUC-009, RF-SUC-012, RF-SUC-013, RF-SUC-017.
- RNF impactados: RNF-A11Y-003, RNF-A11Y-004, RNF-A11Y-005, RNF-PERF-001 ..
  RNF-PERF-003, RNF-PERF-005, RNF-MANT-004.
- Casos de uso relacionados: Ninguno (no hay decisiones del cliente; el
  cambio de sucursal está en CU-SUC-001).

### Criterios de aceptación (Given/When/Then)

- CA-01: Given la sucursal activa es La Serena, When recorro cualquier
  página, Then los fondos son claros (hueso y blanco), los botones de
  reserva son café tierra y todo texto cumple 4,5:1 (3:1 si es grande).
  > Ajustado (2026-11-27, `BR-113`): los botones de reserva son verde
  > hoja, no café tierra; el resto del criterio se mantiene.
- CA-02: Given la sucursal activa es La Serena, When veo una sección que en
  Coquimbo tiene hexágonos, Then en su lugar hay cuadrados o rectángulos con
  trazo de neón.
- CA-03: Given cambio de sucursal en una página con figuras, When ocurre el
  cambio, Then cada figura se transforma en la de la otra sucursal (con
  reducir movimiento, cambia de golpe).
- CA-04: Given entro a `/la-serena`, When carga, Then el hero muestra
  cuadrados de neón solapados que se dibujan desde cero, hojas y madera, y
  el bloque de la sucursal con dirección, horario y botón de reserva.
  > Ajustado (2026-11-27, `BR-114`, decisión del usuario): el hero de
  > `/la-serena` pasa a ser la secuencia cinematográfica de CA-10.
- CA-05: Given la sucursal activa es La Serena, When abro `/equipo`, Then veo
  a los barberos en un carrusel que se desliza con el dedo, con el teclado y
  con botones de vidrio; la tarjeta activa se destaca. Con Coquimbo veo la
  grilla actual.
- CA-06: Given la sucursal activa es La Serena, When hago scroll por una
  sección con enredaderas, Then crecen a los costados sin tapar el contenido;
  con reducir movimiento aparecen completas.
- CA-07: Given la sucursal activa es Coquimbo, When cargo cualquier página,
  Then no se descarga el código propio de La Serena (hero, carrusel del
  equipo, enredaderas).
- CA-08: Given abro `/la-serena` en un celular, When mido con Lighthouse
  móvil, Then LCP, CLS y TBT cumplen RNF-PERF-001 .. RNF-PERF-003.
- CA-09: Given la sucursal activa es La Serena, When veo los titulares, los
  títulos de tarjeta y los precios, Then se muestran en una serif cálida y
  no en la tipografía condensada de Coquimbo, y el cuerpo sigue en
  Montserrat; con Coquimbo, nada cambia.
- CA-10: Given entro a `/la-serena`, When carga, Then veo un fondo claro con
  un indicador de scroll, el título entra desde abajo y se acomoda arriba al
  centro y el subtítulo aparece letra por letra; When hago scroll, Then los
  bordes se cierran hacia el centro y aparecen dos carruseles de fotos, uno
  que sube y otro que baja, antes de la siguiente sección. Con reducir
  movimiento, todo aparece completo y quieto.
- CA-11: Given la sucursal activa es La Serena, When llego a Beneficios,
  Then veo una franja horizontal de fotos del local que avanza sola y,
  encima, el título, el texto y las tarjetas de beneficios; puedo pausarla
  y, con reducir movimiento, queda quieta. Con Coquimbo veo la sección de
  siempre (decisión del usuario, 2026-11-27, `BR-117`). La sección ocupa el alto
  visible y, en escritorio, queda fija mientras el scroll arma la escena y
  deja la vista quieta unos segundos antes de pasar a la siguiente; la franja
  empieza a avanzar cuando la sección encaja en el espacio visible y sigue
  girando después, aunque se scrollee a otra sección.
- CA-12 (2026-11-28, `BR-122`): Given entro a la portada de cualquiera de las
  dos sucursales o llego al pie de página, When veo la marca, Then es el
  lettering «Barbería Royce» del dueño dibujado en vector (no el texto en una
  fuente), con el color de marca de la sucursal activa. Decisión del usuario
  (2026-11-28): reemplaza lo fijado en `BR-113` («Coquimbo no cambia») solo para
  la marca del hero y del pie.
- CA-13 (2026-11-28, `BR-124`): Given la sucursal activa es La Serena, When abro
  `/productos` (en el celular o en escritorio), Then veo los productos en
  tarjetas rectangulares en grilla, de la misma familia que las del equipo, con
  la foto, la categoría, el nombre y el precio siempre a la vista, sin pasar el
  cursor; con Coquimbo sigo viendo el panal de hexágonos.
- CA-14 (2026-11-28, `BR-125`): Given entro a `/la-serena`, When veo el hero con
  el lettering, Then la barra de navegación no compite con la marca (no repite
  el monograma ni corta el fondo con una línea), el botón de agendar sigue a la
  vista y la navegación completa sigue al alcance del teclado y del lector de
  pantalla; en las demás páginas y en Coquimbo la barra no cambia.
- CA-14 (nota 2026-11-28, `BR-125`, decisión del usuario): mientras el hero no se
  asienta, la barra de navegación y la de progreso quedan escondidas arriba y el
  fondo y las partículas llegan hasta el borde de la pantalla; la barra baja
  cuando termina de llegar el título. El hero no tiene botones de agendar, como el
  de Coquimbo: durante la introducción no hay ninguno a la vista (reemplaza «el
  botón de agendar sigue a la vista»).
- CA-14 (nota 2026-12-10, `BR-143`, decisión del usuario): la barra de navegación
  se ve siempre, también durante la introducción, con su botón de agendar a la
  vista. Reemplaza «la barra de navegación y la de progreso quedan escondidas
  arriba» y «la barra baja cuando termina de llegar el título» de la nota anterior.
- CA-15 (2026-11-28, `BR-126`, decisión del usuario): Given entro a `/la-serena`
  y bajo con el scroll, When la marca ya se deshizo en partículas, Then el título
  del hero entra desde abajo por partes, primero «Tu estilo,» y después «nuestra
  pasión.»; cada parte sube en vertical y su tamaño dibuja el arco: parte chica,
  crece hasta un máximo claramente mayor que el final a media subida y se achica
  hasta su tamaño real al llegar. Ajusta a CA-10 en el gesto del título. (Una
  primera versión del mismo día pedía formarlo con las partículas, y una segunda,
  con el pico de escala al llegar y un desvío lateral, casi no se notaba; el
  usuario las reemplazó el 2026-11-29 por esta.)
- CA-16 (2026-11-28, `BR-128`, decisión del usuario): Given elegí La Serena y
  estoy en cualquier página, When toco el logo de la barra, Then llego a
  `/la-serena` con el hero completo (título, subtítulo, tarjetas y fotos de los
  costados a la vista), sin tener que recorrer otra vez su secuencia; con
  Coquimbo llego a `/coquimbo`, arriba. (Nota 2026-12-06, `BR-138`: en el
  celular no hay secuencia y el logo lleva a `/la-serena` arriba.)
- CA-17 (2026-12-06, `BR-138`, decisión del usuario): Given entro a
  `/la-serena` desde un celular, When carga, Then veo el hero con la estructura
  del de Coquimbo (la foto del local a pantalla completa, el lettering, el
  título, el subtítulo completo y las tarjetas, con la barra visible) sin
  tener que hacer scroll y sin la marca que se deshace en partículas; la
  secuencia de CA-10 y CA-15 queda solo para escritorio.
- CA-18 (2026-12-06, `BR-139`, decisión del usuario): Given entro a
  `/la-serena` en escritorio y bajo con el scroll, When las últimas
  partículas de la marca se van apagando, Then el título entra desde abajo
  cuando quedan pocas (a lo más el 15 % de las partículas a la vista) y a
  lo más a unos 10 svh de scroll (una vuelta de rueda) de la última, no 3
  o 4 vueltas con la pantalla en blanco. Lo medido antes y después va en el
  registro de construcción.

### Reglas de negocio asociadas:

- RN-01: Ningún color de La Serena se escribe fuera de los tokens
  (`ADR-002`); la diferencia entre sucursales sigue los cuatro niveles de
  `ADR-010`.

### Datos:

- Entrada: sucursal activa.
- Salida: tema, figuras y variantes de la sucursal.

---

## Documentos relacionados

- [`casos-uso.md`](./casos-uso.md)
- [`rf-rnf-catalogo.md`](./rf-rnf-catalogo.md)
- [`backlog.md`](./backlog.md)
