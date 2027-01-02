import { build } from 'vite';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

await build({build:{ssr:'src/render.tsx',outDir:'.render',emptyOutDir:true,rollupOptions:{output:{entryFileNames:'render.mjs'}}}});
const {routes,origin,render,jsonLd}=await import(pathToFileURL('.render/render.mjs'));
const html=readFileSync('dist/index.html','utf8');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
// Resolve each route's real product image from the hashed build assets for OG/schema.
const assetFiles=readdirSync('dist/assets');
const imageFor=name=>{
  const file=assetFiles.find(f=>f.startsWith(name+'-')&&f.endsWith('.webp'));
  return origin+(file?'/assets/'+file:'/favicon.svg');
};
for(const route of routes){
  const {path,view}=route;
  const title=escape(route.title), description=escape(route.description);
  const url=origin+path, image=imageFor(route.image);
  const schema=jsonLd(route,image)
    .map(o=>`<script type="application/ld+json">${JSON.stringify(o).replaceAll('<','\\u003c')}</script>`).join('\n    ');
  const meta=`<title>${title}</title>
    <meta name="description" content="${description}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="en-NP" href="${url}">
    <link rel="alternate" hreflang="x-default" href="${url}">
    <meta property="og:type" content="${view.kind==='game'||view.kind==='sub'?'product':'website'}">
    <meta property="og:site_name" content="Cheap TopUp Nepal">
    <meta property="og:locale" content="en_NP">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:alt" content="${title}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    ${schema}`;
  const page=html.replace(/<title>.*?<\/title>\s*<meta name="description"[^>]*>/s,()=>meta)
    .replace('<div id="root"></div>',()=>'<div id="root">'+render(view)+'</div>');
  if(!page.includes('<h1')||!page.includes('rel="canonical"'))throw Error(path);
  for (const [,link] of page.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
    if (!routes.some(r=>r.path===link) && !['/track','/checkout','/admin'].includes(link) && !existsSync('dist'+link)) throw Error(path+' links to missing '+link);
  }
  const file='dist'+(path==='/'?'/index':path)+'.html';
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,page);
}
const lastmod=new Date().toISOString().slice(0,10);
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>`<url><loc>${origin+r.path}</loc><lastmod>${lastmod}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`).join('\n')+'\n</urlset>');
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /checkout\nDisallow: /track\n\nSitemap: '+origin+'/sitemap.xml\n');
console.log('Generated',routes.length,'public pages');
