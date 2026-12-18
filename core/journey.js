// منطق الرحلة (بدون أي واجهة) — يُختبر وحده، وتستخدمه كل طرق اللعب: جهاز واحد أو لمّة بالكود.
import {buildStations,gifts} from "../data/stations.js";
export const TEAM_COLORS=["#1467b5","#e95c4d","#38a65a","#8155c7"];
export const PLAYER_COLORS=["#1467b5","#e95c4d","#38a65a","#8155c7","#e0a000","#1f9aa8","#e8699a","#7a4a28"];
export const LEVELS=["6-7","8-10"];

export function createJourney({format="solo",rule="turn",room=false,players,mapId="island",stations=12,games,randomGame=true}){
  return {v:1,format,rule,room,mapId,total:stations,stations:buildStations(stations),games:[...games],randomGame,gameIndex:0,
    players:players.map((p,i)=>newPlayer(p,i)),turn:0,round:1,used:[],status:"playing",winner:null};
}
export function newPlayer(p,i=0){
  return {id:p.id??`p${i}`,name:p.name,avatar:p.avatar,level:p.level||"6-7",color:p.color||PLAYER_COLORS[i%PLAYER_COLORS.length],
    members:p.members||[],memberTurn:0,position:0,stars:0,points:0,streak:0,correct:0,asked:0,shield:false,rest:false};
}
export const actor=j=>j.players[j.turn];
export const currentMember=p=>p.members?.length?p.members[p.memberTurn%p.members.length]:null;
export const stationOf=(j,p)=>j.stations[p.position];

/** اختيار اللعبة ثم سؤال لم يظهر في هذه الجولة. bank(gameId, level) ترجع قائمة الأسئلة. */
export function nextQuestion(j,level,bank,rnd=Math.random){
  const order=j.randomGame?shuffle(j.games,rnd):j.games.map((_,i)=>j.games[(j.gameIndex+i)%j.games.length]);
  for(const gameId of order){
    const free=bank(gameId,level).filter(q=>!j.used.includes(q.id));
    if(free.length)return take(j,gameId,free,rnd);
  }
  // انتهت كل أسئلة هذا المستوى: نعيد أسئلته هو فقط من جديد
  const ids=new Set(j.games.flatMap(g=>bank(g,level).map(q=>q.id)));
  const last=j.used.at(-1);
  j.used=j.used.filter(id=>!ids.has(id));
  const gameId=order.find(g=>bank(g,level).length);
  if(!gameId)return null;
  const all=bank(gameId,level);
  return take(j,gameId,all.length>1?all.filter(q=>q.id!==last):all,rnd);
}
function take(j,gameId,list,rnd){
  const q=list[Math.floor(rnd()*list.length)];
  j.used.push(q.id);j.gameIndex=(j.games.indexOf(gameId)+1)%j.games.length;
  return {gameId,q};
}
/** تطبيق نتيجة الإجابة على اللاعب رقم idx. يرجع ما حدث ليعرضه المشهد. */
export function applyResult(j,idx,{ok,hint=false},rnd=Math.random){
  const p=j.players[idx],ev={ok,idx,from:p.position,to:p.position,stars:0,points:0,challenge:stationOf(j,p)==="challenge",landing:null,gift:null,bonusTo:null,finished:false,retry:false};
  p.asked++;
  if(!ok){
    p.streak=0;
    if(p.shield){p.shield=false;ev.retry=true}else p.rest=false;
    return ev;
  }
  const freeHint=p.rest;p.rest=false;p.streak++;p.correct++;
  ev.stars=ev.challenge?2:1;
  ev.points=(ev.challenge?20:10)+(hint&&!freeHint?0:5);
  if(p.streak%3===0){ev.stars++;ev.streakBonus=true}
  const end=j.total-1;
  p.position=Math.min(end,p.position+(ev.challenge?2:1));ev.to=p.position;
  if(p.position<end){
    ev.landing=j.stations[p.position];
    if(ev.landing==="rest")p.rest=true;
    if(ev.landing==="surprise"){
      const pool=gifts.filter(g=>!(g.id==="shield"&&p.shield));
      ev.gift=pool[Math.floor(rnd()*pool.length)].id;
      if(ev.gift==="stars")ev.stars+=2;
      if(ev.gift==="shield")p.shield=true;
      if(ev.gift==="step"){p.position=Math.min(end,p.position+1);ev.bonusTo=p.position}
    }
  }
  if(p.position>=end){ev.finished=true;ev.stars+=3;ev.points+=30;j.status="done";j.winner=idx}
  p.stars+=ev.stars;p.points+=ev.points;
  return ev;
}
/** ينتقل الدور للاعب/الفريق التالي، ويتناوب أعضاء الفريق تلقائيًا. */
export function advanceTurn(j,canPlay=()=>true){
  const p=actor(j);if(p.members?.length)p.memberTurn=(p.memberTurn+1)%p.members.length;
  for(let k=1;k<=j.players.length;k++){
    const n=(j.turn+k)%j.players.length;
    if(canPlay(j.players[n],n)){if(n<=j.turn)j.round++;j.turn=n;return}
  }
}
/** الترتيب: من فتح الكنز أولًا، ثم الأبعد على الخريطة، ثم النقاط، ثم النجوم. */
export const ranking=j=>j.players.map((p,i)=>({...p,i})).sort((a,b)=>(b.i===j.winner)-(a.i===j.winner)||b.position-a.position||b.points-a.points||b.stars-a.stars);
export function shuffle(list,rnd=Math.random){const a=[...list];for(let i=a.length-1;i>0;i--){const k=Math.floor(rnd()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a}
/** التحقق من رحلة محفوظة قبل استعادتها */
export const validJourney=j=>!!(j&&j.v===1&&Array.isArray(j.players)&&j.players.length&&Array.isArray(j.stations)&&j.stations.length===j.total&&Array.isArray(j.games)&&j.games.length&&j.players[j.turn]&&j.players.every(p=>p.position>=0&&p.position<j.total));
