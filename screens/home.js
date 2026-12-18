import {load,settings} from "../core/store.js";
import {validJourney} from "../core/journey.js";
import {icon} from "../art/icons.js";
import {samiaSVG} from "../art/samia.js";
import {$} from "../core/ui.js";
export const nav=false;
export const logo=`<div class="logo"><svg class="logo-crown" viewBox="0 0 120 120" aria-hidden="true"><path d="M14 92L8 36L36 58L60 18L84 58L112 36L106 92Z" fill="#f2b705" stroke="#4a2a1c" stroke-width="5" stroke-linejoin="round"/></svg><h1><span>تحدي</span><b>الأبطال</b></h1></div>`;
export function render(app,{go}){
  const j=load("journey"),saved=validJourney(j)&&j.status==="playing",room=load("room");
  app.innerHTML=`<section class="home">
    <button class="round-btn home-sound" data-sound aria-label="الصوت">${icon(settings.sound?"sound":"mute")}</button>
    <div class="home-hero">${samiaSVG("welcome")}</div>
    <div class="home-main">${logo}
      <p class="ribbon">هيا يا بطل: ابدأ التحدي!</p>
      <button class="btn primary big" data-go="setup">${icon("chest")} ابدأ المغامرة</button>
      ${room?.code?`<button class="btn green" data-go="room">${icon("phones")} ارجع إلى اللمّة ${room.code}</button>`:""}
      ${saved?`<button class="btn green" id="resume">${icon("map")} أكمل رحلتك</button>`:""}
      <button class="btn blue" data-go="join">${icon("phones")} انضم بالكود</button>
    </div>
    <div class="home-menu">${[["games","pad","الألعاب"],["maps","map","الخرائط"],["rewards","trophy","جوائزي"],["settings","gear","إعدادات الأهل"]].map(([p,i,t])=>`<button class="tile" data-go="${p}">${icon(i)}<span>${t}</span></button>`).join("")}</div>
  </section>`;
  if(saved)$("#resume").onclick=()=>go("journey",{resume:true});
}
