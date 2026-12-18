// الرحلة على جهاز واحد: فردي، بالدور، فرق
import {$,$$,esc,wait,dialog,reduced} from "../core/ui.js";
import {load,save,settings} from "../core/store.js";
import {actor,currentMember,nextQuestion,applyResult,advanceTurn,stationOf,validJourney} from "../core/journey.js";
import {award,awardTreasure} from "../core/rewards.js";
import {loadGames,bank,startGame,answerText} from "../games/engine.js";
import {mountMap} from "../art/map.js";
import {avatarSVG} from "../art/characters.js";
import {samiaSVG,samiaFace} from "../art/samia.js";
import {icon,starCount} from "../art/icons.js";
import {getMap} from "../data/maps.js";
import {play} from "../core/sound.js";
import {strip,praise,cheer,pickOne,landing,badgePopup,legend} from "./parts.js";
export const nav=false;
export function loading(app,text="جاري تحميل المغامرة..."){
  app.innerHTML=`<section class="loading"><h1 class="loading-title">${text}</h1><div class="progress"><i></i></div><div class="loading-walk">${samiaSVG("welcome")}<span class="dots"></span>${icon("chest")}</div></section>`;
  return loadGames(p=>{const b=$(".progress i",app);if(b)b.style.width=p*100+"%"}).then(()=>wait(reduced()?0:700));
}
export const loadError=(app,go)=>{app.innerHTML=`<section class="page"><div class="card center"><h2>تعذّر تحميل الأسئلة</h2><p>افتح التطبيق مرة واحدة مع الإنترنت ليعمل بعدها دون اتصال.</p><button class="btn primary" data-go="home">الرئيسية</button></div></section>`};
export function render(app,{go}){
  const j=load("journey");if(!validJourney(j)||j.status!=="playing"){queueMicrotask(()=>go("setup"));return}
  let alive=true,map,game,busy=false;
  const shown=()=>({mapId:j.mapId,stations:j.stations,turn:j.turn,players:j.players.map(p=>({...p}))});
  const persist=()=>save("journey",j);
  loading(app).then(()=>alive&&main(),e=>{console.error(e);alive&&loadError(app,go)});
  function main(){
    app.innerHTML=`<section class="journey"><header class="play-bar"><button class="round-btn red" id="exit" aria-label="خروج">${icon("close")}</button><div id="strip"></div><button class="round-btn" data-sound aria-label="الصوت">${icon(settings.sound?"sound":"mute")}</button></header>
      <div class="map-box" id="map"></div><footer class="play-foot" id="foot"></footer><div class="q-overlay" id="challenge" hidden></div></section>`;
    $("#exit").onclick=exit;refresh();
  }
  function refresh(){
    map?.destroy();$("#strip").innerHTML=strip(j.players,j.turn);map=mountMap($("#map"),shown());foot();
  }
  function foot(){
    const p=actor(j),m=currentMember(p),t=stationOf(j,p);
    $("#foot").innerHTML=`<div class="turn-info">${avatarSVG(p.avatar)}<span><small>${j.players.length>1?"الدور على":"هيا يا"}</small><b>${esc(p.name)}</b>${m?`<em>يلعب: ${esc(m)}</em>`:""}</span>
      ${t==="challenge"?`<span class="tag challenge">${icon("bolt")} تحدٍّ</span>`:""}${p.shield?`<span class="tag">${icon("shield")} درع</span>`:""}${p.rest?`<span class="tag rest">${icon("tent")} مرتاح</span>`:""}</div>
      <button class="btn primary big" id="turn">${j.players.length>1?"دوري":"ابدأ التحدي"}</button><button class="round-btn light" id="legend" aria-label="شرح المحطات">؟</button>`;
    $("#turn").onclick=ask;$("#legend").onclick=legend;
  }
  function ask(){
    if(busy)return;busy=true;play("tap");
    const idx=j.turn,p=j.players[idx],n=nextQuestion(j,p.level,bank);persist();
    const challenge=stationOf(j,p)==="challenge",m=currentMember(p),sheet=$("#challenge");
    sheet.hidden=false;sheet.innerHTML=`<div class="sheet"><div class="sheet-head" style="--c:${p.color}">${avatarSVG(p.avatar)}<b>${esc(m?`${m} – ${p.name}`:p.name)}</b>${starCount(p.stars)}<button class="round-btn red small" id="closeQ" aria-label="خروج من السؤال">${icon("close")}</button></div><div id="mount"></div><div id="feedback" aria-live="assertive"></div></div>`;
    sheet.scrollTop=0;
    $("#closeQ").onclick=async()=>{const ok=await dialog({title:"الخروج من السؤال؟",body:"<p>سيبقى الدور لك بسؤال جديد.</p>",buttons:[{label:"أكمل السؤال",value:null,cls:"primary"},{label:"خروج",value:true}]});if(ok&&!game?.over){game.stop();closeSheet()}};
    game=startGame($("#mount"),{...n,seconds:p.rest?0:+settings.timer||0,challenge,onAnswer:r=>answered(idx,n,r)});
  }
  function closeSheet(){const s=$("#challenge");if(s){s.hidden=true;s.innerHTML=""}busy=false}
  async function answered(idx,{gameId,q},r){
    game.over=true;$$(".overlay").forEach(o=>o.remove());$("#closeQ").hidden=true;
    const p=j.players[idx],visual=shown(),ev=applyResult(j,idx,r.timeout?{ok:false}:r);
    const badges=r.ok?award({game:gameId,ok:true,stars:ev.stars,points:ev.points,streak:p.streak}):[];
    if(ev.finished)badges.push(...awardTreasure(getMap(j.mapId).name));
    if(!ev.retry&&!ev.finished)advanceTurn(j);
    persist();game.show(r.value);play(r.ok?"ok":"no");
    $("#feedback").innerHTML=`<div class="feedback ${r.ok?"good":"try"}">${samiaFace(r.ok?"happy":"calm")}<b>${r.ok?pickOne(praise):r.timeout?"انتهى الوقت!":pickOne(cheer)}</b>${r.ok?`<span>${starCount("+"+(ev.challenge?2:1))}${ev.streakBonus?" + نجمة التركيز":""}</span>`:ev.retry?`<span>${icon("shield")} درعك يمنحك محاولة ثانية!</span>`:`<span>الإجابة الصحيحة: <strong>${answerText(q)}</strong></span>`}<button class="btn primary" id="cont">متابعة</button></div>`;
    $("#feedback").scrollIntoView({block:"end",behavior:"smooth"});$("#cont").focus({preventScroll:true});
    await new Promise(done=>$("#cont").onclick=done);if(!alive)return;
    play("tap");closeSheet();busy=true;
    if(ev.retry){foot();busy=false;return ask()}
    if(r.ok){
      $("#turn").disabled=true;map.destroy();map=mountMap($("#map"),visual);
      await wait(250);await map.move(idx,ev.to);if(!alive)return;
      await landing(ev,p.name);if(!alive)return;
      if(ev.bonusTo!==null)await map.move(idx,ev.bonusTo);if(!alive)return;
    }
    await badgePopup(badges);if(!alive)return;
    busy=false;if(ev.finished)return go("winners");refresh();
  }
  async function exit(){
    play("tap");
    const v=await dialog({art:icon("map"),title:"ماذا تريد؟",body:"<p>رحلتك محفوظة ويمكنك إكمالها لاحقًا.</p>",buttons:[{label:"أكمل اللعب",value:null,cls:"primary"},{label:"احفظ واخرج",value:"home",cls:"blue"},{label:"إنهاء الرحلة",value:"end"}]});
    if(v==="home")go("home");
    if(v==="end"){j.status="done";persist();go("winners")}
  }
  return ()=>{alive=false;game?.stop();map?.destroy()};
}
