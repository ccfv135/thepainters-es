# Translation map — Spanish → English (en)

Mapping of the 37 source Spanish pages to their new English equivalents, for use in the final hreflang/sitemap consolidation pass.

| Spanish source | English page |
|---|---|
| `servicios/index.html` | `en/services/index.html` |
| `servicios/pintura-interior/index.html` | `en/services/interior-painting/index.html` |
| `servicios/pintura-exterior-fachadas/index.html` | `en/services/exterior-painting-facades/index.html` |
| `servicios/quitar-gotele-alisado-paredes/index.html` | `en/services/artex-removal-wall-smoothing/index.html` |
| `servicios/pintura-comunidades-vecinos/index.html` | `en/services/community-block-painting/index.html` |
| `servicios/impermeabilizacion-terrazas/index.html` | `en/services/terrace-waterproofing/index.html` |
| `servicios/estucos-pintura-decorativa/index.html` | `en/services/decorative-plaster-finishes/index.html` |
| `servicios/papel-pintado/index.html` | `en/services/wallpaper-installation/index.html` |
| `servicios/lacado-carpinteria-puertas/index.html` | `en/services/cabinet-door-lacquering/index.html` |
| `zonas/index.html` | `en/areas/index.html` |
| `zonas/torrevieja/index.html` | `en/areas/torrevieja-painters/index.html` |
| `zonas/orihuela-costa/index.html` | `en/areas/orihuela-costa-painters/index.html` |
| `zonas/punta-prima/index.html` | `en/areas/punta-prima-painters/index.html` |
| `zonas/la-zenia/index.html` | `en/areas/la-zenia-painters/index.html` |
| `zonas/playa-flamenca/index.html` | `en/areas/playa-flamenca-painters/index.html` |
| `zonas/villamartin/index.html` | `en/areas/villamartin-painters/index.html` |
| `zonas/cabo-roig/index.html` | `en/areas/cabo-roig-painters/index.html` |
| `zonas/dehesa-de-campoamor/index.html` | `en/areas/campoamor-painters/index.html` |
| `zonas/la-mata/index.html` | `en/areas/la-mata-painters/index.html` |
| `zonas/guardamar-del-segura/index.html` | `en/areas/guardamar-painters/index.html` |
| `zonas/rojales-ciudad-quesada/index.html` | `en/areas/quesada-painters/index.html` |
| `zonas/los-balcones/index.html` | `en/areas/los-balcones-painters/index.html` |
| `zonas/los-altos/index.html` | `en/areas/los-altos-painters/index.html` |
| `zonas/la-florida/index.html` | `en/areas/la-florida-painters/index.html` |
| `zonas/san-miguel-de-salinas/index.html` | `en/areas/san-miguel-de-salinas-painters/index.html` |
| `zonas/pilar-de-la-horadada/index.html` | `en/areas/pilar-de-la-horadada-painters/index.html` |
| `proyectos/index.html` | `en/projects/index.html` |
| `proyectos/restauracion-integral-y-pintura-punta-prima/index.html` | `en/projects/full-renovation-punta-prima/index.html` |
| `proyectos/restauracion-y-pintura-la-zenia/index.html` | `en/projects/restoration-and-painting-la-zenia/index.html` |
| `proyectos/pintura-exterior-villa-martin/index.html` | `en/projects/exterior-painting-villamartin/index.html` |
| `proyectos/pintura-exterior-zona-la-veleta/index.html` | `en/projects/exterior-painting-la-veleta/index.html` |
| `proyectos/pintura-exterior-orihuela-costa/index.html` | `en/projects/exterior-painting-orihuela-costa/index.html` |
| `proyectos/pintura-interior-torrevieja-carrefour/index.html` | `en/projects/interior-painting-torrevieja-carrefour/index.html` |
| `precios-pintura/index.html` | `en/painting-prices-costa-blanca/index.html` |
| `contacto/index.html` | `en/contact/index.html` |
| `simulador-de-color/index.html` | `en/colour-simulator/index.html` |
| `presupuesto-online/index.html` | `en/online-estimate/index.html` |

Notes for the consolidation pass:

- All 37 pages set `hreflang="en"` (self) and `hreflang="x-default"` pointing to themselves for now, per the brief — full reciprocal hreflang across the 7 languages still needs to be added to every page (ES, EN, FR, DE, SV, RU, UK) in the final consolidation.
- The `lang-switch` selector present on `en/index.html` (and the other existing home pages) was **not** modified — none of the 37 new pages have it either, matching the pattern already used on the Spanish inner pages (`servicios/*`, `zonas/*`, etc.), which also don't carry a language switcher. If a switcher is wanted on inner pages during consolidation, it should be added consistently across all languages' inner pages at once, not just English.
- No existing file in the repository was edited. Only new files were created under `en/services/`, `en/areas/`, `en/projects/`, `en/painting-prices-costa-blanca/`, `en/contact/`, `en/colour-simulator/`, `en/online-estimate/`.
