/* ConvenioH12octubre · registra la caché local y recarga al actualizar el SW */
'use strict';
if('serviceWorker' in navigator){
  let refreshing=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(refreshing)return;
    if(/[?&]swupd=1(?:&|$|#)/.test(location.search+location.hash)) return;
    refreshing=true;
    location.reload();
  });
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  });
}
