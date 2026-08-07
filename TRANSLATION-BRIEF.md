# Brief de traducción — Fase 2.1/3 → todos los idiomas

Este documento es la guía compartida para traducir las 37 páginas nuevas de
`thepainters-es` (una empresa real de pintura en Torrevieja/Orihuela Costa,
España) a un idioma de destino. Léelo entero antes de empezar. Está pensado
para que un agente que no conoce el resto de la conversación pueda ejecutar
la tarea de principio a fin sin más contexto que este fichero + el propio
código del repositorio.

## Qué es este proyecto

`thepainters-es` es un sitio estático (Cloudflare Pages), **sin build ni
framework**: cada página es un fichero HTML autocontenido (header/nav/footer
copiados en cada uno, no hay includes ni plantillas reales). El idioma
español vive en la raíz (`/`), y cada otro idioma vive bajo su propio prefijo
(`/en/`, `/fr/`, `/de/`, `/sv/`, y ahora también `/ru/` y `/uk/`).

Ya existen páginas de inicio (`index.html`) y legales (`privacidad.html`,
`cookies.html`, `aviso-legal.html`) en español, inglés, francés, alemán y
sueco. **Ruso y ucraniano son idiomas completamente nuevos**: no existe nada
en `/ru/` ni `/uk/` todavía.

## La tarea

Traducir el mismo conjunto de **37 páginas** (ver lista exacta más abajo),
hoy solo en español, a tu idioma asignado. Cada página española de origen
está en una ruta como `servicios/pintura-interior/index.html`; tu trabajo es
crear el equivalente en tu idioma, en una ruta nueva bajo el prefijo de tu
idioma, **sin tocar ningún fichero existente** (ver regla de aislamiento más
abajo).

## Regla de aislamiento — MUY IMPORTANTE

Varios agentes van a trabajar en paralelo, cada uno en un idioma distinto,
sobre el mismo repositorio. Para evitar conflictos:

- **Solo puedes crear ficheros nuevos**, bajo tu propio prefijo de idioma
  (ej. `en/servicios/...`, `ru/services/...`, lo que decidas para tus rutas).
- **No edites ningún fichero que ya exista** en el repositorio — ni las 37
  páginas en español, ni `sitemap.xml`, ni `index.html` de ningún idioma, ni
  `_redirects`, ni nada dentro de `lib/`, `assets/`, etc. Si detectas que
  falta algo ahí (por ejemplo, un enlace al selector de idioma), anótalo en
  tu informe final en vez de tocarlo.
- **No despliegues nada** (no ejecutes `wrangler pages deploy`). El
  despliegue se hace en una pasada de consolidación al final, una vez que
  todos los idiomas estén listos, para evitar despliegues simultáneos en
  conflicto.
- Al terminar, entrega un fichero de mapeo (ver sección "Qué entregar").

## Las 37 páginas a traducir

```
servicios/index.html
servicios/pintura-interior/index.html
servicios/pintura-exterior-fachadas/index.html
servicios/quitar-gotele-alisado-paredes/index.html
servicios/pintura-comunidades-vecinos/index.html
servicios/impermeabilizacion-terrazas/index.html
servicios/estucos-pintura-decorativa/index.html
servicios/papel-pintado/index.html
servicios/lacado-carpinteria-puertas/index.html
zonas/index.html
zonas/torrevieja/index.html
zonas/orihuela-costa/index.html
zonas/punta-prima/index.html
zonas/la-zenia/index.html
zonas/playa-flamenca/index.html
zonas/villamartin/index.html
zonas/cabo-roig/index.html
zonas/dehesa-de-campoamor/index.html
zonas/la-mata/index.html
zonas/guardamar-del-segura/index.html
zonas/rojales-ciudad-quesada/index.html
zonas/los-balcones/index.html
zonas/los-altos/index.html
zonas/la-florida/index.html
zonas/san-miguel-de-salinas/index.html
zonas/pilar-de-la-horadada/index.html
proyectos/index.html
proyectos/restauracion-integral-y-pintura-punta-prima/index.html
proyectos/restauracion-y-pintura-la-zenia/index.html
proyectos/pintura-exterior-villa-martin/index.html
proyectos/pintura-exterior-zona-la-veleta/index.html
proyectos/pintura-exterior-orihuela-costa/index.html
proyectos/pintura-interior-torrevieja-carrefour/index.html
precios-pintura/index.html
contacto/index.html
simulador-de-color/index.html
presupuesto-online/index.html
```

Además, el blog ya tiene su propia versión en inglés nativa en `en/blog/`
(no son traducciones, son artículos originales en inglés) — **no toques el
blog**, no forma parte de esta tarea.

## Estructura de URLs de destino

Sigue el patrón `<prefijo-idioma>/<seccion>/<slug>/`. Para el inglés, usa
exactamente estos slugs (ya decididos en el plan SEO original, pensados para
cómo busca el usuario británico):

```
en/services/                                     ← hub servicios
en/services/interior-painting/
en/services/exterior-painting-facades/
en/services/artex-removal-wall-smoothing/
en/services/community-block-painting/
en/services/terrace-waterproofing/
en/services/decorative-plaster-finishes/
en/services/wallpaper-installation/
en/services/cabinet-door-lacquering/
en/areas/                                        ← hub zonas
en/areas/torrevieja-painters/
en/areas/orihuela-costa-painters/
en/areas/punta-prima-painters/
en/areas/la-zenia-painters/
en/areas/playa-flamenca-painters/
en/areas/villamartin-painters/
en/areas/cabo-roig-painters/
en/areas/campoamor-painters/
en/areas/la-mata-painters/
en/areas/guardamar-painters/
en/areas/quesada-painters/
en/areas/los-balcones-painters/
en/areas/los-altos-painters/
en/areas/la-florida-painters/
en/areas/san-miguel-de-salinas-painters/
en/areas/pilar-de-la-horadada-painters/
en/projects/
en/projects/<slug traducido de cada proyecto>/   ← 6 páginas
en/painting-prices-costa-blanca/
en/contact/
en/colour-simulator/
en/online-estimate/
```

Para francés, alemán, sueco, ruso y ucraniano: **usa el mismo criterio** —
no traduzcas literalmente las rutas palabra por palabra, elige slugs
naturales en tu idioma que sonarían bien en una búsqueda real de Google en
ese idioma, replicando el mismo patrón de estructura (hub de servicios, hub
de zonas con sufijo tipo "pintores en <zona>", hub de proyectos, precios,
contacto, simulador, presupuesto). Para los nombres propios de zona
(Torrevieja, Punta Prima, La Zenia, etc.) **no se traducen**, se mantienen
tal cual — son topónimos reales.

## Patrón técnico a replicar

Cada página es HTML autocontenido con esta estructura (mira
`servicios/pintura-interior/index.html` en español para ver el patrón
completo real, incluido el JSON-LD):

- `<head>`: title, meta description, canonical, hreflang (de momento solo
  autorreferencia + x-default a ti mismo — la reciprocidad completa entre
  los 7 idiomas se hace en la pasada de consolidación final), favicon,
  fuentes, `styles.css`, y un `<script type="application/ld+json">` con
  `@graph`: `Service`/`CreativeWork`+`BreadcrumbList`+`FAQPage` según el tipo
  de página (mira el original en español para el tipo exacto de cada una).
- `<header>` con nav y `<main>` con breadcrumb + contenido + sección
  `cta-final` (formulario de contacto, **igual en todas las páginas**) +
  `<footer>` + `floating-actions` (WhatsApp/llamada/chat) + los `<script>`
  finales.

**Para inglés, francés, alemán y sueco**: ya existe una página de inicio
completa en tu idioma (`en/index.html`, `fr/index.html`, `de/index.html`,
`sv/index.html`) — **léela primero** y reutiliza exactamente su vocabulario
de navegación, footer, formulario de contacto y textos legales de referencia
(privacidad, etc.), para que las páginas nuevas encajen con lo que ya existe
en ese idioma. No inventes una traducción distinta de "Servicios",
"Contacto", "Solicitar Presupuesto", etc. si ya hay una establecida.

**Para ruso y ucraniano**: no existe nada todavía en ese idioma en el sitio.
Tu tarea es más grande:
1. Traducir también la página de inicio completa (usa `index.html` en
   español como base de contenido, y `en/index.html` como referencia
   estructural) a `ru/index.html` o `uk/index.html`.
2. Traducir las 3 páginas legales (`privacidad.html`, `cookies.html`,
   `aviso-legal.html`) — pueden ser traducciones directas, son textos
   genéricos ya marcados como pendientes de revisión legal en el propio
   contenido ("Nota: este es un texto de referencia genérico... antes de
   publicar, sustitúyelo por el texto final revisado por un abogado").
3. Crear tu propio vocabulario de navegación/footer/formulario consistente
   (nav: Servicios/Zonas/Proyectos/Blog/Presupuesto; footer: Contacto/
   Navegación/Legal; formulario: Nombre/Teléfono/Email/Código postal/Tipo de
   proyecto) y usarlo consistentemente en las 41 páginas (37 + inicio + 3
   legales).
4. El selector de idioma (`lang-switch`) de las páginas ES/EN/FR/DE/SV
   existentes debería añadir tu idioma — **no edites esas páginas
   directamente** (regla de aislamiento), pero documenta en tu informe final
   exactamente qué añadir y dónde, para que se haga en la consolidación.

## Nunca fabricar datos

- No inventes cifras de la empresa (años de experiencia, número de
  proyectos, precios exactos). Los textos en español ya evitan esto — al
  traducir, mantén exactamente el mismo nivel de concreción, ni más ni
  menos.
- Los datos geográficos/climáticos (proximidad al mar, salitre, tipo de
  vivienda, urbanizaciones) son hechos verificables — tradúcelos con
  fidelidad, no los adornes ni los inventes de más.
- Si el original en español dice algo específico de una zona o servicio,
  tradúcelo con precisión — no generalices ni resumas de más, la traducción
  debe preservar la sustancia y longitud del original.

## Regla anti-contenido-delgado

Después de traducir cada página de servicio o zona, valida con:

```
node tools/check-thin-content.mjs <tu-directorio-servicios> <tu-directorio-zonas>
```

(por ejemplo: `node tools/check-thin-content.mjs en/services en/areas`)

Debe cumplir: ≥500 palabras únicas, ≥4 FAQ propias, ≥3 enlaces internos
contextuales, ≥1 imagen propia por página. Si alguna falla, amplía el
contenido con más detalle real (mismo criterio que el resto del sitio) hasta
que pase. Las páginas de proyecto, hubs, precios, contacto, simulador y
presupuesto no necesitan pasar este checker (es específico de T-3.2, que
solo aplica a servicio/zona), pero deben ser igualmente completas y fieles
al original.

## Validaciones antes de terminar

Para cada fichero que crees:
1. El JSON-LD debe ser JSON válido (`node -e "JSON.parse(...)"` sobre el
   contenido del `<script type=\"application/ld+json\">`).
2. Las etiquetas `<section>`, `<div>` deben estar balanceadas (mismo número
   de apertura y cierre) — usa `grep -o "<div" | wc -l` vs
   `grep -o "</div>" | wc -l` igual que se ha hecho en el resto del proyecto.
3. Cero placeholders tipo `{{DATO_PENDIENTE}}` visibles en el HTML (salvo,
   si aplica, dentro de las páginas legales que ya los llevan en el
   original).

## Qué entregar al terminar

Un fichero `TRANSLATION-MAP-<idioma>.md` en la raíz del proyecto (ej.
`TRANSLATION-MAP-en.md`) con una tabla: ruta original en español → ruta que
has creado en tu idioma, para las 37 (o 41, si eres ruso/ucraniano) páginas.
Esto es lo que se usará en la consolidación final para construir el
hreflang recíproco entre los 7 idiomas y el `sitemap.xml` definitivo — sé
exacto con las rutas.

Al final de tu trabajo, informa con un resumen: cuántas páginas creaste,
cuántas pasaron el checker de contenido a la primera y cuántas necesitaron
ampliarse, y cualquier duda o decisión de traducción que quieras señalar
(por ejemplo, un término que no tenías claro cómo traducir).
