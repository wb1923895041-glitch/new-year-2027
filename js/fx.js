// 粒子模拟：礼花弹、打铁花、鞭炮、孔明灯、凝字
const FX=(()=>{
  const MAX=20000,TAU=Math.PI*2,N=16,D=new Float32Array(MAX*N),SEG=new Float32Array(26000*8),STAR=new Float32Array(26000*8),PAP=new Float32Array(1400*8);let n=0;
  let W,H,wl,k=1,ex=1,still=.12,segN=0,starN=0,papN=0,flash=0,shake=0,smoke=[],rockets=[],lights=[],papers=[],lamps=[],strings=[],embers=[],timers=[],shots=[],film={};
  const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
  // 真实药剂色：锶红、钡绿、铜蓝、钠金、镁白、钾紫、铁琥珀
  const C={red:[1,.13,.07],green:[.16,1,.34],blue:[.2,.42,1],gold:[1,.62,.2],white:[1,.9,.76],violet:[.72,.25,1],amber:[1,.42,.1],pink:[1,.32,.5],teal:[.12,.9,.85]};
  const FEST=['red','red','gold','gold','gold','amber','white','pink','violet','green','teal','blue'];
  function resize(w,h,y){W=w;H=h;wl=y;k=Math.max(.55,Math.min(1.7,Math.min(H,W*1.15)/760))}
  // kind: 0 普通 1 金色冷却 2 闪烁 3 拖金尾 4 末端噼啪 5 上升弹 6 触地弹跳
  function add(x,y,vx,vy,life,c,b,w,drag,g,kind=0){if(n>=MAX)return;const i=n++*N;D[i]=x;D[i+1]=y;D[i+2]=x;D[i+3]=y;D[i+4]=vx;D[i+5]=vy;D[i+6]=0;D[i+7]=life;D[i+8]=c[0];D[i+9]=c[1];D[i+10]=c[2];D[i+11]=b;D[i+12]=w*k;D[i+13]=drag;D[i+14]=g*k;D[i+15]=kind}
  const light=(x,y,c,i,kk=5,life=.9)=>{lights.push({x,y,c,p:i,i,k:kk,age:0,life});if(lights.length>8)lights.sort((a,b)=>b.i-a.i).length=8};
  // 礼花星：7 纯色 8 末段频闪 9 拖金色碎火 10 末端噼啪；11 是拖尾里的碎火星
  function shell(x,y,s,m,c,rad,life,b,w,drag,g,kind,jit=.07){const tilt=R(0,6.28);for(let i=0;i<m;i++){const z=1-2*(i+.5)/m,a=i*2.39996+tilt+R(-.22,.22),h=Math.sqrt(1-z*z),v=rad*drag*(1+(Math.random()+Math.random()+Math.random()-1.5)*jit*1.7),near=1+z*.28;add(x,y,Math.cos(a)*h*v,Math.sin(a)*h*v,life*R(.72,1.14),c,b*R(.5,1.45)*near,w*R(.8,1.2)*near,drag*R(.94,1.07),g*R(.85,1.15),kind)}}
  const TYPES=['peony','peony','chrys','chrys','willow','willow','ring','crackle','multi','palm'];
  // 实拍素材：[片名, 是否保留原色, 尺寸, 时长]
  const REEL={peony:['red',0,1.12,2.9],chrys:['green',0,1.2,3],willow:['willow',1,1.42,3.7],crackle:['crackle',1,1.2,3.1],palm:['willow',1,1.3,3.3],ring:['green',0,1.15,3]};
  function filmed(x,y,s,type,col,r){
    if(type==='multi'){for(let i=0;i<9;i++){const q=i/9*TAU+R(-.25,.25),d=r*R(.45,1.2);timers.push({t:.12+R(0,.75),f:()=>{const c=pick(FEST),X=x+Math.cos(q)*d,Y=y+Math.sin(q)*d*.8;filmed(X,Y,s,Math.random()<.3?'crackle':'peony',c,r*.42);light(X,Y,C[c],.3,22,.5);if(i%3===0)Sound.pop()}})}return}
    let[k,own,z,T]=REEL[type]||REEL.peony;if(col==='gold'||col==='amber')if(!own)[k,own]=[Math.random()<.5?'crackle':'willow',1];if(k==='red'&&(!col||col==='red')||k==='green'&&col==='green')own=1;
    const F=film[k];shots.push({k,own,x,y,R:r*z*R(.92,1.1),T:T*R(.92,1.1),age:0,tint:own?(k==='willow'?[1.12,.8,.46]:k==='crackle'?[1.15,1,.8]:[1,1,1]):C[col]||C.red,rot:R(-.16,.16),mir:Math.random()<.5?-1:1,g:R(.85,1.15),seed:R(0,99),F});if(shots.length>26)shots.shift()}
  const shotOut=()=>shots.map(o=>{const n=o.F.n-1,u=o.age/o.T,p=Math.min(n-.001,n*(1-Math.pow(1-u,1.12))),i=p|0,f=p-i,a=o.F.r[i],b=o.F.r[i+1],r=(a+(b-a)*f)*Math.min(1,.3+o.age*7),e=Math.max(0,(u-.62)/.38);
    return{t:o.k,x:o.x,y:o.y+18*k*u*u,d:2*o.R/o.F.top,rot:o.rot,own:o.own,tint:o.tint,cell:[i%8,i>>3,(i+1)%8,(i+1)>>3],sc:[a/r,b/r],f,look:[(o.k==='willow'?1.05:o.k==='crackle'?1.7:1.3)*(.5+.5*Math.min(1,u/.22))*o.g*(1-e*e*e),e*e,o.age*14+o.seed,o.mir]}});
  function burst(x,y,s=1,type=pick(TYPES),col){
    const a=C[col||pick(FEST)],b=C[pick(FEST)],r=185*s*k,big=Math.min(1.5,.6+s*.5);Sound.boom(Math.min(1,.5*s+.12));
    if(s>1.05)shake=Math.min(1.4,shake+(s-.7)*.9);smoke.push({x:x/W,y:y/H,r:.10+.075*s,age:0,p:Math.min(.8,.5*s)});if(smoke.length>8)smoke.shift();light(x,y,type==='willow'||type==='chrys'?C.gold:a,1.15*s,7/s,1.3);add(x,y,0,0,.075,C.white,13*big,6*s,0,0);if(film.crackle){col=col||pick(FEST);filmed(x,y,s,type,col,r);return}
    if(type==='peony'){shell(x,y,s,340*big|0,a,r*1.08,2.1,2.5,.8,2.7,58,Math.random()<.5?8:7);shell(x,y,s,80*big|0,b,r*.46,1.6,2,.72,2.7,52,7)}
    else if(type==='chrys')shell(x,y,s,185*big|0,C.gold,r*1.2,2.5,1.9,.7,2.3,60,9,.05);
    else if(type==='willow')shell(x,y,s,140*big|0,[1,.55,.16],r*1.28,4.1,1.5,.66,1.9,74,9,.13);
    else if(type==='ring'){const t=R(-.6,.6),e=R(.25,.5);for(let i=0;i<72;i++){const q=i/72*TAU,X=Math.cos(q)*r*1.3*2.3,Y=Math.sin(q)*r*1.3*e*2.3;add(x,y,X*Math.cos(t)-Y*Math.sin(t),X*Math.sin(t)+Y*Math.cos(t),1.9*R(.85,1.1),b,2.8*R(.6,1.4),.85,2.3,60,7)}shell(x,y,s,210*big|0,a,r*.85,1.9,2.4,.78,2.7,58,8)}
    else if(type==='crackle'){shell(x,y,s,190*big|0,C.gold,r*1.1,1.95,1.5,.66,2.4,60,10)}
    else if(type==='palm'){for(let q=0;q<4;q++)shell(x,y,s,20,C.gold,r*(1.38+q*.03),2.7,2.6,.8,1.8,84,9,.1);shell(x,y,s,90,a,r*.45,1.5,2.2,.74,2.7,56,7)}
    else for(let i=0;i<15;i++){const q=i/15*TAU+R(-.2,.2),d=r*R(.55,1.15);timers.push({t:.5+R(0,.55),f:()=>{const X=x+Math.cos(q)*d,Y=y+Math.sin(q)*d*.85,c=C[pick(FEST)];shell(X,Y,.4,70,c,r*.32,1.2,2.1,.66,3.1,50,8,.12);add(X,Y,0,0,.06,C.white,9,3,0,0);light(X,Y,c,.3,22,.5);if(i%4===0)Sound.pop()}})}
  }
  function launch(x,y,s=1,type,col){if(type==='none')return;rockets.push({x,y:wl*.985,x0:x+R(-50,50)*k,tx:x,ty:y,t:0,T:R(.85,1.05),s,type,col,ph:R(0,6)});Sound.rise()}
  function iron(x,y,p=1,quiet){if(!quiet)Sound.iron();light(x,y,C.amber,.5*p,10,.9);add(x,y,0,0,.14,C.white,22,7,0,0);const m=430*p|0;for(let i=0;i<m;i++){const a=-Math.PI/2+(Math.random()+Math.random()+Math.random()-1.5)*1.15,v=R(60,560)*k*(.65+.35*p);add(x+R(-10,10)*k,y,Math.cos(a)*v,Math.sin(a)*v,R(1,2.9),[1,R(.5,.72),R(.16,.32)],R(1.6,4.6),R(.7,1.25),.75,260,6)}}
  function gather(pts,secs=1.5){embers=pts.map(([tx,ty],i)=>{const s=i&1?1:-1,x=W/2+s*W*R(.26,.36);return{tx,ty,x,y:wl*.97,px:x,py:wl*.97,vx:-s*R(-140,520)*k,vy:-R(420,1100)*k,d:R(.35,1.1),l:secs+R(.8,2.2),b:R(1.4,3.6)}})}
  function cracker(){const a=W<760?[.1,.9]:[.055,.945];if(strings.length)return;for(const f of a)strings.push({x:W*f,h:H*(W<760?.42:.6),cut:1,t:-.8})}
  function wish(tex,asp,o={}){lamps.push({tex,asp,x:o.x??W*R(.28,.72),y:o.y??wl*.97,s:o.s??1,v:o.v??1,p:R(0,6),mine:!o.amb,age:o.amb?99:0});}
  function update(dt,t){
    segN=0;starN=0;flash*=Math.exp(-dt*3.4);still=Math.min(.3,.11*dt*60);shake*=Math.exp(-dt*4.2);for(let i=smoke.length;i--;){const m=smoke[i];m.age+=dt;m.x+=dt*.0075;m.y+=dt*.003;m.r+=dt*.013;if(m.age>9)smoke.splice(i,1)}ex+=(1.55/(1+Math.max(0,n-2500)/15000)-ex)*Math.min(1,dt*3);
    for(let i=timers.length;i--;)if((timers[i].t-=dt)<=0){const f=timers[i].f;timers.splice(i,1);f()}
    for(let i=shots.length;i--;)if((shots[i].age+=dt)>=shots[i].T)shots.splice(i,1);
    for(let i=lights.length;i--;){const l=lights[i];l.age+=dt;const u=l.age/l.life;l.i=l.p*Math.exp(-u*3.2);if(u>1.6)lights.splice(i,1)}
    for(let i=rockets.length;i--;){const r=rockets[i];r.t+=dt;const u=Math.min(1,r.t/r.T),e=1-Math.pow(1-u,2.1),x=r.x0+(r.tx-r.x0)*e+Math.sin(u*22+r.ph)*2.2*k,y=wl*.985+(r.ty-wl*.985)*e;if(r.t>dt)star(r.x,r.y,x,y,2.6,1.7,.8,.62*k,dt);r.x=x;r.y=y;for(let j=0;j<3;j++)add(x,y,R(-9,9),R(0,42),R(.25,.9),[1,.55,.2],R(.3,1.3),.4,1,40,11);if(u>=1){rockets.splice(i,1);burst(r.tx,r.ty,r.s,r.type,r.col)}}
    for(let j=n;j--;){const i=j*N;const age=D[i+6]+=dt,life=D[i+7],kind=D[i+15];
      if(age>=life){if(kind===10&&Math.random()<.85){const x=D[i],y=D[i+1];add(x,y,0,0,.045,C.white,R(3,8),R(.9,1.7),0,0);for(let q=0;q<9;q++){const a=R(0,TAU),v=R(20,150)*k;add(x,y,Math.cos(a)*v,Math.sin(a)*v,R(.05,.24),[1,.82,.52],R(.8,3),.38,5,40,11)}}
        if(kind===4&&Math.random()<.75){const x=D[i],y=D[i+1];for(let q=0;q<5;q++){const a=R(0,TAU),v=R(50,170)*k;add(x,y,Math.cos(a)*v,Math.sin(a)*v,R(.12,.34),C.white,5,.8,3,40,0)}}n--;if(j!==n)D.copyWithin(i,n*N,n*N+N);continue}
      const f=Math.exp(-D[i+13]*dt);D[i+4]*=f;D[i+5]=D[i+5]*f+D[i+14]*dt;const x0=D[i],y0=D[i+1];let x=x0+D[i+4]*dt,y=y0+D[i+5]*dt;
      if(kind===6&&y>wl*.965&&D[i+5]>0){y=wl*.965;D[i+5]*=-R(.12,.42);D[i+4]*=.55}
      if(kind!==6&&y>wl&&age>.2){D[i+7]=age;}
      D[i]=x;D[i+1]=y;const u=age/life;
      if(kind>=7){let b=D[i+11],r=D[i+8],g=D[i+9],bl=D[i+10];
        if(kind===11){b*=(1-u)*(.25+1.5*Math.random()*Math.random()+.35);g*=1-u*.6;bl*=1-u*.9;star(x0,y0,x,y,r*b,g*b,bl*b,D[i+12],dt);continue}
        // 点燃略有先后，末段变暗转红，最后零星闪几下
        b*=Math.min(1,Math.max(0,age-.03)*9)*(.22+.98*Math.min(1,age/(kind<9?.55:.4)));if(u>.55){const q=(u-.55)/.45;b*=1-q*q*.95;g*=1-q*.45;bl*=1-q*.6;if(kind===8)b*=Math.random()<.3?2.6:.12;else if(u>.8)b*=.35+Math.random()}
        if(kind===9||kind===10){const T=(n<6000?90:n<11000?42:14)*(kind===10?.35:1)*(1-u*.55)*dt;let m=T|0;if(Math.random()<T-m)m++;while(m--){const q=Math.random();add(x0+(x-x0)*q,y0+(y-y0)*q,D[i+4]*.07+R(-7,7),D[i+5]*.07+R(-6,8),kind===9?R(.6,2.4):R(.35,1.5),[1,.56,.18],.25+1.7*Math.pow(Math.random(),2.2),.4,1.3,24,11)}}
        star(x0,y0,x,y,r*b,g*b,bl*b,D[i+12],dt);if(u<.7){const h=b*.45*Math.exp(-age*.9);star(x0,y0,x,y,h,h*.92,h*.8,D[i+12]*.5,dt)}continue}
      let b=D[i+11]*(u>.5?1-(u-.5)*(u-.5)*4:1)*(life>.6&&kind!==6?Math.min(1,.12+age*4.2):1),r=D[i+8],g=D[i+9],bl=D[i+10];
      if(kind===1||kind===3||kind===6){g*=1-u*.62;bl*=1-u*.85}else{const q=Math.exp(-age*9)*.7;r+=(1.3-r)*q;g+=(1-g)*q;bl+=(.7-bl)*q}
      if(kind===2&&u>.45)b*=Math.random()<.35?2.3:.15;
      if(kind===3&&Math.random()<dt*(n>12000?10:26))add(x,y,R(-7,7),R(-4,10),R(.5,1.25),[1,.55,.17],R(.7,1.7),.62,1,20,Math.random()<.35?2:1);
      push(x0,y0,x,y,r*b,g*b,bl*b,D[i+12])}
    for(let i=embers.length;i--;){const e=embers[i];e.px=e.x;e.py=e.y;if(e.d>0){e.d-=dt;e.vy+=380*k*dt;const f=Math.exp(-.9*dt);e.vx*=f;e.vy*=f}else{e.vx+=(e.tx-e.x)*34*dt;e.vy+=(e.ty-e.y)*34*dt;const f=Math.exp(-7.6*dt);e.vx*=f;e.vy*=f;e.l-=dt}e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.l<0){if(Math.random()<.25)add(e.x,e.y,R(-20,20),R(-30,10),R(.6,1.8),C.gold,1.8,.7,.8,70,1);embers.splice(i,1);continue}const b=e.b*Math.min(1,e.l)*(.6+.5*Math.random())/(1+Math.hypot(e.x-e.px,e.y-e.py)/(3.2*k));push(e.px,e.py,e.x,e.y,b,b*.6,b*.2,.8*k)}
    for(let i=strings.length;i--;){const s=strings[i];s.t+=dt;const y=s.h*s.cut;if(s.t<0)for(let q=0;q<2;q++)add(s.x+R(-3,3),y,R(-70,70),R(-20,90),R(.15,.4),C.gold,3,.7,2,150,1);if(s.t>.075){s.t=R(0,.035);s.cut-=1/34;const X=s.x+R(-16,16)*k,Y=s.h*Math.max(0,s.cut);Sound.pop();light(X,Y,C.white,.55,26,.22);add(X,Y,0,0,.07,C.white,R(12,24),R(5,9),0,0);for(let q=0;q<26;q++){const a=R(0,TAU),v=R(80,620)*k;add(X,Y,Math.cos(a)*v,Math.sin(a)*v,R(.12,.5),[1,.75,.4],R(2,6),.8,3.2,200,1)}for(let q=0;q<13;q++)papers.push({x:X,y:Y,vx:R(-280,280)*k,vy:R(-260,120)*k,a:R(0,6),w:R(-12,12),s:R(1.3,2.8)*k,g:H*R(.955,1),c:Math.random()<.12?[.75,.42,.1]:[R(.34,.62),R(.015,.04),.02],age:0});if(s.cut<=0)strings.splice(i,1)}}
    if(typeof Drones!=='undefined')Drones.update(dt,W,H,wl,push,k);
    papN=0;if(papers.length>1300)papers.splice(0,papers.length-1300);for(let i=papers.length;i--;){const p=papers[i];p.age+=dt;let L=p.s*1.5;if(p.y<p.g){p.vy+=210*k*dt;const f=Math.exp(-1.5*dt);p.vx*=f;p.vy*=f;p.x+=(p.vx+Math.sin(p.a*.7)*26*k)*dt;p.y+=p.vy*dt;p.a+=p.w*dt;L*=Math.abs(Math.sin(p.a*1.3))*1.4+.2}else if((p.rest=(p.rest||0)+dt)>5){papers.splice(i,1);continue}const f=1-(p.rest||0)/5,o=papN++*8,c=Math.cos(p.a)*L,s=Math.sin(p.a)*L*.6;PAP.set([p.x-c,p.y-s,p.x+c,p.y+s,p.c[0],p.c[1],p.c[2],p.s*.5*f],o)}
    for(let i=lamps.length;i--;){const l=lamps[i];l.age+=dt;l.y-=dt*k*l.v*(l.mine?9+48*Math.exp(-l.age*.11):7);l.x+=(Math.sin(t*.4+l.p)*6+3)*dt*k;if(l.y<-120*k){if(l.mine)GFX.del(l.tex),lamps.splice(i,1);else l.y=wl*.62,l.x=W*R(.1,.9)}}
  }
  // 同样的光洒在更长的光迹上就更淡：飞得快时暗，慢下来才亮
  function star(a,b,c,d,r,g,bl,w,dt){if(starN>=26000)return;const e=ex*dt*60*2/(1+Math.hypot(c-a,d-b)/w*.42),o=starN++*8;STAR[o]=a;STAR[o+1]=b;STAR[o+2]=c;STAR[o+3]=d;STAR[o+4]=r*e;STAR[o+5]=g*e;STAR[o+6]=bl*e;STAR[o+7]=w}
  function push(a,b,c,d,r,g,bl,w){if(segN>=26000)return;const L=Math.hypot(c-a,d-b)/w,e=ex*(still+(1-still)*Math.min(1,L/3.2));r*=e;g*=e;bl*=e;const o=segN++*8;SEG[o]=a;SEG[o+1]=b;SEG[o+2]=c;SEG[o+3]=d;SEG[o+4]=r;SEG[o+5]=g;SEG[o+6]=bl;SEG[o+7]=w}
  const sprites=(t,mine)=>lamps.filter(l=>l.mine===mine).map(l=>{const z=l.s*k*(l.mine?Math.max(.42,Math.min(1,.35+l.y/wl*.72)):1),h=118*z;return{tex:l.tex,x:l.x,y:l.y,w:h*l.asp,h,rot:Math.sin(t*.7+l.p)*.045,mode:1,gain:1.9+.25*Math.sin(t*9+l.p*3)*Math.sin(t*5.3+l.p),alpha:l.mine?Math.min(1,l.age*1.5):.92}});
  const cs=()=>strings.map(s=>({img:'cracker',x:s.x,y:s.h/2,w:s.h*ART_META.cracker,h:s.h,mode:2,cut:s.cut,gain:1.7,alpha:Math.min(1,(s.t+.8)*4+(s.cut<1?1:0))}));
  return{film(k,m){m.top=m.r[m.n-1];film[k]=m},resize,update,burst,launch,iron,gather,cracker,wish,sprites,crackers:cs,light,later:(t,f)=>timers.push({t,f}),bang(v){flash=v},clearEmbers(){embers=[]},
    get out(){return{shots:shotOut(),seg:SEG,segN,star:STAR,starN,paper:PAP,paperN:papN,lights,flash,shake,smoke:Float32Array.from({length:32},(_,i)=>{const m=smoke[i>>2];return m?[m.x,m.y,m.r,m.p*Math.min(1,m.age*1.5)*Math.exp(-m.age*.33)*(m.age>7?(9-m.age)/2:1)][i&3]:0})}},get count(){return n},get k(){return k}};
})();
