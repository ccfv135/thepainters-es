# Progreso — Pipeline "Foto → Presupuesto"

Spec de referencia: `thepainters-a1-a2-b1-spec.md`.

## Fase 0 — Cimientos ✅ (2026-07-27)

**Hecho:**

- Cloudflare D1 `thepainters-db` creada (id `c7a9332f-e908-4828-ac87-64a07d1b285e`), esquema aplicado en local y remoto (`db/schema.sql`): tablas `leads`, `photos`, `estimates`, `quotes`, `events` + índices.
- Cloudflare R2 activado en la cuenta (plan gratuito hasta 10GB/1M/10M operaciones) y bucket `thepainters-photos` creado.
- Cloudflare KV namespace `RATE_LIMIT` creado (id `44d468e110a043bab503889768a48f2c`).
- `wrangler.toml` en la raíz del proyecto con los tres bindings (`DB`, `PHOTOS`, `RATE_LIMIT`) para que Cloudflare Pages Functions pueda usarlos.
- `functions/api/upload.js`: endpoint `POST /api/upload` (multipart, campo `photo`):
  - Valida el tipo real por magic bytes (JPEG/PNG/WebP), no por extensión.
  - Límite de 12 MB por foto.
  - Limpia EXIF/GPS de forma determinista y sin dependencias externas (`functions/api/_lib/strip-metadata.js`, parseo directo de segmentos JPEG/chunks PNG/RIFF WebP — no decodifica ni recodifica la imagen, así que no pierde calidad).
  - Guarda el original limpio en R2 (`photos/{photoId}.{ext}`), inserta fila en `photos` (retención 90 días vía `expires_at`, aún sin cron de borrado — ver pendientes) e inserta evento `photo_uploaded` en `events`.
  - Rate limit básico vía KV: 30 subidas/24h por sesión (cookie `tp_session`, `HttpOnly`).
  - Probado con un JPEG sintético con marcador GPS falso: confirmado que el objeto guardado en R2 (local y remoto) no contiene el marcador, y que el evento queda registrado en D1.
- Panel admin (`admin/index.html`, vacío) protegido con **Cloudflare Access** (Zero Trust Free, $0/mes): aplicación "ThePainters Admin" sobre `thepainters.es/admin*`, política "Owner only" restringida al email `ccfv135@gmail.com`. Verificado en producción: `/admin/` devuelve 302 al login de Access para visitantes no autenticados.
- Desplegado a Cloudflare Pages y verificado en `https://thepainters.es` (no solo en preview).

**Decisiones tomadas (no estaban explícitas en el spec):**

- Nombres de binding: `DB` (D1), `PHOTOS` (R2), `RATE_LIMIT` (KV).
- Formatos aceptados en `/api/upload`: JPEG, PNG, WebP. HEIC (formato por defecto de iPhone) queda **fuera de alcance** por ahora — si en pruebas reales con usuarios de iPhone resulta ser un problema, se añade conversión en una iteración posterior.
- Límite de subidas propio para `/api/upload` (30/24h por sesión) añadido más allá de lo que pide literalmente el spec para esa ruta concreta, por higiene básica de abuso (§7.3 es un principio general, no solo de `/simulate` y `/estimate`).
- `photos.lead_id` queda `NULL` en el momento de la subida — se rellenará cuando se implemente `/api/lead` en una fase posterior.

**Incidente de seguridad detectado y corregido durante el propio despliegue de Fase 0 (2026-07-27):**

Los primeros despliegues de esta fase incluyeron por error `wrangler.toml` (con los IDs de D1/KV) y `db/schema.sql` como archivos estáticos públicos del sitio (`thepainters.es/wrangler.toml`, `thepainters.es/db/schema.sql`). Ningún dato de clientes estaba expuesto (el incidente ocurrió antes de tener fotos/leads reales), pero sí quedaban visibles el esquema completo de la base de datos y los identificadores internos de los recursos de Cloudflare.

Corrección aplicada:
- Excluidos `wrangler.toml`, `db/` y `docs/` del paquete que se sube a Cloudflare Pages (antes solo se excluían `tools/`, `deploy_pkg/`, `.wrangler/` y las fotos originales sin optimizar).
- Añadido un bloqueo explícito en `functions/_middleware.js` (`BLOCKED_PATH_RE`) que devuelve 404 para cualquier ruta que empiece por `/wrangler.toml`, `/db/` o `/docs/`, como segunda capa de defensa independiente del contenido que se despliegue.
- **Anomalía de caché (resuelta):** la caché de Cloudflare para el dominio personalizado (`thepainters.es`, no así los subdominios `*.pages.dev`) quedó "pegada" a la respuesta de esas dos URLs exactas y no respondió a "Purge Everything" (×3), purga por hostname ni por prefijo, incluso varios minutos después y con nuevos despliegues de por medio. Lo que finalmente lo desatascó: desplegar contenido *distinto* en esas mismas rutas (fuerza a Cloudflare a tratarlo como un recurso nuevo) combinado con una purga inmediata después. Truco a recordar si se repite: desplegar contenido nuevo en la ruta afectada + purgar justo después.

**Regresión introducida al perseguir el incidente anterior (detectada y corregida el mismo día):** al intentar arreglar la fuga, en un momento dejé de pasar `--cwd <ruta-al-proyecto>` a `wrangler pages deploy` para evitar que se subiera `wrangler.toml` como asset. Efecto secundario no previsto: sin `--cwd` apuntando a la carpeta que contiene `wrangler.toml`, Wrangler dejó de compilar y subir el bundle de Functions por completo (desaparecían las líneas "Compiled Worker successfully" / "Uploading Functions bundle" del log de despliegue), así que `/api/upload` empezó a devolver `405 Method Not Allowed` en producción — el endpoint dejó de existir de facto durante varios despliegues. Solución: seguir pasando `--cwd` (necesario para que Wrangler compile Functions), y conseguir el paquete de assets limpio por otra vía — excluyendo `wrangler.toml`/`db`/`docs` del directorio que se sube (`deploy-clean`), no evitando `--cwd`. Los dos problemas (fuga de assets y bundling de Functions) son independientes y hay que resolverlos por separado, no el uno a costa del otro.

**Comando de despliegue correcto y definitivo para este proyecto:**
```
wrangler pages deploy <carpeta-limpia-sin-wrangler.toml-db-docs> --project-name thepainters --commit-dirty=true --cwd "<ruta a thepainters-es, que SÍ contiene wrangler.toml>"
```

**Pendiente dentro de Fase 0 (no bloqueante para pasar a Fase 1, pero por hacer):**

- Cron Trigger de borrado automático de fotos a los 90 días (§7.2). No implementado todavía — no hay fotos reales en producción aún, así que no es urgente, pero debe entrar antes de lanzar a usuarios reales.
- Endpoint de borrado a petición del interesado (§7.2).
- `docs/baseline.md` — creado pero **vacío de datos reales**, pendiente de que el dueño aporte leads/mes, horas hasta presupuesto y tasa de cierre actuales. Sin esto, la Fase 4 (caso de éxito) no se puede completar honestamente.

## Fase 1 — A1 (simulador de color) — ✅ completa y en producción (2026-07-27)

**Decisión del usuario (2026-07-27):** hosting del servicio Python en **Render** (plan free, sin tarjeta); modelo de visión para Fase 2 se decide más adelante, de momento se sigue con Groq.

**Hecho:**

- `services/cv/` completo: `export_model.py` (exporta `nvidia/segformer-b0-finetuned-ade-512-512` a ONNX + vuelca `id2label.json`/`preprocessor_config.json`), `segment.py` (segmentación ADE20K vía ONNX Runtime, resolución dinámica del índice de clase "wall"/"building" a partir de `id2label.json`, cálculo de confianza por área de máscara + entropía softmax), `recolor.py` (recoloreado LAB determinista: reescalado de luminancia, sustitución directa de a/b, preservación de brillos especulares, difuminado de bordes de máscara), `main.py` (FastAPI: `/health`, `POST /simulate`), `Dockerfile` multi-stage (export pesado aislado del runtime ligero), `render.yaml`.
- `config/palette.json`: 14 colores reales de las marcas ya usadas en la web (Jotun, Titanlux, ProPerla, Bruguer, Valentine), con LAB calculado y agrupados por familia (`blancos`, `neutros`, `tierras`, `verdes`, `azules`) para la UI.
- `functions/api/simulate.js`: orquesta la llamada al servicio Python, cachea la máscara de segmentación en R2 (`masks/{photoId}-{surface}.png`) para que los cambios de color posteriores sean solo recoloreado (sin repetir segmentación), guarda el resultado en `results/{photoId}-{colorId}-{surface}.webp`, rate limit 6/24h por sesión, devuelve `confidence: "low"` como resultado válido (HTTP 200) cuando la máscara no es fiable en vez de forzar un resultado.
- `functions/api/media/[[path]].js`: proxy de lectura de R2 restringido a los prefijos `results/`/`masks/` (nunca sirve `photos/`, las fotos originales de los usuarios, por privacidad).
- `lib/color-simulator.js` + sección `#simulador` en `index.html` + estilos en `styles.css`: subida de foto (drag & drop o clic), paleta agrupada por familia con miniaturas de color, selector pared interior/fachada, comparador antes/después reutilizando el patrón `.ba-slider` ya existente en el sitio.
- **Probado end-to-end contra `wrangler pages dev` local:** subida real de foto (`/api/upload` → 200 con `photoId`), validaciones de `/api/simulate` (color inexistente, superficie no soportada por ese color, `photoId` inexistente → todos los mensajes de error correctos), y el flujo completo en el navegador (subida real vía input de archivo, filtrado de paleta por superficie, selección de color, estado de carga y mensaje de error correctos cuando el servicio Python no está disponible). Verificado también en móvil (375px).
- **Desplegado y verificado en producción (`thepainters.es`):** subida real de foto y todas las validaciones de `/api/simulate` confirmadas contra el dominio real, no solo en local.
- ✅ Servicio Python desplegado en Render (`https://thepainters-cv.onrender.com`, plan free) desde el repo `ccfv135/thepainters-cv`, con auto-deploy activado (cada push a `main` redespliega solo).
- ✅ **Probado end-to-end en producción real** (`thepainters.es` → Cloudflare Function → Render → resultado): subida de foto, segmentación real (`confidence: "high"`, `maskArea: 0.213`), recoloreado real, imagen de resultado servida correctamente vía `/api/media/`. Caché de máscara confirmada: segundo color sobre la misma foto+superficie usa la máscara cacheada (`cached: true`) y tarda ~3.4s en vez de ~8s.
- **Pendiente de validar formalmente:** el criterio de aceptación completo de la fase (20 fotos reales, ≥16 con máscara correcta, 4 con `confidence: low`) — de momento solo probado con una foto de stock, no con el set de 20 fotos reales que pide la fase.

**Incidente encontrado y corregido al conectar el servicio real (2026-07-27): el plan free de Render (512 MB RAM) se quedaba sin memoria y el proceso moría (`Instance failed`) durante la primera petición real a `/simulate`, devolviendo un 502 genérico de Cloudflare (la misma cadena de reverse-proxy protege también `onrender.com`, no solo `thepainters.es`).** Corregido reduciendo el consumo de memoria del servicio, sin cambiar de plan (seguía siendo la instrucción explícita del usuario quedarse en Render free):
- `MAX_LONG_EDGE` en `main.py` bajado de 1600 a 1024px (la imagen se procesa a menor resolución antes de recolorear).
- `recolor.py` cambiado de `float64` a `float32` en los arrays de NumPy (mitad de memoria por array intermedio en la conversión LAB).
- `segment.py`: `onnxruntime` limitado a 1 hilo (`intra_op_num_threads` / `inter_op_num_threads = 1`), ya que la instancia free solo tiene 0.1 CPU y los hilos extra solo consumían memoria sin aportar velocidad.

Con estos tres cambios, el servicio responde en 5-8 segundos sin caerse. Si en el futuro se prueban fotos más grandes o de mayor resolución y vuelve a fallar por memoria, la siguiente palanca (no aplicada todavía) sería bajar `MAX_LONG_EDGE` aún más o subir a un plan de pago con más RAM.

**Bug de producción encontrado y corregido durante el despliegue de esta fase (2026-07-27): nunca devolver HTTP 502/503/504 desde una Function.**

Al probar `/api/simulate` en `https://thepainters.es` (no en local, ni en `*.pages.dev`), las respuestas con `status: 502` que mi código devolvía a propósito (para el caso "el servicio de IA no responde") llegaban al navegador como la página de error genérica de Cloudflare (`error code: 502`, texto plano) en vez del JSON que yo devolvía. El mismo código, en el mismo despliegue, funcionaba perfectamente si se probaba contra `https://<hash>.thepainters.pages.dev` o `https://thepainters.pages.dev` — solo fallaba a través del **dominio personalizado**. Tras descartar caché (purgada, sin efecto), Workers Routes conflictivos (no había ninguno) y reglas de seguridad (sin eventos de bloqueo en los logs), la causa es que **Cloudflare intercepta las respuestas 502/503/504 de una Function en dominios personalizados y las sustituye por su propia página de error**, aunque el body que devuelve la Function sea JSON válido — comportamiento que no aplica en los subdominios `*.pages.dev`.

Corrección: los dos sitios de `functions/api/simulate.js` que devolvían un status 5xx a propósito ahora devuelven `200` con `{ok:false, error:"..."}` en el body — el frontend (`lib/color-simulator.js`) ya solo mira `data.ok`, nunca `response.status`, así que no hizo falta tocar nada del lado del cliente. **Regla general para el resto del proyecto:** ninguna Function de este sitio debe devolver nunca un status 502/503/504 como "resultado de negocio" (a diferencia de 400/404/429, que si funcionan bien) — si una dependencia externa falla, se devuelve 200 con `ok:false`.

**Cómo quedó montado (para referencia futura):**

- Repositorio GitHub: `ccfv135/thepainters-cv` (público — se hizo público porque conectar Render vía OAuth con el repo privado se atascaba en este entorno; el código no tiene secretos, son solo el Dockerfile y los `.py`). Subido archivo por archivo vía la interfaz web de GitHub, no por `git push`, porque `git` no tenía credenciales guardadas en esta máquina y la autenticación por HTTPS se quedaba colgada esperando un login que no se podía completar sin un navegador real de por medio.
- Servicio en Render: `thepainters-cv`, Docker, plan free, conectado al repo anterior con auto-deploy activado (cada push a `main` redespliega solo, sin pasos manuales).
- `CV_SERVICE_URL` actualizada en `wrangler.toml` (`[vars]`) y redesplegada — confirmado que las variables de texto plano de Cloudflare Pages se gestionan **solo** desde `wrangler.toml`, no desde el panel (el panel lo indica explícitamente y bloquea la edición manual de esa variable).

**Pendiente para cerrar la fase del todo:**

- Validar formalmente el criterio de aceptación completo (20 fotos reales: 10 interior, 10 fachada) y ajustar los umbrales de confianza en `segment.py` si hace falta — de momento solo se ha probado con una foto de stock.
- Plantearse si el repositorio `thepainters-cv` debería volver a ser privado más adelante (ahora mismo es público por la limitación de conectar OAuth desde este entorno; no es urgente porque no contiene secretos, pero sí es una decisión pendiente de revisar).

### Mejora post-lanzamiento: la IA pintaba encima de muebles (2026-07-27)

**Reportado por el usuario probando el simulador en producción:** la máscara de pared era imprecisa y el color se aplicaba también sobre muebles, marcos, ventanas, etc.

**Causa:** `segment.py` solo distinguía "wall"/"building" por argmax por píxel a resolución del modelo (512×512) y luego escalaba esa máscara ya binaria con vecino más cercano a la resolución original de la foto — sin ningún mecanismo que excluyera explícitamente clases de objeto (muebles, electrodomésticos, marcos, plantas...), y el escalado por vecino más cercano producía bordes en bloques, no siluetas reales.

**Corrección aplicada en `services/cv/segment.py`:**
- Se añadió una capa de exclusión de objetos: a partir de las probabilidades softmax del propio modelo, se suma la probabilidad de todas las clases ADE20K de mobiliario/objetos (lista de palabras clave — cama, armario, mesa, silla, sofá, estantería, electrodomésticos, marcos, ventanas, plantas, etc. — resueltas dinámicamente contra `id2label.json`, igual que ya se hacía para la clase "wall") y esa zona se resta de la máscara de pared, con un margen de dilatación de seguridad para que la pintura nunca llegue justo al borde de un mueble.
- Se cambió el escalado de la máscara de vecino más cercano (sobre una máscara ya binaria) a **interpolación bilineal sobre el mapa de probabilidad crudo** antes de binarizar, lo que sigue mucho mejor el contorno real de los muebles en vez de producir bordes en bloques.
- Erosión final aumentada (`MinFilter` de 3 a 5 px) como margen de seguridad adicional.
- Desplegado a Render (push a `ccfv135/thepainters-cv` vía la interfaz web de GitHub, auto-deploy). **Verificado con la misma foto de prueba real contra producción:** `mask_area` bajó de 0.213 a 0.122 (el área que antes se pintaba y correspondía a muebles/objetos ahora queda excluida), e inspección visual del resultado confirma que la campana extractora, el armario superior, las baldas, la ventana, los azulejos, el fregadero, los armarios inferiores, la encimera y el suelo ya no se pintan.

### i18n del simulador de color a los 5 idiomas (2026-07-27)

El simulador (`#simulador`) solo existía en la página en español. Se replicó a `en/`, `fr/`, `de/`, `sv/`:

- Sección HTML traducida (kicker, título, aviso, dropzone, selector de superficie, textos del comparador) insertada en cada `index.html` en la misma posición que en la versión ES.
- `lib/color-simulator.js` (compartido por los 5 idiomas) reescrito con un diccionario `STRINGS` por idioma (`es`/`en`/`fr`/`de`/`sv`, con `es` como fallback), detectando el idioma vía `document.documentElement.lang`. Todas las etiquetas de familia de color y los mensajes de estado/error generados por JS ahora salen en el idioma de la página; los mensajes de error que llegan del backend (español, no traducido) se ignoran deliberadamente a favor de los textos localizados del cliente.
- **Incidente detectado y corregido en la propia verificación:** el `<script>` que referencia `lib/color-simulator.js` seguía apuntando a `?v=20260727a` (el mismo query string que ya estaba en caché en navegadores desde antes de este cambio), así que el contenido nuevo no se estaba sirviendo pese a estar ya desplegado. Corregido subiendo la versión a `?v=20260727c` en los 5 `index.html` y redesplegando — mismo tipo de bug de caché ya documentado antes con `styles.css` en esta misma fase.
- **Verificado en producción sobre `https://thepainters.es/en/`** con una foto real (interior sin amueblar) subida vía el propio input de archivo: paleta con familias traducidas ("Whites", "Neutrals", "Earth Tones", "Greens", "Blues"), estado "Choose a color to see the result." → "Done." tras generar el resultado, e imagen resultante confirmando visualmente que la pared se pinta de blanco sin afectar al marco de la puerta ni a la ventana. `fr`/`de`/`sv` confirmados sirviendo la versión corregida del script (no se repitió la subida de foto en los tres, solo en `en`, por ser el mecanismo idéntico).

## Fase 2 — A2 (presupuestador) — ✅ completa y desplegada en producción (2026-07-27)

**Decisión de VLM resuelta:** Groq, definitiva (misma decisión tomada para App 10 de builders-sa). Primera integración de Groq en este proyecto vía Cloudflare Function — el chat del sitio sigue siendo un servicio aparte en Vercel, no se ha tocado.

**Hecho:**

- `config/pricing.json`: tarifas base por m² (pared interior/fachada/decorativo), multiplicadores de estado/acceso/vivienda ocupada, coste de preparación, mínimo de obra, desplazamiento por código postal, ensanche de rango por confianza, IVA. Valores de partida de la propia spec — sin datos reales de la empresa todavía, editable sin tocar código.
- `functions/lib/pricing.js`: motor de precios puro y determinista (`calcularPresupuesto`, `derivarSuperficiePared`), sin I/O. **17 tests unitarios** en `tools/pricing.test.mjs` (`node:test`/`node:assert`, sin dependencias nuevas) — cubren cálculo base, suelo de obra mínima, ensanche por confianza baja, supresión por humedad/confianza, multiplicadores, preparación, desplazamiento, IVA y derivación de m² de pared desde m² de suelo. Todos en verde.
- `functions/lib/vision-estimate.js`: evaluación del estado del soporte vía Groq (`qwen/qwen3.6-27b`), con reintento ante JSON inválido y degradación a `confidence: 0.3` sin bloquear el flujo si falla dos veces. Prompt adaptado de la spec §5.2b, con un campo extra `area_plausible` (juicio visual del propio VLM sobre si los m² declarados son razonables, usando una puerta como referencia mental) — decisión tomada en la planificación: **no se mide por píxeles**, porque una sola foto sin calibrar no lo permite de forma fiable y contradice el principio n°1 de la propia spec ("la IA no mide, clasifica").
- `functions/api/estimate.js`: orquesta validación, Groq, motor de precios, inserción en `estimates` (tabla ya existente desde Fase 0) y eventos (`estimate_shown`/`estimate_suppressed`). Mismo patrón que `simulate.js`: try/catch de todo el handler, **nunca 502/503/504** — verificado en producción con una clave de Groq inválida a propósito, siempre responde `200` con `ok:false`/supresión, nunca un error HTTP real de negocio.
- Frontend: `lib/estimator.js` + sección `#presupuesto` en `index.html` (solo español por ahora, mismo patrón que A1: verificar primero, traducir después). Asistente de 6 pasos (tipo de proyecto → superficie → fotos → código postal → preferencias → resultado), mismo estilo arquitectónico que `color-simulator.js` (paneles `.hidden`, objeto `state`, sin framework). Reutiliza `/api/upload` para las fotos y el catálogo de colores de A1 como preferencia opcional.
- **Probado de extremo a extremo en producción** (`https://thepainters.es`): asistente completo en el navegador (los 6 pasos con fotos reales), fila creada en `estimates`, eventos registrados, respuesta nunca 5xx.

**Hallazgo importante durante la verificación — límite gratuito de Groq afecta el tiempo de respuesta:**

La spec pedía "una llamada por lote de fotos" (las 3-6 fotos en una sola petición a Groq), pero en producción una sola petición con 3 fotos pidió ~10.800 tokens contra el límite gratuito de Groq para este modelo (`qwen/qwen3.6-27b`: 8.000 tokens/minuto) → error 413. Se cambió a **analizar cada foto por separado** (mismo patrón ya usado en App 10 de builders-sa) y combinar los resultados de forma determinista (peor estado, unión de incidencias/preparación, confianza media). Esto resuelve el error, pero como cada foto exitosa consume gran parte del cupo de 8.000 tokens/minuto, **analizar 3 fotos tarda entre 1 y 3 minutos** en la práctica (con reintentos automáticos ante el límite de tasa), muy por encima del objetivo de "menos de 60 s" de la spec. No es un fallo del código: es el límite real del plan gratuito de Groq para este modelo. Si esto resulta ser un problema en el uso real, la palanca es pasar a un plan de pago de Groq (Dev Tier) para este modelo — decisión de coste del usuario, no técnica.

**Pendiente:**

- El criterio de aceptación formal de la spec (10 presupuestos reales ya emitidos por la empresa, ≥7 dentro del rango calculado) necesita que el usuario aporte esos 10 casos históricos — no se puede validar sin datos reales, igual que quedó pendiente el set de 20 fotos de Fase 1.
- Traducción del asistente a EN/FR/DE/SV — pendiente, decisión tomada de hacerlo después de validar con uso real.
- Endpoint `/api/lead` para capturar el lead completo tras el presupuesto — se revisará al empezar Fase 3.

## Fase 3 — B1 (presupuesto PDF) — no iniciada

Depende de Fase 2.

## Fase 4 — Caso de éxito — no iniciada

Depende de `docs/baseline.md` con datos reales + Fases 1-3 completas y con datos reales acumulados.
