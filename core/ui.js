// أدوات واجهة مشتركة
import {icon} from "../art/icons.js";
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const cleanName=(s,fallback)=>String(s??"").replace(/\s+/g," ").trim().slice(0,18)||fallback;
export const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
let toastTimer;
export function toast(text){const t=$("#toast");t.textContent=text;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
/** نافذة منبثقة: تُغلق باختيار زر وترجع قيمته */
export function dialog({art="",title,body="",buttons=[{label:"حسنًا",value:true,cls:"primary"}],cls=""}){
  return new Promise(done=>{
    const prev=document.activeElement,box=document.createElement("div");box.className="overlay";
    box.innerHTML=`<div class="dialog ${cls}" role="dialog" aria-modal="true" aria-labelledby="dlgTitle">${art?`<div class="dialog-art">${art}</div>`:""}<h2 id="dlgTitle">${title}</h2><div class="dialog-body">${body}</div><div class="button-row">${buttons.map((b,i)=>`<button class="btn ${b.cls||"light"}" data-i="${i}">${b.label}</button>`).join("")}</div></div>`;
    const close=v=>{box.remove();removeEventListener("keydown",key);prev?.focus?.({preventScroll:true});done(v)};
    const key=e=>{if(e.key==="Escape")close(null)};
    box.addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){const btn=buttons[b.dataset.i];const v=btn.read?btn.read(box):btn.value;if(v!==undefined)close(v)}});
    addEventListener("keydown",key);document.body.append(box);($("input",box)||$(".btn",box))?.focus({preventScroll:true});
  });
}
export const closeDialogs=()=>$$(".overlay").forEach(o=>o.remove());
export const header=(title,{back="home",right=""}={})=>`<header class="page-head">${back?`<button class="round-btn" data-go="${back}" aria-label="رجوع">${icon("back")}</button>`:`<span class="round-space"></span>`}<h1 class="wood">${title}</h1>${right||`<span class="round-space"></span>`}</header>`;
export function confetti(ms=2600){
  if(reduced())return;
  const c=document.createElement("canvas");c.className="confetti";c.width=innerWidth;c.height=innerHeight;document.body.append(c);
  const x=c.getContext("2d"),cols=["#1467b5","#f2b705","#e95c4d","#38a65a","#8155c7","#ffffff"];
  const ps=Array.from({length:110},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2.4+Math.random()*3,w:(Math.random()-.5)*2,s:7+Math.random()*7,r:Math.random()*6,c:cols[Math.random()*cols.length|0]}));
  const t0=performance.now();
  (function f(t){x.clearRect(0,0,c.width,c.height);for(const p of ps){p.x+=p.w;p.y+=p.v;p.r+=.09;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}if(t-t0<ms)requestAnimationFrame(f);else c.remove()})(t0);
}
let lock;
export async function keepAwake(on){try{if(on){lock=await navigator.wakeLock?.request("screen")}else{await lock?.release();lock=null}}catch{}}
