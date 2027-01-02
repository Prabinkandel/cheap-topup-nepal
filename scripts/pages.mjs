import { build } from 'vite';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

await build({build:{ssr:'src/render.tsx',outDir:'.render',emptyOutDir:true,rollupOptions:{output:{entryFileNames:'render.mjs'}}}});
const {routes,origin,render}=await import(pathToFileURL('.render/render.mjs'));
const html=readFileSync('dist/index.html','utf8');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
for(const route of routes){
  const {path,view}=route;
  const title=escape(route.title), description=escape(route.description);
  const url=origin+path;
  const meta=`<title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Cheap TopUp Nepal">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta name="twitter:card" content="summary">`;
  const page=html.replace(/<title>.*?<\/title>\s*<meta name="description"[^>]*>/s,()=>meta)
    .replace('<div id="root"></div>',()=>'<div id="root">'+render(view)+'</div>');
  if(!page.includes('<h1')||!page.includes('rel="canonical"'))throw Error(path);
  for (const [,link] of page.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
    if (!routes.some(r=>r.path===link) && !existsSync('dist'+link)) throw Error(path+' links to missing '+link);
  }
  const file='dist'+(path==='/'?'/index':path)+'.html';
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,page);
}
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>'<url><loc>'+origin+r.path+'</loc></url>').join('\n')+'\n</urlset>');
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
console.log('Generated',routes.length,'public pages');
