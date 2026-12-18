// رتّب الحروف: اضغط الحروف بالترتيب لتملأ الخانات، واضغط الخانة لإرجاع الحرف
import {esc} from "../core/ui.js";
import {play} from "../core/sound.js";
import {pictureSVG} from "../art/pictures.js";
const clue=q=>`<div class="letters-clue">${q.pic?pictureSVG(q.pic):""}<h2 class="question">${esc(q.q)}</h2></div>`;
const tiles=q=>q.letters.map((l,i)=>`<span class="letter c${i%5}">${esc(l)}</span>`).join("");
export default {
  check:(q,v)=>v===q.answer,
  speech:q=>"رتب الحروف. "+q.q,
  display:q=>`${clue(q)}<div class="letters">${tiles(q)}</div>`,
  reveal:q=>clue(q),
  mount(box,q,{onAnswer}){
    const n=q.letters.length,slots=Array(n).fill(null);let fixed=0;
    box.innerHTML=`${clue(q)}<div class="letters slots" aria-label="خانات الكلمة">${slots.map((_,i)=>`<button class="letter-slot" data-slot="${i}" aria-label="خانة ${i+1}"></button>`).join("")}</div>
      <p class="word-preview" aria-live="polite"></p>
      <div class="letters pool">${q.letters.map((l,i)=>`<button class="letter c${i%5}" data-tile="${i}">${esc(l)}</button>`).join("")}</div>
      <div class="button-row tight"><button class="btn light small" id="clearLetters">إعادة الترتيب</button><button class="btn green" id="checkLetters" disabled>تحقّق</button></div>`;
    const word=()=>slots.map(i=>i===null?"":q.letters[i]).join("");
    const draw=()=>{
      box.querySelectorAll("[data-slot]").forEach((b,i)=>{const t=slots[i];b.textContent=t===null?"":q.letters[t];b.className="letter-slot"+(t===null?"":` full c${t%5}`)+(i<fixed?" fixed":"")});
      box.querySelectorAll("[data-tile]").forEach((b,i)=>b.disabled=slots.includes(i));
      box.querySelector("#checkLetters").disabled=slots.includes(null);box.querySelector(".word-preview").textContent=word();
    };
    box.querySelectorAll("[data-tile]").forEach((b,i)=>b.onclick=()=>{const s=slots.indexOf(null);if(s<0)return;slots[s]=i;play("tap");draw()});
    box.querySelectorAll("[data-slot]").forEach((b,i)=>b.onclick=()=>{if(i<fixed||slots[i]===null)return;slots[i]=null;play("tap");draw()});
    box.querySelector("#clearLetters").onclick=()=>{slots.fill(null,fixed);draw()};
    box.querySelector("#checkLetters").onclick=()=>onAnswer(word());
    draw();
    return {
      hint(){ // يثبّت الحرف الأول في مكانه
        if(fixed)return;slots.fill(null);slots[0]=q.letters.indexOf([...q.answer][0]);fixed=1;draw();
      },
      show(v){box.querySelectorAll("button").forEach(b=>b.disabled=true);const ok=v===q.answer;box.querySelector(".slots").classList.add(ok?"correct":"wrong");const w=box.querySelector(".word-preview");w.textContent=q.answer;w.classList.add("final")},
      destroy(){}
    };
  }
};
