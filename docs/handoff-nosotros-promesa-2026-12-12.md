# Handoff: sección de promesa en la landing de La Serena y en /nosotros (2026-12-12)

Insumo para una sesión nueva que trabaje `BR-159` (`HU-INFO-007`, `RF-INFO-014`). La ficha del backlog es la fuente de
verdad para el alcance y los criterios. Este documento solo resume el estado y las trampas conocidas.

## 1. Estado de las dependencias

| Dependencia | Estado | Qué significa para BR-159 |
|---|---|---|
| `BR-144` (catálogo de fotos, `<Photo>`) | Hecho en la rama `refactor/br-144-imagenes`, commit `80568ea`, todavía sin PR | Las fotos se registran en `src/assets/photos.ts` y se muestran con `<Photo>` |
| `BR-121` (fotos de La Serena) | Hecho en la misma rama, commit `d431980`, sin PR | Las fotos de los pilares ya están en el catálogo |
| `BR-110` (textos por sucursal en la hoja) | Pendiente | Los textos de la sección van en la pestaña de textos de la sucursal. Sin `BR-110`, se dejan en el respaldo del repo con claves listas para la hoja |

**Antes de empezar:** fusionar `refactor/br-144-imagenes` a `master` (PR, CI, merge) y crear la rama de `BR-159` desde
`master` actualizado.

## 2. Decisiones ya tomadas (no se reabren)

- **Dónde va:** en las dos (2026-12-12). Es una franja en la landing de La Serena y una sección en `/nosotros`. Es un solo
  componente con los mismos pilares, y cada página decide su encuadre: en la landing, el botón de reserva de La Serena; en
  `/nosotros`, la marca.
- **Coquimbo** no la muestra hasta tener fotos propias de cada pilar.
- **Pilares:** se publican los cuatro (2026-12-12). El trofeo es de la barbería. Si el dueño retira uno, se quita de la
  hoja sin tocar el código.
- **Autorización** para publicar las fotos de la sesión: informada por el usuario el 2026-12-12.

## 3. Fotos de los pilares, ya en el catálogo

| Pilar | Clave en `PHOTOS` | Archivo | Saliencia (foto completa) |
|---|---|---|---|
| Premiados | `laSerenaTrophy` | `la-serena/award-trophy.jpg` (`DSC05372`) | El trofeo y su texto; 80 % |
| Higiene | `laSerenaRazor` | `la-serena/razor-gloves.jpg` (`DSC05406`) | La navaja en el centro; 59 % |
| Precisión | `laSerenaFade` | `la-serena/fade-profile.jpg` (`DSC05290`) | El perfil y el fade; 78 % |
| Productos profesionales | `laSerenaProduct` | `la-serena/barber-applying-product.jpg` (`DSC05235`) | La cara y luego el producto; 79 % |

Hoy las variantes son de 600 y 1200 px (700 y 1400 para `laSerenaProduct`). Si la sección las muestra más grandes, se
cambian los anchos en `photos.ts`; no se agrega otra entrada. Ojo: `laSerenaProduct` ya es la foto de CTA1 en la landing
de La Serena, y `laSerenaTrophy`, `laSerenaFade` y `laSerenaRazor` salen en los carruseles. Conviene decidir con el
usuario si se repiten en la misma página.

### Si hace falta otra foto de la sesión

Las 350 fotos de la sesión del local de La Serena (WeTransfer del 2026-11-20, 3072 × 4608 px, 3,5 GB) están en
`C:\Users\Cristian\Downloads\wetransfer_royce-space_2026-11-20_0040` del equipo del desarrollador. **No entran todas al
repo:** solo la elegida, y así:

1. **Elegir:** un solo foco, la mirada o el gesto hacia el mensaje, espacio limpio para el texto y nada repetido de la misma
   ráfaga. Pásala por la saliencia antes de decidir. Descartadas desde `BR-121`: gorros de Navidad, la lata de una marca
   ajena, el barbero apuntando una cámara y la vitrina (la atención se dispersa).
2. **Reducir el original** a 2400 px en el lado mayor, con nombre en inglés por contenido:
   `magick <DSC…>.jpg -auto-orient -resize 2400x2400> -strip -quality 90 src/assets/photos/la-serena/<nombre>.jpg`.
3. **Registrarla** en `src/assets/photos.ts` con un import `?w=<anchos>&as=picture` y una clave en `PHOTOS`.
4. **Mostrarla** con `<Photo photo={PHOTOS.<clave>} sizes="…" alt="…" />`, con `sizes` medidos sobre el ancho real.

El cliente del corte parece menor de edad, así que su foto necesita la autorización de sus padres (`HU-INFO-007` RN-03).

## 4. Trampas conocidas

- **Colores en La Serena:** `--color-brand-white` es café oscuro, porque el «blanco» de Coquimbo es el color de texto de La
  Serena. Un velo o un fondo «blanco» deja el texto oscuro sobre fondo oscuro (pasó en CTA2, `BR-121`). Para fondos claros,
  usa `--color-brand-section-bg`.
- **Imágenes:** ningún archivo fuera de `src/assets/photos.ts` puede importar una imagen (`imageAttributes.test.ts`).
- **`sizes`:** el test de breakpoints solo exime las listas `sizes` en las que la condición va seguida de un ancho simple
  (`(min-width: 769px) 31rem, 15rem`). `min(...)` o `clamp(...)` después de una condición falla.
- **`/nosotros` hoy:** `AboutPage.tsx` lee `ABOUT_STORY`, `MISSION_VISION`, `VALUES` y `WHY_US` de
  `src/data/aboutData.ts`, un archivo estático que no sale de la hoja. La sección nueva sí sale de la hoja (CA-04); no
  mezclarla con `aboutData`.
- **Capturas para la saliencia:** rechaza el aviso de privacidad y cierra la promo de bienvenida (Escape) antes de la
  captura; si no, la promo tapa la sección. Usa `vite preview` del build, no `npm run dev`.
- **Saliencia:** `C:\Users\Cristian\AppData\Local\saliency-tools`, se corre con
  `venv\Scripts\python.exe saliency.py <carpeta_salida> <capturas…>`. Entrega el porcentaje de atención en el 10 % más
  caliente y un mapa `_heat.jpg` por captura.
- **Pendiente abierto de `BR-121`:** los criterios piden que las capturas y los mapas «queden en el registro». Todavía no se
  decidió dónde se guardan las imágenes (una carpeta nueva en `docs/` requiere consultar al usuario). Para `BR-159` aplica lo
  mismo.

## 5. Orden sugerido

1. Skill `iniciar-ticket` con `BR-159`.
2. Skill `diseno-visual`: tres direcciones (frase de la promesa, pilares y botón), mobile-first, que se lean en menos de
   5 segundos. El usuario elige una.
3. Claves de texto en el respaldo de la hoja (`src/content/`) para la frase y para el título y la línea de cada pilar.
4. Componente compartido y su uso en `LaSerenaPage` y `AboutPage`.
5. Capturas a 390 y 1440 px, pasadas por la saliencia; contraste AA; `prefers-reduced-motion`.
6. Skill `cerrar-ticket`.

## 6. Prompt para abrir la sesión

> Trabajemos `BR-159` (sección de promesa en la landing de La Serena y en `/nosotros`). Lee primero
> `docs/handoff-nosotros-promesa-2026-12-12.md` y la ficha de `BR-159`, y arranca con la skill `iniciar-ticket`.
