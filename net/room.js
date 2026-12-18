// منطق «اللمّة بالكود» على جهاز المضيف (بدون واجهة).
// format: solo (كل جهاز بطل) | teams      rule: fast (الأسرع) | turn (صاحب الدور فقط)
import {createJourney,newPlayer,nextQuestion,applyResult,advanceTurn,actor,stationOf,TEAM_COLORS,PLAYER_COLORS,validJourney} from "../core/journey.js";
import {save,load,remove} from "../core/store.js";
import {cleanName} from "../core/ui.js";
import {characters,getCharacter} from "../data/characters.js";
import {openHost,randomId} from "./rtc.js";
export const MAX_PLAYERS=8,HOST="host";
const newCode=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);

export class Room{
  constructor({format,rule,level="6-7",teams=[],mapId,stations,games,randomGame,seconds=0},{bank,check,onChange}){
    Object.assign(this,{format,rule,level,teams,cfg:{mapId,stations,games,randomGame},seconds,bank,check,onChange});
    this.code=newCode();this.token=randomId(12);this.devices={};this.phase="lobby";this.journey=null;this.current=null;this.result=null;this.qid=0;this.status="connecting";this.gone=new Set();
  }
  static restore(deps){
    const d=load("room");if(!d||!d.code||(d.journey&&!validJourney(d.journey)))return null;
    const r=new Room({...d,...d.cfg},deps);Object.assign(r,{code:d.code,token:d.token,devices:d.devices,journey:d.journey,qid:d.qid||0,phase:d.journey?(d.journey.status==="done"?"final":"map"):"lobby"});
    for(const k in r.devices)r.devices[k].online=k===HOST;return r;
  }
  persist(){const {code,token,format,rule,level,teams,cfg,seconds,devices,journey,qid}=this;save("room",{code,token,format,rule,level,teams,cfg,seconds,devices,journey,qid})}
  open(){
    this.net=openHost({code:this.code,token:this.token,
      onMessage:(pid,m)=>this.receive(pid,m),
      onStatus:s=>{this.status=s;this.onChange("status")},
      onLeave:pid=>{const d=this.devices[pid];if(d){d.online=false;this.onChange("devices");this.checkAllDone()}},
      onTaken:()=>{ // الكود مستخدم: نختار غيره إن لم يبدأ أحد
        this.net.close();if(!Object.keys(this.devices).some(k=>k!==HOST))this.code=newCode();setTimeout(()=>{if(!this.closed)this.open()},this.journey?3000:50);this.onChange("devices")}});
    this.persist();
    this.watch??=setInterval(()=>{const now=Date.now();for(const [k,d] of Object.entries(this.devices))if(k!==HOST&&d.online&&now-d.seen>16000){d.online=false;this.onChange("devices");this.checkAllDone()}},3000);
  }
  close(){this.closed=true;for(const k in this.devices)this.net?.send(k,{t:"end"});clearInterval(this.watch);clearTimeout(this.clock);const n=this.net;setTimeout(()=>n?.close(),400);remove("room")}
  // ---------- الأجهزة ----------
  receive(pid,m){
    if(!m||typeof m!=="object"||pid===HOST)return;const d=this.devices[pid];if(d)d.seen=Date.now();
    if(m.t==="ping"){this.net.send(pid,{t:"pong"});if(d&&!d.online){d.online=true;this.onChange("devices");this.push(pid)}return}
    if(m.t==="hello"){
      if(this.gone.has(pid))return this.net.send(pid,{t:"end"});
      if(!d&&Object.keys(this.devices).length>=(this.format==="teams"?24:MAX_PLAYERS))return this.net.send(pid,{t:"full"});
      this.setDevice(pid,m);return;
    }
    if(m.t==="leave"&&d){this.removeDevice(pid,false);return}
    if(m.t==="answer"&&d)this.answer(pid,m);
  }
  setDevice(pid,m){
    const old=this.devices[pid],n=Object.keys(this.devices).length;
    const d=this.devices[pid]={...(old||{active:true,team:null,player:null}),name:cleanName(m.name,`البطل ${n+(old?0:1)}`),avatar:getCharacter(m.avatar)?.id||characters[0].id,online:true,seen:Date.now()};
    if(this.format==="teams"){
      const want=Number.isInteger(m.team)&&m.team>=0&&m.team<this.teams.length?m.team:null;
      if(want!==null)d.team=want;
      if(d.team===null){const c=this.teams.map((_,i)=>Object.values(this.devices).filter(x=>x!==d&&x.team===i).length);d.team=c.indexOf(Math.min(...c))}
      d.player=d.team;this.syncMembers();
    }else if(this.journey){
      if(d.player===null&&this.journey.status==="playing"){this.journey.players.push(newPlayer({id:"d"+this.journey.players.length,name:d.name,avatar:d.avatar,level:this.level},this.journey.players.length));d.player=this.journey.players.length-1}
      const p=this.journey.players[d.player];if(p){p.name=d.name;p.avatar=d.avatar}
    }
    this.persist();this.onChange(old?"devices":"joined",d);this.pushAll();
  }
  syncMembers(){if(this.journey&&this.format==="teams")this.journey.players.forEach((p,i)=>p.members=Object.values(this.devices).filter(d=>d.team===i).map(d=>d.name))}
  setActive(pid,on){const d=this.devices[pid];if(!d)return;d.active=on;this.persist();this.onChange("devices");this.pushAll();this.checkAllDone()}
  removeDevice(pid,kick=true){
    if(!this.devices[pid])return;if(kick){this.net?.send(pid,{t:"end"});this.gone.add(pid)}
    delete this.devices[pid];this.syncMembers();this.persist();this.onChange("devices");this.pushAll();this.checkAllDone();
  }
  canPlay(i){return Object.values(this.devices).some(d=>d.player===i&&d.active&&d.online)}
  ready(){
    const list=Object.values(this.devices).filter(d=>d.active&&d.online);
    if(this.format==="teams")return new Set(list.map(d=>d.team)).size>=2?"":"نحتاج بطلًا واحدًا على الأقل في فريقين";
    return list.length>=1?"":"بانتظار انضمام الأبطال";
  }
  // ---------- الجولة ----------
  start(){
    let players;
    if(this.format==="teams")players=this.teams.map((t,i)=>({id:"t"+i,name:t.name,avatar:t.avatar,level:this.level,color:TEAM_COLORS[i]}));
    else players=Object.values(this.devices).filter(d=>d.active).map((d,i)=>{d.player=i;return{id:"d"+i,name:d.name,avatar:d.avatar,level:this.level,color:PLAYER_COLORS[i]}});
    if(this.format==="teams")for(const d of Object.values(this.devices))d.player=d.team;
    this.journey=createJourney({format:this.format,rule:this.rule,room:true,players,level:this.level,...this.cfg});
    this.syncMembers();
    if(this.rule==="turn"&&!this.canPlay(0)){const n=players.findIndex((_,i)=>this.canPlay(i));if(n>0)this.journey.turn=n}
    this.phase="map";this.result=null;this.persist();this.onChange("phase");this.pushAll();
  }
  eligible(pid){const d=this.devices[pid];return !!(d&&d.active&&d.player!==null&&this.journey?.players[d.player]&&(this.rule==="fast"||d.player===this.journey.turn))}
  ask(){
    if(this.phase!=="map"||this.journey.status!=="playing")return false;
    if(this.rule==="turn"&&!this.canPlay(this.journey.turn))return false;
    const n=nextQuestion(this.journey,this.level,this.bank);if(!n)return false;
    const p=actor(this.journey),seconds=this.rule==="turn"&&p.rest?0:this.seconds;
    this.current={qid:++this.qid,...n,seconds,ends:seconds?Date.now()+seconds*1000:0,locked:{},retry:{},hinted:{},turn:this.rule==="turn"?this.journey.turn:null};
    this.phase="question";this.result=null;clearTimeout(this.clock);
    if(seconds)this.clock=setTimeout(()=>this.resolve(null,true),seconds*1000+900);
    this.persist();this.onChange("phase");this.pushAll();return true;
  }
  answer(pid,m){
    const c=this.current;if(this.phase!=="question"||m.qid!==c.qid||c.locked[pid]||!this.eligible(pid))return;
    const ok=typeof m.value==="string"&&this.check(c.gameId,c.q,m.value),p=this.journey.players[this.devices[pid].player];
    if(m.hint)c.hinted[pid]=true;
    if(ok)return this.resolve(pid);
    p.streak=0;
    if(p.shield&&!m.timeout){p.shield=false;c.retry[pid]=(c.retry[pid]||0)+1;this.persist();this.push(pid);this.onChange("answers");return}
    c.locked[pid]=m.timeout?"time":"wrong";this.push(pid);this.onChange("answers");this.checkAllDone();
  }
  checkAllDone(){
    if(this.phase!=="question")return;
    const on=Object.keys(this.devices).filter(k=>this.eligible(k)&&this.devices[k].online);
    if(on.length&&on.every(k=>this.current.locked[k]))this.resolve(null,on.every(k=>this.current.locked[k]==="time"));
  }
  /** pid = صاحب الإجابة الصحيحة، أو null إن لم يجب أحد */
  resolve(pid,timeout=false){
    if(this.phase!=="question")return;clearTimeout(this.clock);
    const j=this.journey,c=this.current;let ev=null;
    if(pid){
      const idx=this.devices[pid].player;ev=applyResult(j,idx,{ok:true,hint:!!c.hinted[pid]});
      if(this.rule==="fast")j.players.forEach((p,i)=>{if(i!==idx)p.streak=0});
    }else if(this.rule==="turn"){const p=actor(j);p.asked++;p.streak=0;p.rest=false}
    const d=pid&&this.devices[pid];
    this.result={ok:!!pid,ev,name:d?d.name:"",who:ev?j.players[ev.idx].name:"",idx:ev?ev.idx:null,answer:c.q.answer,gameId:c.gameId,timeout,local:pid===HOST,streak:ev?j.players[ev.idx].streak:0};
    this.phase="result";
    if(j.status==="playing"&&this.rule==="turn")advanceTurn(j,(_,i)=>this.canPlay(i));
    this.persist();this.onChange("phase");this.pushAll();
  }
  /** بعد انتهاء عرض النتيجة والحركة على شاشة المضيف */
  settle(){if(this.phase!=="result")return;this.phase=this.journey.status==="done"?"final":"map";this.persist();this.onChange("phase");this.pushAll()}
  skip(){if(this.phase!=="map"||this.rule!=="turn")return;advanceTurn(this.journey,(_,i)=>this.canPlay(i));this.persist();this.onChange("phase");this.pushAll()}
  finish(){clearTimeout(this.clock);this.journey.status="done";this.phase="final";this.persist();this.onChange("phase");this.pushAll()}
  again(){this.journey=null;this.phase="lobby";this.result=null;this.current=null;if(this.format!=="teams")for(const d of Object.values(this.devices))d.player=null;this.persist();this.onChange("phase");this.pushAll()}
  // ---------- ما يراه كل جهاز ----------
  view(pid){
    const j=this.journey,d=this.devices[pid],c=this.current;if(!d)return null;
    const v={t:"sync",phase:this.phase,format:this.format,rule:this.rule,teams:this.teams.map((t,i)=>({name:t.name,avatar:t.avatar,color:TEAM_COLORS[i],count:Object.values(this.devices).filter(x=>x.team===i).length})),
      you:{name:d.name,avatar:d.avatar,team:d.team,player:d.player,active:d.active}};
    if(j)v.map={mapId:j.mapId,stations:j.stations,turn:this.rule==="turn"?j.turn:null,winner:j.winner,players:j.players.map(({name,avatar,color,position,stars,points})=>({name,avatar,color,position,stars,points}))};
    if(this.phase==="question"){
      v.you.eligible=this.eligible(pid);v.you.locked=c.locked[pid]||null;v.you.retry=c.retry[pid]||0;
      if(v.you.eligible)v.q={qid:c.qid,gameId:c.gameId,q:c.q,seconds:c.ends?Math.max(1,Math.round((c.ends-Date.now())/1000)):0,challenge:stationOf(j,j.players[d.player])==="challenge"};
    }
    if(this.phase==="result"||this.phase==="final")v.result=this.result&&{...this.result,qid:this.qid};
    return v;
  }
  push(pid){if(pid!==HOST){const v=this.view(pid);if(v)this.net?.send(pid,v)}}
  pushAll(){for(const k in this.devices)this.push(k)}
}
