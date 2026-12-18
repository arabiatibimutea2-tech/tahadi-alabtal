// رسم الشخصيات بأسلوب 2D Flat Cartoon (SVG) من بيانات data/characters.js
import {getCharacter} from "../data/characters.js";
const INK="#4a2a1c";
const S=`stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
const dark=(hex,k=.82)=>"#"+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*k).toString(16).padStart(2,"0")).join("");
const dots=(color,pts)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${color}"/>`).join("");

function backHair(c){
  if(c.hair==="hijab") return `<path d="M-57 -4C-60 -62 60 -62 57 -4C58 24 50 42 40 54C20 66 -20 66 -40 54C-50 42 -58 24 -57 -4Z" fill="${c.hairColor}" ${S}/>`;
  if(c.hair==="bob") return `<path d="M-58 -6C-60 -64 60 -64 58 -6C60 20 60 38 50 48C34 54 -34 54 -50 48C-60 38 -60 20 -58 -6Z" fill="${c.hairColor}" ${S}/>`;
  if(c.hair==="pigtails") return [-1,1].map(s=>`<g transform="scale(${s} 1)"><path d="M46 -16C70 -34 88 -10 78 14C74 30 62 36 60 24C62 8 52 6 46 -2Z" fill="${c.hairColor}" ${S}/><circle cx="51" cy="-10" r="7" fill="${c.hatColor}" ${S}/></g>`).join("");
  return "";
}
function frontHair(c){
  const h=c.hairColor;
  if(c.hair==="hijab") return `<path fill-rule="evenodd" d="M-57 -4C-60 -62 60 -62 57 -4C58 24 50 42 40 54C20 66 -20 66 -40 54C-50 42 -58 24 -57 -4ZM-42 2C-42 30 -24 44 0 44C24 44 42 30 42 2C42 -24 24 -31 0 -31C-24 -31 -42 -24 -42 2Z" fill="${h}" ${S}/>
    ${dots(c.dots,[[-50,-14],[-49,10],[-45,32],[-30,50],[-10,55],[12,55],[32,49],[46,31],[50,9],[50,-15],[-36,-38],[36,-38],[-14,-46],[12,-46]])}`;
  if(c.hair==="curls") return `<path d="M-49 4C-58 -4 -58 -18 -50 -24C-54 -38 -42 -50 -32 -48C-26 -60 -8 -62 -2 -54C8 -64 28 -60 32 -48C46 -50 54 -36 50 -24C58 -18 58 -4 49 4C46 -8 42 -14 38 -18C32 -12 22 -14 18 -20C10 -12 -2 -14 -6 -20C-14 -12 -26 -12 -30 -18C-38 -14 -44 -8 -49 4Z" fill="${h}" ${S}/>`;
  if(c.hair==="short") return `<path d="M-49 2C-56 -50 -24 -60 2 -58C32 -60 56 -44 49 2C45 -8 42 -16 36 -24C20 -18 -4 -20 -16 -30C-24 -18 -38 -16 -42 -12C-46 -8 -47 -4 -49 2Z" fill="${h}" ${S}/>`;
  return `<path d="M-50 4C-58 -48 -26 -60 0 -60C26 -60 58 -48 50 4C46 -10 40 -18 34 -24C20 -14 6 -18 -2 -30C-8 -18 -26 -12 -38 -16C-44 -12 -48 -6 -50 4Z" fill="${h}" ${S}/>`;
}
function goggles(y,w=50){return `<g><path d="M${-w} ${y+6}Q0 ${y-10} ${w} ${y+6}" fill="none" stroke="#7a4a28" stroke-width="7"/>${[-17,17].map(x=>`<circle cx="${x}" cy="${y}" r="13" fill="#f2b705" ${S}/><circle cx="${x}" cy="${y}" r="8.6" fill="#59b9ef" stroke="${INK}" stroke-width="2"/><path d="M${x-5} ${y-2}q2 -4 6 -4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join("")}</g>`}
function hat(c){
  const h=c.hatColor;
  if(c.hat==="explorer") return `<path d="M-42 -34C-40 -84 40 -84 42 -34Z" fill="${h}" ${S}/><path d="M-41 -40Q0 -56 41 -40L42 -31Q0 -46 -42 -31Z" fill="#8a5a34"/><path d="M-72 -22C-60 -44 60 -44 72 -22C60 -14 44 -32 0 -32C-44 -32 -60 -14 -72 -22Z" fill="${h}" ${S}/>${goggles(-58,37)}`;
  if(c.hat==="cap") return `<path d="M-50 -18C-52 -74 52 -74 50 -18C20 -30 -20 -30 -50 -18Z" fill="${h}" ${S}/><path d="M-50 -20C-30 -34 30 -34 50 -20C60 -10 30 -12 0 -14C-30 -12 -60 -10 -50 -20Z" fill="${dark(h)}" ${S}/><circle cx="0" cy="-60" r="4.5" fill="${dark(h)}" stroke="${INK}" stroke-width="2.4"/><path d="M0 -50l3.4 6.6 7.2 1-5.2 5 1.2 7.2-6.6-3.4-6.6 3.4 1.2-7.2-5.2-5 7.2-1Z" fill="#fff"/>`;
  if(c.hat==="kumma") return `<path d="M-47 -20C-50 -74 50 -74 47 -20C20 -30 -20 -30 -47 -20Z" fill="${h}" ${S}/><g fill="none" stroke="#1467b5" stroke-width="2.6" stroke-linecap="round"><path d="M-45 -30Q0 -42 45 -30"/><path d="M-38 -50l7 -6 7 6 7 -6 7 6 7 -6 7 6 7 -6 7 6 7 -6 7 6" transform="translate(4 8)" /><path d="M-30 -57Q0 -66 30 -57"/></g>${[-32,-16,0,16,32].map(x=>`<circle cx="${x}" cy="${-31+Math.abs(x)*.14}" r="2.8" fill="#f2b705"/>`).join("")}`;
  if(c.hat==="headband") return `<path d="M-52 -20C-46 -56 46 -56 52 -20L47 -24C38 -46 -38 -46 -47 -24Z" fill="${h}" ${S}/><circle cx="36" cy="-42" r="7" fill="#fff" ${S}/><circle cx="36" cy="-42" r="2.6" fill="#e95c4d"/>`;
  if(c.hat==="goggles") return goggles(-38);
  return "";
}
function face(c,mood="happy"){
  const eye=x=>mood==="joy"?`<path d="M${x-9} 8Q${x} -5 ${x+9} 8" fill="none" ${S} stroke-width="4.4"/>`
    :`<ellipse cx="${x}" cy="5" rx="8.6" ry="11" fill="#fff"/><ellipse cx="${x}" cy="5.6" rx="7.4" ry="9.6" fill="#3a2016"/><circle cx="${x-2.6}" cy="1.6" r="3.2" fill="#fff"/><circle cx="${x+2.6}" cy="9.4" r="1.6" fill="#fff"/><path d="M${x-9.5} -1Q${x} -10 ${x+9.5} -1" fill="none" ${S}/>`;
  const ears=c.hair==="hijab"?"":[-1,1].map(s=>`<ellipse cx="${s*47}" cy="8" rx="8.5" ry="10" fill="${c.skin}" ${S}/><path d="M${s*46} 4q${s*4} 4 0 8" fill="none" stroke="${dark(c.skin,.75)}" stroke-width="2.4" stroke-linecap="round"/>`).join("");
  return `${ears}<path d="M-47 -4C-47 -50 47 -50 47 -4C47 28 25 45 0 45C-25 45 -47 28 -47 -4Z" fill="${c.skin}" ${S}/>
  <ellipse cx="-29" cy="21" rx="7.5" ry="4.8" fill="#f2795e" opacity=".42"/><ellipse cx="29" cy="21" rx="7.5" ry="4.8" fill="#f2795e" opacity=".42"/>
  ${eye(-18)}${eye(18)}
  <path d="M-27 -13Q-19 -19 -11 -14M27 -13Q19 -19 11 -14" fill="none" stroke="${c.hair==="hijab"?"#5b3420":c.hairColor}" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M-3 15Q0 18 3 15" fill="none" stroke="${dark(c.skin,.68)}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M-13 22Q0 27 13 22Q12 38 0 38Q-12 38 -13 22Z" fill="#8f2f2c" ${S} stroke-width="2.8"/><path d="M-7 34Q0 28 7 34Q4 37 0 37Q-4 37 -7 34Z" fill="#f28b7d"/><path d="M-10 23.6Q0 27.4 10 23.6L9.4 27Q0 30 -9.4 27Z" fill="#fff"/>`;
}
const head=(c,mood)=>`${backHair(c)}${face(c,mood)}${frontHair(c)}${hat(c)}`;
function limb(d,color,w){return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w+6.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`}
const hand=(c,x,y)=>`<circle cx="${x}" cy="${y}" r="8.6" fill="${c.skin}" ${S}/>`;
const fist=(c,x,y)=>`<rect x="${x-10}" y="${y-10}" width="20" height="18" rx="8" fill="${c.skin}" ${S}/><path d="M${x-3} ${y-9}v7M${x+3} ${y-9}v7" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
function body(c,pose){
  const sleeve=c.robe||c.jacket;
  const up=pose==="cheer"||pose==="win";
  const armL=pose==="win"?limb("M-24 16Q-58 20 -69 -12",sleeve,14)+fist(c,-71,-24):limb("M-24 16Q-40 28 -38 46",sleeve,14)+hand(c,-38,54);
  const armR=up?limb("M24 16Q58 20 69 -12",sleeve,14)+fist(c,71,-24):limb("M24 16Q40 28 38 46",sleeve,14)+hand(c,38,54);
  const pack=`<rect x="-41" y="2" width="82" height="56" rx="20" fill="${c.backpack}" ${S}/>`;
  const legs=c.robe?`<ellipse cx="-12" cy="100" rx="13" ry="7.5" fill="${c.shoes}" ${S}/><ellipse cx="12" cy="100" rx="13" ry="7.5" fill="${c.shoes}" ${S}/>`
   :`${limb("M-12 62V88",c.pants,17)}${limb("M12 62V88",c.pants,17)}<path d="M-28 103C-28 88 -4 88 -3 103Z" fill="${c.shoes}" ${S}/><path d="M28 103C28 88 4 88 3 103Z" fill="${c.shoes}" ${S}/>`;
  const torso=c.robe?`<path d="M-22 4Q0 -4 22 4Q30 8 32 96Q0 104 -32 96Q-30 8 -22 4Z" fill="${c.robe}" ${S}/><path d="M0 2V34" stroke="#c9c9c2" stroke-width="3"/><path d="M3 8q5 10 1 22" stroke="#1467b5" stroke-width="3" fill="none" stroke-linecap="round"/>`
   :`<path d="M-24 5Q0 -5 24 5Q31 22 29 64Q0 70 -29 64Q-31 22 -24 5Z" fill="${c.jacket}" ${S}/><path d="M-11 1Q0 6 11 1L13 65Q0 67 -13 65Z" fill="${c.shirt}" ${S} stroke-width="2.6"/><path d="M-29 56Q0 62 29 56L29 64Q0 70 -29 64Z" fill="#7a4a28"/><rect x="-6" y="56" width="12" height="10" rx="2.5" fill="#f2b705" stroke="${INK}" stroke-width="2"/><path d="M-22 5Q-18 24 -20 44M22 5Q18 24 20 44" stroke="${dark(c.backpack,.9)}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const scarf=c.hair==="hijab"?`<path d="M-27 4C-20 -8 20 -8 27 4C24 20 12 24 4 22L10 34L-4 24C-16 24 -25 18 -27 4Z" fill="${c.hairColor}" ${S}/>${dots(c.dots,[[-14,8],[0,12],[14,8]])}`:"";
  return {back:pack,front:`${legs}${torso}${armL}${armR}${scarf}`};
}
/** شخصية كاملة. pose: stand | cheer | win */
export function characterSVG(id,{pose="stand",mood,cls="",title=true}={}){
  const c=getCharacter(id),b=body(c,pose);
  return `<svg class="char ${cls}" viewBox="-92 -138 184 250" role="img" ${title?`aria-label="${c.name}"`:`aria-hidden="true"`}><g>${b.back}${b.front}</g><g transform="translate(0 -44)">${head(c,mood||(pose==="win"?"joy":"happy"))}</g></svg>`;
}
/** صورة دائرية للوجه */
export function avatarSVG(id,{cls=""}={}){
  const c=getCharacter(id);
  return `<svg class="avatar ${cls}" viewBox="-80 -86 160 160" aria-hidden="true"><defs><clipPath id="av"><circle cx="0" cy="-6" r="76"/></clipPath></defs><circle cx="0" cy="-6" r="76" fill="#d6efff"/><g clip-path="url(#av)"><path d="M-62 90Q-54 46 0 46Q54 46 62 90Z" fill="${c.robe||c.jacket}" ${S}/>${c.hair==="hijab"?`<path d="M-34 60Q0 40 34 60Q20 76 0 74Q-20 76 -34 60Z" fill="${c.hairColor}"/>`:""}<g transform="translate(0 4) scale(.94)">${head(c)}</g></g><circle cx="0" cy="-6" r="76" fill="none" stroke="#fff" stroke-width="7"/></svg>`;
}
