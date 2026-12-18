// شاشة المضيف في «اللمّة بالكود» (التابلت أو الشاشة المعروضة للجميع)
import {$,$$,esc,wait,dialog,toast,confetti,keepAwake,cleanName} from "../core/ui.js";
import {load,save,settings} from "../core/store.js";
import {actor,TEAM_COLORS} from "../core/journey.js";
import {award,awardTreasure,awardRoom} from "../core/rewards.js";
import {loadGames,bank,moduleOf,startGame,gameInfo,answerText,askedBySamia} from "../games/engine.js";
import {Room,HOST} from "../net/room.js";
import {supported} from "../net/rtc.js";
import {qrSVG} from "../core/qr.js";
import {mountMap} from "../art/map.js";
import {avatarSVG} from "../art/characters.js";
import {samiaFace} from "../art/samia.js";
import {icon,starCount} from "../art/icons.js";
import {getMap} from "../data/maps.js";
import {play} from "../core/sound.js";
import {strip,landing,legend,badgePopup} from "./parts.js";
import {pickCharacter} from "./setup.js";
import {loading,loadError} from "./journey.js";
import {board} from "./winners.js";
export const nav=false;
let room=null; // تبقى اللمّة مفتوحة لو انتقل المضيف إلى الرئيسية ورجع
const ruleText={fast:{solo:"أسرع بطل",teams:"أسرع فريق"},turn:{solo:"بطل واحد يلعب",teams:"فريق واحد يلعب"}};
export const joinURL=code=>{const u=new URL(location.href);const b=u.searchParams.get("broker");u.hash="";u.search="";u.pathname=u.pathname.replace(/index\.html$/,"");u.searchParams.set("join",code);if(b)u.searchParams.set("broker",b);return u.href};
export function render(app,{go,args}){
  let alive=true,map,game,clock,busy=false;
  const deps={bank,check:(g,q,v)=>moduleOf(g).check(q,v),onChange:()=>{}};
  if(!supported()){app.innerHTML=`<section class="page"><div class="card center"><h2>هذا المتصفح لا يدعم اللعب بالكود</h2><button class="btn primary" data-go="home">الرئيسية</button></div></section>`;return}
  loading(app,"نجهّز اللمّة...").then(()=>{
    if(!alive)return;
    if(args.create){room?.close();room=new Room({...args.create,seconds:+settings.timer||0},deps);room.open()}
    else if(!room||room.closed){room=Room.restore(deps);if(!room)return go("setup");room.open()}
    room.onChange=changed;keepAwake(true);draw();
  },e=>{console.error(e);alive&&loadError(app,go)});

  function changed(what,d){
    if(!alive)return;
    if(what==="joined"){play("join");toast(`انضم: ${d.name}`)}
    if(what==="phase")return draw();
    const s=$("#netState");if(s)s.outerHTML=netState();
    if(room.phase==="lobby")lobbyList();
    if(room.phase==="question")answers();
    if(room.phase==="map"&&!busy)mapFoot();
    const n=$("#devCount");if(n)n.textContent=online();
    if($("#devPanel"))$("#devPanel").innerHTML=deviceRows();
  }
  const online=()=>Object.values(room.devices).filter(d=>d.online&&d.active).length;
  const netState=()=>`<span id="netState" class="net ${room.status}">${room.status==="ok"?"متصل":room.status==="down"?"يعيد الاتصال...":"جاري الاتصال..."}</span>`;
  function draw(){
    clearInterval(clock);game?.stop();game=null;map?.destroy();map=null;
    if(room.phase!=="result")busy=false;
    ({lobby,map:mapView,question,result,final})[room.phase]();
  }
  // ---------- غرفة الانتظار ----------
  function lobby(){
    const url=joinURL(room.code),teams=room.format==="teams";
    app.innerHTML=`<section class="page lobby"><header class="page-head"><button class="round-btn red" id="exit" aria-label="إغلاق اللمّة">${icon("close")}</button><h1 class="wood">${ruleText[room.rule][room.format]}</h1><button class="round-btn" data-sound aria-label="الصوت">${icon(settings.sound?"sound":"mute")}</button></header>
      <div class="lobby-cols"><div class="card center code-card"><p>افتح «تحدي الأبطال» واختر «انضم بالكود»</p><div class="code" dir="ltr" aria-label="كود اللمّة">${room.code}</div>${qrSVG(url)}<p class="muted">أو صوّر الرمز بكاميرا الجوال</p>
        <div class="button-row tight"><button class="btn blue" id="share">${icon("share")} شارك الرابط</button></div>${netState()}</div>
      <div class="card"><div class="host-note">${samiaFace("welcome")}<b>أهلًا بالأبطال! من يلعب معنا؟</b></div><h2 class="card-title">الأبطال المنضمون</h2><div id="joined"></div>
        <button class="btn light add" id="hostPlay"></button></div></div>
      <footer class="sticky-foot"><p class="muted" id="why"></p><button class="btn primary big" id="start">ابدأ الرحلة ${icon("next")}</button></footer></section>`;
    $("#exit").onclick=exit;
    $("#share").onclick=async()=>{const text=`انضموا إلى لمّة «تحدي الأبطال» بالكود ${room.code}`;
      if(navigator.share){try{await navigator.share({title:"تحدي الأبطال",text,url});return}catch(e){if(e.name==="AbortError")return}}
      try{await navigator.clipboard.writeText(`${text}\n${url}`);toast("تم نسخ الرابط")}catch{dialog({title:"رابط الانضمام",body:`<input class="copy" dir="ltr" readonly value="${esc(url)}">`})}};
    $("#hostPlay").onclick=async()=>{
      if(room.devices[HOST]){room.removeDevice(HOST,false);return}
      const me=load("me")||{},avatar=await pickCharacter(me.avatar||"reem");if(!avatar||!alive)return;
      const v=await dialog({art:avatarSVG(avatar),title:"ما اسمك يا بطل؟",body:`<label class="field">الاسم المستعار<input maxlength="18" value="${esc(me.name||"")}"></label>${teams?`<div class="team-pick">${room.teams.map((t,i)=>`<label class="choice" style="--c:${TEAM_COLORS[i]}"><input type="radio" name="tm" value="${i}" ${i?"":"checked"}>${esc(t.name)}</label>`).join("")}</div>`:""}`,
        buttons:[{label:"سألعب!",cls:"primary",read:b=>({name:cleanName(b.querySelector("input").value,"المضيف"),team:teams?+b.querySelector("[name=tm]:checked").value:null})},{label:"إلغاء",value:null}]});
      if(!v||!alive)return;save("me",{name:v.name,avatar});room.setDevice(HOST,{...v,avatar});
    };
    $("#start").onclick=()=>{const w=room.ready();if(w)return toast(w);play("tap");room.start()};
    lobbyList();
  }
  function lobbyList(){
    const L=Object.entries(room.devices),row=([k,d])=>`<li class="${d.online?"":"off"}">${avatarSVG(d.avatar)}<b>${esc(d.name)}</b>${d.online?"":"<small>غير متصل</small>"}<button class="remove" data-kick="${k}" aria-label="إزالة ${esc(d.name)}">${icon("close")}</button></li>`;
    $("#joined").innerHTML=room.format==="teams"?room.teams.map((t,i)=>`<div class="team-box" style="--c:${TEAM_COLORS[i]}"><b>${esc(t.name)}</b><ul>${L.filter(([,d])=>d.team===i).map(row).join("")||`<li class="empty">بانتظار الأبطال...</li>`}</ul></div>`).join(""):`<ul class="joined">${L.map(row).join("")||`<li class="empty">بانتظار الأبطال...</li>`}</ul>`;
    $$("[data-kick]").forEach(b=>b.onclick=()=>room.removeDevice(b.dataset.kick));
    $("#hostPlay").innerHTML=room.devices[HOST]?`${icon("minus")} لن ألعب من هذا الجهاز`:`${icon("plus")} سألعب من هذا الجهاز أيضًا`;
    const w=room.ready();$("#why").textContent=w;$("#start").classList.toggle("dim",!!w);
    const c=$(".code");if(c&&c.textContent!==room.code){lobby()}
  }
  // ---------- الخريطة ----------
  const j=()=>room.journey;
  const bar=()=>`<header class="play-bar"><button class="round-btn red" id="exit" aria-label="خروج">${icon("close")}</button><div id="strip">${strip(j().players,room.rule==="turn"?j().turn:-1)}</div><button class="round-btn" id="devices" aria-label="الأجهزة">${icon("devices")}<i id="devCount">${online()}</i></button></header>`;
  const snapshot=()=>({mapId:j().mapId,stations:j().stations,turn:room.rule==="turn"?j().turn:-1,players:j().players.map(p=>({...p}))});
  function bindBar(){$("#exit").onclick=exit;$("#devices").onclick=devices}
  function mapView(){
    app.innerHTML=`<section class="journey">${bar()}<div class="map-box" id="map"></div><footer class="play-foot" id="foot"></footer></section>`;
    bindBar();map=mountMap($("#map"),snapshot());mapFoot();
  }
  function mapFoot(){
    const p=actor(j()),fast=room.rule==="fast",can=fast?online()>0:room.canPlay(j().turn);
    $("#foot").innerHTML=`<div class="turn-info">${fast?icon("bolt"):avatarSVG(p.avatar)}<span><small>${fast?ruleText.fast[room.format]:"الدور على"}</small><b>${fast?"استعدوا جميعًا!":esc(p.name)}</b>${can?"":`<em>غير متصل الآن</em>`}</span></div>
      <button class="btn primary big" id="ask" ${can?"":"disabled"}>${j().used.length?"السؤال التالي":"السؤال الأول"}</button>${fast?"":`<button class="round-btn light" id="skip" aria-label="تخطي الدور">${icon("skip")}</button>`}<button class="round-btn light" id="legend" aria-label="شرح المحطات">؟</button>`;
    $("#ask").onclick=()=>{play("tap");room.ask()};$("#legend").onclick=legend;const s=$("#skip");if(s)s.onclick=()=>room.skip();
  }
  // ---------- السؤال ----------
  function question(){
    const c=room.current,g=gameInfo(c.gameId),mod=moduleOf(c.gameId),mine=room.eligible(HOST)&&!c.locked[HOST];
    app.innerHTML=`<section class="journey stage">${bar()}<div class="stage-body"><div class="sheet flat"><div id="who" class="who"></div><div id="mount"></div></div><div id="answers" class="answers-state"></div></div>
      <footer class="play-foot"><div id="clock"></div><button class="btn light" id="reveal">أظهر الإجابة وتابع</button></footer></section>`;
    bindBar();$("#reveal").onclick=()=>room.resolve(null);
    if(mine)hostGame(0);
    else{$("#mount").innerHTML=`<section class="game" style="--tint:${g.color}"><div class="game-bar"><span class="game-name">${icon(g.icon)} ${g.name}</span></div><div class="game-body">${mod.display(c.q)}</div></section>`;askedBySamia($("#mount"))}
    $("#who").innerHTML=room.rule==="fast"?`${icon("bolt")} ${ruleText.fast[room.format]} يتقدّم!`:`يلعب الآن: <b>${esc(actor(j()).name)}</b>`;
    if(c.ends)clock=setInterval(()=>{const s=Math.max(0,Math.ceil((c.ends-Date.now())/1000)),b=$("#clock");if(b)b.innerHTML=`<span class="timer ${s<=5?"low":""}"><i style="width:${s/c.seconds*100}%"></i><b>${s}</b></span>`},250);
    answers();
  }
  let hostTry=0;
  function hostGame(n){
    const c=room.current;hostTry=n;
    game=startGame($("#mount"),{gameId:c.gameId,q:c.q,challenge:false,onAnswer:r=>{const g=game;room.answer(HOST,{qid:c.qid,value:r.value,hint:r.hint});
      if(room.phase!=="question"||room.current!==c)return;
      if((c.retry[HOST]||0)>hostTry){toast("درعك يمنحك محاولة ثانية!");hostGame(c.retry[HOST])}else{g.stop();$("#mount").innerHTML=`<div class="waiting"><h2>محاولة جميلة!</h2><p>بانتظار بقية الأبطال...</p></div>`}}});
  }
  function answers(){
    const c=room.current;$("#answers").innerHTML=Object.entries(room.devices).filter(([k])=>room.eligible(k)).map(([k,d])=>`<span class="${c.locked[k]?"out":""} ${d.online?"":"off"}" style="--c:${j().players[d.player].color}">${avatarSVG(d.avatar)}<b>${esc(d.name)}</b>${c.locked[k]?icon("close"):`<i class="dots3"></i>`}</span>`).join("");
  }
  // ---------- النتيجة ثم الحركة على الخريطة ----------
  async function result(){
    if(busy)return;busy=true;const r=room.result,me=room;
    const view=snapshot();view.turn=r.idx??-1;if(r.ev)view.players[r.idx].position=r.ev.from;
    app.innerHTML=`<section class="journey">${bar()}<div class="map-box" id="map"></div><footer class="play-foot"><div class="result-line ${r.ok?"good":"try"}" role="status">${samiaFace(r.ok?"happy":"calm")}${r.ok?`${icon("star")} <b>${esc(r.name)}</b>${r.name!==r.who?` من ${esc(r.who)}`:""} أجاب أولًا! ${starCount("+"+r.ev.stars)}`:`<b>${r.timeout?"انتهى الوقت!":"محاولة جميلة!"}</b>`}<span>الإجابة: <strong>${answerText(room.current?.q||{answer:r.answer})}</strong></span></div></footer></section>`;
    bindBar();map=mountMap($("#map"),view);play(r.ok?"ok":"no");
    const ok=()=>alive&&room===me&&room.phase==="result"&&room.result===r;
    await wait(1300);if(!ok())return;
    let badges=[];
    if(r.ok){
      await map.move(r.idx,r.ev.to);if(!ok())return;
      await landing(r.ev,r.who,{room:true});if(!ok())return;
      if(r.ev.bonusTo!==null)await map.move(r.idx,r.ev.bonusTo);
      if(r.local)badges=award({game:r.gameId,ok:true,stars:r.ev.stars,points:r.ev.points,streak:r.streak});
      if(!ok())return;
    }else await wait(1400);
    await badgePopup(badges);if(!ok())return;busy=false;room.settle();
  }
  function final(){
    app.innerHTML=board(j(),`<button class="btn primary big" id="again">جولة جديدة</button><button class="btn light" id="endRoom">إغلاق اللمّة</button>`);
    const won=j().winner!==null;if(won){play("win");confetti()}
    if(!j().counted){j().counted=true;room.persist();badgePopup([...(won&&room.devices[HOST]?.player===j().winner?awardTreasure(getMap(j().mapId).name):[]),...awardRoom()])}
    $("#again").onclick=()=>{play("tap");room.again()};$("#endRoom").onclick=end;
  }
  // ---------- الأجهزة ----------
  const deviceRows=()=>Object.entries(room.devices).map(([k,d])=>`<li class="${d.online?"":"off"}">${avatarSVG(d.avatar)}<span><b>${esc(d.name)}</b><small>${room.format==="teams"?esc(room.teams[d.team]?.name):""} ${d.online?"متصل":"غير متصل"}</small></span><input type="checkbox" class="switch" data-act="${k}" ${d.active?"checked":""} aria-label="تفعيل ${esc(d.name)}"><button class="remove" data-kick2="${k}" aria-label="إزالة ${esc(d.name)}">${icon("close")}</button></li>`).join("")||"<li>لا توجد أجهزة</li>";
  function devices(){
    play("tap");dialog({cls:"wide",title:`الأجهزة – الكود <span dir="ltr">${room.code}</span>`,body:`<p class="muted">أوقف أي جهاز مؤقتًا، أو أضف بطلًا جديدًا بالكود نفسه.</p><ul class="joined" id="devPanel">${deviceRows()}</ul>`,buttons:[{label:"تم",value:true,cls:"primary"}]});
    const box=$("#devPanel");box.addEventListener("change",e=>{const k=e.target.dataset.act;if(k)room.setActive(k,e.target.checked)});
    box.addEventListener("click",e=>{const b=e.target.closest("[data-kick2]");if(b)room.removeDevice(b.dataset.kick2)});
  }
  function end(){room.close();room=null;go("home")}
  async function exit(){
    play("tap");const playing=room.phase!=="lobby"&&room.phase!=="final";
    const v=await dialog({art:icon("phones"),title:"ماذا تريد؟",body:"<p>إغلاق اللمّة يفصل كل الأجهزة.</p>",buttons:[{label:"أكمل",value:null,cls:"primary"},...(playing?[{label:"إنهاء وإعلان الأبطال",value:"finish",cls:"blue"}]:[]),{label:"إغلاق اللمّة",value:"end",cls:"danger"}]});
    if(!alive||!room)return;if(v==="finish")room.finish();if(v==="end")end();
  }
  const wake=()=>{if(document.visibilityState==="visible")keepAwake(true)};document.addEventListener("visibilitychange",wake);
  return ()=>{alive=false;clearInterval(clock);game?.stop();map?.destroy();document.removeEventListener("visibilitychange",wake);keepAwake(false);if(room&&!room.closed){room.onChange=()=>{};if(room.phase==="result")room.settle()}};
}
