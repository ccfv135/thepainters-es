# Baseline — thepainters.es (T-0.1)

Fecha: 2026-08-04. Referencia contra la que se mide todo el plan SEO.

## 1. Redirect de idioma en `/` — investigado, no es un problema real

`/` devuelve `302` a `/en/` cuando la petición no lleva ni cookie `tp_lang` ni
`Accept-Language` español (comportamiento esperado de la detección automática de
idioma). Con `curl` sin identificarse como navegador ni buscador esto parecía un
riesgo para el rastreo de Google. **Verificado con user-agents reales de
Googlebot, Bingbot, DuckDuckBot, YandexBot y Applebot: los cinco reciben `/` en
`200` con el contenido español**, porque `functions/_middleware.js` ya excluye
explícitamente a los bots del redirect (`BOT_RE`) antes de aplicar la detección
de idioma. No hay ninguna acción pendiente aquí — ver `DECISIONS.md`.

## 2. Cabeceras HTTP por ruta

| Ruta | Status | Nota |
|---|---|---|
| `/` (sin Accept-Language es) | **302 → /en/** | Ver hallazgo #1 |
| `/` (con Accept-Language es) | 200 | OK |
| `/en/` | 200 | OK |
| `/fr/` | 200 | OK |
| `/de/` | 200 | OK |
| `/sv/` | 200 | OK |
| `/sitemap.xml` | **200, `Content-Type: text/html`** | No existe, sirve el catch-all (soft-404) |
| `/robots.txt` | **200, `Content-Type: text/html`** | No existe, sirve el catch-all (soft-404) |
| `/pagina-que-no-existe` | **200** | Soft-404 confirmado, tal como diagnostica el plan |
| `/about/` | **200** | Soft-404 confirmado |
| `/servicios/` | **200** | Sirve el catch-all (no hay página real todavía, es ancla en home) |
| `/contacto/` | **200** | Sirve el catch-all (ídem) |

No existe `_redirects`, `robots.txt` ni `sitemap.xml` en el repo — confirmado por
inspección directa del proyecto, no solo por el comportamiento HTTP.

## 3. `<head>` de `/` (servido en español)

- `<title>`: "Pintores Profesionales en Torrevieja y Orihuela Costa | ThePainters" — correcto, coincide con lo que el plan recomienda mantener.
- `canonical`: `https://thepainters.es/` — autorreferente, correcto.
- `hreflang`: presente para es/en/fr/de/sv + x-default. **`x-default` apunta hoy a la versión española** (`https://thepainters.es/`); el plan (T-2.4) pide que apunte a la inglesa. Pendiente de cambiar.
- `JSON-LD`: tipo `HomeAndConstructionBusiness`. El plan (T-2.5) pide `HousePainter`. `sameAs: []` vacío — confirma que no hay perfiles sociales ni Google Business Profile enlazados todavía.
- Sin `aggregateRating` — correcto, no hay riesgo que limpiar en `T-0.5` para este JSON-LD concreto (a diferencia de lo que el plan asumía por defecto; hay que revisar si existe en otro sitio, ver `main.js`/chat).

## 4. Inventario de páginas

5 archivos `.html` por idioma × 5 idiomas = **25 páginas totales**, pero solo
**5 URLs conceptuales × 5 idiomas = ~6-25 URLs indexables reales** (home, aviso
legal, privacidad, cookies, créditos). Coincide con el diagnóstico del plan
("~6 URLs indexables"). `/admin/` existe pero está protegido (Cloudflare Access),
irrelevante para SEO.

## 5. Imágenes

- 95 imágenes en `assets/img/`: 94 WebP + 1 PNG. **Cero AVIF** (el plan pide AVIF con fallback WebP, `T-2.7`).
- La más pesada: `restauracion-y-pintura-la-zenia/foto-4.webp` a 868 KB — pesada para una foto de galería, candidata a reoptimizar.
- No hay `srcset` responsive real detectado en el HTML (pendiente de confirmar página por página en T-2.7).

## 6. Lighthouse móvil — `/en/` (producción real, `npx lighthouse`)

No se pudo medir `/` en español de forma aislada por el hallazgo #1: cualquier
auditoría automatizada contra `/` termina midiendo `/en/` tras el 302, igual que
le pasaría a Googlebot. Esto en sí mismo es una prueba adicional del problema.

| Métrica | Valor | Objetivo del plan (T-2.7) |
|---|---|---|
| Performance | **35** | ≥ 90 |
| SEO | 92 | — |
| Accessibility | 95 | — |
| Best Practices | 58 | — |
| LCP | **4.8 s** | < 2.0 s |
| CLS | **0.276** | < 0.05 |
| TBT | 940 ms | — |
| Speed Index | 5.0 s | — |

Performance y CLS están muy lejos del objetivo. Confirma que `T-2.7` (rendimiento)
es tan urgente como el resto de Fase 0, aunque el plan la deje en Fase 2.

## 7. Conclusión

Todos los diagnósticos críticos del plan quedan confirmados con evidencia real:
soft-404 global, ausencia de `robots.txt`/`sitemap.xml`, arquitectura one-page,
rendimiento móvil muy por debajo del objetivo. El redirect de idioma en `/`,
investigado a fondo, no añade ningún problema real (los buscadores ya lo evitan).
Vía libre para T-0.2/T-0.3 sin condicionantes de enrutado adicionales.
