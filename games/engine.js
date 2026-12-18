import {gameRegistry} from "./registry.js";
import questionData from "../data/questions.json" with {type:"json"};

const shuffle = a => [...a].sort(()=>Math.random()-.5);
export function getGames(){ return gameRegistry; }
export function startGame(gameId, level, container, callbacks={}){
  const game=gameRegistry.find(g=>g.id===gameId);
  const bank=questionData[gameId]?.[level] || [];
  let index=Math.floor(Math.random()*bank.length);
  const q=bank[index];
  if(!game || !q){container.innerHTML="<p>لا توجد أسئلة لهذه اللعبة.</p>";return;}
  const hintBtn=`<button class="btn light" id="hintBtn">💡 تلميح</button>`;
  const listenBtn=`<button class="btn blue" id="listenBtn">🔊 استمع</button>`;
  let body="";
  if(gameId==="scratch"){
    body=`<div class="scratch-box" id="scratchBox">اضغط للكشف عن الكلمة</div>
      <div class="button-row"><button class="btn light" id="revealBtn">اكشف الصورة / الكلمة</button></div>
      <div class="quiz-word" style="font-size:32px">${q.q}</div>${answers(q)}`;
  } else if(gameId==="comprehension"){
    body=`<div class="card"><div style="font-size:22px;line-height:1.8;font-weight:800">${q.q.split("؟")[0]}.</div></div>
      <div class="quiz-word" style="font-size:25px">${q.q.split("؟").slice(1).join("؟")}</div>${answers(q)}`;
  } else {
    const letters=shuffle(q.letters);
    body=`<div class="quiz-word" style="font-size:28px">${q.q}</div>
      <div class="letters" id="letterPool">${letters.map((l,i)=>`<button class="letter" data-letter="${l}" data-i="${i}">${l}</button>`).join("")}</div>
      <div class="letters" id="letterAnswer"></div>
      <div class="button-row"><button class="btn light" id="clearLetters">إعادة الترتيب</button><button class="btn green" id="checkLetters">تحقق</button></div>`;
  }
  container.innerHTML=`<div class="card"><div class="rowline" style="display:flex;justify-content:space-between;align-items:center"><b>${game.icon} ${game.name}</b><span class="muted">السؤال ${1} من 1</span></div>${body}
    <div class="button-row">${hintBtn}${listenBtn}<button class="btn danger" id="quitGame">خروج</button></div></div>`;
  const finish=(ok)=>{container.querySelectorAll("button").forEach(b=>b.disabled=true);callbacks.onResult?.(ok,q);};
  container.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{const ok=b.dataset.answer===q.answer;b.classList.add(ok?"correct":"wrong");setTimeout(()=>finish(ok),450)}));
  container.querySelector("#hintBtn").onclick=()=>callbacks.toast?.(q.hint);
  container.querySelector("#listenBtn").onclick=()=>{if("speechSynthesis" in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(q.q+" "+(q.answer||"")));}else callbacks.toast?.("القراءة الصوتية غير متاحة في هذا المتصفح.");};
  container.querySelector("#quitGame").onclick=()=>callbacks.onQuit?.();
  if(gameId==="scratch"){
    container.querySelector("#revealBtn").onclick=()=>{const el=container.querySelector("#scratchBox");el.classList.add("revealed");el.textContent=q.answer;};
    container.querySelector("#scratchBox").onclick=()=>container.querySelector("#revealBtn").click();
  }
  if(gameId==="letters"){
    const pool=container.querySelector("#letterPool"), answer=container.querySelector("#letterAnswer");
    pool.querySelectorAll("button").forEach(btn=>btn.onclick=()=>{if(btn.disabled)return;btn.disabled=true;const b=document.createElement("button");b.className="letter";b.textContent=btn.dataset.letter;b.dataset.i=btn.dataset.i;answer.append(b);});
    container.querySelector("#clearLetters").onclick=()=>{answer.innerHTML="";pool.querySelectorAll("button").forEach(b=>b.disabled=false);};
    container.querySelector("#checkLetters").onclick=()=>finish([...answer.children].map(x=>x.textContent).join("")===q.answer);
  }
}
function answers(q){return `<div class="answers">${shuffle(q.options).map(a=>`<button class="answer" data-answer="${a.replaceAll('"','&quot;')}">${a}</button>`).join("")}</div>`;}
