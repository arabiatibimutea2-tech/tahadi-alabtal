// سجل الألعاب المركزي: لإضافة لعبة جديدة أضف تعريفها هنا، وملف محركها في games/، وملف أسئلتها في data/questions/.
// الخريطة ومشاركة الكود والإعدادات تقرأ من هذا السجل وحده، فلا تحتاج إلى أي تعديل.
export const gameRegistry = [
  {id:"scratch", name:"اكشط واكتشف", icon:"scratch", color:"#e7d3f7", description:"اكشط البطاقة بإصبعك واختر الإجابة الصحيحة.", age:"6–10 سنوات",
    module:()=>import("./scratch.js"), questions:"./data/questions/scratch.json"},
  {id:"comprehension", name:"فهم المقروء", icon:"book", color:"#cfe9fb", description:"اقرأ نصًا قصيرًا وأجب عن السؤال.", age:"6–10 سنوات",
    module:()=>import("./comprehension.js"), questions:"./data/questions/comprehension.json"},
  {id:"letters", name:"رتّب الحروف", icon:"letters", color:"#fdeab5", description:"رتّب الحروف لتكوّن الكلمة الصحيحة.", age:"6–10 سنوات",
    module:()=>import("./letters.js"), questions:"./data/questions/letters.json"}
];
// ألعاب معلنة «قريبًا» في المكتبة (من النسخة الأولى)
export const comingSoon=["سباق الكلمات","صيد الحروف","ذاكرة الصور"];
