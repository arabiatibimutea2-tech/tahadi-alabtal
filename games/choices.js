// خيارات الإجابة المشتركة بين الألعاب
import {shuffle} from "../core/journey.js";
import {esc} from "../core/ui.js";
export const choicesHTML=(q,locked=false)=>`<div class="answers" ${locked?'data-locked="1"':""}>${shuffle(q.options).map(a=>`<button class="answer" data-answer="${esc(a)}" ${locked?"disabled":""}>${esc(a)}</button>`).join("")}</div>`;
export function bindChoices(box,onAnswer){
  box.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{b.classList.add("picked");onAnswer(b.dataset.answer)}));
}
export function showChoice(box,q,value){
  box.querySelectorAll("[data-answer]").forEach(b=>{b.disabled=true;b.classList.toggle("correct",b.dataset.answer===q.answer);b.classList.toggle("wrong",b.dataset.answer===value&&value!==q.answer)});
}
/** تلميح إضافي: يزيل خيارًا خاطئًا واحدًا إن وُجد أكثر من اثنين */
export function dropOne(box,q){
  const wrong=[...box.querySelectorAll("[data-answer]")].filter(b=>b.dataset.answer!==q.answer&&!b.classList.contains("gone"));
  if(wrong.length>1)wrong[0].classList.add("gone"),wrong[0].disabled=true,wrong[0].dataset.gone="1";
}
