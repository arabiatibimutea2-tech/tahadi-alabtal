// يبني قائمة ملفات العمل دون اتصال ورقم النسخة تلقائيًا:  node tools/build-sw.mjs
// شغّله بعد أي تعديل أو إضافة ملف قبل الرفع، وإلا بقيت الأجهزة على النسخة القديمة.
import {readdirSync,readFileSync,writeFileSync,statSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const skip=new Set(["tools","tests","node_modules",".git",".github","sw.js","README.md",".nojekyll",".gitignore","docs","package.json"]);
const files=[];(function walk(d){for(const f of readdirSync(root+d).sort()){if(!d&&skip.has(f))continue;const p=d+f;statSync(root+p).isDirectory()?walk(p+"/"):files.push(p)}})("");
const h=createHash("sha256");files.forEach(f=>{h.update(f);h.update(readFileSync(root+f))});
const src=readFileSync(root+"sw.js","utf8")
  .replace(/const VERSION=.*;/,`const VERSION="${h.digest("hex").slice(0,10)}";`)
  .replace(/const ASSETS=\[[\s\S]*?\];/,`const ASSETS=${JSON.stringify(["./",...files.map(f=>"./"+f)],null,1)};`);
writeFileSync(root+"sw.js",src);console.log(files.length+" files",src.match(/VERSION="(.*)"/)[1]);
