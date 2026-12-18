// أنواع المحطات وتوزيعها. لتغيير الإيقاع عدّل النمط pattern فقط.
export const stationTypes={
  normal:   {name:"محطة",        color:"#8ea0ae", shade:"#5f7181"},
  surprise: {name:"محطة مفاجأة", color:"#a468e0", shade:"#6f3fae", text:"هدية تنتظرك هنا!"},
  rest:     {name:"محطة راحة",   color:"#3fb27a", shade:"#26805a", text:"استرح يا بطل! سؤالك القادم بلا مؤقت وتلميحه مجاني."},
  challenge:{name:"محطة تحدٍّ",   color:"#ef795e", shade:"#b54a33", text:"إجابتك الصحيحة القادمة تنقلك محطتين وتمنحك نجمتين!"},
  treasure: {name:"الكنز",       color:"#f2b705", shade:"#b98500"}
};
const pattern=["normal","surprise","normal","challenge","rest","normal","normal","surprise","challenge","normal","rest"];
export const buildStations=total=>Array.from({length:total},(_,i)=>i===0?"normal":i===total-1?"treasure":pattern[(i-1)%pattern.length]);
// مفاجآت محطة المفاجأة
export const gifts=[
  {id:"stars",  text:"نجمتان هدية!",            icon:"star"},
  {id:"step",   text:"خطوة إضافية إلى الأمام!", icon:"boot"},
  {id:"shield", text:"درع المحاولة الثانية!",   icon:"shield"}
];
