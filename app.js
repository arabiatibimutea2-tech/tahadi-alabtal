import {getGames,startGame} from "./games/engine.js";
const app=document.querySelector("#app"), toastEl=document.querySelector("#toast");
const avatars=["🧕🏻","🧒🏻","👦🏻","👧🏻","🧑🏻‍🚀","🧙🏻‍♂️"];
const maps=[{id:"island",name:"جزيرة الكنز",emoji:"🏝️",bg:"island"},{id:"forest",name:"الغابة السحرية",emoji:"🌳",bg:"forest"},{id:"desert",name:"الصحراء والواحة",emoji:"🐪",bg:"desert"}];
const defaultSettings={sound:true,music:false,voice:true,timer:"none",enabled:["scratch","comprehension","letters"]};
let settings=load("ta-settings",defaultSettings), rewards=load("ta-rewards",{stars:0,badges:[],maps:[]});
let state={page:"home",mode:"turns",participantCount:2,players:[],map:maps[0],stations:8,enabled:[...settings.enabled],turn:0,activeGame:null,returnPage:"map"};
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(){localStorage.setItem("ta-rewards",JSON.stringify(rewards));localStorage.setItem("ta-settings",JSON.stringify(settings));}
function notify(t){toastEl.textContent=t;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),2100)}
function go(page){state.page=page;render();document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));}
document.querySelector("#homeBtn").onclick=()=>go("home");
document.querySelector("#soundBtn").onclick=()=>{settings.sound=!settings.sound;save();notify(settings.sound?"تم تشغيل الصوت":"تم إيقاف الصوت");};
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>go(b.dataset.page));
function button(label,action,cls="btn blue"){return `<button class="${cls}" data-action="${action}">${label}</button>`}
function home(){return `<section class="hero"><div class="mascot">🧕🏻✨</div><h1>تحدي الأبطال</h1><p>هَيّا يا بَطَل! ابدأ مغامرة القراءة والكنز.</p>${button("▶ ابدأ المغامرة","setup","btn primary")}</section>
<div class="menu-grid">
<div class="menu-card" data-go="games"><span class="emoji">🎮</span>الألعاب</div>
<div class="menu-card" data-go="maps"><span class="emoji">🗺️</span>الخرائط</div>
<div class="menu-card" data-go="rewards"><span class="emoji">🏅</span>جوائزي</div>
<div class="menu-card" data-go="settings"><span class="emoji">⚙️</span>إعدادات الأهل</div>
</div><p class="muted" style="text-align:center;margin-top:18px">مغامرة تعليمية مرحة للأطفال من 6 إلى 10 سنوات</p>`}
function setup(){let count=state.mode==="solo"?1:Math.max(2,state.participantCount); if(state.mode==="teams")count=Math.min(4,count); if(state.mode==="turns")count=Math.min(6,count); if(state.players.length!==count)state.players=Array.from({length:count},(_,i)=>({name:state.mode==="teams"?`الفريق ${i+1}`:`البطل ${i+1}`,avatar:avatars[i%avatars.length],level:i===0?"6-7":"8-10",position:0,stars:0}));
return `<h2 class="section-title">🎒 إعداد اللمّة</h2><div class="card"><b>اختر طريقة اللعب</b><div class="option-grid" style="margin-top:10px">
${["solo","turns","teams"].map((m,i)=>`<button class="choice ${state.mode===m?"selected":""}" data-mode="${m}">${["👤 لاعب واحد","👥 لاعبون بالدور","🧑‍🤝‍🧑 فرق"][i]}</button>`).join("")}</div>
<div class="muted">عدد المشاركين</div><div class="button-row">${(state.mode==="solo"?[1]:state.mode==="teams"?[2,3,4]:[2,3,4,5,6]).map(n=>`<button class="choice ${count===n?"selected":""}" data-count="${n}">${n}</button>`).join("")}</div></div>
<div class="card"><b>المشاركون</b>${state.players.map((p,i)=>`<div class="field"><label>${p.avatar} ${state.mode==="teams"?"اسم الفريق":"اسم اللاعب"} ${i+1}</label><input data-name="${i}" value="${p.name}" maxlength="18"><label>الشخصية</label><div class="avatar-grid">${avatars.map(a=>`<button class="choice avatar ${p.avatar===a?"selected":""}" data-avatar="${a}" data-player="${i}">${a}</button>`).join("")}</div><label>المستوى</label><select data-level="${i}"><option value="6-7" ${p.level==="6-7"?"selected":""}>6–7 سنوات</option><option value="8-10" ${p.level==="8-10"?"selected":""}>8–10 سنوات</option></select></div>`).join("")}</div>
<div class="card"><b>اختر الخريطة</b><div class="option-grid">${maps.map(m=>`<button class="choice ${state.map.id===m.id?"selected":""}" data-map="${m.id}"><div style="font-size:30px">${m.emoji}</div>${m.name}</button>`).join("")}</div><label class="field">عدد المحطات<select id="stationCount"><option value="8">قصيرة – 8</option><option value="12" ${state.stations===12?"selected":""}>متوسطة – 12</option><option value="16" ${state.stations===16?"selected":""}>طويلة – 16</option></select></label></div>
<div class="card"><b>الألعاب في الرحلة</b>${getGames().map(g=>`<label style="display:block;padding:7px"><input type="checkbox" data-game="${g.id}" ${state.enabled.includes(g.id)?"checked":""}> ${g.icon} ${g.name}</label>`).join("")}<label style="display:block;padding:7px"><input type="checkbox" id="randomGame"> 🎲 اختيار عشوائي في كل دور</label></div>
${button("ابدأ الرحلة 🚀","start","btn green")}`;}
function mapPage(){const total=state.stations, max=Math.max(1,total-1);let p=state.players[state.turn]||{name:"البطل",stars:0};return `<h2 class="section-title">🗺️ ${state.map.name}</h2><div class="card" style="display:flex;justify-content:space-between"><b>⭐ ${rewards.stars} نجمة</b><b>دور: ${p.name}</b></div>
<div class="map-scene"><div class="map-sky"></div><div class="map-land"></div><div class="map-decor"><span class="decor" style="top:25%;left:8%">🌴</span><span class="decor" style="top:32%;right:10%">🌴</span><span class="decor" style="top:58%;left:42%">🌿</span><span class="decor" style="top:72%;right:30%">🪨</span><span class="decor" style="top:15%;right:40%">☁️</span><span class="decor" style="top:12%;left:30%">☁️</span></div><div class="path"></div><div class="stations">${Array.from({length:total},(_,i)=>`<div class="station ${i===total-1?"special":""} ${state.players.some(x=>x.position>=i)?"done":""} ${p.position===i?"current":""}">${i===total-1?"🏆":i+1}</div>`).join("")}</div>
${state.players.map((pl,i)=>`<div class="player-token" style="left:${8+(pl.position/max)*78}%;top:${Math.max(34,58+(i%2)*11-(pl.position%2)*4)}%">${pl.avatar}</div>`).join("")}
<div class="map-footer"><div class="player-strip">${state.players.map((pl,i)=>`<span class="player-chip">${pl.avatar} ${pl.name} ⭐${pl.stars}</span>`).join("")}</div></div></div>
<div class="button-row">${button("🎯 دوري – ابدأ التحدي","turn","btn primary")}${button("إنهاء الرحلة","finish","btn light")}</div>`}
function gamesPage(){return `<h2 class="section-title">🎮 مكتبة الألعاب</h2><div class="option-grid">${getGames().map(g=>`<div class="card" style="text-align:center"><div style="font-size:42px">${g.icon}</div><b>${g.name}</b><p class="muted">${g.description}</p><small>${g.age}</small><div class="button-row">${button("جرّب اللعبة",`try:${g.id}`,"btn blue")}</div></div>`).join("")}${["سباق الكلمات","صيد الحروف","ذاكرة الصور"].map(n=>`<div class="card muted" style="text-align:center"><div style="font-size:38px">🔒</div><b>${n}</b><p>قريبًا</p></div>`).join("")}</div>`}
function rewardsPage(){const badges=[["🔤","بطل الحروف"],["📖","بطل الفهم"],["⭐","بطل الكلمات"],["🧰","صائد الكنز"]];return `<h2 class="section-title">🏅 جوائزي</h2><div class="hero"><div class="mascot">🏆</div><h1>${rewards.stars} نجمة</h1><p>كل محاولة تقرّبك من الإتقان!</p></div><h3 class="section-title">الشارات</h3><div class="reward-grid">${badges.map(([e,n])=>`<div class="badge-card"><div class="emoji">${e}</div><b>${n}</b><p class="muted">${rewards.badges.includes(n)?"تم الحصول عليها":"واصل اللعب لتحصل عليها"}</p></div>`).join("")}</div><h3 class="section-title">الخرائط المكتملة</h3><div class="card">${rewards.maps.length?rewards.maps.map(m=>`🏝️ ${m}`).join("<br>"):"لم تكمل خريطة بعد. الكنز ينتظرك!"}</div>`}
function settingsPage(){return `<h2 class="section-title">⚙️ إعدادات الأهل</h2><div class="card">
${[["sound","الصوت","🔊"],["music","الموسيقى","🎵"],["voice","القراءة الصوتية","📖"]].map(([k,n,e])=>`<label style="display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #eee"><b>${e} ${n}</b><input type="checkbox" data-setting="${k}" ${settings[k]?"checked":""}></label>`).join("")}
<label class="field">مدة التفكير في كل سؤال<select id="timer"><option value="none">بدون مؤقت</option><option value="20" ${settings.timer==="20"?"selected":""}>20 ثانية</option><option value="40" ${settings.timer==="40"?"selected":""}>40 ثانية</option></select></label>
<b>الألعاب المفعّلة</b>${getGames().map(g=>`<label style="display:block;padding:7px"><input type="checkbox" data-enabled="${g.id}" ${settings.enabled.includes(g.id)?"checked":""}> ${g.name}</label>`).join("")}
<div class="button-row">${button("حفظ الإعدادات","saveSettings","btn green")}${button("إعادة ضبط التقدم","reset","btn danger")}</div></div>`}
function render(){let html={home,setup,map:mapPage,games:gamesPage,rewards:rewardsPage,settings:settingsPage}[state.page]?.()||home();app.innerHTML=html;bind();}
function bind(){
 app.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>action(b.dataset.action));
 app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
 app.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;state.participantCount=state.mode==="solo"?1:2;state.players=[];render()});
 app.querySelectorAll("[data-count]").forEach(b=>b.onclick=()=>{state.participantCount=+b.dataset.count;state.players=[];render()});
 app.querySelectorAll("[data-name]").forEach(x=>x.oninput=()=>state.players[+x.dataset.name].name=x.value);
 app.querySelectorAll("[data-avatar]").forEach(x=>x.onclick=()=>{state.players[+x.dataset.player].avatar=x.dataset.avatar;render()});
 app.querySelectorAll("[data-level]").forEach(x=>x.onchange=()=>state.players[+x.dataset.level].level=x.value);
 app.querySelectorAll("[data-map]").forEach(x=>x.onclick=()=>{state.map=maps.find(m=>m.id===x.dataset.map);render()});
 app.querySelectorAll("[data-game]").forEach(x=>x.onchange=()=>{state.enabled=x.checked?[...state.enabled,x.dataset.game]:state.enabled.filter(g=>g!==x.dataset.game)});
 app.querySelectorAll("[data-setting]").forEach(x=>x.onchange=()=>settings[x.dataset.setting]=x.checked);
 app.querySelectorAll("[data-enabled]").forEach(x=>x.onchange=()=>{settings.enabled=x.checked?[...settings.enabled,x.dataset.enabled]:settings.enabled.filter(g=>g!==x.dataset.enabled)});
 const sc=app.querySelector("#stationCount");if(sc)sc.onchange=()=>state.stations=+sc.value;
 const tm=app.querySelector("#timer");if(tm)tm.onchange=()=>settings.timer=tm.value;
}
function action(a){
 if(a==="setup"){state.players=[];state.mode="solo";go("setup")}
 else if(a==="start"){if(!state.players.length){notify("أضف مشاركًا أولًا");return}state.players.forEach(p=>{p.position=0;p.stars=0});state.turn=0;state.enabled=state.enabled.length?state.enabled:settings.enabled;go("map")}
 else if(a==="turn"){const enabled=state.enabled.length?state.enabled:settings.enabled;if(!enabled.length){notify("فعّل لعبة واحدة على الأقل");return}const id=enabled[Math.floor(Math.random()*enabled.length)];state.activeGame=id;go("challenge");launch(id)}
 else if(a==="finish"){finishJourney()}
 else if(a==="saveSettings"){save();notify("تم حفظ الإعدادات");go("home")}
 else if(a==="reset"){if(confirm("هل تريد إعادة ضبط النجوم والشارات؟")){rewards={stars:0,badges:[],maps:[]};save();notify("تمت إعادة ضبط التقدم");go("settings")}}
 else if(a.startsWith("try:")){state.activeGame=a.split(":")[1];state.returnPage="games";go("challenge");launch(state.activeGame)}
}
function launch(id){const holder=app.querySelector("#gameMount");if(!holder)return;const player=state.players[state.turn]||{name:"تجربة",level:"6-7",stars:0,avatar:"🧒🏻"};holder.innerHTML=`<div class="card" style="display:flex;justify-content:space-between"><b>${player.avatar} ${player.name}</b><b>⭐ ${player.stars||0}</b></div><div id="gameContent"></div>`;startGame(id,player.level,holder.querySelector("#gameContent"),{toast:notify,onQuit:()=>go(state.returnPage),onResult:(ok,q)=>{if(ok){notify("أحسنت يا بطل! ⭐");if(state.returnPage==="map"){player.position=Math.min(state.stations-1,player.position+1);player.stars++;rewards.stars++;if(player.position>=state.stations-1){finishJourney();return}}else{rewards.stars++;}if(id==="letters"&&!rewards.badges.includes("بطل الحروف"))rewards.badges.push("بطل الحروف");if(id==="comprehension"&&!rewards.badges.includes("بطل الفهم"))rewards.badges.push("بطل الفهم");if(id==="scratch"&&!rewards.badges.includes("بطل الكلمات"))rewards.badges.push("بطل الكلمات");}else notify("محاولة جميلة! حاول مرة أخرى يا بطل.");save();setTimeout(()=>{if(state.returnPage==="map"){state.turn=(state.turn+1)%state.players.length;go("map")}else go("games")},950)}})}
function challenge(){return `<h2 class="section-title">✨ حان وقت التحدي</h2><div id="gameMount"></div>`}
function finishJourney(){if(state.map&&!rewards.maps.includes(state.map.name))rewards.maps.push(state.map.name);save();state.page="winners";render()}
function winners(){const sorted=[...state.players].sort((a,b)=>b.stars-a.stars);return `<div class="hero"><div class="mascot">🎉🏆</div><h1>أبطال اليوم!</h1><p>وصلتم إلى نهاية المغامرة. أحسنتم!</p></div><div class="card">${sorted.map((p,i)=>`<div style="display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid #eee"><b>${i===0?"👑":i===1?"🥈":"⭐"} ${p.avatar} ${p.name}</b><b>${p.stars} نجمة</b></div>`).join("")}<h2 style="text-align:center;color:#b77c00">🏆 بطل التحدي: ${sorted[0]?.name||"الأبطال"}</h2></div><div class="button-row">${button("العودة للرئيسية","home","btn blue")}${button("العب من جديد","setup","btn primary")}</div>`}
const oldRender=render;
render=function(){if(state.page==="challenge"){app.innerHTML=challenge();launch(state.activeGame);return}if(state.page==="winners"){app.innerHTML=winners();bind();return}oldRender()};
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
render();
