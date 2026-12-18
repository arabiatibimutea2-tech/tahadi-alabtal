// اكشط واكتشف: طبقة قابلة للكشط بالإصبع أو الماوس فوق الصورة/الكلمة
import {esc} from "../core/ui.js";
import {pictureSVG} from "../art/pictures.js";
import {choicesHTML,bindChoices,showChoice,dropOne} from "./choices.js";
const NEED=.45; // نسبة الكشط المطلوبة لفتح الخيارات
const hidden=q=>q.pic?pictureSVG(q.pic):`<span class="scratch-word ${[...q.word].length>12?"long":""}">${esc(q.word)}</span>`;
export default {
  check:(q,v)=>v===q.answer,
  speech:q=>q.q+(q.word?". "+q.word:""),
  /** ما يظهر على الشاشة المشتركة دون كشف البطاقة */
  display:q=>`<div class="scratch-box closed"><span class="scratch-tip">اكشطوا البطاقة على أجهزتكم</span></div><h2 class="question">${esc(q.q)}</h2>`,
  reveal:q=>`<div class="scratch-box">${hidden(q)}</div>`,
  mount(box,q,{onAnswer}){
    box.innerHTML=`<div class="game-cols"><div><div class="scratch-box" id="scratchBox"><div class="scratch-under" aria-live="polite">${hidden(q)}</div><canvas aria-label="بطاقة الكشط"></canvas><span class="scratch-tip">اكشط هنا بإصبعك</span></div>
      <div class="scratch-bar"><i></i></div><div class="button-row tight"><button class="btn light small" id="revealBtn">اكشفها لي</button></div></div>
      <div><h2 class="question">${esc(q.q)}</h2>${choicesHTML(q,true)}</div></div>`;
    const holder=box.querySelector("#scratchBox"),cv=holder.querySelector("canvas"),bar=box.querySelector(".scratch-bar i"),x=cv.getContext("2d",{willReadFrequently:true});
    const G=24,cells=new Uint8Array(G*G);let W,H,last=null,open=false,left=G*G;
    const paint=()=>{
      W=holder.clientWidth;H=holder.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);x.globalCompositeOperation="source-over";
      x.fillStyle="#59b9ef";x.fillRect(0,0,W,H);x.lineWidth=14;x.strokeStyle="#7fcdf6";for(let i=-H;i<W;i+=40){x.beginPath();x.moveTo(i,H);x.lineTo(i+H,0);x.stroke()}
      x.fillStyle="#ffcf33";x.strokeStyle="#4a2a1c";x.lineWidth=5;x.font=`900 ${Math.min(W,H)*.5}px Tahoma,Arial`;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.strokeText("؟",W/2,H/2);x.fillText("؟",W/2,H/2);
    };
    paint();
    const unlock=()=>{if(open)return;open=true;holder.classList.add("revealed");bar.style.width="100%";box.querySelectorAll("[data-answer]").forEach(b=>{if(!b.dataset.gone)b.disabled=false});box.querySelector(".answers").removeAttribute("data-locked");box.querySelector("#revealBtn").hidden=true};
    const brush=()=>Math.max(22,Math.min(W,H)*.13);
    const rub=(a,b)=>{
      const r=brush();x.globalCompositeOperation="destination-out";x.lineCap="round";x.lineWidth=r*2;x.beginPath();x.moveTo(...a);x.lineTo(b[0]+.01,b[1]);x.stroke();
      const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)+1;
      for(let k=0;k<=n;k++){const px=a[0]+(b[0]-a[0])*k/n,py=a[1]+(b[1]-a[1])*k/n;
        for(let gy=Math.max(0,Math.floor((py-r)/H*G));gy<=Math.min(G-1,(py+r)/H*G);gy++)for(let gx=Math.max(0,Math.floor((px-r)/W*G));gx<=Math.min(G-1,(px+r)/W*G);gx++){
          const i=gy*G+gx;if(!cells[i]&&Math.hypot((gx+.5)*W/G-px,(gy+.5)*H/G-py)<=r){cells[i]=1;left--}}}
      const done=1-left/(G*G);bar.style.width=Math.min(100,done/NEED*100)+"%";if(done>=NEED)unlock();
    };
    const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
    cv.addEventListener("pointerdown",e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}holder.classList.add("touched");last=at(e);rub(last,last)});
    cv.addEventListener("pointermove",e=>{if(!last)return;for(const ev of (e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const p=at(ev);rub(last,p);last=p}});
    for(const n of["pointerup","pointercancel","lostpointercapture"])cv.addEventListener(n,()=>last=null);
    box.querySelector("#revealBtn").onclick=unlock;
    const ro=new ResizeObserver(()=>{if(!open&&holder.clientWidth&&Math.abs(holder.clientWidth-W)>2){cells.fill(0);left=G*G;bar.style.width=0;paint()}});ro.observe(holder);
    bindChoices(box,onAnswer);
    return {hint:()=>dropOne(box,q),show:v=>{unlock();showChoice(box,q,v)},destroy:()=>ro.disconnect()};
  }
};
