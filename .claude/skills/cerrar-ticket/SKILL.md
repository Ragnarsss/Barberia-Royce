---
name: cerrar-ticket
description: Corre el checklist de Definition of Done sobre un ticket BR-NNN antes de marcarlo Hecho - lint, tipos, tests, build, revisión con agentes y corrección, aprobación visual, criterios de aceptación verificados en el preview de Vercel, Lighthouse si toca rendimiento/SEO/accesibilidad, trazabilidad HU y RF/RNF, backlog y registro de construcción actualizados, commits, PR y cierre después de fusionar. Úsala con "cerrar BR-003", "¿ya se puede marcar Hecho?".
---

# Cerrar ticket

Aplica `docs/engineering-guidelines.md` §6. Si algo falla, **no marques el
ticket como Hecho**: reporta qué falta.

## Checklist

1. **Tests** en verde para lo que el ticket tocó (`npm run test:run`
   cuando exista, `BR-030`). Si la ficha dice que no aplica test, confirma
   el motivo.
2. **Lint:** `npm run lint -- --max-warnings=0`.
3. **Build:** `npm run build`.

   Con CI (`BR-029`), 1–3 son el check del PR en verde. Mientras no
   exista, córrelos tú y pega el resultado.
4. **Revisión y corrección.** Ver la sección siguiente. Va antes de pedirle
   nada al usuario: no se le muestra algo que todavía puede cambiar.
5. **Criterios de aceptación en el sistema real.** Cada criterio de la
   ficha y cada `CP-*` citado, verificado en el **preview de Vercel** del
   PR (o `npm run preview` mientras no haya Vercel), en escritorio y en
   móvil. Di cómo se verificó cada uno. Lo que no puedas verificar tú
   (un celular real, un clic en AgendaPro) pídeselo al usuario.
6. **Mediciones.** Si el ticket cita un `RNF-PERF-*`, `RNF-A11Y-*` o
   `RNF-SEO-*`: Lighthouse móvil contra el preview (mediana de 3) frente a
   la línea base anotada en `iniciar-ticket`, con los umbrales del
   catálogo.
7. **Trazabilidad.** La `HU-*` citada existe de verdad en
   `historias-usuario.md`; el `RF/RNF` existe en `rf-rnf-catalogo.md`. En
   el PR, el requisito que el ticket cumple pasa a `Implementado`; a
   `Verificado` pasa junto con la ficha, en "Después de fusionar".
8. **Backlog.** La ficha y la fila del tablero (§6) siguen `En curso` en el
   PR: pasan a `Hecho` en "Después de fusionar". La ficha conserva alcance y
   criterios; nada de notas de implementación en ella.
9. **Registro.** Entrada en `docs/registro-construccion.md` con
   `<a id="br-nnn"></a>`: qué se implementó, archivos, decisiones,
   test-first o no, resultado de la revisión (qué agentes corrieron,
   hallazgos corregidos y anotados) y de la verificación. En la ficha, solo el
   puntero.
10. **Commits** atómicos `tipo(alcance): descripción (BR-NNN)` en la rama
   del ticket. Muestra los mensajes al usuario antes de commitear.
11. **PR** contra `master` con `.github/pull_request_template.md` completo.
    El ticket está `Hecho` cuando el PR se integra (`--no-ff`), la rama se
    borra y la producción que despliega Vercel carga la home y la ruta
    tocada.

## Revisión y corrección (paso 4)

**Quién revisa**, sobre `git diff master...HEAD`. Son agentes de solo
lectura y pueden correr en paralelo:

| Agente | Cuándo |
|---|---|
| `calidad-codigo-auditor` | Siempre que el ticket toque código. |
| `revisor-adversarial` | Tickets M y L, y cualquiera que toque `src/content/`, el consentimiento o el canje. No en cambios solo de estilos. |
| `design-tokens-auditor` | Si cambió CSS. |
| `accesibilidad-auditor` | Si cambió un componente interactivo. |
| `seo-performance-auditor` | Épicas E, F y G. |
| `datos-negocio-auditor` | Si cambió `src/config/`, `locationsData.ts` o el SEO. |

Al `revisor-adversarial` se le pasa el rango, la ficha y la HU, sin
explicarle por qué el código está bien. Un ticket que no toca
código (solo documentación o `.claude/`) no lleva esta revisión.

**Cómo se corrige:**

1. Comprueba cada hallazgo en el código antes de aceptarlo.
2. Los errores y las reglas rotas (`CLAUDE.md`, ADR, guía) se arreglan
   siempre. El caso del `revisor-adversarial` se escribe primero como test
   en rojo.
3. Lo menor se arregla si es barato; si no, se anota en el registro con su
   motivo o pasa a un ticket (`nuevo-ticket`).
4. Repite los pasos 1 a 3 del checklist y vuelve a revisar solo lo
   corregido.
5. **Máximo dos vueltas.** Si después de la segunda queda un error o una
   regla rota, el ticket no se cierra: repórtalo al usuario con las opciones.

**Lo repetido se vuelve regla.** Si un hallazgo ya había aparecido en otro
ticket o auditoría (búscalo en el registro y en el backlog), agrega una
regla de ESLint o un test que lo impida, en esta rama si es chico o con su
ticket.

## Aprobación visual (si cambia algo visible)

El PR se abre **en borrador** (`gh pr create --draft`) con capturas a 390 y
1280 px, antes y después. Pasa a listo (`gh pr ready`) solo cuando el
usuario las aprueba. Lo que solo se ve en movimiento lo mira el usuario en
el preview. Anota la fecha de la aprobación en el registro.

## Después de fusionar

La fusión la hace el usuario. Después:

1. Producción carga la home y la ruta tocada, con el cambio visible.
2. Ficha en `Estado: Hecho (AAAA-MM-DD, rama <rama> → master)` y fila del
   tablero actualizada, y sus requisitos en `Verificado` en el catálogo (o
   `Implementado` si quedó algo pendiente, con el motivo). Como no se hace commit directo a `master`, ese
   cambio va como primer commit de la rama siguiente (`iniciar-ticket` §2).
3. Rama borrada, en GitHub y en local.

Si algo falla en producción, el ticket sigue `En curso` y se le propone al
usuario volver al despliegue anterior (`engineering-guidelines.md` §17).

## Al terminar

Reporta el checklist con ✔/✘ por punto y, si quedó algo fuera, propone el
ticket nuevo (skill `nuevo-ticket`) en vez de dejarlo implícito.
