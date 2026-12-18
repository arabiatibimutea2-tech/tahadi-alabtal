// مؤثرات قصيرة مولّدة داخل الجهاز + قراءة صوتية. لا توجد موسيقى ولا ملفات صوت خارجية.
import {settings} from "./store.js";
let ctx;
function tone(f,t,d,type="sine",v=.16,to){
  const o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+t;
  o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);
  g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(0.0001,s+d);
  o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+d+.02);
}
const sounds={
  tap:()=>tone(520,0,.07,"triangle",.1),
  ok:()=>[523,659,784].forEach((f,i)=>tone(f,i*.09,.2,"triangle")),
  no:()=>{tone(330,0,.16,"sine",.12);tone(262,.14,.24,"sine",.12)},
  step:()=>tone(300,0,.12,"triangle",.14,560),
  gift:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,i*.07,.16,"triangle",.12)),
  tick:()=>tone(880,0,.04,"square",.04),
  join:()=>{tone(440,0,.1,"triangle");tone(660,.09,.16,"triangle")},
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.13,.28,"triangle",.17))
};
export function play(name){
  if(!settings.sound)return;
  try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();sounds[name]?.()}catch{}
}
const synth=()=>"speechSynthesis" in window?window.speechSynthesis:null;
const arabicVoice=()=>synth()?.getVoices().find(v=>/^ar/i.test(v.lang))||null;
synth()?.getVoices();
/** يقرأ النص بالعربية. يرجع false إذا لم يوجد صوت عربي على الجهاز. */
export function speak(text){
  const s=synth();if(!s||!settings.voice)return false;
  const voice=arabicVoice();if(!voice&&s.getVoices().length)return false;
  s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=voice?.lang||"ar-SA";if(voice)u.voice=voice;u.rate=.85;s.speak(u);return true;
}
export const hush=()=>synth()?.cancel();
