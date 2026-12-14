/* Système — fonctionnement hors ligne. Réseau d'abord (pour recevoir les mises à jour), copie locale si pas de connexion. */
const CACHE="systeme-v60";
const FICHIERS=["./","./index.html","./manifest.webmanifest","./icon-192-v2.png","./icon-512-v2.png","./apple-touch-icon-v2.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
});

/* ===== Notifications push du Système ===== */
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={titre:"[SYSTÈME]",corps:e.data?e.data.text():""}}
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cl=>{
    // si l'appli est déjà ouverte et au premier plan sur cet appareil, l'alerte s'affiche déjà dans l'appli
    if(!d.toujours&&cl.some(c=>c.focused&&c.visibilityState==="visible"))return;
    return self.registration.showNotification(d.titre||"[SYSTÈME]",{body:d.corps||"",icon:"icon-192-v2.png",badge:"icon-192-v2.png",tag:d.tag||undefined,data:{vue:d.vue||null}});
  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const vue=e.notification.data&&e.notification.data.vue;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cl=>{
    const c=cl.find(x=>"focus" in x);
    if(c){if(vue)c.postMessage({vue});return c.focus()}
    return self.clients.openWindow("./"+(vue?"?vue="+encodeURIComponent(vue):""));
  }));
});
