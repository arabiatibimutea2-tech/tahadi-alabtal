// شخصيات اللاعبين (سمية ليست منها: هي التي تسأل، ورسمها في art/samia.js). لإضافة شخصية: أضف سطرًا هنا بخصائص الشكل، والرسم يتولاه art/characters.js
// hair: short | curls | bob | pigtails | hijab   —   hat: none | explorer | cap | kumma | headband
export const characters = [
  {id:"reem",   name:"ريم",  skin:"#ffd3ac", hair:"hijab", hairColor:"#3fae9c", dots:"#c9f0e8", hat:"explorer", hatColor:"#e9cd94", jacket:"#e8699a", shirt:"#fff6e6", pants:"#c8a26a", shoes:"#8a5a34", backpack:"#8a5a34"},
  {id:"ali",    name:"علي",  skin:"#f3bd8f", hair:"curls", hairColor:"#5b3420", hat:"none", jacket:"#3f9be0", shirt:"#fff6e6", pants:"#35597c", shoes:"#f2b705", backpack:"#e95c4d"},
  {id:"maryam", name:"مريم", skin:"#f8c79b", hair:"bob", hairColor:"#4a2a1b", hat:"headband", hatColor:"#f2b705", jacket:"#56b8f0", shirt:"#fff6e6", pants:"#7a4bbd", shoes:"#ee6f9d", backpack:"#f2b705"},
  {id:"mazen",  name:"مازن", skin:"#eeb283", hair:"short", hairColor:"#3a2117", hat:"cap", hatColor:"#f2b705", jacket:"#38a65a", shirt:"#fff6e6", pants:"#35597c", shoes:"#e95c4d", backpack:"#1467b5"},
  {id:"salem",  name:"سالم", skin:"#d99a68", hair:"short", hairColor:"#2b1a14", hat:"kumma", hatColor:"#ffffff", robe:"#fdfdfb", shirt:"#fdfdfb", pants:"#fdfdfb", shoes:"#8a5a34", backpack:"#1467b5"},
  {id:"noor",   name:"نور",  skin:"#f6c497", hair:"hijab", hairColor:"#8155c7", dots:"#b795ea", hat:"none", jacket:"#f2b705", shirt:"#fff6e6", pants:"#8155c7", shoes:"#4a2f80", backpack:"#ef795e"},
  {id:"layla",  name:"ليلى", skin:"#e6aa7a", hair:"pigtails", hairColor:"#7a3d1d", hat:"none", hatColor:"#e95c4d", jacket:"#ef795e", shirt:"#fff6e6", pants:"#1467b5", shoes:"#f2b705", backpack:"#38a65a"},
  {id:"rashid", name:"راشد", skin:"#b97848", hair:"curls", hairColor:"#231510", hat:"goggles", hatColor:"#1467b5", jacket:"#e95c4d", shirt:"#fff6e6", pants:"#4b5a68", shoes:"#1d2a3a", backpack:"#f2b705"}
];
export const getCharacter = id => characters.find(c=>c.id===id) || characters[0];
