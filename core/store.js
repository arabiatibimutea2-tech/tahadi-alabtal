// الحفظ المحلي على الجهاز فقط (LocalStorage). لا تُرسل أي بيانات لأي خادم.
const KEYS={settings:"ta-settings",rewards:"ta-rewards",journey:"ta-journey",setup:"ta-setup",room:"ta-room",me:"ta-me"};
const defaults={
  settings:{sound:true,voice:true,timer:"none",enabled:["scratch","comprehension","letters"]},
  rewards:{stars:0,points:0,badges:[],maps:[],byGame:{},treasures:0,bestStreak:0,rooms:0}
};
let memory={};                       // بديل عندما يمنع المتصفح التخزين (وضع التصفح الخاص)
export function load(key){
  let v=null;
  try{v=JSON.parse(localStorage.getItem(KEYS[key]))}catch{v=memory[key]??null}
  if(v===null&&memory[key])v=memory[key];
  const d=defaults[key];
  if(!d)return v;
  const out=structuredClone(d);
  if(v&&typeof v==="object"&&!Array.isArray(v))for(const k in d){
    if(v[k]!==undefined&&v[k]!==null&&Array.isArray(v[k])===Array.isArray(d[k])&&typeof v[k]===typeof d[k])out[k]=v[k];
  }
  return out;
}
export function save(key,value){memory[key]=value;try{localStorage.setItem(KEYS[key],JSON.stringify(value));return true}catch{return false}}
export function remove(key){delete memory[key];try{localStorage.removeItem(KEYS[key])}catch{}}
export const settings=load("settings"), rewards=load("rewards");
export const saveSettings=()=>save("settings",settings);
export const saveRewards=()=>save("rewards",rewards);
export function resetRewards(){Object.assign(rewards,structuredClone(defaults.rewards));saveRewards()}
