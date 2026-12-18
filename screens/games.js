import {$,esc,header} from "../core/ui.js";
import {settings} from "../core/store.js";
import {getGames,startGame,tryQuestion,gameInfo,answerText} from "../games/engine.js";
import {comingSoon} from "../games/registry.js";
import {award} from "../core/rewards.js";
import {icon,starCount} from "../art/icons.js";
import {samiaFace} from "../art/samia.js";
import {play} from "../core/sound.js";
import {loading,loadError} from "./journey.js";
import {praise,cheer,pickOne,badgePopup} from "./parts.js";
export const nav=true;
let level="6-7";
export function render(app,{go}){
  let game,alive=true;
  function library(){
    document.querySelector(".bottom-nav").hidden=false;
    app.innerHTML=`<section class="page">${header("الألعاب")}<div class="seg wide" role="group" aria-label="مستوى القراءة">${[["6-7","6–7 سنوات"],["8-10","8–10 سنوات"]].map(([v,t])=>`<button data-lv="${v}" class="${level===v?"on":""}" aria-pressed="${level===v}">${t}</button>`).join("")}</div>
    <div class="library">${getGames().map(g=>`<button class="game-card" style="--tint:${g.color}" data-try="${g.id}">${icon(g.icon)}<b>${g.name}</b><span>${g.description}</span><small>${g.age}</small><em class="btn blue small">جرّب اللعبة</em></button>`).join("")}
    ${comingSoon.map(n=>`<div class="game-card soon">${icon("lock")}<b>${n}</b><small>قريبًا</small></div>`).join("")}</div></section>`;
    app.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{play("tap");level=b.dataset.lv;library()});
    app.querySelectorAll("[data-try]").forEach(b=>b.onclick=()=>{play("tap");start(b.dataset.try)});
  }
  async function start(id){
    document.querySelector(".bottom-nav").hidden=true;
    try{await loading(app,"نجهّز اللعبة...")}catch(e){console.error(e);if(alive)loadError(app,go);return}
    if(!alive)return;
    app.innerHTML=`<section class="page try"><div class="sheet flat"><div id="mount"></div><div id="feedback" aria-live="assertive"></div></div></section>`;question(id);
  }
  function question(id){
    const q=tryQuestion(id,level);$("#feedback").innerHTML="";
    game=startGame($("#mount"),{gameId:id,q,seconds:+settings.timer||0,onQuit:library,onAnswer:r=>{
      const badges=r.ok?award({game:id,ok:true,stars:1,points:r.hint?10:15}):[];
      game.show(r.value);play(r.ok?"ok":"no");
      $("#feedback").innerHTML=`<div class="feedback ${r.ok?"good":"try"}">${samiaFace(r.ok?"happy":"calm")}<b>${r.ok?pickOne(praise):r.timeout?"انتهى الوقت!":pickOne(cheer)}</b>${r.ok?starCount("+1"):`<span>الإجابة الصحيحة: <strong>${answerText(q)}</strong></span>`}<div class="button-row tight"><button class="btn primary" id="more">سؤال آخر</button><button class="btn light" id="lib">المكتبة</button></div></div>`;
      $("#feedback").scrollIntoView({block:"end",behavior:"smooth"});
      $("#more").onclick=()=>{play("tap");scrollTo(0,0);question(id)};$("#lib").onclick=()=>{play("tap");library()};badgePopup(badges);
    }});
  }
  library();
  return ()=>{alive=false;game?.stop()};
}
