// الخرائط: لإضافة خريطة أضف عنصرًا هنا (الألوان والزينة)، والرسم يتولاه art/map.js
export const maps=[
  {id:"island", name:"جزيرة الكنز",   sky:["#8fdcff","#d8f5ff"], far:"#58c2e6", hill:"#f4dda0", ground:"#f7e2a8", ground2:"#ecd08a", path:"#c99a5b", water:"#4fc3e8", decor:["palm","palm","shell","rock","bush","crab"]},
  {id:"forest", name:"الغابة السحرية", sky:["#9fe3ff","#e6fbe4"], far:"#8fd19a", hill:"#7cc77c", ground:"#a5dc86", ground2:"#8bcb72", path:"#e0c38a", water:"#6fd0ec", decor:["tree","tree","mushroom","bush","flower","rock"]},
  {id:"desert", name:"الصحراء والواحة",sky:["#a9defa","#fff0cf"], far:"#e7b97c", hill:"#efc984", ground:"#f8dea0", ground2:"#eec981", path:"#b98147", water:"#57bfe0", decor:["palm","cactus","rock","tent","rock","bush"]}
];
export const stationOptions=[8,12,16,18];
export const getMap=id=>maps.find(m=>m.id===id)||maps[0];
