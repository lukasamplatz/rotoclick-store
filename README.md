# rotoclick-store
rotoclick.store — RotoClick Model System: vetrina e shop

## SEO / GEO (dicembre 2026)

- Ogni lingua ha il suo indirizzo: `/` (italiano), `/de/`, `/en/`. Le tre pagine sono **generate**: il modello è `_src/index.html`,
  i testi stanno in `i18n.js` e `products.js`, titoli/descrizioni e FAQ in `_build/seo.js`.
- Dopo ogni modifica a testi, prodotti o modello: `node _build/build.js` (riscrive `index.html`, `de/index.html`, `en/index.html`, `sitemap.xml`).
  Non modificare a mano le tre `index.html`.
- Nelle pagine: testo già nell'HTML (leggibile anche senza JavaScript da Google e dalle IA), canonical, hreflang, Open Graph,
  dati strutturati JSON-LD (Organization, Brand, WebSite, Product con prezzo IVA esclusa, SoftwareApplication, FAQPage) e sezione FAQ.
- `robots.txt`, `sitemap.xml` e `llms.txt` (riassunto del sito per i motori di ricerca basati su IA) stanno nella radice.
- Le cartelle che iniziano con `_` non vengono pubblicate da GitHub Pages.
