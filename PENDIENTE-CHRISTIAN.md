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
| 9 | Alta en directorios expat (costablancaforum.com, britishbusinesspagesinspain.es, spainmadesimple.com, etc.) | T-4.2 |
| 10 | Revisión nativa de las traducciones EN (idealmente también FR/DE/SV/RU/UK) | Todas las páginas no españolas |
| 11 | ~~Decisión sobre idiomas~~ resuelta 2026-08-04: se mantienen ES/EN/FR/DE/SV y se añaden **ruso y ucraniano** (no noruego/neerlandés, no se retira francés). Traducción completa (no subconjunto reducido) para las 37 páginas de Fase 2.1/3 | T-2.2 |
| 12 | Perfiles sociales reales (Instagram/LinkedIn/Facebook) — mientras tanto, se eliminaron los 3 iconos que apuntaban a `#` (un enlace roto es peor que no tener el icono); en cuanto haya URLs reales se vuelven a añadir | T-2.6 |
| 13 | ~~Google Search Console~~ ya verificado (propiedad de dominio `sc-domain:thepainters.es`, cuenta `infothepainters@gmail.com`) — confirmado 2026-08-04. Sigue pendiente: verificación en **Bing Webmaster Tools** (acceso a DNS o al panel) | T-0.8 (parcial) |
| 14 | Email de fallback para el formulario de contacto (segunda dirección de aviso) | T-0.4 |
| 15 | `www.thepainters.es` sirve el sitio completo en vivo en vez de redirigir a `thepainters.es` (detectado en Search Console 2026-08-20, 193 URLs duplicadas). No se puede arreglar desde Cloudflare Pages ni desde la cuenta `ccfv135` (el dominio no está delegado como zona Cloudflare ahí). Necesito saber dónde está gestionado el DNS real de thepainters.es para añadir la redirección 301 www→apex | SEO técnico |

**Regla:** mientras un punto siga aquí, cualquier texto que dependa de él en la
web usa el placeholder `{{DATO_PENDIENTE:...}}` o `{{FOTO_PENDIENTE:...}}`, nunca
un dato inventado.
