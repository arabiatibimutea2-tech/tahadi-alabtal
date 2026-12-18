// اختبارات المنطق والأسئلة دون متصفح:  node tests/logic.mjs
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createJourney,nextQuestion,applyResult,advanceTurn,actor,currentMember,ranking,validJourney} from "../core/journey.js";
import {stationOptions} from "../data/maps.js";
import {gameRegistry} from "../games/registry.js";
import {pictures} from "../art/pictures.js";
import {badges} from "../data/badges.js";
const root=new URL("../",import.meta.url),L=["6-7","8-10"],banks={};let n=0;
const t=(name,f)=>{f();n++;console.log("✓",name)};
t("بنوك الأسئلة سليمة: معرّف فريد، إجابة ضمن الخيارات، حروف مطابقة، صور موجودة",()=>{
  const ids=new Set();
  for(const g of gameRegistry){banks[g.id]=JSON.parse(readFileSync(new URL(g.questions,root)));assert.equal(typeof g.module,"function");
    for(const l of L){assert.ok(banks[g.id][l].length>=30,`${g.id} ${l}`);const same=new Set();
      for(const q of banks[g.id][l]){
        assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(q.q&&q.answer&&q.hint,q.id);
        const k=(q.text||"")+(q.word||"")+(q.pic||"")+q.q;assert.ok(!same.has(k),"مكرر "+q.id);same.add(k);
        if(q.pic)assert.ok(pictures[q.pic],q.pic);
        if(q.letters){assert.equal([...q.letters].sort().join(""),[...q.answer].sort().join(""),q.id);assert.notEqual(q.letters.join(""),q.answer,q.id)}
        else{assert.ok(q.options.includes(q.answer),q.id);assert.equal(new Set(q.options).size,q.options.length,q.id);assert.ok(q.options.length>=2)}
      }}}
  console.log("   عدد الأسئلة:",ids.size);
});
const bank=(g,l)=>banks[g][l],P=k=>Array.from({length:k},(_,i)=>({name:"p"+i,avatar:"ali",level:L[i%2]})),games=gameRegistry.map(g=>g.id);
t("لا يتكرر سؤال في الجولة الواحدة (لاعب، 3 ألعاب، كل الأطوال)",()=>{for(const s of stationOptions)for(let r=0;r<40;r++){const j=createJourney({players:P(1),games,stations:s}),seen=new Set();for(let i=0;i<100;i++){const x=nextQuestion(j,"6-7",bank);assert.ok(!seen.has(x.q.id));seen.add(x.q.id)}}});
t("عند نفاد أسئلة لعبة وحيدة تُعاد دون تكرار متتالٍ ودون توقف",()=>{const j=createJourney({players:P(1),games:["letters"]});let last;for(let i=0;i<200;i++){const x=nextQuestion(j,"6-7",bank);assert.notEqual(x.q.id,last);last=x.q.id}});
t("دون العشوائي تتناوب الألعاب بالترتيب",()=>{const j=createJourney({players:P(1),games,randomGame:false});assert.deepEqual([1,2,3,4].map(()=>nextQuestion(j,"8-10",bank).gameId),[...games,games[0]])});
t("الإجابة الصحيحة خطوة ونجمة و15 نقطة، ومع التلميح 10، والخاطئة لا تحرّك",()=>{const j=createJourney({players:P(1),games});j.stations.fill("normal",1,-1);let e=applyResult(j,0,{ok:true});assert.deepEqual([e.to,e.stars,e.points],[1,1,15]);e=applyResult(j,0,{ok:true,hint:true});assert.deepEqual([e.to,e.points],[2,10]);e=applyResult(j,0,{ok:false});assert.equal(j.players[0].position,2);assert.equal(j.players[0].streak,0)});
t("ثلاث إجابات متتالية تمنح نجمة إضافية",()=>{const j=createJourney({players:P(1),games});j.stations.fill("normal",1,-1);assert.deepEqual([1,2,3].map(()=>applyResult(j,0,{ok:true}).stars),[1,1,2])});
t("محطة التحدي: خطوتان ونجمتان",()=>{const j=createJourney({players:P(1),games});j.players[0].position=j.stations.indexOf("challenge");const a=j.players[0].position,e=applyResult(j,0,{ok:true});assert.equal(e.to,a+2);assert.equal(e.stars,2)});
t("محطة الراحة تمنح سؤالًا بلا مؤقت وتلميحًا مجانيًا",()=>{const j=createJourney({players:P(1),games});j.players[0].position=j.stations.indexOf("rest")-1;j.stations[j.players[0].position]="normal";applyResult(j,0,{ok:true});assert.ok(j.players[0].rest);assert.equal(applyResult(j,0,{ok:true,hint:true}).points,15);assert.ok(!j.players[0].rest)});
t("المفاجآت الثلاث: نجوم، خطوة، درع — والدرع يمنح محاولة واحدة",()=>{const at=r=>{const j=createJourney({players:P(1),games});j.players[0].position=1;j.stations[1]="normal";j.stations[2]="surprise";return[j,applyResult(j,0,{ok:true},()=>r)]};
  let [j,e]=at(0);assert.equal(e.gift,"stars");assert.equal(e.stars,3);[j,e]=at(.5);assert.equal(e.gift,"step");assert.equal(j.players[0].position,3);[j,e]=at(.99);assert.equal(e.gift,"shield");assert.ok(applyResult(j,0,{ok:false}).retry);assert.ok(!applyResult(j,0,{ok:false}).retry)});
t("تناوب الأدوار والأعضاء داخل الفريق",()=>{const j=createJourney({format:"teams",players:[{name:"أ",members:["1","2"]},{name:"ب",members:["3"]}],games});const s=[];for(let i=0;i<5;i++){s.push(actor(j).name+currentMember(actor(j)));advanceTurn(j)}assert.deepEqual(s,["أ1","ب3","أ2","ب3","أ1"])});
t("تخطي من لا يستطيع اللعب",()=>{const j=createJourney({players:P(3),games});advanceTurn(j,(_,i)=>i!==1);assert.equal(j.turn,2)});
t("1500 رحلة كاملة عشوائية تنتهي دائمًا بفائز عند الكنز ولا تتجاوز الخريطة",()=>{for(let r=0;r<1500;r++){const s=stationOptions[r%4],k=1+r%6,j=createJourney({players:P(k),games,stations:s,randomGame:r%2>0});let g=0;while(j.status==="playing"){assert.ok(++g<3000);const i=j.turn;nextQuestion(j,actor(j).level,bank);const e=applyResult(j,i,{ok:Math.random()<.6,hint:Math.random()<.3});assert.ok(j.players.every(p=>p.position<j.total));assert.ok(validJourney(JSON.parse(JSON.stringify(j))));if(!e.retry&&!e.finished)advanceTurn(j)}assert.equal(ranking(j)[0].i,j.winner);assert.equal(j.players[j.winner].position,s-1)}});
t("الشارات الأربع الأصلية باقية بأسمائها",()=>assert.deepEqual(badges.slice(0,4).map(b=>b.name),["بطل الحروف","بطل الفهم","بطل الكلمات","صائد الكنز"]));
t("قائمة العمل دون اتصال كاملة",()=>{const sw=readFileSync(new URL("sw.js",root),"utf8"),a=JSON.parse(sw.match(/ASSETS=(\[[\s\S]*?\]);/)[1]);assert.ok(a.length>30);a.filter(x=>x!=="./").forEach(x=>assert.ok(existsSync(new URL(x,root)),x));for(const f of["app.js","games/registry.js","net/rtc.js",...gameRegistry.map(g=>g.questions.slice(2)),...gameRegistry.map(g=>`games/${g.id}.js`)])assert.ok(a.includes("./"+f),f)});
console.log(`\nنجح ${n} اختبارًا`);
