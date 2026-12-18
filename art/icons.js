// أيقونات الواجهة (SVG) — بدل الرموز التعبيرية التي يختلف شكلها من جهاز لآخر
import {pictures} from "./pictures.js";
const P=(d,x="")=>`<path d="${d}" ${x}/>`;
const line={
 back:P("M5 12H19M12 5l7 7-7 7"), // يمين في RTL
 next:P("M19 12H5M12 5l-7 7 7 7"),
 close:P("M6 6l12 12M18 6L6 18"),
 check:P("M5 12.5l4.5 4.5L19 7.5"),
 sound:P("M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z",'fill="currentColor"')+P("M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"),
 mute:P("M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z",'fill="currentColor"')+P("M16 9.5l5 5M21 9.5l-5 5"),
 share:P("M12 15V4M8 7.5L12 3.5l4 4M5 12v7h14v-7"),
 copy:P("M9 9h10v11H9zM15 9V4H5v11h4"),
 eraser:P("M8 19h11M5 15l9-10 6 5-9 9H8Z"),
 plus:P("M12 5v14M5 12h14"), minus:P("M5 12h14"),
 skip:P("M18 6l-8 6 8 6ZM6 6v12",'fill="currentColor"'),
 devices:P("M4 5h11v8H4zM2 17h9M15 9h6v11h-6zM17.5 17.5h1"),
 trash:P("M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"),
 install:P("M12 4v11M8 11.5l4 4 4-4M5 19h14"),
 home:P("M4 11l8-7 8 7M6 10v9h12v-9M10 19v-5h4v5"),
 phone:P("M7 3h10v18H7zM10.5 18h3")
};
const K='stroke="#4a2a1c" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"';
const art={
 gear:`<g ${K} fill="#dfe8ef">${[0,45,90,135,180,225,270,315].map(a=>`<rect x="51" y="8" width="18" height="24" rx="5" transform="rotate(${a} 60 60)"/>`).join("")}<circle cx="60" cy="60" r="36"/><circle cx="60" cy="60" r="14" fill="#1467b5"/></g><circle cx="60" cy="60" r="33" fill="#dfe8ef"/><circle cx="60" cy="60" r="14" fill="#59b9ef" ${K}/>`,
 pad:`<path d="M34 34H86C106 34 116 92 100 96C88 98 84 80 74 80H46C36 80 32 98 20 96C4 92 14 34 34 34Z" fill="#fff" ${K}/><path d="M36 48v16M28 56h16" stroke="#1467b5" stroke-width="7" stroke-linecap="round"/><circle cx="78" cy="50" r="5.5" fill="#e95c4d"/><circle cx="90" cy="60" r="5.5" fill="#38a65a"/><circle cx="78" cy="66" r="4" fill="#f2b705"/>`,
 map:`<path d="M8 26L42 14L78 26L112 14V92L78 106L42 92L8 106Z" fill="#f7e2a8" ${K}/><path d="M42 14V92M78 26V106" ${K} fill="none" stroke-width="2.6"/><path d="M18 84Q30 60 48 70T76 46" fill="none" stroke="#e95c4d" stroke-width="5" stroke-dasharray="7 8" stroke-linecap="round"/><path d="M92 34C80 34 78 48 92 64C106 48 104 34 92 34Z" fill="#e95c4d" ${K}/><circle cx="92" cy="45" r="4" fill="#fff"/>`,
 trophy:`<path d="M32 22H14Q12 52 40 56M88 22H106Q108 52 80 56" fill="none" stroke="#4a2a1c" stroke-width="13" stroke-linecap="round"/><path d="M32 22H14Q12 52 40 56M88 22H106Q108 52 80 56" fill="none" stroke="#f2b705" stroke-width="6" stroke-linecap="round"/><path d="M30 12H90V40Q88 72 60 74Q32 72 30 40Z" fill="#ffcf33" ${K}/><path d="M54 74H66V90H54Z" fill="#e0a000" ${K}/><path d="M36 90H84V106H36Z" fill="#a05f24" ${K}/><path d="M60 24l5 10 11 1.6-8 7.8 2 11-10-5.4-10 5.4 2-11-8-7.8 11-1.6Z" fill="#fff"/>`,
 letters:`<g font-family="Tahoma,Arial,sans-serif" font-weight="900" font-size="30" text-anchor="middle"><g transform="rotate(8 92 46)"><rect x="72" y="26" width="38" height="40" rx="9" fill="#b795ea" ${K}/><text x="91" y="53" fill="#1d2a3a">ب</text></g><g transform="rotate(-6 30 46)"><rect x="10" y="26" width="38" height="40" rx="9" fill="#8fd67a" ${K}/><text x="29" y="50" fill="#1d2a3a">ت</text></g><rect x="41" y="56" width="38" height="40" rx="9" fill="#ffd23e" ${K}/><text x="60" y="82" fill="#1d2a3a">ن</text></g>`,
 scratch:`<rect x="10" y="16" width="100" height="88" rx="14" fill="#fff8e6" ${K}/><path d="M60 88v.1M46 46Q48 32 61 32Q76 33 75 47Q74 56 60 62V72" fill="none" stroke="#f2b705" stroke-width="11" stroke-linecap="round"/><path d="M12 60V28Q12 18 24 18H42L32 34L44 40L26 52L30 60L12 72ZM108 50L92 58L98 70L80 78L86 90L74 102H98Q108 102 108 90Z" fill="#59b9ef" ${K}/>`,
 bolt:`<path d="M70 8L24 66H54L46 112L96 48H64Z" fill="#f2b705" ${K}/>`,
 gift:`<rect x="18" y="52" width="84" height="54" rx="4" fill="#a468e0" ${K}/><rect x="10" y="34" width="100" height="22" rx="4" fill="#c39af0" ${K}/><path d="M52 34H68V106H52Z" fill="#f2b705" ${K}/><path d="M60 34C36 34 30 10 46 12C56 14 60 34 60 34C60 34 64 14 74 12C90 10 84 34 60 34Z" fill="#f2b705" ${K}/>`,
 shield:`<path d="M60 8L104 24V58C104 86 84 102 60 112C36 102 16 86 16 58V24Z" fill="#2787d7" ${K}/><path d="M60 22L90 33V58C90 78 76 90 60 97Z" fill="#59b9ef"/><path d="M40 60L55 75L82 44" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
 boot:`<path d="M34 12H70V56L100 70Q110 76 108 92H34Z" fill="#b9712e" ${K}/><path d="M28 92H110V106H28Z" fill="#7a4a28" ${K}/><path d="M34 26H70M56 42H70M56 54H70" stroke="#ffe3a3" stroke-width="5" stroke-linecap="round"/>`,
 phones:`<rect x="14" y="14" width="46" height="80" rx="9" fill="#1467b5" ${K}/><rect x="21" y="24" width="32" height="54" rx="3" fill="#d6efff"/><rect x="60" y="30" width="46" height="80" rx="9" fill="#e95c4d" ${K}/><rect x="67" y="40" width="32" height="54" rx="3" fill="#fff8e6"/><path d="M83 56l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#f2b705"/><path d="M30 52l6 6 10-12" fill="none" stroke="#38a65a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
 lock:`<rect x="24" y="52" width="72" height="54" rx="10" fill="#9fb0bd" ${K}/><path d="M38 52V36Q38 14 60 14Q82 14 82 36V52" fill="none" ${K} stroke-width="9"/><circle cx="60" cy="76" r="7" fill="#4a2a1c"/><path d="M60 78V90" ${K} stroke-width="6"/>`,
 bulb:pictures.lamp,star:pictures.star,book:pictures.book,chest:pictures.chest,crown:pictures.crown,tent:pictures.tent,clock:pictures.clock
};
export const icon=(n,cls="")=>line[n]?`<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${line[n]}</svg>`
 :`<svg class="icon art ${cls}" viewBox="0 0 120 120" aria-hidden="true">${art[n]||""}</svg>`;
export const starCount=n=>`<span class="stars"><svg class="icon art" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 10L75 43L110 47L84 71L91 106L60 88L29 106L36 71L10 47L45 43Z" fill="#ffcf33" stroke="#4a2a1c" stroke-width="5" stroke-linejoin="round"/></svg><b>${n}</b></span>`;
