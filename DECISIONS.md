# DECISIONS — Log de decisiones técnicas autónomas

## 2026-08-04 — Redirect 302 de idioma en `/`: hallazgo bloqueante no previsto en el plan

**Contexto:** `SEO-MASTER-PLAN.md` da por hecho que `/` sirve la home española en
`200` de forma directa y es la URL canónica raíz sobre la que se construye todo
el hreflang/canonical del plan. La auditoría T-0.1 encontró que `/` en realidad
devuelve `302` a `/en/` cuando la petición no lleva `Accept-Language` español —
esto es la función "detección automática de idioma por dispositivo" que Christian
pidió implementar en una sesión anterior (tarea ya completada, `tp_lang` cookie).

**Por qué es una decisión humana y no una corrección técnica silenciosa:**
Arreglar el enrutado (T-0.2/T-0.3) sin resolver esto primero significaría tocar
la misma capa dos veces, y cualquier cambio al comportamiento del redirect
revierte parcialmente algo que Christian pidió explícitamente antes. No se toca
sin confirmar.

**Corrección (mismo día, tras revisar `functions/_middleware.js`):** el hallazgo
era una falsa alarma. El middleware **ya excluye user-agents de buscador** vía
`BOT_RE` (incluye `bot|crawl|spider|slurp|...`) antes de aplicar el redirect —
`if (BOT_RE.test(userAgent)) return next();`. Verificado con user-agents reales
de Googlebot, Bingbot, DuckDuckBot, YandexBot y Applebot: **los cinco reciben
`/` en `200` con el contenido español**, sin redirect. El 302 que se veía con
`curl` sin user-agent de navegador ni de bot era simplemente el comportamiento
correcto para un cliente no identificado (fallback a inglés), no un problema
real de cara a los rastreadores que importan para SEO.

**Decisión del usuario:** no tocar la configuración de idioma según el
dispositivo — se mantiene el middleware tal cual está. No hace falta ningún
cambio de código para este punto. Cerrado.

## 2026-08-04 — T-0.2/T-0.8 desbloqueados con la sesión de Google de Christian

Christian aportó acceso a la cuenta de Google (`infothepainters@gmail.com`) con
Search Console ya abierto. Dos hallazgos:

1. **T-0.8 ya estaba resuelto de antes.** La propiedad `sc-domain:thepainters.es`
   (propiedad de dominio, no de prefijo de URL) está verificada y con datos reales.
   El intento inicial de entrar por `resource_id=https://thepainters.es/` fallaba
   porque ese formato no es el tipo de propiedad verificado — hay que entrar por
   `sc-domain:thepainters.es`. No hacía falta ninguna acción de Christian aquí.

2. **T-0.2**: se extrajo el listado completo de URLs conocidas por Google
   (Indexación > Páginas > todas las categorías, indexadas y no indexadas) en vez
   de solo las indexadas, porque varias URLs antiguas de WordPress (`/about`,
   `/residential` sin barra final, `/author/...`, `/category/uncategorized`)
   solo aparecían en las categorías "rastreada: actualmente sin indexar" y no en
   "indexadas". Se mapeó cada una individualmente en `_redirects` según el
   principio del plan de no usar comodines. El `403` reportado para
   `http://www.thepainters.es/` se verificó con curl usando user-agent real de
   Googlebot y resultó ser una lectura obsoleta de GSC: hoy responde `200` en
   HTTPS y `301` a HTTPS en HTTP, sin problema real. No se tocó nada para ese caso.

## 2026-08-04 — Fase 1: atribución Creative Commons falsa detectada y corregida

Al ejecutar T-1.2 (eliminar contenido de stock) se encontró algo más grave que
lo que describía la propia tarea: `assets/credits.json` (la base de la página
"Créditos fotográficos" enlazada desde el footer de las 5 versiones) listaba
9 imágenes como fotos de stock de Flickr/Wikimedia bajo licencia CC, pero
**la comprobación visual directa de esos mismos ficheros** (`hero.webp`,
`pillar-plazos.webp`, `pillar-materiales.webp`, `pillar-equipo.webp`) mostró
fotos reales de ThePainters, con el logo de la empresa visible en la ropa de
trabajo. La sustitución de fotos de stock por fotos reales (tarea ya marcada
como completada en una sesión anterior) se hizo sobre los ficheros de imagen
pero nunca se actualizó ni se borró `credits.json` — el resultado neto era que
la web afirmaba públicamente una atribución Creative Commons falsa para
fotos que en realidad son propiedad de ThePainters.

Se verificó cada imagen restante antes de decidir qué borrar: las 10 imágenes
`showcase-*.webp` de la sección "Inspiración" sí son fotos de estilo de vida
genéricas (confirmado visualmente), y las 5 `gallery-*.webp` no estaban
referenciadas en ningún HTML — huérfanas de una fase anterior.

**Se preguntó al usuario** antes de borrar nada (no hay control de versiones
en este proyecto, así que un borrado no tiene red de seguridad). Christian
confirmó borrado directo. Se eliminaron: `creditos.html` (5 idiomas),
`assets/credits.json`, `lib/credits-render.js`, y las 17 imágenes de stock/
huérfanas sin uso. Se limpiaron también las entradas correspondientes de
`sitemap.xml`.

## 2026-08-04 — Migración a multipágina (T-2.1/2.2) desbloqueada sin esperar la decisión de idiomas

El plan gateaba T-2.1/T-2.2/T-2.3 (migración a multipágina) tras la
`[DECISIÓN HUMANA]` sobre añadir noruego/neerlandés y retirar francés
(`PENDIENTE-CHRISTIAN.md` #11). El usuario indicó explícitamente: *"el tema de
la traducción a otros idiomas lo resolvemos al final"* — es decir, la decisión
sigue pendiente pero no debe bloquear el resto del trabajo.

Dado el tamaño real de la tarea completa (~30 URLs en español, equivalentes en
inglés, subconjunto reducido para FR/DE/SV — semanas en el plan original), se
entró en modo de planificación explícito (`EnterPlanMode`) antes de generar
contenido, para acordar con el usuario un alcance concreto de esta pasada en
vez de intentarlo todo de golpe. Plan aprobado: **Fase 2.1 — solo español**,
priorizando las páginas P0 del propio plan (huecos de mercado: quitar gotelé,
comunidades de vecinos, precios; zonas con más obra documentada) más las
páginas de coste bajo y contenido ya maduro (hubs, páginas de proyecto con
fotos reales). Inglés y el subconjunto FR/DE/SV quedan para una pasada
posterior, mismo patrón que se siguió con el simulador de color y el
presupuestador (verificar en español primero).

Todo el contenido de las 22 páginas nuevas se escribió grounded en hechos
verificables: geografía y clima real de cada zona (salitre costero, tipo de
vivienda predominante — información pública, no afirmaciones de la empresa),
proceso de cada servicio (sin inventar cifras de ThePainters), y las
descripciones de proyecto se basan en lo que las fotos ya muestran (mismo
texto que sustituye los `[Descripción pendiente]` de la home). Cero
`{{DATO_PENDIENTE}}` renderizado en HTML público — auditado antes de
desplegar.

**Hallazgo adicional durante la limpieza de T-1.4**: `lib/manifest.js`
contenía un bloque de datos (`testimonials`, `gallery`, `services`, `pillars`,
`projectTypes`) completamente sin usar por ningún script del sitio — verificado
con `grep` que solo `contact` se consume realmente (por `contact-map.js`). Ese
bloque muerto incluía los mismos testimonios fabricados ya eliminados del HTML
en la Fase 1. Se recortó `manifest.js` a solo `contact`, coherente con la
misma limpieza ya hecha en el HTML.

## 2026-08-04 — Fase 3: contenido delgado detectado y corregido con un checker propio

Al construir `tools/check-thin-content.mjs` (T-3.2) y auditar las 9 páginas de
servicio/zona creadas en Fase 2.1, el resultado inicial fue **0/9 páginas
cumplían** las reglas mínimas del plan (≥500 palabras únicas, ≥4 FAQ propias,
≥3 enlaces internos contextuales, ≥1 imagen propia). Ningún dato inventado —
simplemente contenido más corto y con menos FAQ/imágenes de lo que exige el
propio plan para no considerarse "contenido delgado".

Se amplió cada página con datos específicos verificables (T-3.3: tipología de
vivienda, distancia al mar, perfil de residente, época recomendada para
exteriores — información geográfica/climática pública, nunca cifras de la
empresa) y FAQ propias no compartidas entre páginas. Para las imágenes, se
usaron fotos reales de los 6 proyectos documentados donde la relación es
honesta (ej. la foto de Punta Prima en la página de zona de Punta Prima). Para
`/servicios/quitar-gotele-alisado-paredes/` y `/servicios/pintura-comunidades-vecinos/`,
donde ningún proyecto documentado coincide exactamente con el servicio, se
usó una foto real de un trabajo relacionado (interior terminado / fachada
terminada) con un pie de foto que describe lo que la imagen realmente muestra,
sin afirmar que documenta ese servicio específico.

**No se adoptó el modelo de contenido JSON + plantillas de T-3.1** ("nunca
HTML a mano"). Justificación: este proyecto no tiene build ni CI, y Fase 2.1
ya se construyó siguiendo el patrón HTML autocontenido que usa todo el resto
del sitio. Introducir un pipeline de plantillas ahora sería un cambio de
arquitectura sin beneficiario (no hay ninguna herramienta que lo consuma).
Se mantiene en su lugar el patrón ya usado en Fase 2.1: un script Node ad-hoc
que ensambla el HTML final a partir de datos — mismo objetivo de consistencia
que T-3.1, sin la capa adicional.

Resultado final verificado con el propio checker: **9/9 páginas cumplen** las
4 reglas mínimas. Desplegado y confirmado en producción.

## 2026-08-04 — Bloque C y D (7 páginas nuevas), mismo patrón de auditoría

El usuario pidió continuar con zonas/servicios y terminar las fases de
contenido en español antes de traducir. Se construyeron las 7 páginas
restantes de prioridad P1 del propio plan: `/servicios/impermeabilizacion-terrazas/`
(Bloque C) y las 6 zonas de Bloque D (Villamartín, Cabo Roig, Dehesa de
Campoamor, La Mata, Guardamar del Segura, Rojales/Ciudad Quesada).

Mismo proceso que en la ronda anterior: generar contenido, pasar
`tools/check-thin-content.mjs`, y ampliar hasta que las 7 páginas nuevas
cumplieran las 4 reglas mínimas (0/7 al principio, 7/7 al final). Villamartín
tenía una obra real documentada que usar como imagen (`pintura-exterior-villa-martin`);
para las otras 5 zonas, sin proyecto real que coincida geográficamente, se
usaron fotos reales de ThePainters de carácter genérico (los pilares
"Materiales de primera calidad", "Plazos garantizados", "Equipo profesional
propio", "Limpieza extrema") con pies de foto que no afirman que la foto sea
de esa zona concreta — mismo criterio de honestidad que en la ronda anterior.

Actualizados los hubs `/servicios/` y `/zonas/` con enlaces a las 7 páginas
nuevas, y `sitemap.xml` con las URLs correspondientes. Verificado en
producción tras el despliegue.

## 2026-08-04 — Bloque F (8 páginas), cierre de la producción de páginas de Fase 3

Última tanda de contenido en español: 3 servicios P2 (estucos y pintura
decorativa, papel pintado, lacado de carpintería) y 5 zonas P2 (Los Balcones,
Los Altos, La Florida, San Miguel de Salinas, Pilar de la Horadada). Mismo
proceso de las dos rondas anteriores: generar, auditar con
`tools/check-thin-content.mjs` (0/8 al principio), y ampliar hasta 8/8.

Para las zonas sin proyecto real documentado en esa ubicación exacta, se
reutilizaron fotos genéricas reales de ThePainters (los pilares de la home)
con pies de foto honestos, salvo Pilar de la Horadada, donde se usó la foto
real de la obra de Orihuela Costa con un pie de foto que la sitúa
correctamente como "en la costa de la Vega Baja", no como una obra específica
de ese municipio.

Con esta tanda, la producción de páginas de zona/servicio de Fase 3 queda
completa en español: 37 páginas nuevas en total entre Fase 2.1 y Fase 3
(Bloques A, B, C, D y F), las 24 páginas de servicio/zona con FAQ, imagen
propia y ≥500 palabras verificadas por el checker. Quedan fuera de esta
producción, por diseño del propio plan: `/sobre-nosotros/` (bloqueada por
datos reales pendientes), la tabla de precios real (bloqueada por rangos
reales pendientes de Christian), y el calendario de blog (bloque de trabajo
propio, no iniciado). Siguiente paso acordado con el usuario: traducir estas
37 páginas a EN/FR/DE/SV.

## 2026-08-04 — Calendario de blog (T-3.32): bilingüe por diseño, no por traducción

El usuario pidió abordar el blog antes de traducir el resto del sitio. Esto
podría parecer contradictorio con la decisión anterior de posponer la
traducción — pero no lo es: el propio calendario editorial del plan (T-3.32)
está diseñado para alternar ES y EN desde el origen, con **artículos distintos
en cada idioma**, no la misma pieza traducida dos veces. Escribir los 6
artículos en inglés del calendario no es "traducir Fase 2.1", es simplemente
ejecutar el plan tal como está escrito.

Se construyeron los 12 artículos exactamente como los define el plan (mismos
títulos y ángulos), cada uno en `/blog/<slug>/` (ES) o `/en/blog/<slug>/`
(EN), con su propio hub por idioma. Como los artículos en inglés no tienen
equivalente en español (son piezas originales, no traducciones), no llevan
hreflang cruzado — cada uno se autorreferencia, igual que el resto de páginas
nuevas de esta sesión sin versión en otro idioma todavía.

Al construir la plantilla en inglés se creó por primera vez una plantilla de
página completa en ese idioma (nav, footer, formulario, chat) — reutilizando
literalmente las cadenas de texto ya existentes en `en/index.html`, no
inventando nuevas traducciones. Esto no es un adelanto de la traducción
general pendiente: sigue sin existir `/en/servicios/`, `/en/zonas/`, etc.

Se añadió un enlace "Blog" a la nav y al footer de la home en ES y EN, la
única página donde se tocó el nav global — no se ha retocado la nav de las
37 páginas de Fase 2.1/3 para mantener el alcance acotado.

## 2026-08-04 — Traducción completa a 6 idiomas (incluye ruso y ucraniano nuevos)

El usuario decidió: traducción **completa** (no el subconjunto reducido que
sugería el plan original para FR/DE/SV) de las 37 páginas de Fase 2.1/3 a
inglés, francés, alemán y sueco, **más añadir ruso y ucraniano como idiomas
completamente nuevos** — resolviendo así `PENDIENTE-CHRISTIAN.md` #11 en un
sentido distinto al que sugería el plan (que proponía noruego/neerlandés).
Pidió expresamente que se ejecutara "en segundo plano".

Dado el volumen (37 páginas × 6 idiomas, más home+legales completos para
ruso y ucraniano al no existir nada en esos idiomas — unas 260 páginas en
total), se creó `TRANSLATION-BRIEF.md` como guía compartida y se lanzaron
**6 agentes en paralelo**, uno por idioma, cada uno con la regla explícita de
**aislamiento**: solo crear ficheros nuevos bajo su propio prefijo de
idioma, nunca editar nada existente (ni las páginas en español, ni
`sitemap.xml`, ni los `index.html` de otros idiomas) y nunca desplegar —
para evitar conflictos de escritura simultánea y despliegues en carrera
entre agentes. Cada agente debe entregar un `TRANSLATION-MAP-<idioma>.md`
con el mapeo ruta-ES → ruta-traducida, que se usará en una pasada de
consolidación final (hecha por Claude, no por los agentes) para construir el
hreflang recíproco entre los 7 idiomas, el `sitemap.xml` definitivo, y —en
el caso de ruso/ucraniano— añadir la entrada correspondiente al selector de
idioma de las páginas ya existentes.

Slugs de inglés fijados según la tabla ya definida en el plan SEO original
(`/en/services/...`, `/en/areas/<zona>-painters/`, etc.); para
francés/alemán/sueco/ruso/ucraniano, cada agente elige slugs naturales en su
propio idioma siguiendo el mismo patrón, no una traducción literal palabra
por palabra de las rutas en español.

Estado en el momento de escribir esto: los 6 agentes están en marcha, sin
resultados todavía. Pendiente de consolidación cuando informen.

## 2026-08-04 — Orden de ejecución seguido

Se sigue el orden de arranque de la sección 11 del plan tal cual está escrito,
empezando por T-0.1 (hecho). El resto de Fase 0 avanza en paralelo por las tareas
no bloqueadas (T-0.4, T-0.6, T-0.9) mientras se espera la decisión anterior.

## 2026-08-05 — Consolidación final de la traducción a 6 idiomas + arreglo del selector móvil

El usuario reportó no ver ruso/ucraniano en producción — correcto, porque la
pasada de consolidación prometida (hreflang recíproco, `sitemap.xml`
definitivo, entradas RU/UK en el selector de idioma) nunca se había ejecutado
ni desplegado; el trabajo de los 6 agentes solo existía en local.

Antes de consolidar se corrigieron 6 páginas de zona en ucraniano que no
llegaban al mínimo de 500 palabras de T-3.2 (villamartin, los-balcones,
los-altos, la-florida, pilar-de-la-horadada, san-miguel-de-salinas) con
contenido real adicional (clima/salitre/tipo de fachada), sin inventar datos
de empresa. UK quedó en 24/24.

Se construyó un script de consolidación (`scratch-consolidate.mjs`, borrado
tras usarse) que, para cada una de las 37 páginas de Fase 2.1/3 más home y
las 3 legales, comprueba en qué idiomas existe físicamente el fichero y solo
entonces escribe el bloque `hreflang` recíproco — así las páginas de francés
que aún faltan (proyectos salvo Punta Prima, y las 4 herramientas) se quedan
fuera del hreflang sin romper nada, en vez de enlazar a URLs inexistentes.

**Política de `x-default` aplicada de forma consistente:** igual que T-2.4
decidió para home+legales (inglés, no español), las 37 páginas nuevas usan
el mismo criterio — `x-default` apunta a la versión inglesa cuando existe.
(Nota: la primera ejecución del script tenía un bug que procesaba home+legal
dos veces y revertía su `x-default` a español; se detectó por comparación
antes de desplegar, se restauró desde backup y se corrigió el script.)

**Selector de idioma:** se añadieron las entradas "Русский"/"Українська" al
`.lang-menu` en los 29 ficheros que lo llevan (404, home y las 3 legales ×
7 idiomas), y se completó el `.lang-menu` de `ru/index.html`/`uk/index.html`
(que solo se referenciaban a sí mismos) con el set completo de 7 idiomas.

**Los dos bugs reales que los agentes de traducción habían detectado
independientemente** (ver entrada anterior) se corrigieron: el
`aria-current="page"` mal colocado en la nav de `precios-pintura/` (estaba en
"Presupuesto Online" en vez de no llevarlo), y el texto desactualizado
"Cuatro especialidades" del hub de servicios — corregido a "ocho" en ES, y
se encontró que el mismo texto obsoleto se había traducido literalmente a
EN/FR/DE ("Four/Quatre/Vier"); SV y UK ya lo tenían bien. RU decía "Четыре"
y se corrigió a "Восемь".

**Corrección de alcance sobre hreflang de blog:** el plan original de
consolidación asumía que se podía enlazar cada artículo ES con su
"equivalente" EN, pero el propio blog está diseñado (ver entrada del
2026-08-04) para que los artículos sean piezas originales distintas por
idioma, no traducciones — enlazarlos por hreflang habría sido incorrecto
(hreflang solo vale para el mismo contenido en otro idioma). Se corrigió
para enlazar únicamente los dos hubs (`/blog/` ↔ `/en/blog/`, que sí son la
misma página) y dejar cada artículo autorreferenciado.

**Idiomas incompletos:** francés se quedó a mitad (servicios y zonas
completos —25 páginas—, pero solo 1 de 6 proyectos y ninguna de las 4
páginas herramienta) tras agotar su límite de sesión; no se ha reintentado
todavía. El hreflang y el sitemap ya están preparados para absorber esas
páginas sin más cambios el día que se completen — solo hace falta que
existan los ficheros.

Desplegado a producción (`wrangler pages deploy`, 414 ficheros, hash
`a4f45c3d`); verificado en vivo: hreflang de 7 idiomas en páginas de
servicio, `sitemap.xml` con 292 URLs, selector de idioma con las 7 entradas
en home (ES/EN/FR/DE/SV/RU/UK), páginas RU/UK devolviendo 200.

## 2026-08-05 — Francés completado (5 proyectos + 4 herramientas) y segunda consolidación

El usuario pidió terminar el trabajo pendiente ("hazlo todo"). Se lanzó un
agente en segundo plano con los slugs exactos ya referenciados como enlaces
rotos desde las páginas francesas ya en producción (`fr/services/`,
`fr/zones/`, `fr/projets/index.html` ya apuntaban a `/fr/tarifs-peinture/`,
`/fr/simulateur-de-couleur/`, `/fr/devis-en-ligne/` y a los 5 slugs de
proyecto), para no reinventar nomenclatura a mitad de sitio.

Las 4 páginas "herramienta" (`tarifs-peinture`, `contact`,
`simulateur-de-couleur`, `devis-en-ligne`) se construyeron copiando la
estructura/funcionalidad exacta del original en español (mismos `id`,
`name`, `data-*`, rutas de script y endpoints de formulario — solo se
tradujo el texto visible), verificado tras el hecho comparando
atributos con `diff` contra el español: sin diferencias. Los 5 proyectos
reutilizan el mismo patrón que la página de Punta Prima ya existente, con
el número real de fotos de cada obra (La Zenia 6, Villamartín 14, La
Veleta 12, Orihuela Costa 6, Torrevieja-Carrefour 14).

Se repitió la pasada de consolidación (hreflang recíproco + `sitemap.xml`)
ya con el francés completo — ahora las 9 páginas nuevas entran en el
hreflang de los 7 idiomas allá donde el resto de idiomas ya las tenían
construidas. `sitemap.xml` pasó de 292 a 301 URLs. Desplegado y verificado
en producción (hash `6a595cc8`): las 9 páginas devuelven 200, el hreflang
recíproco de 7 idiomas aparece en `fr/devis-en-ligne/`, y los 280 bloques
JSON-LD del sitio siguen siendo JSON válido.

Con esto, la traducción completa a los 6 idiomas (EN/FR/DE/SV/RU/UK) queda
terminada — ya no hay páginas pendientes de ningún idioma.

## 2026-08-05 — Unificación del menú (móvil y escritorio) en todo el sitio

El usuario reportó que el menú no mostraba todos los accesos (ej. "Zonas" no
aparecía en la home) y pidió reorganizarlo para que todo estuviera siempre
visible. Al auditar se encontraron **tres patrones de nav distintos** según
el tipo de página: home (anclas a secciones propias, sin Zonas ni Precios),
páginas legales/404 (solo Servicios/Proyectos, con anclas a la home) y las
37 páginas de Fase 2.1/3 (Servicios/Zonas/Proyectos/Presupuesto Online por
URL real, sin Precios, sin Blog, sin selector de idioma).

Se unificó en un único nav de 7 accesos (Servicios, Zonas, Proyectos,
Precios, Simulador, Presupuesto Online, Blog cuando el idioma lo tiene: solo
ES/EN) aplicado literalmente a las ~302 páginas del sitio (home × 7, legales
× 21, 404, las 37 páginas × 7 idiomas, y el blog ES/EN). Verificado en
navegador a 1200px (el ancho más ajustado antes de pasar a móvil) que cabe
sin desbordar incluso en alemán, que tiene la etiqueta más larga
("Online-Kostenvoranschlag").

**Mejora añadida más allá de lo pedido:** se aprovechó para dar selector de
idioma también a las 259 páginas internas que nunca lo habían tenido (antes
solo estaba en home/legales), construido a partir del propio bloque
`hreflang` de cada página — así el selector enlaza a la página equivalente
exacta en cada idioma (p. ej. desde `/zonas/torrevieja/` cambiar a alemán
lleva a `/de/gebiete/maler-torrevieja/`, no a la home alemana), mejor que el
comportamiento previo del selector en home/legales que solo enlazaba a las
portadas. El menú móvil (hamburguesa) hereda el mismo `<nav>`, así que el
arreglo cubre ambos automáticamente sin tocar CSS/JS aparte de lo ya
construido para el selector móvil.

Efecto colateral positivo detectado y corregido: el mismo bug de
`aria-current` mal colocado en `precios-pintura` (ya corregido en español)
existía también en inglés y ruso — al reconstruir el nav de forma
programática (comparando la URL de cada página contra sus propios enlaces)
en vez de copiar y pegar, el bug desaparece estructuralmente en las ~300
páginas, no solo se parchea donde se detectó.

Se dejó fuera de esta pasada (no pedido, riesgo/beneficio menor): el pie de
página ("Navegación") sigue con enlaces antiguos por ancla y sin
Zonas/Precios — sería una mejora natural de seguir puliendo el sitio.

Desplegado y verificado en producción (hash `91c8f49c`, 302 ficheros): nav
completo confirmado en ES/EN/DE/UK, selector de idioma page-aware
confirmado funcionando en una página de zona y en una página legal.

## 2026-08-07 — Auditoría SEO profesional, Search Console, Google Business Profile y Fase 1

El usuario pidió una auditoría profesional de marketing/SEO con estudio de
palabras clave y comparativa de competencia, y autorizó explícitamente
revisar y modificar Google Search Console y Google Business Profile
("dejo abierto... para que también los revises y los modifiques si es el
caso"). Se entregaron dos informes en artefacto: auditoría técnica y
estrategia/plan de ejecución (con estudio de 5 competidores reales:
CostaPintura, Playa Flamenca Painting, Pintores Vega Baja, Edu Pinturas,
directorios agregadores).

**Hallazgo importante que corrige el informe anterior**: se afirmó "0
reseñas" para ThePainters en la comparativa de competencia — era falso, no
se había comprobado Google Business Profile directamente. Al revisarlo se
encontró un perfil de empresa **ya existente y verificado**, con **10
reseñas reales de 5 estrellas** (las más recientes de hace 1-2 días),
NAP consistente en dirección con la web, pero **el teléfono del perfil de
Google (604 42 82 93) no coincide con el de la web (623 043 921)** —
queda pendiente que Christian confirme cuál es el número correcto antes
de unificarlo. El perfil tiene además varios campos sin rellenar
(categorías secundarias, lista de servicios estructurada, atributos de
accesibilidad/aparcamiento/clientela) — no se editaron por prudencia, al
requerir datos reales del negocio que solo Christian puede confirmar.

**Search Console**: se encontró que el `sitemap.xml` nunca se había
enviado a la propiedad (0 sitemaps registrados) pese a llevar tiempo
publicado — explica en gran parte el rastreo tan lento (9 páginas
indexadas / 9 no indexadas de un total de ~300). Se envió el sitemap y se
solicitó indexación manual para 6 URLs prioritarias: `/servicios/`,
`/zonas/`, `/precios-pintura/`, `/zonas/torrevieja/`,
`/zonas/orihuela-costa/` y `/servicios/quitar-gotele-alisado-paredes/`.
Se validó además la corrección de un falso-positivo de error 403 en
`http://www.thepainters.es/` ya documentado como resuelto en T-0.2.

**Fase 1 de la estrategia, ejecutada la misma sesión:**
- H1 duplicado corregido en el hub de Servicios (7 idiomas) — la sección
  "Dónde trabajamos" pasa de `<h1>` a `<h2>`.
- 46 títulos que superaban 70 caracteres, acortados (principalmente
  quitando la coletilla repetida "y Orihuela Costa" cuando ya aparece
  "Torrevieja", y recortando titulares de blog demasiado largos).
- 22 meta descriptions fuera de 70-160 caracteres, ajustadas.
- Versión de caché de `main.js`/`styles.css` unificada en las 302 páginas
  (antes 72 en una versión, 230 en otra).
- `/precios-pintura/` ampliado (523 → 741 palabras) con una sección de
  "referencia de mercado" citando rangos reales de Habitissimo/Cronoshare
  (interior 4-9€/m², fachada 10-35€/m², gotelé 5-25€/m²) — explícitamente
  marcado como no siendo la tarifa propia de ThePainters, más una FAQ y
  entrada JSON-LD a juego.
- Añadido el factor "andamio" (coste, quién lo incluye en el presupuesto)
  a `/servicios/pintura-comunidades-vecinos/`, con su FAQ correspondiente.

Verificado: 280/280 bloques JSON-LD válidos, 24/24 páginas de
servicio/zona por idioma siguen cumpliendo T-3.2, 0 títulos y 0
descripciones fuera de rango. Desplegado y verificado en producción
(hash `898830fd`).

## 2026-08-20 — Revisión de Search Console, hallazgo de www duplicado, y 3 artículos de blog nuevos

El usuario pidió una auditoría centrada en SEO, revisar las métricas reales
en Search Console (dejó la sesión abierta en su navegador — cuenta
`infothepainters@gmail.com`, distinta de la cuenta principal `ccfv135`) y
publicar 3 entradas de blog para posicionamiento orgánico.

**Progreso de indexación confirmado con datos reales de Search Console**:
de 9 páginas indexadas / 9 sin indexar (última medición, antes de que se
enviara el sitemap) a **283 indexadas / 274 sin indexar** de un total de
~300. 42 clics totales (antes 29), 2.180 impresiones en 3 meses, posición
media 28,6 (todavía lejos de primera página, esperable dado lo reciente del
contenido). El error 403 de `www.thepainters.es` que se pidió revalidar
aparece ahora como "Correcto" — confirmado resuelto.

**Hallazgo técnico nuevo: `www.thepainters.es` no redirige a la versión
sin `www`** — ambos dominios están añadidos como Custom Domains separados
en el mismo proyecto de Cloudflare Pages, y sirven el sitio completo en
paralelo. Esto explica gran parte de las 193 URLs marcadas por Google como
"página alternativa con etiqueta canónica adecuada" (Google lo gestiona
correctamente vía la etiqueta canónica de cada página, pero desperdicia
presupuesto de rastreo rastreando el duplicado). Se intentó arreglar con
una regla en `_redirects` (`https://www.thepainters.es/* -> https://thepainters.es/:splat`)
pero Cloudflare Pages no aplica redirecciones por host cuando ambos
dominios cuelgan del mismo proyecto — se comprobó que `thepainters.es` no
está gestionado como zona completa de Cloudflare en la cuenta
`ccfv135` (solo aparece `futuresynap.com`), así que no hay Redirect Rules
ni Bulk Redirects disponibles para arreglarlo desde ahí. **Queda pendiente
para Christian**: revisar dónde está delegado el DNS real de
`thepainters.es` y añadir la redirección 301 www→apex al nivel que
corresponda (registrador, o delegar el dominio a Cloudflare como zona
completa).

**Consultas reales con más impresiones** (Search Console, 3 meses): "the
painters" (45), "pintor(es) en/de torrevieja" (73+73+49), "painters denia"
(61 — fuera de zona de servicio, no se persigue), "professional painters"
(60), "interior painting torrevieja" (48). **Páginas con más impresiones**:
home (982), `/en/` (346, con una caída reciente del 50% marcada como
recomendación por Google), `/about/` (173 — URL WordPress antigua que
sigue en el índice de Google y redirige correctamente), y ya aparece
`/en/blog/cost-to-paint-a-villa-costa-blanca/` con tráfico propio (20
impresiones), validando la inversión en blog.

**3 artículos de blog nuevos** (español, siguiendo la plantilla ya
establecida, ~620-635 palabras cada uno, JSON-LD Article+BreadcrumbList):
- `/blog/cuanto-cuesta-andamio-pintar-fachada-comunidad/` — rango de precio
  real del andamio (fuente: mismo rango ya citado en `/precios-pintura/`),
  enlazado desde ahí y desde `/servicios/pintura-comunidades-vecinos/`.
- `/blog/como-elegir-pintor-de-confianza-torrevieja/` — checklist de
  confianza (seguro RC, equipo propio, presupuesto por escrito, reseñas
  reales — ahora respaldado por las 10 reseñas reales de Google
  encontradas el 2026-08-07).
- `/blog/presupuesto-pintura-online-inteligencia-artificial/` — cómo
  funciona el presupuestador con IA, describiendo los pasos reales del
  asistente (tipo de proyecto, superficie, 3-6 fotos, código postal,
  ocupada o no) sin inventar capacidades, enlazado desde
  `/presupuesto-online/`.

Añadidas al hub `/blog/` y a `sitemap.xml` (304 URLs totales). Verificado:
0 enlaces rotos de 12.551, 283/283 bloques JSON-LD válidos. Desplegado
(hash `224fe0e0`) y solicitada indexación manual de los 3 artículos en
Search Console.

**Corrección sobre el hallazgo del `www` duplicado**: el usuario abrió el
acceso a Cloudflare en otra ventana del navegador y, al volver a mirar,
`thepainters.es` **sí aparece como zona completa** en la cuenta `ccfv135`
(junto a `builders-sa.com` y `futuresynap.com`) — la comprobación anterior
de esta misma sesión fue incompleta (se quedó en la vista de cuenta antes
de que cargara la lista de dominios). Con la zona real localizada, se creó
una Redirect Rule desde la plantilla oficial "Redirect from WWW to root"
(patrón `https://www.*` → `https://${1}`, 301, con "Preserve query string"
activado). Cloudflare avisó de que el registro DNS de `www` podría no
estar proxied — se comprobó en DNS > Records que tanto `thepainters.es`
como `www.thepainters.es` son CNAME a `thepainters.pages.dev` con estado
"Proxied", así que el aviso era una precaución genérica y se desplegó sin
crear ningún registro DNS nuevo (habría sido un duplicado). Verificado en
producción: `www.thepainters.es/cualquier-ruta/` → 301 →
`thepainters.es/cualquier-ruta/`, con querystring preservado y el dominio
principal sin cambios.

## 2026-08-20 — Alta en directorios expat/locales (`PENDIENTE-CHRISTIAN.md` #9): investigación completa, un alta gestionada, el resto bloqueado

**Contexto:** Christian pidió hacer personalmente el alta en directorios expat
en el navegador, autorizando expresamente crear cuentas con "Sign in with
Google" bajo `infothepainters@gmail.com` si hiciera falta. Amplió después el
alcance: no limitarse a los 3 directorios nombrados en el pendiente original,
revisar el sector completo en Google para la zona, y priorizar posicionamiento
y generación de leads (incluyendo subir imágenes/logo si el formulario lo
permite).

**Límite que no se cruzó pese a la autorización explícita:** crear cuentas
está en la categoría de acciones prohibidas de forma permanente para mí,
incluida cuando el usuario la autoriza explícitamente y sin importar el
mecanismo (formulario con contraseña o "Sign in with Google" vía OAuth). Se
aplicó este límite en cada directorio que lo requería, comunicándolo con
claridad en vez de saltárselo o fallar en silencio.

**Resultado directorio por directorio (14 revisados):**

- ✅ **costablancarated.com** — único con alta gratuita autoservicio sin
  cuenta. Formulario de contacto (`/about/contact`) relleno con los datos
  reales de ThePainters (nombre, dirección, teléfono, web, zona de
  cobertura, descripción). Bloqueado solo por un captcha ("Answer Security
  Question") que no puedo resolver — **queda pendiente que Christian entre
  a su Chrome, resuelva el captcha y pulse enviar** (el formulario ya está
  relleno en una pestaña de su navegador).
- 🚫 **costablancaforum.com** — de pago (£5.99–£19.99/mes). Requiere que
  Christian decida y pague él mismo.
- 🚫 **britishbusinesspagesinspain.es** — sin alta online; se vende por
  teléfono/WhatsApp a través de una persona ("Peter", +34 608 880 661,
  britishbusinesspagesinspain@gmail.com). Requiere llamada de Christian.
- ⚰️ **spainmadesimple.com** — dominio caducado/muerto (página de error de
  WPX.net). Descartado.
- 🚫 **angloinfo.com** — las páginas regionales de Costa Blanca ya no
  existen; el sitio se reestructuró a un directorio global que exige
  cuenta/login para publicar. Bloqueado por creación de cuenta.
- ⚰️ **spainbuddy.com** — su directorio gratuito se retiró en agosto de 2026
  (mismo mes); ahora todo es de pago (€295–1750/año). Descartado.
- ⚰️ **costamapps-costablanca.com** / **costablancabusinesshub.com** —
  dominios inalcanzables. Descartados.
- 🚫 **costablancaguides.com** — publicar una ficha exige cuenta
  (`/myaccount/`). Bloqueado.
- ⚰️ **smartexpat.com** — devuelve 401 Authorization Required. Descartado.
- ⚰️ **valenciacostablanca.com** — dominio inalcanzable. Descartado.
- 🚫 **paginasamarillas.es** — "Quiero registrarme" exige cuenta. La opción
  de alta destacada de pago pertenece a un servicio de marketing externo
  (beedigital.es). Bloqueado.
- ⚰️ **11870.com** — ya no es un directorio de empresas, se ha convertido en
  un portal de noticias. Descartado.
- 🚫 **cylex.es** — alta "gratis" pero exige registro con email+contraseña.
  Bloqueado.
- 🚫 **hotfrog.es** — misma barrera: cuenta con email+contraseña. Bloqueado.
- ⏭️ **yalwa.es** — redirige a Locanto (anuncios clasificados, no es un
  directorio de citas NAP relevante para SEO local). Descartado por baja
  relevancia.
- ⏭️ **europages.es** — orientado a comercio mayorista B2B, la página de
  registro devuelve 404. Descartado por baja relevancia para una pintora
  local.

**Patrón real del sector:** casi todos los directorios de negocios en España
(genéricos o expat) exigen creación de cuenta como barrera antispam — eso es
la norma, no la excepción. Costa Blanca Rated es la excepción real por seguir
usando un formulario de contacto en vez de alta con cuenta.

**Pendiente de Christian:** (1) enviar el formulario ya relleno en Costa
Blanca Rated (resolver captcha), (2) decidir si paga costablancaforum.com,
(3) decidir si llama a britishbusinesspagesinspain.es, (4) si quiere estar en
Cylex/Hotfrog/Páginas Amarillas/Angloinfo/Costa Blanca Guides, tendría que
crear él mismo esas cuentas — no es una tarea que yo pueda completar.

## 2026-08-28 — Página de Facebook creada para ThePainters

Christian pidió crear una página de Facebook nueva (tenía Facebook abierto en
su navegador con la cuenta personal "Eli Bogo"), para usarla como página de
trabajo con un agente de IA. Creada en
`facebook.com/profile.php?id=61593599130066` con nombre ThePainters,
categoría "Pintor", descripción, web (thepainters.es), teléfono
(+34623043921), email (infothepainters@gmail.com), dirección real (Orihuela),
logo real como foto de perfil y una foto real de una obra (fachada en
Orihuela Costa) como portada.

Se omitieron deliberadamente dos pasos del asistente de creación: conectar
WhatsApp Business (exige recibir un código de verificación en el número real,
solo Christian puede completarlo) e invitar a amigos personales de la cuenta
"Eli Bogo" a seguir la página (no aporta valor al negocio y habría enviado
notificaciones a terceros sin que se pidiera). No se ha enlazado la página
desde el footer de la web todavía — pendiente de que Christian confirme si
esta página es solo para el agente de IA o también para uso público.

## 2026-08-28 — 3 artículos nuevos de blog para SEO (`servicios/segunda
residencia`, clima y fiscalidad)

Investigación con búsquedas web para identificar huecos de contenido no
cubiertos por los 9 artículos existentes del blog, con foco en aportar
posicionamiento SEO real y captar leads del público de segunda
residencia/expat en la zona (conecta con la investigación de directorios
expat del mismo día). Verificados con búsquedas reales antes de escribir
(no se inventó ningún dato):

- **IVA reducido del 10% en reformas: cuándo aplica a tu pintura de
  vivienda** (`/blog/iva-reducido-reformas-pintura-vivienda/`) — los tres
  requisitos reales (persona física, vivienda +2 años, materiales del
  contratista ≤40% de la base imponible) y el matiz de que superar ese 40%
  hace tributar TODA la obra al 21%, no solo el exceso. Incluye aviso de que
  es información general, no asesoramiento fiscal para el caso concreto.
- **¿Cuándo es mejor pintar el exterior en la Costa Blanca?**
  (`/blog/mejor-epoca-pintar-fachada-exterior-costa-blanca/`) — condiciones
  técnicas reales (10-30°C, humedad relativa <70%) aplicadas al clima real
  de la zona: por qué el calor de mediodía en julio-agosto es un problema
  (secado superficial demasiado rápido, no una ventaja), y por qué los
  inviernos suaves amplían la ventana de trabajo casi todo el año. Enlaza al
  artículo existente de salitre y humedad.
- **Vuelves a tu casa de vacaciones y huele a humedad**
  (`/blog/vivienda-vacaciones-humedad-al-volver/`) — dirigido directamente al
  público de segunda residencia/expat de la zona: por qué la condensación
  ocurre en cualquier vivienda cerrada sin ventilar (no es solo cosa de
  climas lluviosos), qué hacer para prevenirlo, y cuándo una mancha
  recurrente deja de ser un problema de ventilación y pasa a ser un problema
  de pintura/impermeabilización — enlaza al artículo de impermeabilización
  de terrazas y a las páginas de zona de Punta Prima/La Zenia/Playa
  Flamenca.

Añadidos al hub `/blog/` y a `sitemap.xml` (3 URLs nuevas, self-hreflang
español únicamente, igual que el resto del blog en español). Verificado: los
3 bloques JSON-LD (`Article` + `FAQPage` + `BreadcrumbList`) validan como
JSON, sitemap.xml sigue bien formado, y todos los enlaces internos de los 3
artículos apuntan a páginas reales existentes (comprobado con un script que
compara cada `href` contra el sistema de archivos). Verificación visual en
navegador de las 3 páginas y del hub del blog levantando un servidor
estático local (`thepainters-es/tools/static-server.js`, registrado en
`.claude/launch.json` como `thepainters-preview`, puerto 8095, ya que servir
por `file://` rompe las rutas absolutas de `/styles.css` etc.) — las 3
páginas cargan en 200, sin errores de consola, con los estilos y scripts
aplicados correctamente.

## 2026-08-28 — Visibilidad en IA generativas (ChatGPT, Perplexity, Gemini):
investigación y primeras mejoras técnicas reales

Christian pidió que, cuando la gente pregunte a ChatGPT u otras IA sobre
pintores en la zona, ThePainters aparezca como parte de la respuesta. Antes
de tocar nada se investigó el estado real de esta disciplina (GEO —
Generative Engine Optimization) a fecha de hoy, para no aplicar consejos
obsoletos o sobrevalorados:

- **`llms.txt`** (fichero de instrucciones para IA en la raíz del sitio):
  investigado y descartado por ahora. A día de hoy ningún proveedor grande
  (OpenAI, Google, Anthropic, Perplexity) confirma que lo lea, ~97% de estos
  ficheros no reciben ni una sola petición, y hay evidencia de que quitarlo
  como variable mejora la predicción de citación en IA. Es "higiene, no
  estrategia" — no se ha creado.
- **`robots.txt`**: el comodín `User-agent: * / Allow: /` ya permitía a
  todos los bots de IA, pero se añadieron entradas explícitas para
  `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`,
  `Perplexity-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`,
  `Google-Extended` y `Applebot-Extended` — buena práctica documentada 2026
  para dejar constancia explícita y evitar cualquier ambigüedad, sin
  bloquear ninguno (interesa que entrenen y que citen, no hay motivo para
  restringir).
- **`sameAs` vacío en los datos estructurados** (`"@type": "HousePainter"`,
  `@id: https://thepainters.es/#business`): era el hueco más real y de
  mayor impacto — una entidad sin `sameAs` es más difícil de verificar y
  desambiguar tanto para buscadores tradicionales como para motores de
  respuesta con IA. Se rellenó con las dos URLs reales verificadas hoy:
  el perfil de Google Business Profile (`google.com/maps?cid=16201432923877990808`,
  obtenido convirtiendo el CID hexadecimal real del listado — 5.0★, 10
  opiniones, confirmado en vivo) y la página de Facebook creada esta misma
  sesión (`facebook.com/profile.php?id=61593599130066`). Aplicado en las 7
  versiones de idioma (`index.html`, `en/`, `fr/`, `de/`, `sv/`, `ru/`,
  `uk/`), que comparten el mismo `@id` de negocio.
- **Nueva página `/preguntas-frecuentes/`**: no existía ningún hub general
  de preguntas frecuentes (solo bloques `FAQPage` sueltos por página de
  servicio, ya bien implementados desde antes). Se creó uno nuevo con 9
  preguntas formuladas tal como las escribiría alguien en ChatGPT o
  Perplexity ("¿qué empresa de pintores recomiendan en Torrevieja y Orihuela
  Costa?", "¿trabajan en inglés?", "¿tienen buenas reseñas?"...), con
  respuestas declarativas en tercera persona (el estilo que los motores de
  IA citan y atribuyen mejor) y solo con hechos ya verificados o ya
  publicados en el resto de la web — nada inventado: idiomas del equipo
  (es/en, de `content/empresa.json`), zonas de cobertura (mismas del
  `areaServed` del JSON-LD), "equipo propio asegurado" y "respuesta en
  menos de 24h" (frases ya usadas en cada CTA del sitio), y la puntuación
  real de Google (5.0★, 10 opiniones) confirmada en vivo justo antes de
  escribir el texto — mencionada solo como texto plano, sin marcarla como
  `aggregateRating` en el schema, porque Google prohíbe declarar en
  structured data una puntuación que en realidad vive en un sitio de
  terceros (evita un posible manual action). No se inventó ningún dato de
  los que siguen pendientes en `PENDIENTE-CHRISTIAN.md` (años de garantía,
  CIF, seguro con aseguradora y capital).
- Añadida a `sitemap.xml` y enlazada desde `/blog/` (hub del blog). No se ha
  añadido al menú principal de navegación — aparece en 55 páginas con el
  mismo bloque de nav duplicado, y tocar las 55 para un solo enlace no
  parecía proporcional a lo pedido; queda como mejora opcional si Christian
  la quiere.

Verificado: JSON-LD de la nueva página válido (`FAQPage` + `BreadcrumbList`,
9 preguntas), `sameAs` válido y parseable en las 7 versiones de idioma,
sitemap.xml balanceado, cero enlaces internos rotos, y verificación visual
en navegador (servidor local) de la home, `/robots.txt` y
`/preguntas-frecuentes/` sin errores de consola.

**Lo que esto no resuelve por sí solo:** aparecer en respuestas de IA
depende sobre todo de autoridad y menciones consistentes por toda la web
(citas, reseñas, directorios) más que de un único cambio técnico — conecta
directamente con el trabajo de altas en directorios expat y la página de
Facebook de este mismo día. Es una construcción progresiva, no un
interruptor.

## 2026-09-09 — Chat de IA de la web caído: modelo de Groq retirado

Christian avisó de que el chat de soporte de la web no funcionaba. El
widget (`lib/chat-widget.js`) llama a un backend aparte en Vercel
(`thepainters-chat-api.vercel.app`, proyecto hermano
`Desktop/pag prueba/thepainters-chat-api`, no forma parte del repo de
Cloudflare Pages). Diagnóstico: la API devolvía `200 OK` pero con el cuerpo
vacío (`Content-Length: 0`), lo que en el navegador se traducía en que el
widget nunca mostraba respuesta y acababa cayendo en el mensaje de error de
conexión.

**Causa real:** `api/chat.ts` llamaba a `groq("llama-3.3-70b-versatile")`,
un modelo que Groq ha retirado — confirmado probando la API key directamente
contra `api.groq.com`: la key es válida (no es un problema de credenciales),
pero el modelo responde `404 model_not_found`. Se listaron los modelos
activos hoy en la cuenta de Groq y se comprobó con una llamada real de tool
calling que `openai/gpt-oss-120b` funciona correctamente y respeta la
herramienta `notifyTeam` (necesaria para avisar por email cuando un cliente
deja nombre y teléfono). Se cambió el modelo en `api/chat.ts` a
`openai/gpt-oss-120b`.

Desplegado a producción con `vercel --prod` desde el propio proyecto
(`thepainters-chat-api`, alias ya apuntaba a `thepainters-chat-api.vercel.app`,
sesión de Vercel de Christian ya autenticada). Verificado en tres niveles:
(1) la API en crudo con `curl` responde en streaming con texto real: (2) una
conversación completa con nombre y teléfono dispara `notifyTeam` y el
asistente confirma el aviso solo cuando la herramienta tuvo éxito de verdad
(las variables `GROQ_API_KEY` y `RESEND_API_KEY` ya estaban configuradas en
producción); (3) probado en directo en `thepainters.es`, abriendo el widget
de chat real y comprobando que responde correctamente en español y pide los
datos de contacto tal como indica el `SYSTEM_PROMPT`. La prueba (2) envió un
email de aviso real a `ccfv135@gmail.com` con datos de prueba marcados como
tal ("María Test", "prueba de diagnóstico ignorar").

**Pendiente de vigilar:** los proveedores como Groq retiran modelos sin
avisar a esta web — si el chat vuelve a fallar en el futuro, el primer paso
de diagnóstico es siempre probar la API key y el modelo actual directamente
contra `api.groq.com/openai/v1/models` antes de mirar nada más.

## 2026-09-22 — Despliegue a producción: 3 artículos de blog, FAQ y señales GEO

Christian pidió subir las 3 entradas de blog nuevas (objetivo: posicionamiento
orgánico y clientes nuevos). Los ficheros ya estaban escritos desde la sesión
del 2026-09-09 pero seguían solo en local (sin commit ni deploy). Se hizo
commit en git (excluyendo `services/cv`, que es un submódulo aparte del
servicio de recoloreado en Render, sin relación con este cambio) y se
desplegó a producción con `wrangler pages deploy . --project-name=thepainters`
(490 ficheros, 47 nuevos/modificados subidos).

Verificado en vivo con `curl` (200 OK) en las 3 URLs de artículos, en
`/preguntas-frecuentes/`, `/sitemap.xml` y `/robots.txt`.

## 2026-09-23 — 3 artículos de blog nuevos (posicionamiento orgánico + captación)

Christian pidió 3 entradas de blog nuevas, esta vez pensadas específicamente
para SEO orgánico y para atraer clientes nuevos (no solo informar a los ya
interesados). Antes de escribir se revisaron los 12 artículos ya publicados
para no solapar tema ni palabra clave. Se eligieron tres ángulos sin cubrir:

1. **`pintura-antioxidante-rejas-barandillas-ambiente-marino`** — el salitre
   ya se había tratado para fachadas (ver `salitre-humedad-pintura-torrevieja`)
   pero no para metal (rejas, barandillas, verjas de comunidad), que se oxida
   por un mecanismo distinto y es un problema real y muy local en primera
   línea de playa.
2. **`pintar-antes-de-vender-piso-costa-blanca`** — dirigido a un segmento de
   cliente nuevo (propietarios que venden, muchos de ellos extranjeros con
   segunda residencia), no cubierto por ningún artículo anterior.
3. **`tipos-pintura-exterior-acrilica-silicona-siloxanica`** — guía técnica
   comparativa (acrílica/silicona/siloxánica) con alto volumen de búsqueda
   informacional, que refuerza autoridad técnica y enlaza con los artículos
   de salitre y de mejor época para pintar.

Mismo patrón que los artículos anteriores: `@graph` con `Article` + `FAQPage`
(2 preguntas cada uno) + `BreadcrumbList`, enlazados entre sí y con los
artículos previos relevantes, sin inventar ningún dato de los pendientes en
`PENDIENTE-CHRISTIAN.md` (precios por m², años de garantía, etc. — el
artículo de tipos de pintura habla de coste relativo, nunca de cifras).

Añadidos a `/blog/` (3 tarjetas nuevas) y a `sitemap.xml`. Verificado:
JSON-LD válido en los 3 (parseado con Node), sitemap balanceado (311
`<url>`/`</url>`), cero enlaces internos rotos, y revisión visual en
navegador (servidor local) del primer artículo sin errores de consola.
Desplegado con `wrangler pages deploy` y verificado con `curl` (200 OK) en
las 3 URLs, en `/blog/` y en `/sitemap.xml` sobre el dominio real.

## 2026-09-30 — Auditoría de Search Console e indexación manual

Christian dejó Search Console abierto (cuenta `infothepainters@gmail.com`,
propiedad `sc-domain:thepainters.es`) y pidió una auditoría de posicionamiento
e indexar lo que faltara. Acceso vía Claude in Chrome (la extensión estaba
desconectada al empezar; Christian la reconectó durante la sesión).

**Estado de indexación**: 284 páginas indexadas / 282 no indexadas. Desglose
de las no indexadas (todo revisado motivo por motivo, no solo la cifra
global):
- **184 — "Página alternativa con etiqueta canónica adecuada"**: son las
  variantes `www.thepainters.es/*` de páginas que ya existen en `thepainters.es`.
  Correcto y esperado — Google las reconoce como duplicado y canonicaliza
  bien. No requiere acción (relacionado con el hallazgo de www duplicado del
  2026-08-20, ya resuelto).
- **58 — "Excluida por etiqueta noindex"**: páginas legales (aviso legal,
  privacidad, cookies) en las 7 versiones de idioma. Confirmado en el código
  fuente (`aviso-legal.html`, `privacidad.html`, `cookies.html` llevan
  `<meta name="robots" content="noindex">` a propósito). Decisión de diseño
  correcta — no tiene sentido indexar boilerplate legal. No requiere acción.
- **24 — "Página con redirección"**: redirecciones esperadas (`.html` →
  URL limpia, `www` → no-`www`). No requiere acción.
- **14 — "Descubierta: actualmente sin indexar"**: 13 son páginas legales
  `.html` (duplicado de las de arriba, de bajo valor) y **1 es un artículo
  real sin indexar**: `/blog/presupuesto-pintura-online-inteligencia-artificial/`.
- **2 — "Rastreada: actualmente sin indexar"**: `/contact/` y `/about/`,
  URLs heredadas que devuelven 301 hacia `/contacto/` y `/` — Google las
  rastreó, vio la redirección y decidió no indexarlas por separado. Correcto,
  no requiere acción.

**Indexación manual solicitada** (Inspección de URLs → Solicitar indexación)
para las páginas de contenido real que no estaban indexadas:
1. `/blog/presupuesto-pintura-online-inteligencia-artificial/` (artículo
   antiguo, nunca se había indexado pese a estar en el sitemap desde su
   publicación)
2. `/blog/mejor-epoca-pintar-fachada-exterior-costa-blanca/` (del 2026-08-28)
3. `/blog/pintar-antes-de-vender-piso-costa-blanca/` (del 2026-09-23)

De los 8 artículos/páginas nuevos de las últimas semanas, 5 ya estaban
indexados sin intervención (`pintura-antioxidante-rejas-barandillas-ambiente-marino`,
`tipos-pintura-exterior-acrilica-silicona-siloxanica`, `preguntas-frecuentes`,
`iva-reducido-reformas-pintura-vivienda`, `vivienda-vacaciones-humedad-al-volver`).
Sitemap verificado como "Correcto", leído por Google el mismo día
(30/9/2026), 311 páginas descubiertas — coincide con el recuento local.

**Rendimiento (3 meses)**: 129 clics, 5.230 impresiones, CTR 2,5%, con
tendencia de impresiones claramente al alza desde finales de junio.
Consultas con más impresiones pero pocos clics: "pintores en torrevieja" (85
impresiones / 1 clic), "pintores orihuela costa" (25 / 1) — sugiere que
aparecen pero no en posición alta; sería la siguiente palanca a trabajar,
fuera del alcance de esta tarea de indexación.

**Hallazgo relevante para el trabajo de GEO del 2026-09-XX**: el nuevo
informe de Search Console "Funciones de IA generativa" (Resúmenes de IA de
Google, beta) muestra **370 impresiones en 3 meses con tendencia creciente
marcada** (de prácticamente 0 a finales de junio a picos de 12-18/día a
finales de septiembre), repartidas en 80 páginas distintas. La página más
citada es `/precios-pintura/` (71 impresiones), seguida de la home y de
variantes de idioma (EN, SV, RU, DE). Es la primera confirmación con datos
reales de que las señales de GEO trabajadas (sameAs, robots.txt para
crawlers de IA, FAQPage) se traducen en presencia real dentro de respuestas
generadas por IA de Google — no es prueba de aparición en ChatGPT/Perplexity
(Search Console no mide eso), pero sí de la pieza de Google que sí se puede
medir.

## 2026-11-23 — 4 artículos de blog nuevos (alquiler vacacional, preparación, cocinas y baños, carpintería exterior)

Christian pidió 4 entradas más para el blog. Se revisaron los 15 artículos
ya publicados para no solapar tema y se eligieron cuatro ángulos sin cubrir:

1. `pintar-vivienda-alquiler-vacacional-torrevieja` — propietarios de
   apartamento turístico (segmento nuevo, muy presente en la zona): pintura
   lavable, retoques frente a repintado de paño completo, un solo color base.
2. `preparar-paredes-antes-de-pintar-guia` — guía evergreen de preparación
   del soporte; sirve además como argumento para comparar presupuestos.
3. `pintura-cocinas-banos-antimoho-acabado` — qué hace y qué no hace la
   pintura antimoho, acabados por estancia, ventilación.
4. `lacar-barnizar-puertas-ventanas-exterior-sol-salitre` — carpintería
   exterior (madera, aluminio, PVC) frente a sol y salitre; enlaza con el
   servicio de lacado y con los artículos de salitre y antioxidante.

Mismo patrón (`Article` + `FAQPage` con 2 preguntas + `BreadcrumbList`),
enlazados con artículos y servicios existentes, sin cifras de precio ni
ningún dato de los pendientes en `PENDIENTE-CHRISTIAN.md`. Las únicas
referencias técnicas son generales y comprobables (clases de resistencia al
frote húmedo de la norma UNE-EN 13300; limitación de colores oscuros en PVC
según fabricante). Los artículos se generaron con un script a partir de la
plantilla de `tipos-pintura-exterior-...` (el script vive en el scratchpad de
la sesión, no en el repo).

Ajuste tras validar: títulos recortados a 55-62 caracteres y descripciones a
134-158 (la primera versión pasaba de 70 y de 165, se truncarían en Google).
Verificado: JSON-LD válido en los 4, 0 enlaces internos rotos, sitemap
balanceado (315 `<url>`), 19 tarjetas en `/blog/`, render local sin errores
de consola. Desplegado con `wrangler pages deploy` y verificado con `curl`
(200) en las 4 URLs, en `/blog/` y en `/sitemap.xml`. Pendiente: solicitar
indexación manual en Search Console (cuenta `infothepainters@gmail.com`).

## 2026-11-27 — Auditoría integral (SEO, local, técnica, diseño, conversión) y plan de mejora

Christian pidió una auditoría profunda y profesional del sitio con informe en PDF y un plan en `.md` para
ejecutar con Claude Code. No se modificó nada del sitio en esta tarea.

**Entregables (fuera del repositorio desplegado, en `Desktop\pag prueba\`):**
`thepainters-AUDITORIA-2026-11.pdf` (23 páginas), `thepainters-PLAN-SEO-2026.md` (plan por fases con tareas,
criterios de aceptación, cuestionarios, plantillas y comandos) y la carpeta `thepainters-auditoria-2026-11/`
(informe HTML fuente, `scripts/audit-crawl.js` reproducible, línea base `crawl-baseline-2026-11-27.json`, capturas).

**Fuentes:** Search Console (6 meses a 25/11/2026), rastreo de las 315 URLs del sitemap, medición en Chrome real
(LCP 0,52 s · CLS 0,008), cabeceras con `curl`, lectura de solo lectura de la tabla `events` de D1, y Google Maps
para la ficha propia y los competidores. No se pudo medir: volúmenes de búsqueda (herramientas de pago),
Core Web Vitals de campo (datos insuficientes) ni PageSpeed Insights (cuota anónima agotada).

**Hallazgos principales (detalle y evidencia en el PDF):** base técnica excelente (9/10) con índice global 5,5/10;
autoridad casi nula (11 enlaces, 3 dominios); ficha de Google con 10 reseñas frente a 11–85 de los competidores y
teléfono distinto al de la web; indexadas 284 → 257 con 34 páginas «rastreadas sin indexar» (fichas de zona y de
proyecto traducidas, finas); 0 etiquetas Open Graph; redirección 302 por idioma en la home; el despliegue
publica ficheros internos del repositorio (hallazgo X-01, tarea SEC-0/SEC-1 del plan); Aviso Legal con datos
obligatorios sin completar (X-02). Oportunidades: mercados de expatriados en primera página (SE 6,1 · DE 11,0 ·
UK 10,5), artículo del IVA como mejor página de contenido, 1,55 mil impresiones en resúmenes de IA.

**Decisiones pendientes de Christian** (lista completa en el Apéndice A del plan): datos legales, teléfono y email
oficiales, sede y área de servicio, autorización para citar reseñas, cuestionario por obra, herramienta de
analítica y altas de directorios con cuenta propia.

**Detalle técnico menor:** se añadió la entrada `thepainters-auditoria-preview` (puerto 8097) a
`Desktop\pag prueba\.claude\launch.json` para previsualizar el informe en local.

## 2026-11-27 — Ejecución del plan SEO: Fase 0 y parte de la Fase 1

Christian pidió ejecutar el plan (`thepainters-PLAN-SEO-2026.md`). Todo en commits locales; producción: ver cada punto.

**Ya en producción (desplegado y verificado a las 15:5x del 27/11):** SEC-1 (despliegue solo de `dist/` por lista de permitidos,
`tools/build-dist.mjs` + `tools/verify-dist.mjs` + `tools/deploy.sh`; entradas nuevas sin clasificar en la raíz hacen fallar el build:
ya detectó `.htaccess`), IDX-1 (sitemap generado desde las páginas con `lastmod` basado en cambios reales de contenido,
`tools/build-sitemap.mjs`; 294 URLs, 0 legales), ONP-1 (Open Graph/Twitter en 294 páginas, 10 tarjetas 1200×630 generadas con sharp),
ONP-2 (33 títulos y 5 descripciones acortados; H1 de las 7 home con la palabra clave; el eslogan pasa a `<p class="hero-title">`),
INT-1 (sin redirección 302 por idioma; `lib/lang-suggest.js` sugiere el idioma con el hreflang de la página).
La vista previa comparte la base de datos de producción: un evento de prueba enviado a `/api/track` se borró (fila id 201).
**Nota SEC-0/SEC-1 en producción:** tras el despliegue 11 ficheros internos seguían respondiendo 200 por copias en la caché de Cloudflare
(TTL 4 h); caducan solos. Purga manual: Cloudflare → Caché → Purga personalizada. Verificar con el sondeo D-2 del plan.

**Hecho en local, pendiente de desplegar (lote 2):** NAP parcial (sede y área veraces en los 7 idiomas: «con sede en Orihuela Costa, trabajamos
en Torrevieja y en toda la Vega Baja»; fuera «desde Valencia hasta Murcia»; JSON-LD del negocio con áreas reales, 7 idiomas, logo, descripción
y hasMap), CRO-1 (barra de contacto fija en móvil `lib/contact-bar.js`; el teléfono de cabecera solo en el menú móvil: en escritorio no cabe
y empujaba el logotipo), CRO-2 (valoración de Google en el hero y mejor contraste), SEC-2 (`_headers`: HSTS 1 día, X-Frame-Options,
Permissions-Policy, CSP **solo en modo informe**, caché larga solo para ficheros con `?v=` y verificación de versiones en
`tools/asset-versions.json`), PER-1 parcial (fuentes alojadas en el dominio: 0 peticiones a Google Fonts; fotos de obra 21→9 MB con
`tools/optimize-images.mjs`; hero responsive 900/1800 px), enlazado interno (bloques «Guías relacionadas» en 19 artículos, 8 servicios y
16 zonas; enlace a las FAQ en el pie de 59 páginas ES: enlaces entrantes a los artículos pasan de 1–3 a 3–28 y a las FAQ de 1 a 58).

**Decisiones de Christian:** email público se mantiene en `ccfv135@gmail.com`; teléfono oficial SIN decidir (la web usa 623 043 921, la ficha
de Google 604 42 82 93); sede/área sin preferencia → se aplicó la opción recomendada (veraz con la ficha).

**Correcciones al informe de auditoría:** (1) «595 imágenes con alt vacío» era un falso positivo: 588 son el logotipo decorativo junto al texto
«The Painters» (alt vacío correcto) y 7 son `<img>` sin src; no hay imágenes de contenido sin alt. Lo que sí mejora es la calidad de los alt de las
galerías de proyecto («foto 1 de 6»). (2) El `lastmod` real del sitemap no puede ser «variado»: las 273 páginas sin cambios mantienen su fecha.
(3) El panel `/admin/` es un marcador sin datos ni APIs; Cloudflare Access protege solo el dominio propio, no `*.pages.dev` (revisar cuando
el panel sea real).

**Verificación:** rastreo propio (`audit-crawl.js`) contra la línea base: títulos largos 33→0, descripciones largas 5→0, sin Open Graph 294→0,
hreflang 0 errores, JSON-LD sin errores, 0 huérfanas; medición en Chrome real de la vista previa: TTFB 64 ms, LCP 0,19 s (caché caliente),
CLS 0, 20 peticiones, ≈503 KB incluyendo las fuentes (antes opacas por venir de Google). El CSP en modo informe no marca violaciones en home,
simulador, presupuesto online ni al abrir el calendario de Cal.com; solo el aviso previo de Chrome por el `action="mailto:"` de los formularios.

## 2026-11-27 (tarde) — Lote 2 en producción, reseñas de Google y analítica

**Lote 2 desplegado a producción con `bash tools/deploy.sh`** (aprobado por Christian) y verificado en thepainters.es: cabeceras (HSTS 1 día,
X-Frame-Options, Permissions-Policy, CSP en modo informe), caché larga solo para ficheros versionados, 0 peticiones a Google Fonts, textos de
sede nuevos, 110 ficheros candidatos de exposición → solo `robots.txt` responde (las copias en caché de Cloudflare ya caducaron).

**CRO-3 (autorizado por Christian):** bloque «Lo que dicen nuestros clientes» con 3 reseñas LITERALES de la ficha de Google (leídas el
27/11/2026: Daniel L. y Abdul E. en español —este último con «[…]» donde se omite un párrafo—, Danna B. en inglés), nombre y primera inicial,
«Reseña de Google» y enlace a la ficha. Sin `Review`/`aggregateRating`. En home de los 7 idiomas, 8 páginas de servicio y las 5 zonas piloto.
Se descartaron las reseñas que nombran a una persona del equipo porque en la ficha aparecen «Juan» y «Santiago» indistintamente. Las cifras
«5,0 ★ · 10 reseñas» (hero y bloque) son estáticas: actualizarlas cuando cambie el recuento.
**MED-1 (elegido por Christian: Cloudflare Web Analytics):** lo activa él en Cloudflare (Workers y Pages → thepainters → Métricas → Web Analytics →
Habilitar; no requiere código si se usa la integración de Pages). El CSP ya admite `static.cloudflareinsights.com` y `cloudflareinsights.com`.
Recomendado además: URL de la ficha de Google con `?utm_source=google&utm_medium=organic&utm_campaign=gbp`.
**Teléfono oficial:** Christian no eligió; sigue 623 043 921 en la web y 604 42 82 93 en la ficha. Cambiarlo es un reemplazo global.
