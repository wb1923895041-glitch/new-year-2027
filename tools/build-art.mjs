// 把 Flow 原图裁切、缩放并内嵌成 js/art.js（双击打开时 WebGL 也能直接用）
import {execFileSync as X} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {mask} from './mask.mjs';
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
// 金羊：在线稿亮部按固定间距取点，留给无人机灯光秀
{const f=src('Ram_leaping'),w=1360,h=765,g=raw(f,`scale=${w}:${h}`),c=[];for(let i=0;i<w*h;i++)if(g[i]>120)c.push([i%w,i/w|0,g[i]]);c.sort((a,b)=>b[2]-a[2]||a[0]-b[0]);
  let P;for(let d=12;d>4;d-=.25){const o=[],G=new Map(),key=(x,y)=>(x/d|0)+','+(y/d|0);for(const[x,y]of c){let ok=1;for(let a=-1;a<2&&ok;a++)for(let e=-1;e<2&&ok;e++)for(const q of G.get(((x/d|0)+a)+','+((y/d|0)+e))||[])if((q[0]-x)**2+(q[1]-y)**2<d*d){ok=0;break}if(!ok)continue;o.push([x,y]);const k=key(x,y);G.has(k)?G.get(k).push([x,y]):G.set(k,[[x,y]])}P=o;if(o.length>=960)break}
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);M.ram=P.map(([x,y])=>[+((x-(x0+x1)/2)/(y1-y0)).toFixed(3),+((y-(y0+y1)/2)/(y1-y0)).toFixed(3)]);console.log('ram',P.length)}
const l=src('Glowing'),b4=boxes(l,2048,2048,4,34),e=b4.bb(0,b4.w,0,b4.h);A.lamp=uri(img(l,`crop=${e[2]}:${e[3]}:${Math.max(0,e[0])}:${Math.max(0,e[1])},scale=-2:640`,'lamp.jpg'));M.lamp=e[2]/e[3];
const f=src('Hanging'),b5=boxes(f,1530,2720,5,40),k=b5.bb(0,b5.w,0,b5.h);k[1]=0;k[3]=2720;A.cracker=uri(img(f,`crop=${k[2]}:${k[3]}:${k[0]}:0,scale=-2:1500`,'cracker.jpg'));M.cracker=k[2]/k[3];
const v=src('Red_env'),b6=boxes(v,1752,2336,4,40),z=b6.bb(0,b6.w,0,b6.h);A.envelope=uri(img(v,`crop=${z[2]-24}:${z[3]-24}:${z[0]+12}:${z[1]+12},scale=-2:1000`,'envelope.jpg'));M.envelope=(z[2]-24)/(z[3]-24);
const bg=src('Crowd');A.city=uri(img(bg,'scale=2560:-2','city.jpg'));A.mask=uri(mask(bg,T));
const late={cracker:A.cracker,envelope:A.envelope};delete A.cracker;delete A.envelope;fs.writeFileSync(path.join(D,'../js/art-late.js'),`// 由 tools/build-art.mjs 生成：首屏之后才需要的图\nwindow.ART_LATE=${JSON.stringify(late)};\n`);
fs.writeFileSync(path.join(D,'../js/art.js'),`// 由 tools/build-art.mjs 生成，原图来自 Google Flow\nwindow.ART_META=${JSON.stringify(M)};\nwindow.ART=${JSON.stringify(A)};\n`);
console.log('art.js',(fs.statSync(path.join(D,'../js/art.js')).size/1e6).toFixed(2)+'MB');
