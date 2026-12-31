// 把 Flow 原图裁切、缩放并内嵌成 js/art.js（双击打开时 WebGL 也能直接用）
import {execFileSync as X} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),S=path.join(D,'flow-src'),T=process.argv[2];
const src=k=>path.join(S,fs.readdirSync(S).find(f=>f.startsWith(k)));
const raw=(f,vf,ch=1)=>X('ffmpeg',['-v','error','-i',f,'-vf',vf,'-f','rawvideo','-pix_fmt',ch===1?'gray':'rgb24','-'],{maxBuffer:1e9});
const img=(f,vf,name)=>{const o=path.join(T,name.replace('.jpg','.webp'));X('ffmpeg',['-v','error','-y','-i',f,'-vf',vf,'-c:v','libwebp','-quality','84','-compression_level','6',o]);return o};
const uri=o=>`data:image/${o.split('.').pop()};base64,`+fs.readFileSync(o).toString('base64');
// 在 1/4 尺寸灰度图里找亮部外框
function boxes(f,W,H,s=4,th=26){const w=W/s|0,h=H/s|0,g=raw(f,`scale=${w}:${h}`);const row=(a,b,x0=0,x1=w)=>{for(let y=a;y<b;y++){let n=0;for(let x=x0;x<x1;x++)n+=g[y*w+x]>th;if(n>1)return y}return b};
  const bb=(x0,x1,y0,y1)=>{let a=1e9,b=-1,c=1e9,d=-1;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(g[y*w+x]>th){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return[a*s-6,c*s-6,(b-a+1)*s+12,(d-c+1)*s+12]};
  const runs=(y0,y1)=>{const r=[];let on=-1;for(let x=0;x<=w;x++){let n=0;if(x<w)for(let y=y0;y<y1;y++)n+=g[y*w+x]>th;if(n>0&&on<0)on=x;if(n===0&&on>=0){if(x-on>8)r.push([on,x]);on=-1}}return r};return{w,h,bb,runs,g}}
const A={},M={};
const n=src('Solid_gold'),b1=boxes(n,2720,1530),q=b1.bb(0,b1.w,0,b1.h);A.y2027=uri(img(n,`crop=${q.join(':').replace(/^(-?\d+):(-?\d+):(\d+):(\d+)$/,'$3:$4:$1:$2')},scale=1800:-2`,'y2027.jpg'));M.y2027=q[2]/q[3];
const c=src('Chinese_char'),b2=boxes(c,2720,1530),r=b2.bb(0,b2.w,0,b2.h);A.greet=uri(img(c,`crop=${r[2]}:${r[3]}:${r[0]}:${r[1]},scale=1500:-2`,'greet.jpg'));M.greet=r[2]/r[3];
// 数字：两行各五个，逐个裁成等高小图再横排
const d=src('Gold_numerals'),b3=boxes(d,2720,1530),mid=b3.h>>1,cells=[];
let split=mid;{let best=1e9;for(let y=mid-60;y<mid+60;y++){let s=0;for(let x=0;x<b3.w;x++)s+=b3.g[y*b3.w+x]>26;if(s<best){best=s;split=y}}}
for(const[y0,y1]of[[0,split],[split,b3.h]])for(const[x0,x1]of b3.runs(y0,y1))cells.push(b3.bb(x0,x1,y0,y1));
console.log('digits',cells.length,JSON.stringify(cells),'split',split*4);
const HH=440,cw=360,order=[9,0,1,2,3,4,5,6,7,8];const parts=order.map(i=>{const k=cells[i];return`[0:v]crop=${k[2]}:${k[3]}:${Math.max(0,k[0])}:${Math.max(0,k[1])},scale=-2:${HH},pad=${cw}:${HH}:(ow-iw)/2:0:black[d${i}]`}).join(';')+';'+order.map(i=>`[d${i}]`).join('')+'hstack=inputs=10';
const o=path.join(T,'digits.webp');X('ffmpeg',['-v','error','-y','-i',d,'-filter_complex',parts,'-c:v','libwebp','-quality','84','-compression_level','6',o]);A.digits=uri(o);
const l=src('Glowing'),b4=boxes(l,2048,2048,4,34),e=b4.bb(0,b4.w,0,b4.h);A.lamp=uri(img(l,`crop=${e[2]}:${e[3]}:${Math.max(0,e[0])}:${Math.max(0,e[1])},scale=-2:640`,'lamp.jpg'));M.lamp=e[2]/e[3];
const f=src('Hanging'),b5=boxes(f,1530,2720,5,40),k=b5.bb(0,b5.w,0,b5.h);k[1]=0;k[3]=2720;A.cracker=uri(img(f,`crop=${k[2]}:${k[3]}:${k[0]}:0,scale=-2:1500`,'cracker.jpg'));M.cracker=k[2]/k[3];
const v=src('Red_env'),b6=boxes(v,1752,2336,4,40),z=b6.bb(0,b6.w,0,b6.h);A.envelope=uri(img(v,`crop=${z[2]-24}:${z[3]-24}:${z[0]+12}:${z[1]+12},scale=-2:1000`,'envelope.jpg'));M.envelope=(z[2]-24)/(z[3]-24);
const bg=src('Snowy');A.city=uri(img(bg,'scale=2400:-2','city.jpg','3'));
// 天际线遮罩：每列自上而下，亮度偏离天空底色即为建筑
const w=960,h=540,rgb=raw(bg,`scale=${w}:${h}`,3),L=(x,y)=>{const i=(y*w+x)*3;return .3*rgb[i]+.59*rgb[i+1]+.11*rgb[i+2]};const top=new Float32Array(w);
for(let x=0;x<w;x++){let y=Math.round(h*.3),run=0;for(;y<h*.66;y++){let m=0;for(let j=2;j<4;j++)m+=L(x,y-j);m/=2;const gy=Math.abs(L(x,y)-m);if(gy>9)break}top[x]=y}
const med=top.map((_,x)=>{const a=[];for(let j=-4;j<=4;j++)a.push(top[Math.min(w-1,Math.max(0,x+j))]);return a.sort((a,b)=>a-b)[4]});
// 雾里的远山会被误认成建筑，按屋脊高度压平
for(const[a,b,y]of[[163,216,279],[226,246,279],[774,806,273],[814,838,273]])for(let x=a;x<b;x++)med[x]=Math.max(med[x],y);
const mk=Buffer.alloc(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)mk[y*w+x]=y<med[x]?255:0;
fs.writeFileSync(path.join(T,'mask.gray'),mk);X('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','gray','-s',`${w}x${h}`,'-i',path.join(T,'mask.gray'),'-vf','gblur=sigma=.7',path.join(T,'mask.png')]);A.mask=uri(path.join(T,'mask.png'));
const late={cracker:A.cracker,envelope:A.envelope};delete A.cracker;delete A.envelope;fs.writeFileSync(path.join(D,'../js/art-late.js'),`// 由 tools/build-art.mjs 生成：首屏之后才需要的图\nwindow.ART_LATE=${JSON.stringify(late)};\n`);
fs.writeFileSync(path.join(D,'../js/art.js'),`// 由 tools/build-art.mjs 生成，原图来自 Google Flow\nwindow.ART_META=${JSON.stringify(M)};\nwindow.ART=${JSON.stringify(A)};\n`);
console.log(M,'art.js',(fs.statSync(path.join(D,'../js/art.js')).size/1e6).toFixed(2)+'MB');
