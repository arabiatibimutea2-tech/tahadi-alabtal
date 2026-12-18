import {header} from "../core/ui.js";
import {rewards} from "../core/store.js";
import {maps} from "../data/maps.js";
import {mapThumb} from "../art/map.js";
import {icon} from "../art/icons.js";
import {play} from "../core/sound.js";
import {legend} from "./parts.js";
export const nav=true;
export function render(app,{go}){
  app.innerHTML=`<section class="page">${header("الخرائط")}<div class="map-grid">${maps.map(m=>`<div class="card map-card"><span class="thumb">${mapThumb(m.id)}</span><b>${m.name}</b>${rewards.maps.includes(m.name)?`<span class="tag rest">${icon("chest")} فُتح الكنز</span>`:`<span class="muted">الكنز ينتظرك</span>`}<button class="btn primary" data-map="${m.id}">العب هنا</button></div>`).join("")}</div>
  <div class="button-row"><button class="btn light" id="legend">${icon("gift")} ما معنى المحطات؟</button></div></section>`;
  app.querySelectorAll("[data-map]").forEach(b=>b.onclick=()=>{play("tap");go("setup",{mapId:b.dataset.map})});
  app.querySelector("#legend").onclick=legend;
}
