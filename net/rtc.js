// الربط بين الأجهزة: اتصال مباشر (WebRTC) بين جهاز المضيف وأجهزة اللاعبين.
// خادم التعارف العام نفسه المستخدم في «لمّة وناسة» (PeerJS) يعرّف الأجهزة على بعضها فقط؛ الأسماء والإجابات تنتقل مباشرة بين الأجهزة.
const local=["localhost","127.0.0.1"].includes(location.hostname);
const BROKER=(local&&new URLSearchParams(location.search).get("broker"))||"wss://0.peerjs.com/peerjs";
const ICE=[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]},{urls:["turn:openrelay.metered.ca:80","turn:openrelay.metered.ca:443","turns:openrelay.metered.ca:443?transport=tcp"],username:"openrelayproject",credential:"openrelayproject"}];
const PREFIX="tahadialabtal-";
export const randomId=(n=16)=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>"abcdefghijklmnopqrstuvwxyz234567"[b&31]).join("");
export const supported=()=>"RTCPeerConnection" in window&&"WebSocket" in window;

function broker(id,token,{onOpen,onSignal,onDown,onTaken}){
  let ws,beat,dead=false,delay=1200,timer;
  const open=()=>{
    if(dead)return;
    try{ws=new WebSocket(`${BROKER}?key=peerjs&id=${id}&token=${token}&version=1.5.4`)}catch{return again()}
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
      if(m.type==="OPEN"){delay=1200;clearInterval(beat);beat=setInterval(()=>send({type:"HEARTBEAT"}),5000);onOpen()}
      else if(m.type==="ID-TAKEN"){onTaken?.()}
      else onSignal(m)};
    ws.onclose=()=>{clearInterval(beat);if(!dead){onDown();again()}};
  };
  const again=()=>{clearTimeout(timer);timer=setTimeout(open,delay);delay=Math.min(8000,delay*1.6)};
  const send=m=>{if(ws?.readyState===1)ws.send(JSON.stringify(m))};
  open();
  return {send,close(){dead=true;clearTimeout(timer);clearInterval(beat);try{ws.close()}catch{}}};
}
function peer(signal,dst,cid,onChannel,onFail){
  const pc=new RTCPeerConnection({iceServers:ICE}),queue=[];let ready=false;
  pc.onicecandidate=e=>{if(e.candidate)signal.send({type:"CANDIDATE",dst,payload:{cid,candidate:e.candidate.toJSON()}})};
  pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(pc.connectionState))onFail()};
  pc.ondatachannel=e=>onChannel(e.channel);
  return {pc,
    async remote(sdp){await pc.setRemoteDescription(sdp);ready=true;for(const c of queue.splice(0))pc.addIceCandidate(c).catch(()=>{})},
    candidate(c){ready?pc.addIceCandidate(c).catch(()=>{}):queue.push(c)},
    close(){try{pc.close()}catch{}}};
}
/** جهاز المضيف */
export function openHost({code,token,onMessage,onStatus,onLeave,onTaken}){
  const links=new Map(),byPid=new Map();
  const signal=broker(PREFIX+code,token,{
    onOpen:()=>onStatus("ok"),onDown:()=>onStatus("down"),onTaken,
    async onSignal(m){
      if(m.type==="OFFER"){
        const key=m.src+m.payload.cid;
        const l={pid:null,ch:null};
        const drop=()=>{if(links.get(key)!==l)return;links.delete(key);if(l.pid&&byPid.get(l.pid)===l){byPid.delete(l.pid);onLeave(l.pid)}l.p.close()};
        l.p=peer(signal,m.src,m.payload.cid,ch=>{l.ch=ch;ch.onmessage=e=>{let d;try{if(e.data.length>4000)return;d=JSON.parse(e.data)}catch{return}if(typeof d?.pid!=="string"||d.pid.length>40)return;if(l.pid&&l.pid!==d.pid)return;l.pid=d.pid;byPid.set(d.pid,l);onMessage(d.pid,d.m)};ch.onclose=drop},drop);
        links.set(key,l);
        try{await l.p.remote(m.payload.sdp);await l.p.pc.setLocalDescription(await l.p.pc.createAnswer());signal.send({type:"ANSWER",dst:m.src,payload:{cid:m.payload.cid,sdp:l.p.pc.localDescription.toJSON()}})}catch{drop()}
      }else if(m.type==="CANDIDATE")links.get(m.src+m.payload.cid)?.p.candidate(m.payload.candidate);
    }});
  return {
    send(pid,m){const l=byPid.get(pid);if(l?.ch?.readyState!=="open")return false;try{l.ch.send(JSON.stringify(m));return true}catch{return false}},
    close(){signal.close();for(const l of links.values())l.p.close();links.clear();byPid.clear()}};
}
/** جهاز اللاعب: يتصل ويعيد الاتصال تلقائيًا */
export function joinHost({code,pid,onMessage,onStatus}){
  const me=randomId(),token=randomId(10);let link=null,ch=null,cid,dead=false,timer,online=false,lastSeen=0,fails=0;
  const signal=broker(me,token,{
    onOpen(){online=true;if(ch?.readyState!=="open")connect()},
    onDown(){online=false;if(ch?.readyState!=="open")onStatus("server")},
    async onSignal(m){
      if(m.type==="EXPIRE"||m.type==="LEAVE"){if(ch?.readyState!=="open"){onStatus("nohost");retry(2500)}return}
      if(m.payload?.cid!==cid)return;
      if(m.type==="ANSWER")await link.remote(m.payload.sdp).catch(()=>retry());
      else if(m.type==="CANDIDATE")link.candidate(m.payload.candidate);
    }});
  const retry=(ms=1800)=>{clearTimeout(timer);if(!dead)timer=setTimeout(()=>{if(online)connect();else retry()},ms)};
  async function connect(){
    if(dead)return;clearTimeout(timer);link?.close();cid=randomId(6);onStatus("linking");
    const mine=cid,l=link=peer(signal,PREFIX+code,cid,()=>{},()=>{if(mine===cid){onStatus("lost");retry()}});
    const c=ch=l.pc.createDataChannel("g",{ordered:true});
    c.onopen=()=>{fails=0;lastSeen=Date.now();clearTimeout(timer);onStatus("ok")};
    c.onmessage=e=>{lastSeen=Date.now();let m;try{m=JSON.parse(e.data)}catch{return}if(m.t!=="pong")onMessage(m)};
    c.onclose=()=>{if(mine===cid&&!dead){onStatus("lost");retry()}};
    try{await l.pc.setLocalDescription(await l.pc.createOffer());signal.send({type:"OFFER",dst:PREFIX+code,payload:{cid,sdp:l.pc.localDescription.toJSON()}})}catch{retry();return}
    timer=setTimeout(()=>{if(c.readyState!=="open"){fails++;onStatus(fails>1?"nohost":"linking");connect()}},9000);
  }
  const beat=setInterval(()=>{if(ch?.readyState==="open"){if(Date.now()-lastSeen>14000){onStatus("lost");connect()}else api.send({t:"ping"})}},4000);
  const api={send(m){if(ch?.readyState!=="open")return false;try{ch.send(JSON.stringify({pid,m}));return true}catch{return false}},
    close(){dead=true;clearInterval(beat);clearTimeout(timer);signal.close();link?.close()}};
  return api;
}
