import {load,remove} from "../core/store.js";
import {ranking} from "../core/journey.js";
import {esc,confetti,$} from "../core/ui.js";
import {characterSVG} from "../art/characters.js";
import {icon,starCount} from "../art/icons.js";
import {play} from "../core/sound.js";
export const nav=false;
export function board(j,buttons){
  const r=ranking(j),top=r[0],won=j.winner!==null,solo=r.length===1;
  return `<section class="page winners"><h1 class="wood gold">أبطال اليوم</h1>
    <div class="podium">${r.slice(0,3).map((p,k)=>`<div class="pod p${k+1}" style="--c:${p.color}">${k===0?icon("crown"):""}${characterSVG(p.avatar,{pose:k===0?"win":k===1?"cheer":"stand"})}<b>${esc(p.name)}</b>${starCount(p.stars)}<small>${p.points} نقطة</small><i>${k+1}</i></div>`).join("")}</div>
    ${r.length>3?`<div class="card">${r.slice(3).map((p,k)=>`<div class="rank-row"><b>${k+4}. ${esc(p.name)}</b><span>${starCount(p.stars)} <small>${p.points} نقطة</small></span></div>`).join("")}</div>`:""}
    <p class="ribbon gold">${won?`${icon("chest")} ${solo?"وصلت إلى الكنز يا":"بطل التحدي:"} ${esc(top.name)}`:solo?"رحلة جميلة! عد لتفتح الكنز":`الأقرب إلى الكنز: ${esc(top.name)}`}</p>
    <div class="button-row">${buttons}</div></section>`;
}
export function render(app,{go}){
  const j=load("journey");if(!j?.players?.length){queueMicrotask(()=>go("home"));return}
  app.innerHTML=board(j,`<button class="btn primary big" data-go="setup">العب من جديد</button><button class="btn blue" data-go="home">الرئيسية</button>`);
  if(j.winner!==null){play("win");confetti()}
  remove("journey");
}
