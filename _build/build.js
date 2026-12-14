// Genera le pagine statiche per lingua: / (it), /de/, /en/ — testo già nell'HTML (motori di ricerca e IA leggono senza JavaScript),
// head SEO (title, description, canonical, hreflang, Open Graph), dati strutturati JSON-LD, FAQ, sitemap.xml.
// Uso: node _build/build.js   (dalla cartella del repo)
const fs=require('fs'), path=require('path'), vm=require('vm');
const ROOT=path.resolve(__dirname,'..'), SITE='https://rotoclick.store';
const ctx={window:{}}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(ROOT+'/i18n.js','utf8'),ctx); vm.runInContext(fs.readFileSync(ROOT+'/products.js','utf8'),ctx);
const T=ctx.window.T, PRODUCTS=ctx.window.PRODUCTS, SEO=require('./seo.js');
const LANGS=['it','de','en'], URL={it:'/',de:'/de/',en:'/en/'}, LOC={it:'it_IT',de:'de_DE',en:'en_GB'}, NUM={it:'it-IT',de:'de-DE',en:'en-IE'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>String(s).replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const abs=p=>SITE+(p.startsWith('/')?p:'/'+p);
const tpl=fs.readFileSync(ROOT+'/_src/index.html','utf8');

function page(l){
  const t=k=>(T[l]&&T[l][k])||T.it[k]||'', S=SEO[l];
  let h=tpl.replace('{{LANG}}',l);
  // testo dentro gli elementi data-t (vuoti nel modello)
  h=h.replace(/(<(\w+)\b[^>]*\bdata-t="(\w+)"[^>]*>)(<\/\2>)/g,(m,open,tag,k,close)=>open+t(k)+close);
  for(const k of ['c1','c2','c3']) h=h.replace('{{ALT_'+k+'}}',esc('RotoClick — '+strip(t(k+'_h'))));
  // percorsi assoluti (la pagina sta anche in /de/ e /en/)
  h=h.replace(/(["'(])(img|fonts)\//g,'$1/$2/').replace(/src="(i18n|products)\.js"/g,'src="/$1.js"').replace('href="#top"','href="'+URL[l]+'#top"');
  // filtri e prodotti già nell'HTML
  const eur=v=>new Intl.NumberFormat(NUM[l],{style:'currency',currency:'EUR'}).format(v);
  const cats=['all','keylab','keyclinic','plates','names'];
  h=h.replace('<div class="filters" id="filters"></div>','<div class="filters" id="filters">'+cats.map(c=>`<button class="${c==='all'?'on':''}">${t('cat_'+c)}</button>`).join('')+'</div>');
  h=h.replace('<div class="pgrid" id="pgrid"></div>','<div class="pgrid" id="pgrid">'+PRODUCTS.map(p=>`
 <article class="prod" id="${p.code}">
  <div class="im">${p.img.length?`<img src="${p.img[0]}" alt="${esc(p.name[l])}" loading="lazy">`:''}</div>
  <div class="tx"><span class="code">${p.code}</span><h3>${esc(p.name[l])}</h3><p class="sh">${esc(p.short[l])}</p>
  <div class="row"><div class="price">${eur(p.price)}<small>${t('pack')}: ${p.qty} ${t('pcs')}</small></div><button class="addb">${t('add')}</button></div></div>
 </article>`).join('')+'</div>');
  // FAQ visibile (risposte = testi già presenti nel sito)
  const faq=S.faq.map(([q,keys,extra])=>[q, strip(keys.map(t).join(' ')+(extra?' '+extra:''))]);
  h=h.replace('<!--FAQ-->',`<section id="faq" class="faq"><div class="wrap">
 <div class="head reveal"><div class="kick">FAQ</div><h2>${esc(S.faqTitle)}</h2></div>
 <div class="faql">${faq.map(([q,a])=>`<details class="reveal"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}</div>
</div></section>`);
  // head
  const alt=LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${SITE+URL[x]}">`).join('\n')+`\n<link rel="alternate" hreflang="x-default" href="${SITE}/">`;
  const org={"@type":"Organization","@id":SITE+"/#dentag","name":"Dentag Italia S.r.l.","url":"https://www.dentag-italia.com","email":"info@dentag-italia.com","telephone":"+39 0471 256 233","vatID":"IT03228210211",
    "address":{"@type":"PostalAddress","streetAddress":"Via L. Negrelli 4","postalCode":"39100","addressLocality":"Bolzano","addressRegion":"BZ","addressCountry":"IT"}};
  const brand={"@type":"Brand","@id":SITE+"/#brand","name":"RotoClick","logo":abs('/img/logo.png')};
  const products=PRODUCTS.map(p=>({"@type":"Product","@id":SITE+URL[l]+'#'+p.code,"sku":p.code,"mpn":p.code,"name":p.name[l],"description":strip(p.short[l])+` (${t('pack')}: ${p.qty} ${t('pcs')})`,
    "image":p.img.map(abs),"brand":{"@id":SITE+"/#brand"},"manufacturer":{"@id":SITE+"/#dentag"},
    "offers":{"@type":"Offer","url":SITE+URL[l]+'#shop',"priceCurrency":"EUR","price":p.price.toFixed(2),"seller":{"@id":SITE+"/#dentag"},
      "priceSpecification":{"@type":"UnitPriceSpecification","price":p.price.toFixed(2),"priceCurrency":"EUR","valueAddedTaxIncluded":false}}}));
  const graph={"@context":"https://schema.org","@graph":[org,brand,
    {"@type":"WebSite","@id":SITE+"/#site","url":SITE+"/","name":"RotoClick® Model System","inLanguage":LANGS,"publisher":{"@id":SITE+"/#dentag"}},
    {"@type":"WebPage","@id":SITE+URL[l],"url":SITE+URL[l],"name":S.title,"description":S.desc,"inLanguage":l,"isPartOf":{"@id":SITE+"/#site"},"about":{"@id":SITE+"/#brand"}},
    {"@type":"SoftwareApplication","name":"RotoClick Studio","url":"https://rotoclick.studio","applicationCategory":"DesignApplication","operatingSystem":"Web browser","description":strip(t('st_h')+' '+t('st_p')+' '+t('st_pay')),"publisher":{"@id":SITE+"/#dentag"}},
    {"@type":"ItemList","name":strip(t('shop_h')),"itemListElement":products.map((p,i)=>({"@type":"ListItem","position":i+1,"item":p}))},
    {"@type":"FAQPage","mainEntity":faq.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))}]};
  const head=`<title>${esc(S.title)}</title>
<meta name="description" content="${esc(S.desc)}">
<link rel="canonical" href="${SITE+URL[l]}">
${alt}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RotoClick® Model System">
<meta property="og:title" content="${esc(S.title)}">
<meta property="og:description" content="${esc(S.desc)}">
<meta property="og:url" content="${SITE+URL[l]}">
<meta property="og:image" content="${SITE}/img/h_1.jpg">
<meta property="og:locale" content="${LOC[l]}">
${LANGS.filter(x=>x!==l).map(x=>`<meta property="og:locale:alternate" content="${LOC[x]}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g,'\\u003c')}</script>`;
  h=h.replace('<!--SEO_HEAD-->',head);
  return h;
}
for(const l of LANGS){ const out=ROOT+(l==='it'?'/index.html':'/'+l+'/index.html'); fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,page(l)); console.log('scritto',path.relative(ROOT,out)); }
// sitemap con le alternative di lingua
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(ROOT+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l=>`<url><loc>${SITE+URL[l]}</loc><lastmod>${today}</lastmod>
${LANGS.map(x=>`  <xhtml:link rel="alternate" hreflang="${x}" href="${SITE+URL[x]}"/>`).join('\n')}
  <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/></url>`).join('\n')}
<url><loc>${SITE}/legal.html</loc><lastmod>${today}</lastmod></url>
</urlset>
`); console.log('scritto sitemap.xml');
