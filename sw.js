// العمل دون اتصال. القائمة والنسخة يكتبهما tools/build-sw.mjs — لا تعدّلهما يدويًا.
const VERSION="15df3071ef";
const ASSETS=[
 "./",
 "./app.js",
 "./art/characters.js",
 "./art/icons.js",
 "./art/map.js",
 "./art/pictures.js",
 "./art/samia.js",
 "./core/journey.js",
 "./core/pwa.js",
 "./core/qr.js",
 "./core/rewards.js",
 "./core/sound.js",
 "./core/store.js",
 "./core/ui.js",
 "./css/play.css",
 "./data/badges.js",
 "./data/characters.js",
 "./data/maps.js",
 "./data/questions/comprehension.json",
 "./data/questions/letters.json",
 "./data/questions/scratch.json",
 "./data/stations.js",
 "./games/choices.js",
 "./games/comprehension.js",
 "./games/engine.js",
 "./games/letters.js",
 "./games/registry.js",
 "./games/scratch.js",
 "./icons/apple-touch-icon.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/maskable-512.png",
 "./index.html",
 "./manifest.webmanifest",
 "./net/room.js",
 "./net/rtc.js",
 "./screens/games.js",
 "./screens/home.js",
 "./screens/join.js",
 "./screens/journey.js",
 "./screens/maps.js",
 "./screens/parts.js",
 "./screens/rewards.js",
 "./screens/room.js",
 "./screens/settings.js",
 "./screens/setup.js",
 "./screens/winners.js",
 "./styles.css"
];
const CACHE="tahadi-alabtal-"+VERSION;
self.addEventListener("install",e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("tahadi-alabtal-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  // صفحات التنقل (ومنها روابط ?join=) تفتح الواجهة المحفوظة دائمًا
  const key=e.request.mode==="navigate"?"./index.html":e.request;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)));
});
