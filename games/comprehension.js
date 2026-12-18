// فهم المقروء: نص قصير ثم سؤال (اختيار، صح/خطأ، عنوان، معنى كلمة، ترتيب أحداث...)
import {esc} from "../core/ui.js";
import {choicesHTML,bindChoices,showChoice,dropOne} from "./choices.js";
const text=q=>`<div class="passage ${q.text.length>110?"long":""}">${esc(q.text)}</div>`;
export default {
  check:(q,v)=>v===q.answer,
  speech:q=>q.text+" "+q.q,
  display:q=>`${text(q)}<h2 class="question">${esc(q.q)}</h2><div class="answers static">${q.options.slice().sort().map(o=>`<span class="answer">${esc(o)}</span>`).join("")}</div>`,
  reveal:q=>text(q),
  mount(box,q,{onAnswer}){
    box.innerHTML=`<div class="game-cols"><div>${text(q)}</div><div><h2 class="question">${esc(q.q)}</h2>${choicesHTML(q)}</div></div>`;
    bindChoices(box,onAnswer);
    return {hint:()=>dropOne(box,q),show:v=>showChoice(box,q,v),destroy(){}};
  }
};
