// إعدادات الأهل (خلف سؤال بسيط حتى لا يغيّرها الطفل بالخطأ)
import {$,$$,header,dialog,toast} from "../core/ui.js";
import {settings,saveSettings,resetRewards,remove} from "../core/store.js";
import {getGames} from "../games/engine.js";
import {icon} from "../art/icons.js";
import {play} from "../core/sound.js";
import {pwa} from "../core/pwa.js";
export const nav=false;
let passed=false;
const west=s=>String(s).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
async function gate(){
  const a=6+Math.floor(Math.random()*4),b=6+Math.floor(Math.random()*4);
  const v=await dialog({art:icon("gear"),title:"هذه الصفحة للأهل",body:`<label class="field">كم ناتج ${a} × ${b} ؟<input id="gateIn" inputmode="numeric" autocomplete="off" maxlength="3"></label>`,
    buttons:[{label:"دخول",cls:"primary",read:d=>{const i=d.querySelector("input");if(+west(i.value)===a*b)return true;i.value="";i.classList.add("shake");i.focus();setTimeout(()=>i.classList.remove("shake"),500)}},{label:"رجوع",value:null}]});
  return !!v;
}
export function render(app,{go}){
  let alive=true;
  app.innerHTML=`<section class="page">${header("إعدادات الأهل")}</section>`;
  if(passed)draw();else gate().then(ok=>{if(!alive)return;if(ok){passed=true;draw()}else go("home")});
  const onReady=()=>alive&&passed&&draw();addEventListener("pwa-ready",onReady);
  function draw(){
    const sw=(k,t,d)=>`<label class="switch-row"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" class="switch" data-setting="${k}" ${settings[k]?"checked":""}></label>`;
    const standalone=matchMedia("(display-mode:standalone)").matches||navigator.standalone;
    app.innerHTML=`<section class="page settings">${header("إعدادات الأهل")}<div class="settings-cols">
      <div class="card"><h2 class="card-title">مدة التفكير في كل سؤال</h2><div class="radio-list">${[["none","بدون مؤقت"],["20","20 ثانية"],["40","40 ثانية"]].map(([v,t])=>`<label><input type="radio" name="timer" value="${v}" ${settings.timer===v?"checked":""}><span>${t}</span></label>`).join("")}</div></div>
      <div class="card"><h2 class="card-title">الصوت</h2>${sw("sound","المؤثرات الصوتية","أصوات قصيرة بلا موسيقى")}${sw("voice","القراءة الصوتية","زر «استمع» يقرأ السؤال بصوت الجهاز")}</div>
      <div class="card"><h2 class="card-title">الألعاب المفعّلة</h2>${getGames().map(g=>`<label class="switch-row"><span class="with-icon">${icon(g.icon)}<b>${g.name}</b></span><input type="checkbox" class="switch" data-enabled="${g.id}" ${settings.enabled.includes(g.id)?"checked":""}></label>`).join("")}</div>
      <div class="card"><h2 class="card-title">التطبيق على الجهاز</h2><p class="muted">${standalone?"التطبيق مثبّت على هذا الجهاز ويعمل دون إنترنت.":"ثبّته ليعمل من الشاشة الرئيسية ودون إنترنت."}</p>${standalone?"":`<button class="btn blue" id="install">${icon("install")} تثبيت التطبيق</button>`}
        <h2 class="card-title">الخصوصية</h2><p class="muted">النجوم والأسماء محفوظة على هذا الجهاز فقط. لا إعلانات ولا تتبّع. اللعب بالكود يرسل الاسم المستعار والإجابات بين أجهزة اللمّة مباشرة.</p></div></div>
      <div class="button-row"><button class="btn danger" id="reset">${icon("trash")} إعادة ضبط التقدم</button></div></section>`;
    $$("[data-setting]").forEach(x=>x.onchange=()=>{settings[x.dataset.setting]=x.checked;saveSettings();play("tap");toast("تم الحفظ")});
    $$("[name=timer]").forEach(x=>x.onchange=()=>{settings.timer=x.value;saveSettings();play("tap");toast("تم الحفظ")});
    $$("[data-enabled]").forEach(x=>x.onchange=()=>{const id=x.dataset.enabled;
      if(!x.checked&&settings.enabled.filter(g=>g!==id).length===0){x.checked=true;return toast("اترك لعبة واحدة على الأقل")}
      settings.enabled=x.checked?[...settings.enabled,id]:settings.enabled.filter(g=>g!==id);saveSettings();play("tap");toast("تم الحفظ")});
    $("#install")?.addEventListener("click",async()=>{
      if(pwa.prompt){pwa.prompt.prompt();await pwa.prompt.userChoice.catch(()=>{});pwa.prompt=null;return}
      dialog({art:icon("phones"),title:"تثبيت التطبيق",body:`<ul class="plain"><li><b>آيفون وآيباد (Safari):</b> زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».</li><li><b>أندرويد (Chrome):</b> القائمة ⋮ ثم «تثبيت التطبيق».</li></ul>`});
    });
    $("#reset").onclick=async()=>{if(await dialog({title:"إعادة ضبط التقدم؟",body:"<p>ستُحذف النجوم والنقاط والشارات والرحلة المحفوظة من هذا الجهاز، ولا يمكن استرجاعها.</p>",buttons:[{label:"إلغاء",value:null,cls:"primary"},{label:"نعم، احذف",value:true,cls:"danger"}]})){resetRewards();remove("journey");toast("تمت إعادة ضبط التقدم")}};
  }
  return ()=>{alive=false;removeEventListener("pwa-ready",onReady)};
}
