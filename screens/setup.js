// إعداد اللمّة: طريقة اللعب ← الأبطال والمستوى ← الخريطة والألعاب
import {$,$$,esc,cleanName,header,dialog,toast} from "../core/ui.js";
import {load,save,settings} from "../core/store.js";
import {createJourney,TEAM_COLORS} from "../core/journey.js";
import {characters,getCharacter} from "../data/characters.js";
import {maps,getMap,stationOptions} from "../data/maps.js";
import {getGames} from "../games/engine.js";
import {avatarSVG,characterSVG} from "../art/characters.js";
import {mapThumb} from "../art/map.js";
import {icon} from "../art/icons.js";
import {play} from "../core/sound.js";
export const nav=false;
const modes={
  solo:     {room:false,format:"solo", rule:"turn",title:"لاعب واحد",      text:"رحلة هادئة لبطل واحد",            min:1,max:1,faces:["reem"]},
  turns:    {room:false,format:"turns",rule:"turn",title:"لاعبون بالدور",  text:"من 2 إلى 6 على هذا الجهاز",        min:2,max:6,faces:["mazen","ali","maryam"]},
  teams:    {room:false,format:"teams",rule:"turn",title:"فرق بالدور",     text:"من 2 إلى 4 فرق على هذا الجهاز",    min:2,max:4,faces:["salem","layla"]},
  fastSolo: {room:true, format:"solo", rule:"fast",title:"أسرع بطل",       text:"السؤال للجميع، والأسرع يتقدّم",     faces:["rashid","noor"]},
  fastTeam: {room:true, format:"teams",rule:"fast",title:"أسرع فريق",      text:"السؤال لكل الفرق، والأسرع يتقدّم",  faces:["ali","reem","salem"],min:2,max:4},
  turnSolo: {room:true, format:"solo", rule:"turn",title:"بطل واحد يلعب",  text:"السؤال لصاحب الدور فقط",           faces:["layla"]},
  turnTeam: {room:true, format:"teams",rule:"turn",title:"فريق واحد يلعب", text:"السؤال للفريق صاحب الدور فقط",     faces:["maryam","mazen"],min:2,max:4}
};
const levels=[["6-7","6–7 سنوات","كلمات وجمل قصيرة"],["8-10","8–10 سنوات","نصوص وكلمات أطول"]];
const blankPlayer=(i,team)=>({name:team?`الفريق ${i+1}`:getCharacter(characters[i%characters.length].id).name,avatar:characters[i%characters.length].id,level:"6-7",members:[]});
function initial(){
  const games=settings.enabled.filter(id=>getGames().some(g=>g.id===id)),all=getGames().map(g=>g.id);
  const d={mode:"solo",players:[blankPlayer(0)],teams:[blankPlayer(0,true),blankPlayer(1,true)],level:"6-7",mapId:"island",stations:12,randomGame:true,games:games.length?games:all};
  const s=load("setup")||{};
  const list=(v,fallback)=>Array.isArray(v)&&v.length?v.map(p=>({name:String(p.name||""),avatar:getCharacter(p.avatar).id,level:p.level==="8-10"?"8-10":"6-7",members:Array.isArray(p.members)?p.members.map(String):[]})):fallback;
  return {...d,mode:modes[s.mode]?s.mode:d.mode,players:list(s.players,d.players),teams:list(s.teams,d.teams),level:s.level==="8-10"?"8-10":"6-7",mapId:getMap(s.mapId).id,stations:stationOptions.includes(s.stations)?s.stations:12,randomGame:s.randomGame!==false};
}
export function render(app,{go,args}){
  const s=initial();if(args.mapId)s.mapId=args.mapId;let step=1;
  const M=()=>modes[s.mode],isTeam=()=>M().format==="teams",list=()=>isTeam()?s.teams:s.players;
  const persist=()=>save("setup",s);
  const fit=()=>{const l=list(),m=M();if(m.min===undefined)return;while(l.length<m.min)l.push(blankPlayer(l.length,isTeam()));if(l.length>m.max)l.length=m.max};
  const modeCard=k=>{const m=modes[k];return `<button class="choice mode ${s.mode===k?"selected":""}" data-mode="${k}" aria-pressed="${s.mode===k}"><span class="faces">${m.faces.map(f=>avatarSVG(f)).join("")}</span><b>${m.title}</b><small>${m.text}</small></button>`};
  const levelPick=(cur,attr)=>`<div class="seg" role="group" aria-label="مستوى القراءة">${levels.map(([v,t])=>`<button class="${cur===v?"on":""}" ${attr}="${v}" aria-pressed="${cur===v}">${t}</button>`).join("")}</div>`;
  const steps={
    1:()=>`<h2 class="section-title">على هذا الجهاز</h2><div class="mode-grid three">${["solo","turns","teams"].map(modeCard).join("")}</div>
      <h2 class="section-title">كل بطل من جهازه بالكود</h2><div class="mode-grid four">${["fastSolo","fastTeam","turnSolo","turnTeam"].map(modeCard).join("")}</div>
      <p class="muted center">اللعب بالكود يحتاج إنترنت. اللعب على هذا الجهاز يعمل بدونه.</p>`,
    2:()=>{const m=M();
      const roomLevel=`<div class="card"><h2 class="card-title">مستوى القراءة للّمّة</h2><div class="option-grid two">${levels.map(([v,t,d])=>`<button class="choice ${s.level===v?"selected":""}" data-roomlevel="${v}" aria-pressed="${s.level===v}"><b>${t}</b><small>${d}</small></button>`).join("")}</div></div>`;
      if(m.room&&!isTeam())return `${roomLevel}<div class="card center note-card"><span class="note-art">${icon("phones")}</span><p>كل بطل سيكتب اسمه ويختار شخصيته من جهازه بعد إدخال الكود.</p></div>`;
      return `${m.room?roomLevel:""}<div class="players">${list().map((p,i)=>`<div class="card player-card" ${isTeam()?`style="--c:${TEAM_COLORS[i]}"`:""}>
        <button class="pick-avatar" data-pick="${i}" aria-label="اختيار شخصية ${esc(p.name)}">${avatarSVG(p.avatar)}<span>غيّر الشخصية</span></button>
        <div class="player-fields"><label>${isTeam()?"اسم الفريق":"اسم البطل"} ${list().length>1?i+1:""}<input data-name="${i}" value="${esc(p.name)}" maxlength="18" autocomplete="off" enterkeyhint="done"></label>
        ${isTeam()&&!m.room?`<label>أعضاء الفريق (يتناوبون تلقائيًا)<input data-members="${i}" value="${esc(p.members.join("، "))}" maxlength="90" placeholder="مثال: علي، مريم" autocomplete="off" enterkeyhint="done"></label>`:""}
        ${m.room?"":levelPick(p.level,`data-p="${i}" data-level`)}</div>
        ${list().length>m.min?`<button class="remove" data-remove="${i}" aria-label="حذف ${esc(p.name)}">${icon("close")}</button>`:""}</div>`).join("")}</div>
      ${list().length<m.max?`<button class="btn light add" id="add">${icon("plus")} ${isTeam()?"أضف فريقًا":"أضف بطلًا"}</button>`:""}`},
    3:()=>`<h2 class="section-title">اختر الخريطة</h2><div class="map-grid">${maps.map(m=>`<button class="choice map-choice ${s.mapId===m.id?"selected":""}" data-map="${m.id}" aria-pressed="${s.mapId===m.id}"><span class="thumb">${mapThumb(m.id)}</span><b>${m.name}</b></button>`).join("")}</div>
      <div class="card"><h2 class="card-title">عدد المحطات</h2><div class="seg wide">${stationOptions.map(n=>`<button class="${s.stations===n?"on":""}" data-stations="${n}" aria-pressed="${s.stations===n}">${n}</button>`).join("")}</div></div>
      <div class="card"><h2 class="card-title">الألعاب في الرحلة</h2><div class="game-picks">${getGames().map(g=>`<button class="choice game-pick ${s.games.includes(g.id)?"selected":""}" data-game="${g.id}" aria-pressed="${s.games.includes(g.id)}">${icon(g.icon)}<b>${g.name}</b></button>`).join("")}</div>
      <label class="switch-row"><span>لعبة عشوائية في كل دور</span><input type="checkbox" class="switch" id="randomGame" ${s.randomGame?"checked":""}></label></div>`
  };
  const titles={1:"إعداد اللمّة",2:"الأبطال",3:"الخريطة"};
  function draw(top=true){
    fit();persist();
    app.innerHTML=`<section class="page setup">${header(titles[step],{back:""}).replace('<span class="round-space"></span>',`<button class="round-btn" id="prev" aria-label="رجوع">${icon("back")}</button>`)}
      <div class="steps" aria-label="الخطوة ${step} من 3">${[1,2,3].map(n=>`<i class="${n<=step?"on":""}"></i>`).join("")}</div>
      <div class="page-body">${steps[step]()}</div>
      <footer class="sticky-foot"><button class="btn ${step===3?"primary":"green"} big" id="next">${step<3?"التالي":M().room?"افتح اللمّة":"ابدأ الرحلة"} ${icon("next")}</button></footer></section>`;
    if(top)scrollTo(0,0);bind();
  }
  const keep=fn=>()=>{play("tap");const y=scrollY;fn();draw(false);scrollTo(0,y)};
  function bind(){
    $("#prev").onclick=()=>{play("tap");if(step===1)go("home");else{step--;draw()}};
    $("#next").onclick=()=>{play("tap");next()};
    $$("[data-mode]").forEach(b=>b.onclick=keep(()=>s.mode=b.dataset.mode));
    $$("[data-name]").forEach(x=>x.oninput=()=>{list()[+x.dataset.name].name=x.value;persist()});
    $$("[data-members]").forEach(x=>x.oninput=()=>{list()[+x.dataset.members].members=x.value.split(/[،,;\n]+/).map(t=>cleanName(t,"")).filter(Boolean).slice(0,6);persist()});
    $$("[data-level]").forEach(b=>b.onclick=keep(()=>list()[+b.dataset.p].level=b.dataset.level));
    $$("[data-roomlevel]").forEach(b=>b.onclick=keep(()=>s.level=b.dataset.roomlevel));
    $$("[data-remove]").forEach(b=>b.onclick=keep(()=>list().splice(+b.dataset.remove,1)));
    $("#add")?.addEventListener("click",keep(()=>{const used=list().map(p=>p.avatar),n=blankPlayer(list().length,isTeam()),free=characters.find(c=>!used.includes(c.id));if(free){n.avatar=free.id;if(!isTeam())n.name=free.name}list().push(n)}));
    $$("[data-map]").forEach(b=>b.onclick=keep(()=>s.mapId=b.dataset.map));
    $$("[data-stations]").forEach(b=>b.onclick=keep(()=>s.stations=+b.dataset.stations));
    $$("[data-game]").forEach(b=>b.onclick=keep(()=>{const id=b.dataset.game;if(s.games.includes(id)){if(s.games.length===1)return toast("اترك لعبة واحدة على الأقل");s.games=s.games.filter(g=>g!==id)}else s.games.push(id)}));
    const r=$("#randomGame");if(r)r.onchange=()=>{s.randomGame=r.checked;persist()};
    $$("[data-pick]").forEach(b=>b.onclick=async()=>{
      const p=list()[+b.dataset.pick],id=await pickCharacter(p.avatar);if(!id)return;
      if(!isTeam()&&(!p.name.trim()||characters.some(c=>c.name===p.name)))p.name=getCharacter(id).name;
      p.avatar=id;const y=scrollY;draw(false);scrollTo(0,y)});
  }
  async function next(){
    if(step<3){step++;return draw()}
    const m=M(),players=list().map((p,i)=>({...p,name:cleanName(p.name,isTeam()?`الفريق ${i+1}`:`البطل ${i+1}`),members:isTeam()?p.members:[],color:isTeam()?TEAM_COLORS[i]:undefined}));
    if(m.room)return go("room",{create:{format:m.format,rule:m.rule,level:s.level,teams:isTeam()?players.map(({name,avatar})=>({name,avatar})):[],mapId:s.mapId,stations:s.stations,games:s.games,randomGame:s.randomGame}});
    const old=load("journey");
    if(old?.status==="playing"&&old.players?.some(p=>p.position>0)){
      const ok=await dialog({art:icon("map"),title:"لديك رحلة لم تكتمل",body:"<p>هل تبدأ رحلة جديدة بدلًا منها؟</p>",buttons:[{label:"ابدأ جديدة",value:"new",cls:"primary"},{label:"أكمل القديمة",value:"old",cls:"blue"}]});
      if(!ok)return;if(ok==="old")return go("journey",{resume:true});
    }
    save("journey",createJourney({format:m.format,rule:"turn",players,mapId:s.mapId,stations:s.stations,games:s.games,randomGame:s.randomGame}));
    go("journey");
  }
  draw();
}
export const pickCharacter=cur=>dialog({cls:"wide",title:"اختر شخصيتك",body:`<div class="char-grid">${characters.map(c=>`<label class="choice char-choice"><input type="radio" name="char" value="${c.id}" ${c.id===cur?"checked":""}>${characterSVG(c.id)}<b>${c.name}</b></label>`).join("")}</div>`,
  buttons:[{label:"اختيار",cls:"primary",read:b=>b.querySelector("input:checked").value}]});
