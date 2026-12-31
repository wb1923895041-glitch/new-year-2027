// 从灯市原图算出两层遮罩：R=天空（烟花只画在这里），G=湿石板（倒影只画在这里）
import {execFileSync as X} from 'child_process';import fs from 'fs';import path from 'path';
export function mask(src,T){
  const w=1360,h=765,p=X('ffmpeg',['-v','error','-i',src,'-vf',`scale=${w}:${h},gblur=sigma=.7`,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e9}),sky=new Uint8Array(w*h),TH=v=>v<.42?34:30;
  // 每行取画面中部天空的中位色作参考，从顶部连通漫延，颜色接近才算天空
  const med=(y,rs)=>[0,1,2].map(c=>{const v=[];for(const[a,b]of rs)for(let x=a*w|0;x<b*w;x++)v.push(p[(y*w+x)*3+c]);return v.sort((a,b)=>a-b)[v.length>>1]});
  const H=h*.6|0,refs=[];for(let y=0;y<H;y++)refs.push(med(y,y<h*.44?[[.4,.6]]:[[.395,.43],[.575,.605]]));
  // 画面两侧有暗角，再拿同一列上方的天空做第二参考
  const col=[];for(let x=0;x<w;x++)col.push([0,1,2].map(c=>{const v=[];for(let y=h*.2|0;y<h*.262;y++)v.push(p[(y*w+x)*3+c]);return v.sort((a,b)=>a-b)[v.length>>1]}));
  const st=[];for(let x=0;x<w;x++){sky[x]=1;st.push(x)}
  while(st.length){const o=st.pop(),x=o%w,y=o/w|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=H)continue;const q=Y*w+X;if(sky[q])continue;const i=q*3,r=refs[Y],d=Math.abs(p[i]-r[0])+Math.abs(p[i+1]-r[1])+Math.abs(p[i+2]-r[2]);const k=col[X],e=Math.abs(p[i]-k[0])+Math.abs(p[i+1]-k[1])+Math.abs(p[i+2]-k[2]);if(Y<h*.27||d<TH(Y/h)||Y<h*.42&&e<17){sky[q]=1;st.push(q)}}}
  // 填掉雪点造成的小洞：先膨胀再腐蚀
  const morph=(a,r,v)=>{const pass=(a,dx,dy)=>{const b=new Uint8Array(a);for(let y=0;y<h;y++)for(let x=0;x<w;x++){for(let k=-r;k<=r;k++){const X=x+k*dx,Y=y+k*dy;if(X<0||Y<0||X>=w||Y>=h)continue;if(a[Y*w+X]===v){b[y*w+x]=v;break}}}return b};return pass(pass(a,1,0),0,1)};
  let m=morph(morph(sky,2,1),2,0);
  // 与地面不相连的小块是飞雪，不是建筑
  const g=new Uint8Array(w*h),q=[];for(let x=0;x<w;x++){const o=(h-1)*w+x;g[o]=1;q.push(o)}while(q.length){const o=q.pop(),x=o%w,y=o/w|0;for(const[X,Y]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(X>=0&&Y>=0&&X<w&&Y<h&&!g[Y*w+X]&&!m[Y*w+X]){g[Y*w+X]=1;q.push(Y*w+X)}}
  m=m.map((v,i)=>v||!g[i]?1:0);
  // 屋脊再往里收 1 像素，避免亮边
  m=morph(m,1,0);
  const R=Buffer.alloc(w*h);for(let i=0;i<w*h;i++)R[i]=m[i]*255;
  // 石板路的透视梯形，减去近处的人
  const poly=(pts,v,G)=>{for(let y=0;y<h;y++){const Y=(y+.5)/h,xs=[];for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];if((b<=Y)!==(d<=Y))xs.push(a+(Y-b)/(d-b)*(c-a))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,xs[i]*w|0);x<Math.min(w,xs[i+1]*w);x++)G[y*w+x]=v}};
  const G=Buffer.alloc(w*h);poly([[.42,.715],[.6,.715],[.7,.78],[.86,1],[.16,1],[.36,.8]],255,G);
  for(const q of[[[.14,.7],[.3,.65],[.325,.95],[.14,.96]],[[.32,.67],[.387,.67],[.387,.842],[.32,.842]],[[.432,.67],[.487,.67],[.487,.797],[.432,.797]],[[.512,.665],[.567,.665],[.567,.806],[.512,.806]],[[.568,.67],[.645,.665],[.645,.873],[.568,.873]],[[.635,.67],[.675,.67],[.675,.802],[.635,.802]],[[.715,.66],[.875,.66],[.878,.945],[.72,.945]]])poly(q,0,G);
  const out=Buffer.alloc(w*h*3);for(let i=0;i<w*h;i++){out[i*3]=R[i];out[i*3+1]=G[i]}
  fs.writeFileSync(path.join(T,'mask.rgb'),out);const o=path.join(T,'mask.webp');
  X('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',`${w}x${h}`,'-i',path.join(T,'mask.rgb'),'-filter_complex','format=gbrp,split[a][b];[a]gblur=sigma=.8:planes=4[r];[b]gblur=sigma=5:planes=1[g];[g][r]mergeplanes=0x001012:gbrp','-c:v','libwebp','-quality','90',o]);
  return o}
if(process.argv[2]&&process.argv[1].endsWith('mask.mjs')){const S='tools/flow-src/';console.log(mask(S+fs.readdirSync(S).find(f=>f.startsWith('Crowd')),process.argv[2]))}
