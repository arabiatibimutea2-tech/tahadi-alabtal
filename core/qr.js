// مولّد QR صغير (Byte, EC-L, الإصدارات 1–6) حتى لا نحتاج مكتبة خارجية
const V=[null,[19,7,1],[34,10,1],[55,15,1],[80,20,1],[108,26,1],[68,18,2]];
const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function ecc(data,n){
  let g=[1];for(let i=0;i<n;i++){const r=Array(g.length+1).fill(0);g.forEach((c,k)=>{r[k]^=c;r[k+1]^=mul(c,EXP[i])});g=r}
  const m=[...data,...Array(n).fill(0)];
  for(let i=0;i<data.length;i++){const c=m[i];if(c)g.forEach((q,k)=>m[i+k]^=mul(q,c))}
  return m.slice(data.length);
}
export function qrMatrix(text){
  const bytes=[...new TextEncoder().encode(text)];
  const v=V.findIndex(x=>x&&x[0]*x[2]>=bytes.length+2);if(v<1)throw new Error("QR: النص طويل");
  const [per,ec,blocks]=V[v],cap=per*blocks,bits=[];const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};
  put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(""),2));for(let p=0;data.length<cap;p++)data.push(p%2?17:236);
  const ds=Array.from({length:blocks},(_,i)=>data.slice(i*per,(i+1)*per)),es=ds.map(d=>ecc(d,ec)),all=[];
  for(let i=0;i<per;i++)ds.forEach(d=>all.push(d[i]));for(let i=0;i<ec;i++)es.forEach(e=>all.push(e[i]));
  const n=17+4*v,M=Array.from({length:n},()=>Array(n).fill(null));
  const set=(r,c,x)=>{if(r>=0&&c>=0&&r<n&&c<n)M[r][c]=x?1:0};
  const finder=(r,c)=>{for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const d=Math.max(Math.abs(i-3),Math.abs(j-3));set(r+i,c+j,d!==2&&d<4)}};
  finder(0,0);finder(0,n-7);finder(n-7,0);
  if(v>1){const a=n-7;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(a+i,a+j,Math.max(Math.abs(i),Math.abs(j))!==1)}
  for(let i=8;i<n-8;i++){if(M[6][i]===null)set(6,i,i%2===0);if(M[i][6]===null)set(i,6,i%2===0)}
  let f=(1<<3)|0;let rem=f;for(let i=0;i<10;i++)rem=rem<<1^(rem>>9)*0x537;f=(f<<10|rem)^0x5412; // EC-L + قناع 0
  const fb=i=>f>>i&1;
  for(let i=0;i<6;i++)set(i,8,fb(i));set(7,8,fb(6));set(8,8,fb(7));set(8,7,fb(8));for(let i=9;i<15;i++)set(8,14-i,fb(i));
  for(let i=0;i<8;i++)set(8,n-1-i,fb(i));for(let i=8;i<15;i++)set(n-15+i,8,fb(i));set(n-8,8,1);
  let k=0,up=true;
  for(let c=n-1;c>0;c-=2){if(c===6)c--;for(let s=0;s<n;s++){const r=up?n-1-s:s;for(const q of[c,c-1])if(M[r][q]===null){const b=k<all.length*8?all[k>>3]>>(7-k%8)&1:0;k++;M[r][q]=b^((r+q)%2===0?1:0)}}up=!up}
  return M;
}
export function qrSVG(text){const M=qrMatrix(text),n=M.length;return `<svg class="qr" viewBox="-3 -3 ${n+6} ${n+6}" shape-rendering="crispEdges" role="img" aria-label="رمز الانضمام"><rect x="-3" y="-3" width="${n+6}" height="${n+6}" fill="#fff"/><path fill="#1d2a3a" d="${M.map((r,y)=>r.map((c,x)=>c?`M${x} ${y}h1v1h-1z`:"").join("")).join("")}"/></svg>`}
