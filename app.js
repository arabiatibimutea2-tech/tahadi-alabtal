// نقطة البداية: التنقل بين الشاشات فقط. كل شاشة في ملف مستقل داخل screens/
import {$,$$,closeDialogs,toast} from "./core/ui.js";
import {settings,saveSettings} from "./core/store.js";
import {play,hush} from "./core/sound.js";
import {pwa} from "./core/pwa.js";
import {icon} from "./art/icons.js";
import {homeScene} from "./art/map.js";
import * as home from "./screens/home.js";
import * as setup from "./screens/setup.js";
import * as journey from "./screens/journey.js";
import * as games from "./screens/games.js";
import * as maps from "./screens/maps.js";
import * as rewards from "./screens/rewards.js";
import * as parents from "./screens/settings.js";
import * as winners from "./screens/winners.js";
import * as room from "./screens/room.js";
import * as join from "./screens/join.js";

const screens={home,setup,journey,games,maps,rewards,settings:parents,winners,room,join};
const app=$("#app"),nav=$(".bottom-nav");
const navItems=[["home","home","الرئيسية"],["games","pad","الألعاب"],["maps","map","الخرائط"],["rewards","trophy","جوائزي"]];
let leave=null,now="";
nav.innerHTML=navItems.map(([p,i,t])=>`<button data-go="${p}" class="nav-item">${icon(i)}<span>${t}</span></button>`).join("");
$("#backdrop").innerHTML=homeScene();

export function go(page,args={}){
  const s=screens[page]||home;
  leave?.();leave=null;hush();closeDialogs();now=page;
  document.body.dataset.page=page;nav.hidden=!s.nav;
  $$(".nav-item",nav).forEach(b=>{const on=b.dataset.go===page;b.classList.toggle("active",on);on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
  app.scrollTop=0;window.scrollTo(0,0);app.innerHTML="";
  try{leave=s.render(app,{go,args})||null}
  catch(e){console.error(e);app.innerHTML=`<section class="page"><div class="card center"><h2>حدث خطأ بسيط</h2><p>لم يضع تقدّمك. ارجع إلى الرئيسية وحاول مرة أخرى.</p><button class="btn primary" data-go="home">الرئيسية</button></div></section>`}
}
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-go]");if(g){play("tap");go(g.dataset.go);return}
  if(e.target.closest("[data-sound]")){settings.sound=!settings.sound;saveSettings();$$("[data-sound]").forEach(b=>b.innerHTML=icon(settings.sound?"sound":"mute"));play("ok");toast(settings.sound?"تم تشغيل الصوت":"تم إيقاف الصوت")}
});
// التثبيت كتطبيق
addEventListener("beforeinstallprompt",e=>{e.preventDefault();pwa.prompt=e;dispatchEvent(new Event("pwa-ready"))});
addEventListener("appinstalled",()=>{pwa.prompt=null;toast("تم تثبيت تحدي الأبطال")});
if("serviceWorker" in navigator&&location.protocol!=="file:")addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(e=>console.warn("SW",e)));
addEventListener("unhandledrejection",e=>console.error("unhandled",e.reason));

const code=new URLSearchParams(location.search).get("join");
if(code!==null)go("join",{code});else go("home");
