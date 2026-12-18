// محرك الألعاب: يحمّل الأسئلة، ويعرض أي لعبة من السجل داخل إطار موحّد (تلميح، استماع، مؤقت، خروج).
import {gameRegistry} from "./registry.js";
import {esc,toast} from "../core/ui.js";
import {speak,hush,play} from "../core/sound.js";
import {icon} from "../art/icons.js";
import {samiaFace} from "../art/samia.js";
import {shuffle} from "../core/journey.js";
const banks={},modules={};
export const getGames=()=>gameRegistry;
export const gameInfo=id=>gameRegistry.find(g=>g.id===id);
export const bank=(id,level)=>banks[id]?.[level]||[];
export const moduleOf=id=>modules[id];
/** يحمّل محركات الألعاب وأسئلتها مرة واحدة. onStep لتحديث شريط التقدم */
export async function loadGames(onStep=()=>{}){
  let done=0;const total=gameRegistry.length*2,step=()=>onStep(++done/total);
  await Promise.all(gameRegistry.map(async g=>{
    modules[g.id]??=(await g.module()).default;step();
    if(!banks[g.id]){const r=await fetch(new URL("../"+g.questions.replace("./",""),import.meta.url));if(!r.ok)throw new Error("questions "+g.id);banks[g.id]=await r.json()}step();
  }));
}
/** سؤال عشوائي للتجربة الحرة دون تكرار خلال الجلسة */
const seen={};
export function tryQuestion(id,level){
  const key=id+level,all=bank(id,level);if(!seen[key]?.length)seen[key]=shuffle(all.map(q=>q.id));
  const qid=seen[key].pop();return all.find(q=>q.id===qid);
}
/**
 * يشغّل سؤالًا داخل container ويعيد التحكم للمستدعي.
 * opts: {gameId,q,seconds,challenge,onAnswer({ok,value,hint,timeout}),onQuit}
 */
export function startGame(container,{gameId,q,seconds=0,challenge=false,onAnswer,onQuit}){
  const game=gameInfo(gameId),mod=modules[gameId];
  container.innerHTML=`<section class="game" style="--tint:${game.color}">
    <div class="game-bar"><span class="game-name">${icon(game.icon)} ${game.name}</span>${challenge?`<span class="tag challenge">${icon("bolt")} تحدٍّ: نجمتان</span>`:""}${seconds?`<span class="timer" role="timer"><i></i><b>${seconds}</b></span>`:""}</div>
    <div class="game-body"></div><p class="hint-box" hidden></p>
    <div class="button-row game-tools"><button class="btn blue" id="hintBtn">${icon("bulb")} تلميح</button><button class="btn blue" id="listenBtn">${icon("sound")} استمع</button>${onQuit?`<button class="btn light" id="quitGame">خروج</button>`:""}</div></section>`;
  const box=container.querySelector(".game-body"),$=s=>container.querySelector(s);
  let done=false,hint=false,clock;
  const finish=(value,timeout=false)=>{
    if(done)return;done=true;clearInterval(clock);hush();
    const ok=!timeout&&mod.check(q,value);
    container.querySelectorAll(".game-tools button").forEach(b=>b.disabled=true);
    onAnswer({ok,value,hint,timeout});
  };
  const ui=mod.mount(box,q,{onAnswer:v=>finish(v)});
  askedBySamia(box);
  $("#hintBtn").onclick=()=>{if(done||hint)return;hint=true;play("tap");const h=$(".hint-box");h.textContent=q.hint;h.hidden=!q.hint;ui.hint?.();$("#hintBtn").disabled=true};
  $("#listenBtn").onclick=()=>{if(!speak(mod.speech(q)))toast("القراءة الصوتية متوقفة أو لا يوجد صوت عربي على هذا الجهاز.")};
  if(onQuit)$("#quitGame").onclick=()=>{stop();onQuit()};
  if(seconds){
    const end=Date.now()+seconds*1000,bar=$(".timer i"),num=$(".timer b");
    clock=setInterval(()=>{
      if(!container.isConnected)return stop();
      const left=Math.max(0,end-Date.now()),s=Math.ceil(left/1000);bar.style.width=left/(seconds*10)+"%";
      if(num.textContent!==String(s)){num.textContent=s;if(s<=5&&s>0)play("tick");$(".timer").classList.toggle("low",s<=5)}
      if(!left)finish(null,true);
    },200);
  }
  function stop(){done=true;clearInterval(clock);hush();ui.destroy?.()}
  return {stop,
    /** يكشف الإجابة الصحيحة على الواجهة */
    show(value){clearInterval(clock);done=true;ui.show(value)}};
}
/** سمية هي التي تسأل: يضعها بجانب نص السؤال في أي لعبة، حالية أو مستقبلية */
export function askedBySamia(box){
  const q=box.querySelector(".question");if(!q)return;
  const row=document.createElement("div");row.className="ask";row.innerHTML=samiaFace("explain");q.replaceWith(row);row.append(q);
}
export const answerText=q=>esc(q.answer);
