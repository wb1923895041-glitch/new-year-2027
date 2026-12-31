// 把 Flow 生成的烟花视频拆成逐帧图集：js/film.js
// 用法：node tools/build-film.mjs <临时目录>
import {execFileSync as X} from 'child_process';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),S=path.join(D,'flow-src'),T=process.argv[2],Q=process.argv[3]||'72',CELL=512,GRID=8,N=GRID*GRID;
const CLIPS={red:'Red_peony',willow:'Golden_willow',green:'Green_firework',crackle:'Gold_firework'};
const probe=f=>X('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=width,height,r_frame_rate,nb_frames','-of','csv=p=0',f]).toString().trim().split(',');
const RAD=4;
function slide(a,b,step,f){for(let i=0;i<CELL;i++)for(let j=0;j<CELL;j++){const at=q=>a[step===1?i*CELL+q:q*CELL+i];let v=at(j);for(let d=-RAD;d<=RAD;d++){const q=j+d;if(q>=0&&q<CELL)v=f(v,at(q))}b[step===1?i*CELL+j:j*CELL+i]=v}}
const DIST=Float32Array.from({length:CELL*CELL},(_,i)=>Math.hypot(i%CELL-CELL/2,(i/CELL|0)-CELL/2));
function despot(p){let a=new Uint8Array(CELL*CELL),b=new Uint8Array(CELL*CELL);const L=new Uint8Array(CELL*CELL);for(let i=0;i<a.length;i++)L[i]=a[i]=Math.max(p[i*3],p[i*3+1],p[i*3+2]);
  for(const f of[Math.min,Math.max])for(const st of[1,CELL]){slide(a,b,st,f);[a,b]=[b,a]}
  // 同一圈的中位数是正常的光晕，只有明显高出它的团块才压下去
  const ring=[];for(let i=0;i<a.length;i++)(ring[DIST[i]>>3]??=[]).push(a[i]);const med=ring.map(r=>r.sort((x,y)=>x-y)[r.length>>1]);
  const m=new Uint8Array(CELL*CELL);for(let i=0;i<a.length;i++){const g=med[DIST[i]>>3];m[i]=Math.min(255,Math.max(0,a[i]-g*1.25-5))*Math.min(1,Math.max(0,(DIST[i]-30)/40))*Math.max(0,1-g/130)}
  for(let i=0;i<a.length;i++)if(m[i]&&L[i]){const k=Math.max(0,1-m[i]*1.15/L[i]);p[i*3]*=k;p[i*3+1]*=k;p[i*3+2]*=k}}
const out={};
for(const[k,name]of Object.entries(CLIPS)){
  const hit=fs.readdirSync(S).find(f=>f.startsWith(name)&&f.endsWith('.mp4'));if(!hit){console.log('缺',name);continue}
  const f=path.join(S,hit),[w,h,fr]=probe(f),w4=w/4|0,h4=h/4|0,raw=X('ffmpeg',['-v','error','-i',f,'-vf',`scale=${w4}:${h4}`,'-f','rawvideo','-pix_fmt','gray','-'],{maxBuffer:1e9}),n=raw.length/(w4*h4)|0;
  const sum=[];for(let i=0;i<n;i++){let s=0;for(let j=0;j<w4*h4;j++)s+=Math.max(0,raw[i*w4*h4+j]-24);sum.push(s)}
  const peak=Math.max(...sum);let a=0;while(a<n-1&&sum[a+1]<peak*.12)a++;            // 炸开的那一帧
  // 用炸开后几帧的亮心定圆心
  let cx=0,cy=0,m=0;for(let i=a+1;i<a+4;i++)for(let y=0;y<h4;y++)for(let x=0;x<w4;x++){const v=Math.max(0,raw[(i*h4+y)*w4+x]-90);cx+=v*x;cy+=v*y;m+=v}cx/=m;cy/=m;
  // 每帧半径：亮度加权的 90% 分位，供播放时补间
  const rad=[];for(let i=a;i<n;i++){const H=new Float64Array(400);let t=0;for(let y=0;y<h4;y++)for(let x=0;x<w4;x++){const v=Math.max(0,raw[(i*h4+y)*w4+x]-30);if(v){H[Math.min(399,Math.hypot(x-cx,y-cy)|0)]+=v;t+=v}}let s=0,r=0;while(r<399&&s<t*.9)s+=H[r++];rad.push(r*4)}
  for(let i=1;i<rad.length;i++)rad[i]=Math.max(rad[i],rad[i-1]);
  const cnt=Math.min(N,n-a),half=Math.round(h/2*(process.argv[4]||1.12)),X0=Math.round(cx*4-half),Y0=Math.round(cy*4-half),P=600;
  const sheet=path.join(T,k+'.webp');
  X('ffmpeg',['-v','error','-y','-i',f,'-vf',`select='between(n,${a},${a+cnt-1})',setpts=N/24/TB,pad=iw+${2*P}:ih+${2*P}:${P}:${P}:black,crop=${2*half}:${2*half}:${X0+P}:${Y0+P},scale=${CELL}:${CELL}:flags=lanczos,format=rgb24,lutrgb=r='max(0,val-10)*255/245':g='max(0,val-10)*255/245':b='max(0,val-10)*255/245',null`,'-f','rawvideo','-pix_fmt','rgb24',path.join(T,k+'.rgb')]);
  // 去掉成团的烟球：细火星经不起先缩后胀，留下来的就是烟；圆心的亮芯除外
  const px=fs.readFileSync(path.join(T,k+'.rgb'));if(k!=='crackle')for(let i=0;i<cnt;i++)despot(px.subarray(i*CELL*CELL*3,(i+1)*CELL*CELL*3));fs.writeFileSync(path.join(T,k+'.rgb'),px);
  X('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',`${CELL}x${CELL}`,'-i',path.join(T,k+'.rgb'),'-vf',`tile=${GRID}x${GRID}`,'-frames:v','1','-c:v','libwebp','-quality',Q,'-compression_level','6',sheet]);
  const sz=fs.statSync(sheet).size;console.log(k,`${w}x${h}@${fr}`,'帧',n,'炸开于',a,'圆心',(cx*4).toFixed(0),(cy*4).toFixed(0),'半径',rad.filter((_,i)=>i%10===0).join(' '),'图集',(sz/1e6).toFixed(2)+'MB');
  out[k]={n:cnt,r:rad.slice(0,cnt).map(r=>+(r/half).toFixed(3)),src:'data:image/webp;base64,'+fs.readFileSync(sheet).toString('base64')};
}
fs.writeFileSync(path.join(D,'../js/film.js'),`// 由 tools/build-film.mjs 生成：实拍质感的烟花逐帧图集，原片由 Google Flow 生成\nwindow.FILM=${JSON.stringify(out)};\n`);
