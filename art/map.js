// رسم الخريطة والمحطات وتحريك الشخصيات. يعمل مع أي عدد محطات وأي خريطة من data/maps.js دون أي تعديل هنا.
import {getMap} from "../data/maps.js";
import {stationTypes} from "../data/stations.js";
import {pictures} from "./pictures.js";
import {characterSVG} from "./characters.js";
import {esc,reduced,wait} from "../core/ui.js";
import {play} from "../core/sound.js";
const K='stroke="#4a2a1c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const decor={
  palm:pictures.palm,tree:pictures.tree,tent:pictures.tent,flower:pictures.flower,
  bush:`<path d="M14 106C0 86 18 66 34 72C36 48 68 42 76 62C96 52 116 74 106 106Z" fill="#4db35a" ${K}/><path d="M36 90q8 -8 16 0M66 82q8 -8 16 0" fill="none" stroke="#2f7f3e" stroke-width="4" stroke-linecap="round"/>`,
  rock:`<path d="M12 106L22 70L48 52L84 58L108 106Z" fill="#a9a49b" ${K}/><path d="M48 52L56 78L84 58" fill="#c6c2ba" ${K}/>`,
  shell:`<path d="M60 106L24 78C20 46 100 46 96 78Z" fill="#ffc2a8" ${K}/><path d="M60 104L42 60M60 104V54M60 104L78 60" ${K} fill="none"/>`,
  crab:`<path d="M30 70L16 50M90 70L104 50M34 92L20 102M86 92L100 102" ${K} fill="none" stroke-width="6"/><ellipse cx="60" cy="80" rx="34" ry="22" fill="#ef5f4a" ${K}/><circle cx="14" cy="44" r="10" fill="#ef5f4a" ${K}/><circle cx="106" cy="44" r="10" fill="#ef5f4a" ${K}/><circle cx="50" cy="72" r="4" fill="#2b1a14"/><circle cx="70" cy="72" r="4" fill="#2b1a14"/><path d="M52 84q8 7 16 0" ${K} fill="none"/>`,
  mushroom:`<path d="M44 70H76L80 106H40Z" fill="#fff1d6" ${K}/><path d="M14 72C14 26 106 26 106 72Z" fill="#e95c4d" ${K}/><circle cx="42" cy="54" r="8" fill="#fff"/><circle cx="70" cy="46" r="7" fill="#fff"/><circle cx="88" cy="62" r="5" fill="#fff"/>`,
  cactus:`<path d="M46 106V28Q46 14 60 14Q74 14 74 28V106Z" fill="#4db35a" ${K}/><path d="M46 78H30Q20 78 20 66V52M74 66H90Q100 66 100 54V42" fill="none" stroke="#4a2a1c" stroke-width="18" stroke-linecap="round"/><path d="M46 78H30Q20 78 20 66V52M74 66H90Q100 66 100 54V42" fill="none" stroke="#4db35a" stroke-width="12" stroke-linecap="round"/><path d="M60 26v10M60 48v10M60 72v10" stroke="#2f7f3e" stroke-width="4" stroke-linecap="round"/>`
};
const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M18 40C2 40 2 20 16 18C16 2 40 -2 46 12C58 4 72 16 66 26C80 28 78 40 64 40Z" fill="#fff" opacity=".92"/>`;
export function layout(total,portrait){
  const W=portrait?400:960,H=portrait?620:540;
  const cols=portrait?(total<=8?3:4):(total<=12?4:6),rows=Math.ceil(total/cols);
  const top=portrait?200:190,bottom=H-(portrait?62:58),side=portrait?52:92;
  const pts=[];
  for(let i=0;i<total;i++){
    const r=Math.floor(i/cols),k=i%cols;
    const t=k/(cols-1);
    const x0=r%2?side+t*(W-2*side):W-side-t*(W-2*side);
    const gap=rows>1?(bottom-top)/(rows-1):0;
    const y=bottom-r*gap+Math.sin((k/(cols-1))*Math.PI)*-(Math.min(24,gap*.24))+(k%2?6:0);
    pts.push([Math.round(x0),Math.round(y)]);
  }
  return {W,H,pts};
}
function curve(p){
  let d=`M${p[0]}`;
  for(let i=0;i<p.length-1;i++){
    const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return d;
}
export function scenery(m,W,H,horizon){
  return `<defs><linearGradient id="sk-${m.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m.sky[0]}"/><stop offset="1" stop-color="${m.sky[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sk-${m.id})"/><circle cx="${W*.14}" cy="${horizon*.36}" r="${horizon*.15}" fill="#ffe27a"/>
  ${cloud(W*.3,horizon*.14,W/760+.35)}${cloud(W*.68,horizon*.3,W/860+.3)}
  <path d="M0 ${horizon}Q${W*.14} ${horizon-52} ${W*.3} ${horizon-14}T${W*.62} ${horizon-18}T${W} ${horizon-26}V${H}H0Z" fill="${m.far}"/>
  ${m.id==="island"?`<path d="M0 ${horizon-2}H${W}V${horizon+60}H0Z" fill="${m.water}"/><path d="M${W*.08} ${horizon+10}h40M${W*.5} ${horizon+6}h52M${W*.82} ${horizon+12}h34" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`:""}
  <path d="M0 ${horizon+34}Q${W*.22} ${horizon-8} ${W*.48} ${horizon+20}T${W} ${horizon+10}V${H}H0Z" fill="${m.hill}"/>
  <path d="M0 ${horizon+58}Q${W*.3} ${horizon+18} ${W*.58} ${horizon+46}T${W} ${horizon+36}V${H}H0Z" fill="${m.ground}"/>
  <path d="M0 ${H*.8}Q${W*.4} ${H*.7} ${W} ${H*.84}V${H}H0Z" fill="${m.ground2}" opacity=".6"/>`;
}
function placeDecor(m,W,H,pts,horizon){
  // أماكن ثابتة للزينة بعيدة عن المحطات والمسار
  let seed=m.id.length*97+pts.length*31;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const line=[];pts.forEach((p,i)=>{const n=pts[i+1];if(n)for(let t=0;t<1;t+=.25)line.push([p[0]+(n[0]-p[0])*t,p[1]+(n[1]-p[1])*t]);else line.push(p)});
  const out=[],size=W>500?76:58;
  for(let k=0;k<900&&out.length<(W>500?15:10);k++){
    const x=rnd()*(W-size)+size/2,y=horizon+44+rnd()*(H-horizon-50);
    if(line.some(([a,b])=>Math.hypot(a-x,b-(y-size*.2))<size*.62||Math.hypot(a-x,b-(y-size*.8))<size*.62)||Math.hypot(pts.at(-1)[0]-x,pts.at(-1)[1]-y)<size*1.5)continue;
    if(out.some(o=>Math.hypot(o[0]-x,o[1]-y)<size*.95))continue;
    out.push([x,y,m.decor[out.length%m.decor.length]]);
  }
  return out.sort((a,b)=>a[1]-b[1]).map(([x,y,n])=>{const s=size*(["palm","tree","tent"].includes(n)?1.15:.72);return `<svg x="${x-s/2}" y="${y-s}" width="${s}" height="${s}" viewBox="0 0 120 120">${decor[n]}</svg>`}).join("");
}
const badge={surprise:`<path d="M0 -11l3.2 7 7.6.8-5.7 5.1 1.6 7.5-6.7-3.900-6.7 3.9 1.6-7.5-5.7-5.1 7.6-.8Z" fill="#fff"/>`,rest:`<path d="M0 -11L12 9H-12Z" fill="#fff"/><path d="M0 -1L5 9H-5Z" fill="#26805a"/>`,challenge:`<path d="M3 -13L-8 3H-1L-4 13L9 -4H1Z" fill="#fff"/>`};
function station(type,i,[x,y],passed){
  const t=stationTypes[type],treasure=type==="treasure",r=treasure?30:21;
  return `<g class="station ${type} ${passed?"passed":""}" data-station="${i}" transform="translate(${x} ${y})"><title>${t.name}${treasure?"":" "+(i+1)}</title>
    <ellipse cy="9" rx="${r+3}" ry="${r*.72}" fill="${t.shade}" ${K}/><ellipse rx="${r+3}" ry="${r*.74}" fill="${t.color}" ${K}/>
    ${treasure?`<svg class="treasure-chest" x="-40" y="-62" width="80" height="80" viewBox="0 0 120 120">${pictures.chest}</svg>`
      :badge[type]?`<g transform="scale(.92)">${badge[type]}</g>`:`<text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">${i+1}</text>`}</g>`;
}
/** view={mapId,stations,players:[{name,avatar,color,position}],turn} */
export function mountMap(box,view){
  let lay,portrait,dead=false;
  const spread=(idx,pos)=>{const here=view.players.map((p,i)=>i).filter(i=>(i===idx?pos:view.players[i].position)===pos),n=here.length,k=here.indexOf(idx);return n<2?[0,0]:[(k-(n-1)/2)*Math.min(26,78/n),(k%2)*9-3]};
  const put=(el,idx,pos)=>{const [x,y]=lay.pts[pos],[dx,dy]=spread(idx,pos);el.style.left=(x+dx)/lay.W*100+"%";el.style.top=(y+dy)/lay.H*100+"%";el.style.zIndex=Math.round(y+dy)+(idx===view.turn?600:0);el.dataset.pos=pos;el.classList.toggle("shared",idx!==view.turn&&(dx!==0||dy!==0))};
  function draw(){
    const r=box.getBoundingClientRect();portrait=r.height>r.width*.92;lay=layout(view.stations.length,portrait);
    const m=getMap(view.mapId),horizon=portrait?118:112,lead=Math.max(...view.players.map(p=>p.position));
    box.innerHTML=`<div class="map-stage" style="aspect-ratio:${lay.W}/${lay.H};--ar:${lay.W/lay.H};--tw:${portrait?17:8.6}%"><svg class="map-art" viewBox="0 0 ${lay.W} ${lay.H}" aria-label="${esc(m.name)}" role="img">${scenery(m,lay.W,lay.H,horizon)}
      <path d="${curve(lay.pts)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="25" stroke-linecap="round"/><path d="${curve(lay.pts)}" fill="none" stroke="${m.path}" stroke-width="15" stroke-linecap="round"/><path d="${curve(lay.pts)}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="3 13" stroke-linecap="round"/>
      ${placeDecor(m,lay.W,lay.H,lay.pts,horizon)}${view.stations.map((t,i)=>station(t,i,lay.pts[i],i<=lead)).join("")}</svg>
      <div class="tokens">${view.players.map((p,i)=>`<div class="token ${i===view.turn?"current":""}" data-token="${i}" style="--c:${p.color}"><span class="token-name">${esc(p.name)}</span><span class="token-body">${characterSVG(p.avatar,{title:false})}</span></div>`).join("")}</div></div>`;
    view.players.forEach((p,i)=>put(token(i),i,p.position));
  }
  const token=i=>box.querySelector(`[data-token="${i}"]`);
  draw();
  const onResize=()=>{if(dead)return;if(!box.isConnected)return destroy();draw()};
  const ro=new ResizeObserver(()=>{const r=box.getBoundingClientRect();if((r.height>r.width*.92)!==portrait)onResize()});ro.observe(box);
  function destroy(){dead=true;ro.disconnect()}
  return {
    /** يحرّك الشخصية محطةً محطة حتى الموضع to */
    async move(idx,to){
      const p=view.players[idx];
      while(p.position!==to&&!dead){
        p.position+=Math.sign(to-p.position);const el=token(idx);if(!el)break;
        play("step");el.classList.remove("hop");void el.offsetWidth;el.classList.add("hop");put(el,idx,p.position);
        box.querySelector(`[data-station="${p.position}"]`)?.classList.add("passed");
        await wait(reduced()?30:620);
      }
      token(idx)?.classList.remove("hop");view.players.forEach((q,i)=>{const el=token(i);if(el)put(el,i,q.position)});
    },
    redraw:onResize,destroy
  };
}
export const mapThumb=id=>{const m=getMap(id);return `<svg viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenery(m,240,130,44)}<path d="M214 112C170 92 150 124 118 102S70 74 40 88" fill="none" stroke="${m.path}" stroke-width="8" stroke-linecap="round"/><path d="M214 112C170 92 150 124 118 102S70 74 40 88" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>${[[m.decor[0],176,34,56],[m.decor[1],120,36,50],[m.decor[3],84,98,30]].map(([n,x,y,s])=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 120 120">${decor[n]}</svg>`).join("")}<svg x="16" y="46" width="48" height="48" viewBox="0 0 120 120">${pictures.chest}</svg></svg>`};
/** خلفية الشاشات العامة: سماء وتلال وقلعة */
export const homeScene=()=>`<svg class="backdrop" viewBox="0 0 960 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0f7"/><stop offset="1" stop-color="#dff5ff"/></linearGradient></defs><rect width="960" height="640" fill="url(#hs)"/>
  ${cloud(90,70,1.5)}${cloud(600,40,1.2)}${cloud(360,130,.9)}${cloud(800,150,1.3)}
  <path d="M0 420Q160 330 330 400T660 380T960 400V640H0Z" fill="#9fd8a0"/>
  <g class="castle" transform="translate(640 232) scale(1.05)" ${K}><path d="M0 170V70H26V50H40V70H60V50H74V70H100V170Z" fill="#f3d6c0"/><path d="M-26 170V40H6V170ZM94 170V40H126V170ZM32 70V20H68V70Z" fill="#f8e3d2"/><path d="M-32 40L-10 -2L12 40ZM88 40L110 -2L132 40ZM26 20L50 -22L74 20Z" fill="#e57f96"/><path d="M36 170V128a14 14 0 0 1 28 0V170Z" fill="#8a5a34"/><path d="M50 -22V-40L66 -33L50 -27" fill="#f2b705"/></g>
  <path d="M0 470Q220 390 470 450T960 430V640H0Z" fill="#f4dd9f"/><path d="M0 560Q260 490 520 540T960 520V640H0Z" fill="#f8e8bb"/>
  ${[[22,360,130,"palm"],[820,372,140,"palm"],[130,440,70,"bush"],[560,430,56,"bush"],[900,540,90,"bush"],[-20,560,110,"bush"],[740,560,64,"rock"],[300,580,56,"flower"]].map(([x,y,s,n])=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 120 120">${decor[n]}</svg>`).join("")}</svg>`;
