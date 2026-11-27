# PENDIENTE-CHRISTIAN — Insumos que solo puede aportar el humano

Lista viva. Cada punto bloquea las tareas indicadas hasta que se resuelva.

| # | Insumo | Bloquea | Estado |
|---|---|---|---|
| 1 | Fotos reales de obra por zona (mínimo 3 por zona P0: Torrevieja, Orihuela Costa, Punta Prima, La Zenia, Playa Flamenca) | Todas las páginas de zona (Fase 3) |
| 2 | Fotos del "antes" de las 6 obras ya documentadas | T-1.3 |
| 3 | Datos legales: razón social, CIF, seguro de responsabilidad civil (aseguradora + capital), años de garantía por escrito | T-1.1, T-1.5 |
| 4 | Años de experiencia reales y número de proyectos entregados defendible (la web antigua decía 10 años, la actual dice 18 — hay que fijar cuál es cierto) | T-1.7 |
| 5 | Rangos de precio reales por servicio (€/m² interior, fachada, decorativo) | T-3.31 (página de precios) |
| 6 | ~~Reseñas reales~~ ya existen 10 en Google (5★, verificado 2026-08-07) — pendiente decidir si se incrustan en la web (requeriría el widget/API de reseñas de Google, no implementado) | T-1.4 |
| 7 | Foto y nombre del responsable y del equipo | T-1.6 |
| 8 | ~~Creación y verificación del Google Business Profile~~ ya existe, verificado y con 10 reseñas reales de 5★ (confirmado 2026-08-07). **Pendiente real**: el teléfono del perfil (604 42 82 93) no coincide con el de la web (623 043 921) — confirmar cuál es el correcto para unificarlo. También quedan vacíos: categorías secundarias, lista de servicios estructurada, atributos (accesibilidad, aparcamiento, clientela) | T-4.1 |
| 9 | Alta en directorios expat/locales — investigación completa (14 directorios), detalle en `DECISIONS.md` 2026-08-20. **Acciones tuyas pendientes:** (a) el formulario de costablancarated.com ya está relleno con nuestros datos en una pestaña de tu Chrome — solo falta que resuelvas el captcha y pulses enviar; (b) costablancaforum.com es de pago (£5.99-19.99/mes), decide si merece la pena; (c) britishbusinesspagesinspain.es se vende por teléfono/WhatsApp, +34 608 880 661 ("Peter"); (d) Cylex, Hotfrog, Páginas Amarillas, Angloinfo y Costa Blanca Guides exigen cuenta propia — solo tú puedes crearlas. El resto (spainmadesimple, spainbuddy, costamapps, costablancabusinesshub, smartexpat, valenciacostablanca, 11870, yalwa, europages) están muertos, cerrados o no son relevantes | T-4.2 |
| 10 | Revisión nativa de las traducciones EN (idealmente también FR/DE/SV/RU/UK) | Todas las páginas no españolas |
| 11 | ~~Decisión sobre idiomas~~ resuelta 2026-08-04: se mantienen ES/EN/FR/DE/SV y se añaden **ruso y ucraniano** (no noruego/neerlandés, no se retira francés). Traducción completa (no subconjunto reducido) para las 37 páginas de Fase 2.1/3 | T-2.2 |
| 12 | Perfiles sociales reales (Instagram/LinkedIn/Facebook) — **Facebook ya resuelto** 2026-08-20: página creada en `facebook.com/profile.php?id=61593599130066` (nombre ThePainters, categoría Pintor, logo, foto de portada real de obra, web, teléfono +34623043921, email infothepainters@gmail.com, dirección). Pendiente: conectar WhatsApp Business a la página (paso omitido porque exige un código de verificación al número real) y decidir si se enlaza desde el footer de la web (no se ha tocado el footer todavía, a la espera de confirmación). Siguen sin URL real: Instagram, LinkedIn | T-2.6 |
| 13 | ~~Google Search Console~~ ya verificado (propiedad de dominio `sc-domain:thepainters.es`, cuenta `infothepainters@gmail.com`) — confirmado 2026-08-04. Sigue pendiente: verificación en **Bing Webmaster Tools** (acceso a DNS o al panel) | T-0.8 (parcial) |
| 14 | Email de fallback para el formulario de contacto (segunda dirección de aviso) | T-0.4 |
| 15 | ~~`www.thepainters.es` no redirigía a `thepainters.es`~~ resuelto 2026-08-20: `thepainters.es` sí es una zona completa en la cuenta `ccfv135` de Cloudflare (mi comprobación anterior fue incompleta); creada una Redirect Rule "WWW to root" (301, con query string preservada). Verificado en producción | SEO técnico |

**Regla:** mientras un punto siga aquí, cualquier texto que dependa de él en la
web usa el placeholder `{{DATO_PENDIENTE:...}}` o `{{FOTO_PENDIENTE:...}}`, nunca
un dato inventado.

## Añadido el 2026-11-27 (ejecución del plan SEO)

| # | Insumo | Bloquea |
|---|---|---|
| 16 | **Teléfono oficial único** (web 623 043 921 · ficha de Google 604 42 82 93). Cambiarlo es un reemplazo global (`grep -r "623 ?043 ?921"`); la ficha de Google y Facebook los cambia Christian o con su permiso | NAP-1 |
| 17 | Autorización para citar 3 reseñas literales de Google en la web (con enlace a la ficha, sin marcado de valoración) | CRO-3 |
| 18 | Herramienta de analítica: A) Cloudflare Web Analytics (sin cookies; se activa en el panel de Cloudflare) o B) GA4 con Consent Mode | MED-1 |
| 19 | Datos legales (razón social, CIF, domicilio) para completar el Aviso Legal que hoy muestra marcadores | LEG-1 |
| 20 | Purga de caché en Cloudflare si se quiere eliminar ya las copias antiguas de ficheros internos (caducan solas en 4 h) | SEC-1 |
