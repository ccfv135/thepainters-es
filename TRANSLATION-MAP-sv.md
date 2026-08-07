# Mapa de traducción — Español → Sueco (sv/)

Fase 2.1/3 — 37 páginas traducidas al sueco bajo el prefijo `/sv/`. Ninguna
página existente ha sido modificada; todos los ficheros listados abajo son
nuevos.

| Ruta original (es) | Ruta creada (sv) |
|---|---|
| `servicios/index.html` | `sv/tjanster/index.html` |
| `servicios/pintura-interior/index.html` | `sv/tjanster/malning-inomhus/index.html` |
| `servicios/pintura-exterior-fachadas/index.html` | `sv/tjanster/malning-utomhus-fasader/index.html` |
| `servicios/quitar-gotele-alisado-paredes/index.html` | `sv/tjanster/borttagning-gotele-vaggspackling/index.html` |
| `servicios/pintura-comunidades-vecinos/index.html` | `sv/tjanster/malning-bostadsrattsforeningar/index.html` |
| `servicios/impermeabilizacion-terrazas/index.html` | `sv/tjanster/tatning-terrasser/index.html` |
| `servicios/estucos-pintura-decorativa/index.html` | `sv/tjanster/stuckatur-dekorativ-malning/index.html` |
| `servicios/papel-pintado/index.html` | `sv/tjanster/tapetsering/index.html` |
| `servicios/lacado-carpinteria-puertas/index.html` | `sv/tjanster/lackering-snickerier-dorrar/index.html` |
| `zonas/index.html` | `sv/omraden/index.html` |
| `zonas/torrevieja/index.html` | `sv/omraden/torrevieja-malare/index.html` |
| `zonas/orihuela-costa/index.html` | `sv/omraden/orihuela-costa-malare/index.html` |
| `zonas/punta-prima/index.html` | `sv/omraden/punta-prima-malare/index.html` |
| `zonas/la-zenia/index.html` | `sv/omraden/la-zenia-malare/index.html` |
| `zonas/playa-flamenca/index.html` | `sv/omraden/playa-flamenca-malare/index.html` |
| `zonas/villamartin/index.html` | `sv/omraden/villamartin-malare/index.html` |
| `zonas/cabo-roig/index.html` | `sv/omraden/cabo-roig-malare/index.html` |
| `zonas/dehesa-de-campoamor/index.html` | `sv/omraden/campoamor-malare/index.html` |
| `zonas/la-mata/index.html` | `sv/omraden/la-mata-malare/index.html` |
| `zonas/guardamar-del-segura/index.html` | `sv/omraden/guardamar-malare/index.html` |
| `zonas/rojales-ciudad-quesada/index.html` | `sv/omraden/quesada-malare/index.html` |
| `zonas/los-balcones/index.html` | `sv/omraden/los-balcones-malare/index.html` |
| `zonas/los-altos/index.html` | `sv/omraden/los-altos-malare/index.html` |
| `zonas/la-florida/index.html` | `sv/omraden/la-florida-malare/index.html` |
| `zonas/san-miguel-de-salinas/index.html` | `sv/omraden/san-miguel-de-salinas-malare/index.html` |
| `zonas/pilar-de-la-horadada/index.html` | `sv/omraden/pilar-de-la-horadada-malare/index.html` |
| `proyectos/index.html` | `sv/projekt/index.html` |
| `proyectos/restauracion-integral-y-pintura-punta-prima/index.html` | `sv/projekt/helrenovering-malning-punta-prima/index.html` |
| `proyectos/restauracion-y-pintura-la-zenia/index.html` | `sv/projekt/renovering-malning-la-zenia/index.html` |
| `proyectos/pintura-exterior-villa-martin/index.html` | `sv/projekt/malning-utomhus-villamartin/index.html` |
| `proyectos/pintura-exterior-zona-la-veleta/index.html` | `sv/projekt/malning-utomhus-la-veleta/index.html` |
| `proyectos/pintura-exterior-orihuela-costa/index.html` | `sv/projekt/malning-utomhus-orihuela-costa/index.html` |
| `proyectos/pintura-interior-torrevieja-carrefour/index.html` | `sv/projekt/malning-inomhus-torrevieja-carrefour/index.html` |
| `precios-pintura/index.html` | `sv/malningspriser-costa-blanca/index.html` |
| `contacto/index.html` | `sv/kontakt/index.html` |
| `simulador-de-color/index.html` | `sv/fargsimulator/index.html` |
| `presupuesto-online/index.html` | `sv/prisuppskattning-online/index.html` |

## Criterio de slugs

Se siguió el mismo patrón que el plan SEO en inglés: hub de servicios
(`tjanster`), hub de zonas con sufijo "-malare" (equivalente sueco natural a
"-painters", muy habitual como sustantivo compuesto en sueco: "Torrevieja-målare"
= "pintores de Torrevieja"), hub de proyectos (`projekt`), precios
(`malningspriser-costa-blanca`), contacto (`kontakt`), simulador
(`fargsimulator`) y presupuesto online (`prisuppskattning-online`, término ya
usado en el propio menú de `sv/index.html`). Los topónimos (Torrevieja, Punta
Prima, La Zenia, etc.) no se han traducido.

Para zonas cuyo nombre español es largo o compuesto, el slug sueco usa la
forma corta habitual, igual que hizo el inglés (`campoamor-painters` en vez de
`dehesa-de-campoamor-painters`, `quesada-painters` en vez de
`rojales-ciudad-quesada-painters`, `guardamar-painters` en vez de
`guardamar-del-segura-painters`): `campoamor-malare`, `quesada-malare`,
`guardamar-malare`.

## Nota para la consolidación de hreflang

Cada página sv/ actualmente sólo tiene `hreflang="sv"` + `x-default` (auto-
referencia), tal como pide el brief. En la pasada de consolidación final habrá
que añadir las etiquetas recíprocas hacia es/en/fr/de/ru/uk usando esta tabla.

## Selector de idioma (lang-switch)

Las páginas ES/EN/FR/DE/SV existentes con selector de idioma en el `<header>`
(actualmente sólo en las páginas de inicio) deberían añadir, dentro de
`.lang-menu`, un enlace `<a href="/sv/">Svenska</a>` — ya está presente en
`sv/index.html`, `en/index.html`, etc. No ha hecho falta tocar nada aquí
porque las 37 páginas nuevas no llevan selector de idioma en el header (igual
que las 37 páginas ES de origen tampoco lo llevan).
