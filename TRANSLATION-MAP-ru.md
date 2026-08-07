# Mapeo de traducción ES → RU

Tabla de correspondencia entre las páginas en español y las páginas rusas creadas bajo `/ru/`. Se usará en la consolidación final para el hreflang recíproco entre los 7 idiomas y el `sitemap.xml` definitivo.

| Ruta original en español | Ruta creada en ruso |
|---|---|
| `index.html` | `ru/index.html` |
| `privacidad.html` | `ru/privacidad.html` |
| `cookies.html` | `ru/cookies.html` |
| `aviso-legal.html` | `ru/aviso-legal.html` |
| `servicios/index.html` | `ru/uslugi/index.html` |
| `servicios/pintura-interior/index.html` | `ru/uslugi/vnutrennyaya-pokraska/index.html` |
| `servicios/pintura-exterior-fachadas/index.html` | `ru/uslugi/pokraska-fasadov/index.html` |
| `servicios/quitar-gotele-alisado-paredes/index.html` | `ru/uslugi/snyatie-gotele-vyravnivanie-sten/index.html` |
| `servicios/pintura-comunidades-vecinos/index.html` | `ru/uslugi/pokraska-mnogokvartirnyh-domov/index.html` |
| `servicios/impermeabilizacion-terrazas/index.html` | `ru/uslugi/gidroizolyatsiya-terras/index.html` |
| `servicios/estucos-pintura-decorativa/index.html` | `ru/uslugi/dekorativnaya-shtukaturka/index.html` |
| `servicios/papel-pintado/index.html` | `ru/uslugi/poklejka-oboev/index.html` |
| `servicios/lacado-carpinteria-puertas/index.html` | `ru/uslugi/lakirovka-dverey-i-mebeli/index.html` |
| `zonas/index.html` | `ru/raiony/index.html` |
| `zonas/torrevieja/index.html` | `ru/raiony/torrevieja-malyary/index.html` |
| `zonas/orihuela-costa/index.html` | `ru/raiony/orihuela-costa-malyary/index.html` |
| `zonas/punta-prima/index.html` | `ru/raiony/punta-prima-malyary/index.html` |
| `zonas/la-zenia/index.html` | `ru/raiony/la-zenia-malyary/index.html` |
| `zonas/playa-flamenca/index.html` | `ru/raiony/playa-flamenca-malyary/index.html` |
| `zonas/villamartin/index.html` | `ru/raiony/villamartin-malyary/index.html` |
| `zonas/cabo-roig/index.html` | `ru/raiony/cabo-roig-malyary/index.html` |
| `zonas/dehesa-de-campoamor/index.html` | `ru/raiony/campoamor-malyary/index.html` |
| `zonas/la-mata/index.html` | `ru/raiony/la-mata-malyary/index.html` |
| `zonas/guardamar-del-segura/index.html` | `ru/raiony/guardamar-malyary/index.html` |
| `zonas/rojales-ciudad-quesada/index.html` | `ru/raiony/quesada-malyary/index.html` |
| `zonas/los-balcones/index.html` | `ru/raiony/los-balcones-malyary/index.html` |
| `zonas/los-altos/index.html` | `ru/raiony/los-altos-malyary/index.html` |
| `zonas/la-florida/index.html` | `ru/raiony/la-florida-malyary/index.html` |
| `zonas/san-miguel-de-salinas/index.html` | `ru/raiony/san-miguel-de-salinas-malyary/index.html` |
| `zonas/pilar-de-la-horadada/index.html` | `ru/raiony/pilar-de-la-horadada-malyary/index.html` |
| `proyectos/index.html` | `ru/proekty/index.html` |
| `proyectos/restauracion-integral-y-pintura-punta-prima/index.html` | `ru/proekty/polnaya-restavratsiya-i-pokraska-punta-prima/index.html` |
| `proyectos/restauracion-y-pintura-la-zenia/index.html` | `ru/proekty/restavratsiya-i-pokraska-la-zenia/index.html` |
| `proyectos/pintura-exterior-villa-martin/index.html` | `ru/proekty/naruzhnaya-pokraska-villamartin/index.html` |
| `proyectos/pintura-exterior-zona-la-veleta/index.html` | `ru/proekty/naruzhnaya-pokraska-la-veleta/index.html` |
| `proyectos/pintura-exterior-orihuela-costa/index.html` | `ru/proekty/naruzhnaya-pokraska-orihuela-costa/index.html` |
| `proyectos/pintura-interior-torrevieja-carrefour/index.html` | `ru/proekty/vnutrennyaya-pokraska-torrevieja-carrefour/index.html` |
| `precios-pintura/index.html` | `ru/tseny-na-pokrasku-costa-blanca/index.html` |
| `contacto/index.html` | `ru/kontakty/index.html` |
| `simulador-de-color/index.html` | `ru/simulyator-tsveta/index.html` |
| `presupuesto-online/index.html` | `ru/smeta-online/index.html` |

## Notas sobre los slugs

- Los slugs rusos son transliteraciones ASCII de palabras rusas reales (`uslugi` = услуги, `raiony` = районы, `proekty` = проекты, `malyary` = маляры, `pokraska` = покраска, `tseny` = цены, `kontakty` = контакты, `smeta` = смета), siguiendo la práctica habitual de sitios rusos/de la CEI de usar slugs URL transliterados. El contenido visible sí está en cirílico.
- El patrón de zona replica el mismo criterio que en inglés (`<zona>-painters`): aquí `<zona>-malyary` (маляры = "pintores/albañiles-pintores").
- Los topónimos españoles (Torrevieja, Punta Prima, La Zenia, Villamartín, Orihuela Costa, etc.) se mantienen en alfabeto latino tal cual, sin transliterar a cirílico, tanto en las URLs como en el contenido — ver el informe final para el detalle de esta regla.
- Dos zonas usan slug abreviado, igual que en inglés: `dehesa-de-campoamor` → `campoamor-malyary`; `rojales-ciudad-quesada` → `quesada-malyary` (el contenido de la página menciona el nombre completo).
