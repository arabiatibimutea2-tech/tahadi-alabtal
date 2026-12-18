import {rewards,saveRewards} from "./store.js";
import {badges} from "../data/badges.js";
/** تسجيل مكافآت الجهاز ويرجع الشارات الجديدة */
export function award({game,ok,stars=0,points=0,streak=0}){
  if(ok){rewards.byGame[game]=(rewards.byGame[game]||0)+1;rewards.stars+=stars;rewards.points+=points;rewards.bestStreak=Math.max(rewards.bestStreak,streak)}
  return commit();
}
export function awardTreasure(mapName){rewards.treasures++;if(!rewards.maps.includes(mapName))rewards.maps.push(mapName);return commit()}
export function awardRoom(){rewards.rooms++;return commit()}
function commit(){
  const fresh=badges.filter(b=>!rewards.badges.includes(b.name)&&b.value(rewards)>=b.need);
  fresh.forEach(b=>rewards.badges.push(b.name));saveRewards();return fresh;
}
