import {header} from "../core/ui.js";
import {rewards} from "../core/store.js";
import {badges} from "../data/badges.js";
import {icon} from "../art/icons.js";
export const nav=true;
export function render(app){
  app.innerHTML=`<section class="page">${header("جوائزي")}
    <div class="trophy"><span class="rays"></span>${icon("trophy")}<p class="ribbon red">${rewards.badges.length?"بطل التحدي":"أول جائزة بانتظارك"}</p><div class="totals"><span>${icon("star")}<b>${rewards.stars}</b><small>نجمة</small></span><span>${icon("bolt")}<b>${rewards.points}</b><small>نقطة</small></span><span>${icon("chest")}<b>${rewards.treasures}</b><small>كنز</small></span></div></div>
    <h2 class="section-title">الشارات</h2><div class="reward-grid">${badges.map(b=>{const got=rewards.badges.includes(b.name),v=Math.min(b.need,b.value(rewards));return `<div class="badge-card ${got?"got":""}"><span class="medal" style="--c:${b.color}">${icon(b.icon)}</span><b>${b.name}</b><small>${b.text}</small>${got?`<em>حصلت عليها</em>`:`<span class="progress"><i style="width:${v/b.need*100}%"></i></span><small>${v} من ${b.need}</small>`}</div>`}).join("")}</div>
    <h2 class="section-title">الخرائط المكتملة</h2><div class="card center">${rewards.maps.length?rewards.maps.map(m=>`<span class="tag rest">${icon("chest")} ${m}</span>`).join(" "):"لم تكمل خريطة بعد. الكنز ينتظرك!"}</div></section>`;
}
