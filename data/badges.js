// الشارات: need = العدد المطلوب، value = من أين نقرأ التقدم. الأسماء الأربعة الأولى هي أسماء النسخة الأولى نفسها.
export const badges=[
  {name:"بطل الحروف",   color:"#2787d7", icon:"letters", need:5,  text:"5 كلمات في رتّب الحروف", value:r=>r.byGame.letters||0},
  {name:"بطل الفهم",    color:"#8155c7", icon:"book",    need:5,  text:"5 إجابات في فهم المقروء", value:r=>r.byGame.comprehension||0},
  {name:"بطل الكلمات",  color:"#38a65a", icon:"star",    need:5,  text:"5 إجابات في اكشط واكتشف", value:r=>r.byGame.scratch||0},
  {name:"صائد الكنز",   color:"#e8699a", icon:"chest",   need:1,  text:"افتح صندوق الكنز مرة", value:r=>r.treasures},
  {name:"بطل التركيز",  color:"#ef795e", icon:"bolt",    need:5,  text:"5 إجابات صحيحة متتالية", value:r=>r.bestStreak},
  {name:"نجم النجوم",   color:"#e0a000", icon:"crown",   need:50, text:"اجمع 50 نجمة", value:r=>r.stars},
  {name:"مستكشف الخرائط",color:"#1f9aa8",icon:"map",     need:3,  text:"أكمل الخرائط الثلاث", value:r=>r.maps.length},
  {name:"بطل اللمّة",    color:"#d8563f", icon:"phones",  need:1,  text:"العب لمّة بالكود", value:r=>r.rooms}
];
