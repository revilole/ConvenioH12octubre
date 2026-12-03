/* ConvenioH12octubre · web con contraseña.
   Caché nueva. Al activar se borran TODAS las cachés anteriores
   (incluida convenio-h12-ios-v1 … v5, que guardaban data.js en claro).
   Nunca se guarda el texto descifrado. */
'use strict';
const CACHE='convenio-h12-clave-v1';
const OLD=[
  'convenio-h12-ios-v1','convenio-h12-ios-v2','convenio-h12-ios-v3',
  'convenio-h12-ios-v4','convenio-h12-ios-v5',
  'limpi-h12-clave-v1'
];
const ASSETS=[
  './',
  './index.html',
  './app.css',
  './ios.css',
  './lock.css',
  './lock.js',
  './vault.json',
  './engine.js',
  './icons.js',
  './icons_base.js',
  './app.js',
  './sw-register.js',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './uso-logo.jpg',
  './click.ogg',
  './cheer.ogg',
  './intro.ogg',
  './fonts/Anton-Regular.ttf',
  './fonts/BarlowCondensed-Bold.ttf',
  './fonts/BarlowCondensed-BoldItalic.ttf',
  './fonts/BarlowCondensed-SemiBold.ttf',
  './fonts/PressStart2P-Regular.ttf',
  './fonts/LICENCIAS.txt'
];

function isForbidden(url){
  try{
    const p=new URL(url, self.location.href).pathname;
    return /\/data\.js$/i.test(p) || /\/tablas_uso\//i.test(p);
  }catch(e){return false}
}

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.all(ASSETS.map(async a=>{
      try{
        const res=await fetch(a,{cache:'no-store'});
        if(res.ok) await c.put(a,res);
      }catch(err){}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.map(k=>{
      if(k===CACHE)return;
      return caches.delete(k);
    }));
    /* por si alguna clave no coincidiera con el filtro, bórralas de forma explícita */
    await Promise.all(OLD.map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(isForbidden(req.url)){
    e.respondWith(fetch(req).catch(()=>new Response('',{status:404,statusText:'Not Found'})));
    return;
  }
  /* Las páginas HTML se piden a la red primero, para no servir el index viejo en claro. */
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const res=await fetch(req,{cache:'no-store'});
        if(res&&res.ok) return res;
      }catch(err){}
      return (await caches.match('./index.html'))||(await caches.match('./'))||new Response('',{status:504});
    })());
    return;
  }
  e.respondWith((async()=>{
    const cached=await caches.match(req,{ignoreSearch:true});
    if(cached)return cached;
    try{ return await fetch(req); }
    catch(err){ throw err; }
  })());
});
