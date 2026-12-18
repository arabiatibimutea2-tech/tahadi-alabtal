// شاشة اللاعب على جهازه بعد الانضمام بالكود
import {$,$$,esc,header,toast,cleanName,confetti,keepAwake,closeDialogs,dialog} from "../core/ui.js";
import {load,save,remove,settings} from "../core/store.js";
import {loadGames,startGame,answerText} from "../games/engine.js";
import {joinHost,randomId,supported} from "../net/rtc.js";
import {award,awardTreasure,awardRoom} from "../core/rewards.js";
import {getMap} from "../data/maps.js";
import {characters} from "../data/characters.js";
import {avatarSVG,characterSVG} from "../art/characters.js";
import {mountMap} from "../art/map.js";
import {icon,starCount} from "../art/icons.js";
import {play} from "../core/sound.js";
import {strip,badgePopup} from "./parts.js";
import {pickCharacter} from "./setup.js";
import {board} from "./winners.js";
export const nav=false;
const west=s=>String(s??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"").slice(0,6);
const statusText={server:"نبحث عن اللمّة...",linking:"نتصل باللمّة...",lost:"انقطع الاتصال، نعيد المحاولة...",nohost:"لم نجد هذه اللمّة. تأكد من الكود ومن أن جهاز المضيف مفتوح."};
export function render(app,{go,args}){
  let alive=true,net,v=null,key="",game,map,me=load("me")||{},code=west(args.code),counted="",mapState=null;
  me={name:me.name||"",avatar:me.avatar||characters[Math.floor(Math.random()*characters.length)].id,pid:me.pid||randomId()};
  loadGames().catch(e=>console.error(e));
  form();
  function form(note=""){
    net?.close();net=null;v=null;key="";game?.stop();map?.destroy();map=null;keepAwake(false);
    app.innerHTML=`<section class="page join">${header("انضم إلى اللمّة",{back:""}).replace('<span class="round-space"></span>',`<button class="round-btn" id="leaveForm" aria-label="رجوع">${icon("back")}</button>`)}
      <form class="card join-card">${note?`<p class="notice">${note}</p>`:""}
      <label class="field">كود اللمّة<input id="code" class="code-in" dir="ltr" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="000000" value="${code}"></label>
      <button type="button" class="pick-avatar big" id="pick">${avatarSVG(me.avatar)}<span>غيّر الشخصية</span></button>
      <label class="field">اسمك المستعار<input id="nick" maxlength="18" autocomplete="off" value="${esc(me.name)}" placeholder="مثال: البطل سالم"></label>
      <button class="btn primary big">انضم ${icon("next")}</button></form></section>`;
    $("#leaveForm").onclick=()=>{clearURL();go("home")};
    $("#code").oninput=e=>{e.target.value=code=west(e.target.value)};
    $("#nick").oninput=e=>me.name=e.target.value;
    $("#pick").onclick=async()=>{const id=await pickCharacter(me.avatar);if(id&&alive){me.avatar=id;form(note)}};
    $("form").onsubmit=e=>{e.preventDefault();if(code.length!==6)return toast("الكود من 6 أرقام");if(!supported())return toast("هذا المتصفح لا يدعم اللعب بالكود");
      me.name=cleanName(me.name,"بطل");save("me",me);play("tap");connect()};
  }
  const clearURL=()=>{const u=new URL(location.href);u.searchParams.delete("join");history.replaceState(null,"",u)};
  function connect(){
    keepAwake(true);status("server");
    net=joinHost({code,pid:me.pid,onStatus:s=>{if(!alive)return;if(s==="ok"){net.send({t:"hello",name:me.name,avatar:me.avatar});$("#link")?.remove()}else status(s)},onMessage:m=>alive&&message(m)});
  }
  function status(s){
    if(v){let l=$("#link");if(!l){l=document.createElement("p");l.id="link";l.className="link-lost";document.body.dataset.page==="join"&&app.append(l)}l.textContent=statusText[s]||"";return}
    app.innerHTML=`<section class="page join"><div class="card center join-card"><div class="bounce">${characterSVG(me.avatar)}</div><h2>${statusText[s]||""}</h2>${s==="nohost"?"":`<span class="dots3"></span>`}<button class="btn light" id="cancel">رجوع</button></div></section>`;
    $("#cancel").onclick=()=>form();
  }
  function message(m){
    if(m.t==="end"){form("انتهت اللمّة. شكرًا على اللعب!");return}
    if(m.t==="full"){form("اللمّة ممتلئة الآن.");return}
    if(m.t!=="sync"||!m.you)return;
    loadGames().then(()=>{if(alive&&net){v=m;draw()}},()=>toast("تعذّر تحميل الأسئلة"));
  }
  const head=()=>`<header class="play-bar"><button class="round-btn red" id="quit" aria-label="خروج">${icon("close")}</button><div id="strip">${v.map?strip(v.map.players,v.map.turn??-1):""}</div><button class="round-btn" data-sound aria-label="الصوت">${icon(settings.sound?"sound":"mute")}</button></header>`;
  function bindHead(){$("#quit").onclick=async()=>{if(await dialog({title:"الخروج من اللمّة؟",buttons:[{label:"أكمل اللعب",value:null,cls:"primary"},{label:"خروج",value:true}]})){net?.send({t:"leave"});setTimeout(()=>{clearURL();go("home")},150)}}}
  function draw(){
    const y=v.you,k=[v.phase,v.q?.qid,v.result?.qid,y.locked,y.retry,y.eligible,y.active].join("|");
    if(v.phase==="lobby")return lobby();
    if(v.phase==="question"&&k===key)return;       // لا نعيد رسم السؤال أثناء اللعب
    const same=k===key;key=k;
    if(v.phase==="question"&&y.eligible&&!y.locked)return question();
    if(v.phase==="final"){if(!same)final();return}
    board2(same);
  }
  function lobby(){
    key="lobby";game?.stop();map?.destroy();map=null;mapState=null;
    app.innerHTML=`<section class="page join"><div class="card center join-card"><div class="bounce">${characterSVG(v.you.avatar,{pose:"cheer"})}</div><h2>أهلًا ${esc(v.you.name)}!</h2><p>انتظر حتى يبدأ المضيف الرحلة.</p>
      ${v.format==="teams"?`<h3>اختر فريقك</h3><div class="team-pick">${v.teams.map((t,i)=>`<button class="choice ${v.you.team===i?"selected":""}" style="--c:${t.color}" data-team="${i}" aria-pressed="${v.you.team===i}">${avatarSVG(t.avatar)}<b>${esc(t.name)}</b><small>${t.count} أبطال</small></button>`).join("")}</div>`:""}<button class="btn light" id="out">خروج</button></div></section>`;
    $$("[data-team]").forEach(b=>b.onclick=()=>{play("tap");net.send({t:"hello",name:me.name,avatar:me.avatar,team:+b.dataset.team})});
    $("#out").onclick=()=>{net.send({t:"leave"});setTimeout(()=>form(),150)};
  }
  function question(){
    map?.destroy();map=null;game?.stop();closeDialogs();play("tap");
    app.innerHTML=`<section class="journey stage">${head()}<div class="stage-body"><div class="sheet flat"><div id="mount"></div></div></div></section>`;bindHead();
    if(v.you.retry)toast("درعك يمنحك محاولة ثانية!");
    const {qid,gameId,q,seconds,challenge}=v.q;
    game=startGame($("#mount"),{gameId,q,seconds,challenge,onAnswer:r=>{
      if(!net.send({t:"answer",qid,value:r.value,hint:r.hint,timeout:r.timeout}))toast("انقطع الاتصال، حاول مرة أخرى");
    }});
  }
  /** الخريطة على جهاز اللاعب: يرى تقدمه وتقدم الجميع */
  function board2(same){
    game?.stop();game=null;const y=v.you,p=v.map.players[y.player],r=v.result,mine=r&&r.idx===y.player&&r.ok;
    let msg,tone="";
    if(v.phase==="question")msg=!y.active?"جهازك متوقف مؤقتًا":y.locked==="time"?"انتهى الوقت! بانتظار البقية...":y.locked?"محاولة جميلة! بانتظار البقية...":`الدور على ${esc(v.map.players[v.map.turn]?.name)}. شجّعه!`;
    else if(v.phase==="result"){tone=mine?"good":"try";msg=r.ok?(mine?(r.name===y.name||v.format==="solo"?"أحسنت! تقدّمت على الخريطة":`${esc(r.name)} تقدّم بفريقك!`):`${esc(r.name)} أجاب أولًا`):"لم يجب أحد هذه المرة"}
    else msg=v.rule==="turn"?(v.map.turn===y.player?"دورك التالي، استعد!":`الدور القادم: ${esc(v.map.players[v.map.turn]?.name)}`):"استعد للسؤال التالي!";
    if(same&&$("#msg")&&mapState){$("#strip").innerHTML=strip(v.map.players,v.map.turn??-1);return}
    const before=mapState||v.map.players.map(q=>q.position);
    app.innerHTML=`<section class="journey">${head()}<div class="map-box" id="map"></div><footer class="play-foot"><div class="result-line ${tone}" id="msg" role="status">${p?avatarSVG(p.avatar):""}<b>${msg}</b>${v.phase==="result"?`<span>الإجابة: <strong>${answerText(r)}</strong></span>`:""}</div></footer></section>`;bindHead();
    map?.destroy();map=mountMap($("#map"),{...v.map,turn:y.player??-1,players:v.map.players.map((q,i)=>({...q,position:before[i]??q.position}))});
    const m=map,target=v.map.players.map(q=>q.position);mapState=target;
    if(v.phase==="result"){
      play(r.ok?"ok":"no");
      if(mine&&counted!==code+r.qid){counted=code+r.qid;const b=award({game:r.gameId,ok:true,stars:r.ev.stars,points:r.ev.points,streak:r.streak});setTimeout(()=>alive&&badgePopup(b),2600)}
    }
    target.forEach((t,i)=>{if((before[i]??t)!==t)setTimeout(()=>m.move(i,t),v.phase==="result"?900:100)});
  }
  function final(){
    game?.stop();map?.destroy();map=null;mapState=null;
    const j={winner:v.map.winner,players:v.map.players};
    app.innerHTML=board(j,`<p class="muted">بانتظار المضيف لجولة جديدة...</p><button class="btn light" id="quit">خروج</button>`);bindHead();
    const won=v.map.winner===v.you.player&&v.map.winner!==null;if(v.map.winner!==null){play("win");confetti()}
    if(counted!=="final"+code+v.result?.qid){counted="final"+code+v.result?.qid;badgePopup([...(won?awardTreasure(getMap(v.map.mapId).name):[]),...awardRoom()])}
  }
  return ()=>{alive=false;net?.close();game?.stop();map?.destroy();keepAwake(false)};
}
