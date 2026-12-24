const CACHE='gestao-integrada-v15';
const ARQUIVOS=["./", "./icon-512.png", "./icon.png", "./index.html", "./integracao.js", "./manifest.json", "./modulos/contas/index.html", "./modulos/contas/libs/jspdf.plugin.autotable.min.js", "./modulos/contas/libs/jspdf.umd.min.js", "./modulos/contas/script.js", "./modulos/contas/style.css", "./modulos/erp/index.html", "./modulos/erp/libs/jspdf.plugin.autotable.min.js", "./modulos/erp/libs/jspdf.umd.min.js", "./modulos/erp/script.js", "./modulos/erp/style.css", "./modulos/fiscal/index.html", "./modulos/fiscal/libs/jspdf.plugin.autotable.min.js", "./modulos/fiscal/libs/jspdf.umd.min.js", "./modulos/fiscal/script.js", "./modulos/fiscal/style.css", "./modulos/sistema/index.html", "./modulos/sistema/libs/html2pdf.bundle.min.js", "./modulos/sistema/libs/qrcode.js", "./modulos/sistema/script.js", "./modulos/sistema/style.css", "./ponte.js", "./script.js", "./style.css"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Código e telas: rede primeiro (atualização chega na hora), com o
  // cache como reserva offline. Antes era cache primeiro, o que podia
  // servir código antigo depois de publicar versão nova.
  if(e.request.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('.js')){
    e.respondWith(fetch(e.request).then(r=>{
      const copia=r.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copia));
      return r;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
