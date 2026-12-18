// أجزاء مشتركة بين الرحلة على جهاز واحد واللمّة بالكود
import {dialog,esc} from "../core/ui.js";
import {icon,starCount} from "../art/icons.js";
import {avatarSVG} from "../art/characters.js";
import {gifts,stationTypes} from "../data/stations.js";
import {play} from "../core/sound.js";
export const strip=(players,turn)=>`<div class="player-strip">${players.map((p,i)=>`<span class="player-chip ${i===turn?"current":""}" style="--c:${p.color}">${avatarSVG(p.avatar)}<span><b>${esc(p.name)}</b>${starCount(p.stars)}</span></span>`).join("")}</div>`;
export const praise=["أحسنت يا بطل!","رائع جدًا!","إجابة ممتازة!","يا لك من قارئ!","واصل التألق!"];
export const cheer=["محاولة جميلة!","لا بأس يا بطل!","اقتربت كثيرًا!"];
export const pickOne=a=>a[Math.floor(Math.random()*a.length)];
export const stationArt={surprise:"gift",rest:"tent",challenge:"bolt"};
/** نافذة عند الوصول إلى محطة خاصة */
export async function landing(ev,name,{room=false}={}){
  if(!ev.landing||!stationTypes[ev.landing].text)return;
  const t=stationTypes[ev.landing],g=gifts.find(x=>x.id===ev.gift);play("gift");
  const text=ev.landing==="rest"&&room?"استرح يا بطل! تلميحك القادم مجاني.":t.text;
  const p=dialog({art:icon(g?g.icon:stationArt[ev.landing]),title:t.name,body:`<p><b>${esc(name)}</b></p><p>${g?g.text:text}</p>`,buttons:[{label:"هيا!",value:true,cls:"primary"}]});
  return p;
}
export const badgePopup=async list=>{for(const b of list){play("gift");await dialog({art:`<span class="medal" style="--c:${b.color}">${icon(b.icon)}</span>`,title:"شارة جديدة!",body:`<p><b>${b.name}</b></p><p>${b.text}</p>`,buttons:[{label:"رائع!",value:true,cls:"primary"}]})}};
export const legend=()=>dialog({title:"محطات الخريطة",body:`<ul class="legend">${Object.entries(stationArt).map(([k,i])=>`<li>${icon(i)}<span><b>${stationTypes[k].name}</b><br>${{surprise:"نجوم أو خطوة أو درع محاولة ثانية",rest:"السؤال القادم بلا مؤقت وتلميحه مجاني",challenge:"الإجابة الصحيحة القادمة = محطتان ونجمتان"}[k]}</span></li>`).join("")}<li>${icon("chest")}<span><b>الكنز</b><br>أول من يصل يفتح الصندوق</span></li></ul>`});
