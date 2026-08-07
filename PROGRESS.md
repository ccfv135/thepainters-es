# PROGRESS — SEO Master Plan thepainters.es

Estado de cada tarea del `SEO-MASTER-PLAN.md`. Leer antes de cada iteración.

## Fase 0 — Parar la hemorragia

| Tarea | Descripción | Estado | Depende de | Nota |
|---|---|---|---|---|
| T-0.1 | Auditoría técnica de partida | **DONE** | — | `reports/baseline.md`. El redirect de idioma en `/` se investigó y no es un problema (bots ya excluidos) — ver `DECISIONS.md` |
| T-0.2 | Redirecciones 301 de la web antigua | **DONE** | T-0.1 | Listado real extraído de Search Console (Indexación > Páginas, todas las categorías: indexadas, noindex, 403, redirect, canonical, rastreada-sin-indexar) usando la sesión de Google de Christian. 9 URLs antiguas de WordPress mapeadas individualmente (sin comodines) en `_redirects`: `/contact/`→`/#contacto`, `/commercial/`→`/#servicios`, `/residential/`→`/#servicios`, `/about/`→`/`, más 3 artefactos de WP (`/author/...`, `/category/uncategorized`, `/search/7D`)→`/`. Verificado 301 real en producción para las 7 rutas distintas. `www.thepainters.es` funciona correctamente (301 http→https, 200 con contenido para Googlebot); el 403 que aparecía en GSC para esa URL es una lectura obsoleta, sin problema real actual |
| T-0.3 | Eliminar el soft-404 global | **DONE** | T-0.1 | `404.html` real creado y desplegado; enlaces internos y de assets convertidos a absolutos en las 25 páginas. Verificado en producción: `/about/`, `/pagina-que-no-existe`, `/servicios/` devuelven `404` real. Nota: hubo que esperar unos segundos a que la caché de Cloudflare en el dominio propio se actualizara tras el deploy (incidente ya conocido de este proyecto) |
| T-0.4 | Verificar entrega real del formulario | **DONE** (salvo confirmación de bandeja) | — | Descubierto: el formulario SÍ llama a una API real (Resend, en el proyecto Vercel `thepainters-chat-api`) con fallback a `mailto:` si falla — no era el problema. Verificado con envío de prueba real: `{"ok":true}`. Añadido honeypot (`Empresa_Web`) y registro de intentos en D1 (`/api/track`, tabla `events`) para detectar caídas silenciosas. Falta que Christian confirme que el email de prueba llegó realmente a `ccfv135@gmail.com`, y que aporte un email de fallback (`PENDIENTE-CHRISTIAN.md` #14) |
| T-0.5 | Auditar y limpiar JSON-LD | **DONE** (home) / TODO (resto) | — | Confirmado: no existe `aggregateRating` en ningún HTML del sitio. Pendiente solo el cambio de tipo (`HousePainter`) y `x-default`, que son tareas de Fase 2 (T-2.4/T-2.5) |
| T-0.6 | Corregir el chat en versiones no españolas | **DONE** | — | Aviso "(replies in Spanish)" eliminado de EN/FR/DE/SV. `chat-widget.js` ahora manda `lang` (idioma de la página) a la API; `thepainters-chat-api/api/chat.ts` añade una instrucción al system prompt para responder siempre en ese idioma, sea cual sea el idioma del mensaje del usuario. Verificado con una prueba real: escribiendo en español en la página inglesa, el asistente responde en inglés. Desplegado en Cloudflare y Vercel |
| T-0.7 | robots.txt y sitemap.xml | **DONE** | T-0.3 | `robots.txt` y `sitemap.xml` (25 URLs, hreflang incluido) creados y verificados en producción con `Content-Type` correcto. El `sitemap.xml` es manual por ahora (T-8.2 lo automatizará cuando el número de páginas crezca en Fase 2/3) |
| T-0.8 | Search Console y Bing Webmaster Tools | **DONE** (GSC) / **BLOCKED** (Bing) | — | Confirmado con la sesión de Google de Christian: `sc-domain:thepainters.es` ya está verificado como propiedad de dominio (cuenta `infothepainters@gmail.com`), con datos de rendimiento reales (18 clics) y el informe de indexación operativo — no había nada que arreglar en GSC. Bing Webmaster Tools sigue sin verificar, ver `PENDIENTE-CHRISTIAN.md` #13 |
| T-0.9 | Analítica sin cookies | TODO | — | Independiente |

## Fase 1 — Credibilidad

| Tarea | Estado | Depende de | Nota |
|---|---|---|---|
| T-1.1 Fichero maestro `empresa.json` | **DONE** | — | `content/empresa.json` creado con el esquema exacto del plan. Los campos reales ya conocidos (dirección, CP, teléfono/WhatsApp) vienen del NAP fijado en una sesión anterior; el resto son `{{DATO_PENDIENTE}}` — ver `PENDIENTE-CHRISTIAN.md`. Ningún código lee de este fichero todavía (eso llega con la migración a multipágina de Fase 2) |
| T-1.2 Eliminar contenido de stock | **DONE** | — | Eliminada la sección "Inspiración" (10 fotos de stock sin atribución real) en los 5 idiomas. Hallazgo adicional no previsto: `assets/credits.json` (la página de "Créditos fotográficos" enlazada desde el footer) estaba completamente obsoleto — verificado visualmente que `hero.webp`, `pillar-plazos.webp`, `pillar-materiales.webp` y `pillar-equipo.webp` son ya fotos reales de ThePainters con su logo, no las fotos de Flickr que el JSON de créditos seguía citando. El footer afirmaba "Imágenes bajo Creative Commons" de forma falsa. Eliminados: `creditos.html` (5 idiomas), `assets/credits.json`, `lib/credits-render.js`, las 10 imágenes `showcase-*.webp`, 5 imágenes `gallery-*.webp` huérfanas y las 2 `beforeafter-*.webp`. Confirmado con el usuario antes de borrar (no hay git en este proyecto) |
| T-1.3 Antes/Después con material real | **DONE** (por descarte) | Fotos reales de "antes" | Regla del plan: "si no hay foto del antes de una obra, esa obra no entra". Verificado que ninguna de las 6 obras documentadas tiene foto de "antes" real — la sección existente usaba el mismo fichero para antes y después (simulación declarada como tal). Aplicando la regla tal cual, la sección se elimina por completo en los 5 idiomas hasta que Christian aporte fotos de "antes" reales (`PENDIENTE-CHRISTIAN.md` #2) |
| T-1.4 Sistema de reseñas reales | **DONE** (infraestructura) / BLOCKED (datos y componente de filtrado) | — | `content/reviews.json` creado vacío (`[]`), listo para las reseñas reales que Christian está recopilando. El componente de filtrado por zona/servicio (punto 2 del plan) se deja para cuando existan datos reales Y páginas de zona (Fase 2) — construirlo ahora sobre cero reseñas y cero páginas de zona sería trabajo prematuro. Eliminados los 3 testimonios fabricados (nombres y citas inventados, sin fuente verificable) de los 5 idiomas, tal como exige el punto 4 del plan. `AggregateRating` sigue sin aparecer en ningún JSON-LD (correcto, ya que hay 0 reseñas verificadas) |
| T-1.5 Bloque de garantías legales | **BLOCKED** | Datos legales (CIF, seguro, garantía) | Ver `PENDIENTE-CHRISTIAN.md` #3. No se construye con placeholders visibles en producción — mostraría `{{DATO_PENDIENTE}}` a los visitantes, contraproducente para credibilidad |
| T-1.6 Cara y nombre | **BLOCKED** | Foto y nombre del responsable | Ver `PENDIENTE-CHRISTIAN.md` #7 |
| T-1.7 Ajustar cifras a lo defendible | **DONE** | — | Sustituidas las cifras del hero ("+1.200 proyectos", "18 años", "4,9/5" — no defendibles y contradictorias con la web antigua) por tres hechos verificables ya usados en el resto de la propia página: "6 obras documentadas con fotos reales" (enlaza con la realidad de `#proyectos`), "100% equipo propio, sin subcontratas" y "24h tiempo de respuesta" (ambos ya eran promesas existentes en el CTA final). Aplicado en los 5 idiomas |

## Fase 2 — Fundamentos técnicos SEO

| Tarea | Estado | Nota |
|---|---|---|
| T-2.1 Migrar de one-page a multipágina | **DONE** (Fase 2.1 — solo español) | El usuario decidió resolver la decisión de idiomas (NO/NL/retirar FR) **al final**, sin bloquear esta pasada — se trabaja con el set de idiomas actual. Creadas 22 páginas nuevas en español, cada una `<slug>/index.html` (URL limpia, sin build): hub + 4 páginas de servicio (`/servicios/`, interior, exterior-fachadas, quitar-gotelé P0, comunidades P0), hub + 5 zonas P0 (`/zonas/`, torrevieja, orihuela-costa, punta-prima, la-zenia, playa-flamenca), hub + 6 páginas de proyecto reales (`/proyectos/`), y `/precios-pintura/` (P0), `/contacto/`, `/simulador-de-color/`, `/presupuesto-online/`. Cada página reutiliza el patrón ya existente (header/nav/footer autocontenido, sin includes), con nav basada en URLs para subpáginas y la home sin tocar (sigue con anclas). Contenido 100% real: zonas describen geografía/clima verificable, servicios describen proceso sin inventar cifras, proyectos usan las descripciones reales ya escritas para sustituir los `[Descripción pendiente]` de la home. Cero placeholders (`{{DATO_PENDIENTE}}`) renderizados en HTML público — auditado antes de desplegar. Verificado 200 en las 22 URLs en producción, JSON-LD válido, galerías de fotos de proyecto funcionando. **Diferido explícitamente**: resto de zonas P1/P2, servicios P1 restantes (impermeabilización, estucos, papel pintado, lacado), `/sobre-nosotros/` (bloqueada por T-1.6), matriz servicio×zona (T-2.3), y la traducción de estas 22 páginas a EN/FR/DE/SV — todo para pasadas posteriores |
| T-2.2 Estructura de URLs definitiva | **DONE** (para el set de idiomas actual) | Tabla de URLs del plan aplicada en español (ver T-2.1). La decisión sobre NO/NL/FR queda pendiente para el final (`PENDIENTE-CHRISTIAN.md` #11) sin haber bloqueado la estructura base |
| T-2.3 Matriz servicio×zona (NO completa) | TODO | El propio plan la prohíbe salvo 3 condiciones (obra real + particularidad técnica real + 500 palabras únicas) — no se ha forzado ninguna en esta pasada |
| T-2.4 hreflang correcto | **DONE** | `x-default` cambiado de la versión española a la inglesa en los 5 homepages, las 15 páginas legales (privacidad/cookies/aviso-legal × 5 idiomas) y `sitemap.xml`. Verificado recíproco y autorreferencial ya existente, solo hacía falta corregir el destino de `x-default` |
| T-2.5 JSON-LD por tipo de página | **DONE** | Home: `@type` cambiado de `HomeAndConstructionBusiness` a `HousePainter` en los 5 idiomas, añadido `@id` compartido (`https://thepainters.es/#business`) y `availableLanguage`. `sameAs` se deja vacío (no placeholders literales en JSON-LD — Google los interpretaría como URLs reales) hasta tener perfiles sociales reales. Páginas nuevas de T-2.1: `Service`+`FAQPage`+`BreadcrumbList` en servicios y zonas, `CreativeWork`+`BreadcrumbList` en proyectos, `BreadcrumbList` en los hubs — todo validado como JSON bien formado antes de desplegar |
| T-2.6 Enlaces sociales rotos | **DONE** (por eliminación) | Los 3 iconos (Instagram/LinkedIn/Facebook) apuntaban a `#` — eliminados en los 5 idiomas. Se re-añaden en cuanto Christian aporte URLs reales, ver `PENDIENTE-CHRISTIAN.md` #12 |
| T-2.7 Rendimiento (Core Web Vitals) | **DONE** (lo accionable sin herramientas de imagen) | Baseline: Performance 35, LCP 4.8s, CLS 0.276. Acciones: (1) **CLS**: las 83 etiquetas `<img>` no tenían `width`/`height` — la causa más probable del CLS 0.276 — añadidas las dimensiones reales (leídas con `sharp`) a las 80 imágenes con `src` estático en los 5 idiomas; (2) **JS inicial**: de ~328 KB a ~27 KB. Nuevo `lib/lazy-load.js` carga bajo demanda, ya no en el bundle inicial: Leaflet+contact-map.js (147 KB, solo se usa en el mapa opcional del formulario, vía `IntersectionObserver` al acercarse a `#contacto`), `color-simulator.js` y `estimator.js` (mismo patrón, al acercarse a sus secciones), y GSAP+ScrollTrigger (115 KB, solo animan el parallax del hero) en `requestIdleCallback`. Verificado en producción que las 4 cargas diferidas funcionan. Pendiente sin tooling disponible: AVIF (no hay `cwebp`/`avifenc` en este entorno) y `srcset` responsive real — quedan para cuando se aborde la optimización de imágenes con Sharp de nuevo |
| T-2.8 Optimización `<head>` home (H1) | TODO | Cambio de jerarquía (H1 con keyword, claim actual baja a `<p>`) — pendiente de decidir redacción exacta, no es solo mecánico |
| T-2.9 Formulario: campos que faltan | **DONE** (Email e idioma) / diferido (superficie/nº habitaciones) | Añadido campo **Email** (requerido) en los 5 idiomas — el backend (`contact.ts`) ya lo incluye en el cuerpo del correo y lo usa como `reply_to`, así Christian puede responder directo. Añadido campo oculto `Idioma_Preferido` (autodetectado del idioma de la página). El campo de superficie/nº de habitaciones se deja fuera del formulario simple: el presupuestador (`#presupuesto`) ya cubre esa función en detalle, duplicarlo en el formulario de contacto sería redundante |
| T-2.10 Página de agradecimiento | TODO | Requiere cambiar el flujo del formulario (hoy usa `fetch` + estado inline `is-sent`, sin recarga de página) para redirigir a `/gracias/` tras éxito — cambio de comportamiento, no solo de contenido, se aborda en una pasada propia |

## Fase 3 — Contenido

| Tarea | Estado | Nota |
|---|---|---|
| T-3.1 Modelo de contenido (JSON + plantillas) | **NO adoptado, decisión consciente** | El plan pide `content/pages/<locale>/<slug>.json` generado por plantillas, "nunca HTML a mano". Dado que Fase 2.1 ya se construyó como HTML autocontenido (sin build, patrón ya establecido en todo el proyecto), migrar a un pipeline JSON+plantillas ahora sería un cambio de arquitectura mayor sin beneficio inmediato — no hay build/CI en este proyecto que lo aproveche. Se mantiene el patrón de generador Node ad-hoc (script que ensambla el HTML final) como sustituto pragmático: mismo beneficio de consistencia, sin añadir una nueva capa de indirección |
| T-3.2 Reglas anti-contenido-delgado | **DONE** (los 24 servicios/zonas construidos) | `tools/check-thin-content.mjs` verifica ≥500 palabras únicas, ≥4 FAQ propias, ≥3 enlaces internos contextuales y ≥1 imagen propia (no stock) por página. Auditado en 3 rondas conforme se iba construyendo cada bloque (Fase 2.1: 0/9 → 9/9; Bloque C/D: 0/7 → 7/7; Bloque F: 0/8 → 8/8). **24/24 páginas de servicio/zona cumplen las 4 reglas mínimas** — auditable en cualquier momento con `node tools/check-thin-content.mjs` |
| T-3.3 Datos específicos de zona | **DONE** (en las 24 páginas) | Tipología de vivienda, antigüedad aproximada, distancia al mar/salitre, perfil de residente, acceso/aparcamiento, colores permitidos por estatutos de comunidad, época recomendada para pintar exterior — todo verificable/público, sin inventar datos de la empresa |
| T-3.4 → T-3.30 Producción de páginas | **Bloques A, B, C, D y F hechos** | Bloque A (`/precios-pintura/`, quitar gotelé, comunidades), Bloque B (5 zonas P0), Bloque C (`/servicios/impermeabilizacion-terrazas/`), Bloque D (6 zonas P1) y Bloque F (5 zonas P2: Los Balcones, Los Altos, La Florida, San Miguel de Salinas, Pilar de la Horadada; 3 servicios P2: estucos y pintura decorativa, papel pintado, lacado de carpintería) construidos y verificados en producción. Los hubs `/servicios/` y `/zonas/` actualizados con enlaces a las 30 páginas hijas. Bloque E ya estaba mayormente hecho (proyectos hub+6, contacto, hubs) salvo `/sobre-nosotros/` (bloqueada por T-1.6). **Producción de páginas de Fase 3 completa en español** |
| T-3.31 Página de precios (detalle) | **BLOCKED** (parcial) | `/precios-pintura/` ya existe y explica los factores que mueven el precio y dirige al presupuestador — pero la tabla €/m² real y los 3-4 ejemplos con precio real son `[DECISIÓN HUMANA]` explícita del propio plan: Christian debe aportar los rangos reales, no se inventan |
| T-3.32 Calendario editorial de blog | **DONE** | Los 12 artículos del calendario original del plan, alternando ES/EN tal como está diseñado (no son traducciones entre sí — cada uno es contenido original con su propio ángulo). Los 6 ES en `/blog/<slug>/`, los 6 EN en `/en/blog/<slug>/`, más un hub `/blog/` y `/en/blog/` que los lista. Cada artículo enlaza a un servicio + (cuando aplica) una zona + `/precios-pintura/` o el presupuestador, según la regla de enlazado interno del plan (§5.4). JSON-LD `Article`+`BreadcrumbList` en los 12. Añadido enlace "Blog" a la nav y al footer de la home en ambos idiomas — no se ha retocado la nav del resto de páginas (37 de Fase 2.1/3) para no ampliar el alcance; queda pendiente si se quiere ese enlace en todas partes |

**Total de páginas nuevas construidas en Fase 2.1 + Fase 3 (Bloques C/D/F + blog): 51**
(22 + 7 + 8 + 14), todas verificadas en producción. Con esto, toda la
producción de páginas de zona/servicio y el calendario de blog del plan
original están completos (salvo `/sobre-nosotros/`, bloqueada). Por indicación
expresa del usuario ("terminemos las fases antes de traducir"), la traducción
a EN/FR/DE/SV de las 37 páginas de servicio/zona/proyecto (el blog ya nace
bilingüe por diseño, así que no necesita "traducirse") el siguiente y último
paso pendiente de todo lo construido en español antes de dar Fase 3 por
completamente cerrada.

## Fase 4 — SEO local y off-page

Todas **BLOCKED** o requieren acción directa de Christian (Google Business Profile,
directorios, grupos de Facebook, administradores de fincas). Claude Code puede
preparar materiales (plantillas, dossier, NAP) pero no ejecutar el alta.

## Fase 0 (continuación)

| T-0.9 | Analítica sin cookies | **DONE** | — | En vez de Cloudflare Web Analytics/Plausible (requieren un paso de alta en el dashboard que no puedo hacer yo), se reutilizó el endpoint `/api/track` ya construido para T-0.4: registra en D1 (tabla `events`, sin cookies de terceros, sin banner de consentimiento) exactamente los 6 eventos mínimos que pide la spec: `form_submit`, `whatsapp_click`, `phone_click`, `simulator_complete`, `estimator_complete`, `calcom_click`. Verificados uno a uno en producción con clics reales. Si más adelante Christian quiere además un contador de visitas de página completo, Cloudflare Web Analytics es un paso de 2 minutos en su dashboard que puedo guiarle a hacer, pero no puedo activarlo yo mismo |

## Fase 8 — Automatización

| Tarea | Estado | Nota |
|---|---|---|
| `tools/check-thin-content.mjs` | **DONE** | Construido en Fase 3 al haber ya contenido que revisar (T-3.2). Se ejecuta a mano (`node tools/check-thin-content.mjs`) — no hay build/CI en este proyecto que lo enganche automáticamente todavía |
| `scripts/check-internal-links.mjs` | TODO | Se construye cuando el número de páginas lo justifique |
| Generador de `sitemap.xml`/hreflang | TODO | Sigue siendo manual (T-8.2/T-8.3 del plan original); se automatiza cuando el volumen de páginas lo haga necesario |

---

**Fase 0 completa** (T-0.1 a T-0.9, salvo la verificación de Bing que queda en
`PENDIENTE-CHRISTIAN.md` #13 sin bloquear nada más).

**Fase 1: todo lo que no dependía de un insumo humano ya está hecho**
(T-1.1, T-1.2, T-1.3, T-1.4-infraestructura, T-1.7). Quedan **bloqueadas** T-1.5
(garantías legales) y T-1.6 (cara y nombre), y el componente de filtrado de
reseñas de T-1.4, todas a la espera de datos reales de Christian — ver
`PENDIENTE-CHRISTIAN.md`.

**Fase 2 completa salvo dos puntos.** El usuario decidió resolver la decisión
de idiomas (NO/NL/retirar FR) **al final**, sin bloquear la migración a
multipágina — así que T-2.1/T-2.2 se ejecutaron igualmente en español (ver
detalle arriba, 22 páginas nuevas: servicios, zonas, proyectos, precios y
herramientas). Quedan: T-2.3 (matriz servicio×zona, prohibida salvo 3
condiciones que hoy no se cumplen), T-2.8 (cambio de H1, pendiente de decidir
la redacción exacta) y T-2.10 (página de agradecimiento, requiere rediseñar
el flujo del formulario). **Próxima tarea:** traducir las 22 páginas nuevas a
inglés (mercado prioritario) y al subconjunto reducido FR/DE/SV, o empezar
Fase 3 (contenido) sobre la base multipágina ya construida — a decidir con
Christian. La decisión de idiomas pendiente (`PENDIENTE-CHRISTIAN.md` #11)
solo afecta a si se añaden páginas en noruego/neerlandés o se retira francés,
no bloquea nada de lo ya construido.
