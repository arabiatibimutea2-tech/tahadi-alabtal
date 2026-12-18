// اختبار فعلي في متصفح Chromium. يحتاج حزمتي playwright و ws مثبتتين (NODE_PATH):  node tests/e2e.cjs [اسم-جزء]
const {chromium}=require("playwright"),{WebSocketServer}=require("ws"),http=require("http"),fs=require("fs"),path=require("path"),assert=require("assert/strict");
const ROOT=path.join(__dirname,".."),BASE="/tahadi-alabtal/",PORT=8200,WS=8201,URL_=`http://localhost:${PORT}${BASE}`,SHOTS=process.env.SHOTS;
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".webmanifest":"application/manifest+json"};
const serve=()=>{const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);if(!u.startsWith(BASE)){r.writeHead(404);return r.end()}let p=path.join(ROOT,u.slice(BASE.length)||"index.html");fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{"content-type":MIME[path.extname(p)]||"text/plain"});r.end(b)})});return new Promise(k=>s.listen(PORT,()=>k(s)))};
// وسيط تعارف محلي يحاكي رسائل PeerServer (الشبكة الحقيقية تستخدم 0.peerjs.com)
function broker(){const c=new Map(),w=new WebSocketServer({port:WS});w.on("connection",(s,r)=>{const u=new URL(r.url,"http://x"),id=u.searchParams.get("id"),tk=u.searchParams.get("token"),o=c.get(id);if(o&&o.tk!==tk){s.send('{"type":"ID-TAKEN"}');return s.close()}c.set(id,{s,tk});s.send('{"type":"OPEN"}');s.on("message",d=>{const m=JSON.parse(d);if(m.type==="HEARTBEAT")return;const t=c.get(m.dst);if(t)t.s.send(JSON.stringify({...m,src:id}));else if(m.type==="OFFER")setTimeout(()=>s.send(JSON.stringify({type:"EXPIRE",src:m.dst,dst:id})),200)});s.on("close",()=>{if(c.get(id)?.s===s)c.delete(id)})});return w}
const data={};for(const g of["scratch","comprehension","letters"])data[g]=JSON.parse(fs.readFileSync(`${ROOT}/data/questions/${g}.json`));
const all=Object.values(data).flatMap(d=>[...d["6-7"],...d["8-10"]]);
const errors=[];let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++;console.log("  ✓",m)};
async function page(b,opt={},url=URL_){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,locale:"ar",reducedMotion:"reduce",...opt}),p=await c.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>m.type()==="error"&&!/ERR_INTERNET|Failed to load resource|WebSocket/.test(m.text())&&errors.push(m.text()));await p.goto(url);return p}
const shot=(p,n)=>SHOTS&&p.screenshot({path:`${SHOTS}/${n}.png`});
const current=p=>p.evaluate(()=>{const b=document.querySelector(".game-body"),T=s=>b.querySelector(s)?.textContent.trim()||"";return{q:T(".question"),text:T(".passage"),word:T(".scratch-word"),opts:[...b.querySelectorAll("[data-answer]")].map(x=>x.dataset.answer).sort().join("|"),tiles:[...b.querySelectorAll("[data-tile]")].map(x=>x.textContent).join("")}});
async function find(p){const c=await current(p);const q=all.find(q=>q.q===c.q&&(q.text||"")===c.text&&(q.word||"")===c.word&&(q.letters?q.letters.join("")===c.tiles:[...q.options].sort().join("|")===c.opts));assert.ok(q,"سؤال غير معروف "+JSON.stringify(c));return q}
async function scratchIt(p){const b=await p.locator("#scratchBox").boundingBox();await p.mouse.move(b.x+12,b.y+15);await p.mouse.down();for(let y=15,k=0;y<b.height;y+=26,k++)await p.mouse.move(k%2?b.x+12:b.x+b.width-12,b.y+y,{steps:6});await p.mouse.up()}
async function answer(p,right=true){
  await p.waitForSelector(".game-body .question");const q=await find(p);
  if(q.letters){const L=[...q.answer];if(!right)L.reverse(),L.join("")===q.answer&&L.push(L.shift());const used=await p.evaluate(()=>[...document.querySelectorAll("[data-tile]")].flatMap((b,i)=>b.disabled?[i]:[]));if(used.length)L.splice(L.indexOf(q.answer[0]),1);for(const l of L){const i=q.letters.findIndex((x,i)=>x===l&&!used.includes(i));used.push(i);await p.click(`[data-tile="${i}"]`)}await p.click("#checkLetters")}
  else{if(await p.locator(".scratch-box canvas").count()&&!(await p.locator(".revealed").count())){await scratchIt(p);await p.waitForSelector(".revealed")}
    const v=right?q.answer:q.options.find(o=>o!==q.answer);await p.click(`[data-answer="${v}"]`)}
  return q}
const J=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("ta-journey")));
const R=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("ta-rewards"))||{stars:0});
async function popups(p){for(let i=0;i<8;i++){const b=p.locator(".overlay .btn").first();try{await b.waitFor({timeout:i?160:380})}catch{return}await b.click()}}
async function tokenOnStation(p){return p.evaluate(()=>[...document.querySelectorAll(".token")].map((t,i)=>{const s=document.querySelector(`[data-station="${t.dataset.pos}"]`).getBoundingClientRect(),st=document.querySelector(".map-stage").getBoundingClientRect();const x=st.left+parseFloat(t.style.left)/100*st.width;return Math.abs(x-(s.left+s.width/2))/st.width}))}
async function start(p,mode,{n=0,stations=8,names,members,levels=[]}={}){
  await p.click(".home [data-go=setup]");await p.click(`[data-mode=${mode}]`);await p.click("#next");
  for(let i=0;i<n;i++)await p.click("#add");
  if(names)for(const[i,v]of names.entries())await p.fill(`[data-name="${i}"]`,v);
  if(members)for(const[i,v]of members.entries())await p.fill(`[data-members="${i}"]`,v);
  for(const[i,l]of levels.entries())if(await p.locator(`[data-p="${i}"][data-level="${l}"]`).count())await p.click(`[data-p="${i}"][data-level="${l}"]`);
  await p.click("#next");await p.click(`[data-stations="${stations}"]`);await p.click("#next")}
const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);

const parts={
async screens(b){
  for(const[name,w,h]of[["جوال صغير",320,568],["جوال",390,844],["جوال بالعرض",844,390],["تابلت طولي",768,1024],["تابلت عرضي",1180,820]]){
    const p=await page(b,{viewport:{width:w,height:h}});const bad=[];const look=async n=>{await p.waitForTimeout(60);if(!(await noOverflow(p)))bad.push(n);await shot(p,`${w}x${h}-${n}`)};
    await look("home");for(const g of["games","maps","rewards"]){await p.click(`.home-menu [data-go=${g}]`);await look(g);ok(await p.locator(`.nav-item[data-go=${g}].active`).count()===1,`${name}: شاشة ${g} تفتح والتنقل السفلي يميزها`);await p.click(".page-head [data-go=home]")}
    await p.click(".home-menu [data-go=settings]");const m=(await p.textContent(".dialog label")).match(/(\d+) × (\d+)/);await p.fill("#gateIn","1");await p.click(".dialog .btn.primary");assert.ok(await p.locator("#gateIn").count());await p.fill("#gateIn",String(m[1]*m[2]));await p.click(".dialog .btn.primary");await p.waitForSelector(".settings");await look("settings");await p.click(".page-head [data-go=home]");
    await p.click(".home [data-go=join]");await look("join");await p.click("#leaveForm");
    await p.click(".home [data-go=setup]");await look("setup1");await p.click("[data-mode=teams]");await p.click("#next");await look("setup2");await p.click("[data-pick='0']");await look("pick");await p.keyboard.press("Escape");await p.click("#next");await look("setup3");await p.click("[data-stations='18']");await p.click("#next");await p.waitForSelector(".token");await look("map18");
    ok((await tokenOnStation(p)).every(d=>d<.05),`${name}: الشخصيات فوق محطاتها (18 محطة)`);
    const fit=await p.evaluate(()=>{const m=document.querySelector(".map-stage").getBoundingClientRect(),b=document.querySelector(".map-box").getBoundingClientRect(),f=document.querySelector("#turn").getBoundingClientRect();return m.width<=b.width+1&&m.height<=b.height+1&&f.bottom<=innerHeight&&f.top>0});ok(fit,`${name}: الخريطة وزر الدور ظاهران كاملين بلا تمرير`);
    await p.click("#turn");await p.waitForSelector(".game-body");await look("question");await p.click("#closeQ");await p.click(".dialog .btn.light");await p.click("#exit");await p.click(".dialog .btn.blue");await p.waitForSelector(".home");
    ok(!bad.length,`${name}: لا يوجد تجاوز أفقي في أي شاشة ${bad}`);await p.context().close()}
},
async games(b){
  for(const[g,d]of Object.entries(data))for(const lv of["6-7","8-10"]){
    const p=await page(b);const r=await p.evaluate(async([g,list])=>{
      const e=await import("./games/engine.js");await e.loadGames();const box=document.querySelector("#app");let n=0;const bad=[];
      for(const q of list)for(const right of[true,false]){let res=null;const G=e.startGame(box,{gameId:g,q,onAnswer:r=>{res=r}});const $=s=>box.querySelector(s);
        if(q.letters){if(!right){box.querySelectorAll("[data-tile]").forEach(b=>b.click())}else for(const l of q.answer){[...box.querySelectorAll("[data-tile]")].find(b=>!b.disabled&&b.textContent===l).click()}$("#checkLetters").click()}
        else{if($("#revealBtn")){if(![...box.querySelectorAll("[data-answer]")].every(b=>b.disabled))bad.push(q.id+" مفتوح قبل الكشط");$("#revealBtn").click()}[...box.querySelectorAll("[data-answer]")].find(b=>(b.dataset.answer===q.answer)===right).click()}
        if(!res||res.ok!==right)bad.push(q.id+right);G.show(res?.value);G.stop();n++}
      return{n,bad}},[g,d[lv]]);
    ok(!r.bad.length,`${g} مستوى ${lv}: ${d[lv].length} سؤالًا، ${r.n} إجابة صحيحة وخاطئة صُحّحت كما يجب ${r.bad}`);await p.context().close()}
  // الواجهة الفعلية: كشط حقيقي وتلميح
  const p=await page(b);
  for(const lv of["6-7","8-10"])for(const g of["scratch","comprehension","letters"]){
    if(await p.locator(".home").count())await p.click("[data-go=games]");await p.click(`[data-lv="${lv}"]`);await p.click(`[data-try=${g}]`);await p.waitForSelector(".game-body");
    const s0=(await R(p)).stars;await p.click("#hintBtn");ok(await p.locator(".hint-box:visible").count()===1,`${g} ${lv}: التلميح يظهر`);await answer(p);await p.waitForSelector(".feedback.good");ok((await R(p)).stars===s0+1,`${g} ${lv}: إجابة بالواجهة = نجمة محفوظة`);await shot(p,`done-${g}-${lv}`);
    await popups(p);await p.click("#more");await answer(p,false);await p.waitForSelector(".feedback.try");ok((await R(p)).stars===s0+1,`${g} ${lv}: الخاطئة بلا نجمة وتُظهر الصحيح`);await popups(p);await p.click("#lib")}
  // كشط باللمس
  await p.click('[data-lv="6-7"]');await p.click("[data-try=scratch]");await p.waitForSelector("#scratchBox");const bx=await p.locator("#scratchBox").boundingBox(),cdp=await p.context().newCDPSession(p);const T=(type,x,y)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y}]});
  await T("touchStart",bx.x+10,bx.y+20);for(let y=20;y<bx.height-5;y+=20)for(const x of[bx.x+bx.width-10,bx.x+10])await T("touchMove",x,bx.y+y);await T("touchEnd");ok(await p.locator(".scratch-box.revealed").count()===1&&!(await p.locator("[data-answer]").first().isDisabled()),"الكشط باللمس يكشف البطاقة ويفتح الخيارات");
  await p.context().close();
},
async solo(b){
  const p=await page(b);await start(p,"solo",{names:["سالم"]});let turns=0,seen=[];
  while(await p.waitForSelector("#turn:not([disabled]), .winners").then(()=>p.locator("#turn").count())){
    await p.click("#turn");const wrong=turns===1,before=(await J(p)).players[0].position;const q=await answer(p,!wrong);assert.ok(!seen.includes(q.id),"سؤال مكرر");seen.push(q.id);
    await p.waitForSelector(".feedback");if(turns===2){const a=await J(p);await p.reload();ok(await p.locator("#resume").count()===1,"بعد إعادة تحميل الصفحة يظهر «أكمل رحلتك»");await p.click("#resume");await p.waitForSelector("#turn");const z=await J(p);ok(z.players[0].position===a.players[0].position&&z.players[0].stars===a.players[0].stars,`استعادة الموضع ${z.players[0].position} والنجوم ${z.players[0].stars}`)}
    else{await p.click("#cont");await popups(p);await p.waitForTimeout(350);await popups(p)}
    if(wrong){const n=(await J(p))?.players[0].position;ok(n===before,"الإجابة الخاطئة لا تحرّك الشخصية")}
    if(++turns>30)throw 0;
  }
  ok(await p.locator(".winners").count()===1,`رحلة فردية كاملة حتى الكنز (${turns} أسئلة بلا تكرار)`);const r=await R(p);ok(r.treasures===1&&r.maps.includes("جزيرة الكنز")&&r.badges.includes("صائد الكنز"),"حُفظ الكنز والخريطة وشارة صائد الكنز");await popups(p);await shot(p,"win");
  await p.click(".winners [data-go=home]");await p.reload();await p.click(".home-menu [data-go=rewards]");ok((await p.textContent(".totals")).includes(String(r.stars)),"النجوم باقية بعد إعادة الفتح");
  await p.context().close();
},
async turns(b){
  const p=await page(b,{viewport:{width:1024,height:768}});await start(p,"turns",{n:1,names:["أ","ب","ج"],levels:["6-7","8-10","6-7"]});const order=[],lv=[];
  for(let i=0;i<7;i++){await p.waitForSelector("#turn:not([disabled])");const j=await J(p);order.push((await p.textContent(".turn-info b")).trim());await p.click("#turn");const right=i!==1,q=await answer(p,right);lv.push(q.id[1]);await p.waitForSelector("#cont");
    const k=await J(p),idx=j.turn;assert.equal(k.players[idx].position>j.players[idx].position,right);assert.ok(k.players.every((x,n)=>n===idx||x.position===j.players[n].position));await p.click("#cont");await popups(p);await p.waitForTimeout(250);await popups(p);const t=await p.evaluate(()=>[...document.querySelectorAll(".token")].map(t=>+t.dataset.pos));assert.deepEqual(t,(await J(p)).players.map(x=>x.position))}
  ok(order.join("")==="أبجأبجأ","تناوب الأدوار: "+order.join(" ← "));ok(lv.every((l,i)=>l===["6","8","6"][i%3]),"كل لاعب يأخذ أسئلة مستواه: "+lv);ok((await tokenOnStation(p)).every(d=>d<.05),"مواضع الشخصيات على الخريطة تطابق التقدم المحفوظ بعد كل دور");await shot(p,"turns");
  await p.click("#exit");await p.click(".dialog .btn.light");await p.waitForSelector(".winners");ok(((await R(p)).maps||[]).length===0,"إنهاء الرحلة مبكرًا لا يمنح الكنز");await p.context().close();
  const t=await page(b);await start(t,"teams",{names:["الصقور","النمور"],members:["علي، مريم","سالم"]});const who=[];for(let i=0;i<4;i++){await t.waitForSelector("#turn:not([disabled])");who.push((await t.textContent(".turn-info em")).replace("يلعب: ",""));await t.click("#turn");await answer(t,i%2===0);await t.click("#cont");await popups(t);await t.waitForTimeout(250);await popups(t)}ok(who.join()==="علي,سالم,مريم,سالم","الفرق: الأعضاء يتناوبون "+who);await t.context().close();
},
async timer(b){
  const p=await page(b);await p.evaluate(()=>localStorage.setItem("ta-settings",JSON.stringify({sound:true,voice:true,timer:"20",enabled:["comprehension"]})));await p.reload();await p.clock.install();await start(p,"turns");await p.clock.runFor(2500);await p.click("#turn");ok(await p.locator(".timer").count()===1,"المؤقت يظهر عند تشغيله");await p.clock.runFor(21000);await p.waitForSelector(".feedback.try");ok((await p.textContent(".feedback")).includes("انتهى الوقت"),"انتهاء 20 ثانية ينهي السؤال وينقل الدور");ok((await J(p)).turn===1,"الدور انتقل بعد انتهاء الوقت");await p.context().close();
  const q=await page(b);await start(q,"solo");await q.click("#turn");ok(await q.locator(".timer").count()===0,"لا مؤقت عند إيقافه");await q.context().close();
},
async offline(b,srv){
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"}),p=await c.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));await p.goto(URL_);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller);
  const cdp=await c.newCDPSession(p),m=await cdp.send("Page.getAppManifest");ok(!m.errors.length&&m.url.endsWith("manifest.webmanifest"),"Manifest يُقرأ بلا أخطاء");const inst=await cdp.send("Page.getInstallabilityErrors");console.log("    أخطاء التثبيت:",JSON.stringify(inst.installabilityErrors));ok(inst.installabilityErrors.filter(e=>e.errorId!=="in-incognito").length===0,"Chromium يعتبر التطبيق قابلًا للتثبيت");
  for(const i of JSON.parse(fs.readFileSync(ROOT+"/manifest.webmanifest")).icons){const s=await p.evaluate(async u=>{const i=new Image;i.src=u;await i.decode();return i.naturalWidth+"x"+i.naturalHeight},i.src);assert.equal(s,i.sizes)}ok(true,"أحجام الأيقونات مطابقة للـ Manifest");
  srv.closeAllConnections();await new Promise(k=>srv.close(k));await c.setOffline(true);await p.reload();ok(await p.locator(".home").count()===1,"الخادم متوقف والشبكة مقطوعة: التطبيق يفتح");
  await p.goto(URL_+"?join=123456");ok(await p.inputValue("#code")==="123456","رابط الانضمام يفتح الواجهة حتى دون اتصال");await p.goto(URL_);
  await start(p,"solo");for(let i=0;i<3;i++){await p.waitForSelector("#turn:not([disabled])");await p.click("#turn");await answer(p);await p.click("#cont");await popups(p);await p.waitForTimeout(250);await popups(p)}ok((await J(p)).players[0].position>=3,"اللعب والتقدم يعملان دون اتصال");
  await c.setOffline(false);await c.close();
},
async room(b){
  const url=URL_+`?broker=ws://localhost:${WS}`;
  const open=async(mode,timer="none",k=0)=>{const h=await page(b,{viewport:{width:1180,height:820}},url);if(timer!=="none"){await h.evaluate(t=>localStorage.setItem("ta-settings",JSON.stringify({timer:t})),timer);await h.reload()}await start(h,mode);await h.waitForSelector(".net.ok");return[h,(await h.textContent(".code")).trim()]};
  const join=async(code,name,team)=>{const p=await page(b,{},URL_+`?join=${code}&broker=ws://localhost:${WS}`);assert.equal(await p.inputValue("#code"),code);await p.fill("#nick",name);await p.click("form .btn.primary");await p.waitForSelector("#out");if(team!==undefined){await p.click(`[data-team="${team}"]`);await p.waitForSelector(`[data-team="${team}"].selected`)}return p};
  const ask=async h=>{await h.waitForSelector("#ask:not([disabled])",{timeout:20000});await h.click("#ask")};
  const HJ=h=>h.evaluate(()=>JSON.parse(localStorage.getItem("ta-room")).journey),settle=async h=>{for(let i=0;i<60;i++){if(await h.locator("#ask, .winners").count())return;const b=h.locator(".overlay .btn").first();if(await b.count())await b.click().catch(()=>{});await h.waitForTimeout(120)}throw new Error("لم ترجع الخريطة")};
  const q=p=>p.waitForSelector(".game-body [data-answer], .game-body [data-tile]"),has=p=>p.locator("#mount .game-body").count();
  { // أسرع بطل
    const[h,code]=await open("fastSolo");await h.waitForSelector(".qr");ok(/^\d{6}$/.test(code),"كود من 6 أرقام ورمز QR");const[a,c,d]=[await join(code,"سالم"),await join(code,"نور"),await join(code,"<b>علي</b>")];await h.waitForFunction(()=>document.querySelectorAll(".joined li .avatar").length===3);ok((await h.textContent(".joined")).includes("<b>علي</b>"),"3 أجهزة انضمت، والأسماء تُعرض كنص آمن");await shot(h,"lobby");await shot(a,"p-lobby");
    await h.click("#start");await ask(h);await Promise.all([a,c,d].map(q));const ids=await Promise.all([a,c,d].map(find));ok(new Set(ids.map(x=>x.id)).size===1,"أسرع بطل: السؤال نفسه وصل للأجهزة الثلاثة");await shot(h,"host-q");await shot(a,"p-q");
    await answer(a,false);await a.waitForSelector("#msg");ok((await a.textContent("#msg")).includes("بانتظار"),"من أخطأ ينتظر ولا يجيب مرة أخرى");await answer(c);await h.waitForSelector(".result-line.good");await shot(h,"host-r");let j=await HJ(h);ok(j.players[1].position>0&&j.players[0].position===0&&j.players[2].position===0,"الأسرع الصحيح وحده يتقدّم على الخريطة");await d.waitForSelector("#msg");ok((await d.textContent("#msg")).includes("نور أجاب أولًا"),"البقية يرون من سبقهم");await c.waitForTimeout(1500);await shot(c,"p-map");ok((await c.evaluate(()=>[...document.querySelectorAll(".token")].map(t=>+t.dataset.pos)))[1]===j.players[1].position,"اللاعب يرى تقدمه على خريطة جهازه");ok((await R(c)).stars>=1,"نجمة الفائز محفوظة على جهازه");
    await popups(c);await settle(h);ok(true,"المضيف رجع للخريطة");
    // تعطيل جهاز وانقطاع ورجوع
    await h.click("#devices");await h.locator("[data-act]").nth(0).uncheck();await h.click(".dialog .btn.primary");await ask(h);await q(d);ok(!(await has(a)),"الجهاز الذي أوقفه المضيف لا يصله السؤال");
    await d.reload();await d.click("form .btn.primary");await q(d);ok(true,"لاعب أعاد تحميل صفحته: رجع للسؤال الجاري بالاسم نفسه");j=await HJ(h);ok(j.players.length===3,"ولم يُسجّل لاعبًا جديدًا");
    await answer(c,false);await answer(d,false);await h.waitForSelector(".result-line.try");ok(true,"إذا أخطأ الجميع تظهر الإجابة ولا يتقدم أحد");await settle(h);
    const pos=(await HJ(h)).players.map(x=>x.position);await h.reload();await h.click(".home [data-go=room]");await h.waitForSelector("#ask");await h.waitForFunction(()=>+document.querySelector("#devCount").textContent>=2,null,{timeout:25000});ok((await HJ(h)).players.map(x=>x.position).join()===pos.join(),"المضيف أعاد التحميل: رجعت اللمّة بالكود والتقدم نفسيهما واتصل اللاعبون تلقائيًا");
    let g=0;while(!(await h.locator(".winners").count())){await ask(h);await q(c);await answer(c);await popups(c);await settle(h);if(++g>12)throw new Error("لا تنتهي")}ok(true,"الجولة اكتملت حتى الكنز");await shot(h,"host-win");await c.waitForSelector(".winners");await popups(c);ok((await R(c)).badges.includes("بطل اللمّة"),"اللاعب حصل على شارة بطل اللمّة");
    await popups(h);await h.click("#again");await h.waitForSelector(".code");await c.waitForSelector("#out");ok(true,"جولة جديدة بالكود والأجهزة نفسها");await h.click("#exit");await h.click(".dialog .btn.danger");await c.waitForSelector(".notice");ok(true,"إغلاق اللمّة يخرج الأجهزة بلطف");for(const x of[h,a,c,d])await x.context().close()}
  { // أسرع فريق
    const[h,code]=await open("fastTeam");const a=await join(code,"أحمد",0),c=await join(code,"بدر",0),d=await join(code,"جود",1);await h.waitForFunction(()=>document.querySelectorAll(".team-box .avatar").length===3);await h.click("#start");await ask(h);await Promise.all([a,c,d].map(q));ok(true,"أسرع فريق: وصل السؤال لكل الفرق");await answer(a,false);await answer(c);await h.waitForSelector(".result-line.good");const j=await HJ(h);ok(j.players.length===2&&j.players[0].position>0&&j.players[1].position===0,"خطأ عضو لا يوقف فريقه، والفريق الأسرع يتقدم");await settle(h);
    await h.setViewportSize({width:768,height:1024});for(const x of[h,a,c,d])await x.context().close()}
  { // فريق واحد يلعب
    const[h,code]=await open("turnTeam");const a=await join(code,"أحمد",0),c=await join(code,"بدر",0),d=await join(code,"جود",1);await h.waitForFunction(()=>document.querySelectorAll(".team-box .avatar").length===3);await h.click("#start");await ask(h);await Promise.all([a,c].map(q));await d.waitForSelector("#msg");ok(!(await has(d)),"فريق واحد يلعب: السؤال لأجهزة الفريق صاحب الدور فقط");await answer(c);await settle(h);await ask(h);await q(d);ok(!(await has(a))&&!(await has(c)),"ثم ينتقل الدور للفريق الثاني");await answer(d,false);await settle(h);const j=await HJ(h);ok(j.turn===0&&j.players[1].position===0,"الخطأ ينقل الدور دون حركة");for(const x of[h,a,c,d])await x.context().close()}
  { // بطل واحد يلعب + المضيف يلعب + مؤقت
    const[h,code]=await open("turnSolo","20");await h.click("#hostPlay");await h.click(".dialog .btn");await h.fill(".dialog input","المضيف");await h.click(".dialog .btn.primary");const a=await join(code,"سارة");await h.waitForFunction(()=>document.querySelectorAll(".joined .avatar").length===2);await h.click("#start");await ask(h);await q(h);ok(!(await has(a)),"بطل واحد يلعب: دور المضيف يظهر على جهازه هو");await answer(h);await settle(h);await ask(h);await q(a);ok(await a.locator(".timer").count()===1,"المؤقت يظهر على جهاز اللاعب");await h.waitForSelector(".result-line.try",{timeout:26000});ok((await h.textContent(".result-line")).includes("انتهى الوقت"),"انتهاء الوقت عند المضيف ينهي السؤال");await settle(h);ok((await HJ(h)).turn===0,"ورجع الدور للمضيف");
    await a.context().close();await h.waitForTimeout(17500);await ask(h);await answer(h,false);await settle(h);ok((await HJ(h)).turn===0,"اللاعب المنقطع يُتخطّى تلقائيًا");await h.context().close()}
  {const p=await page(b,{},URL_+`?join=999999&broker=ws://localhost:${WS}`);await p.fill("#nick","س");await p.click("form .btn.primary");await p.waitForSelector("text=لم نجد هذه اللمّة");ok(true,"كود خاطئ: رسالة واضحة");await p.context().close()}
}};
(async()=>{
  const only=process.argv[2];let srv=await serve();const w=broker();const b=await chromium.launch({args:["--disable-features=WebRtcHideLocalIpsWithMdns"]});let failed=0;
  for(const[n,f]of Object.entries(parts)){if(only&&only!==n)continue;console.log("\n== "+n);try{await f(b,srv)}catch(e){failed++;console.error("  ✗",e.stack?.split("\n").slice(0,9).join("\n"));if(SHOTS)for(const[i,c]of b.contexts().entries())for(const p of c.pages())await p.screenshot({path:`${SHOTS}/fail-${n}-${i}.png`}).catch(()=>{})}for(const c of b.contexts())await c.close();if(!srv.listening)srv=await serve()}
  console.log(`\n${checks} تحققًا ناجحًا، ${failed} جزء فاشل، أخطاء المتصفح: ${errors.length?"\n"+[...new Set(errors)].join("\n"):0}`);await b.close();w.close();process.exit(failed||errors.length?1:0);
})();
