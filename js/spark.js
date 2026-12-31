// 火花字：像用仙女棒在夜空里写出来。数字用手写笔画，汉字从毛笔字里抽出中轴线
const Spark=(()=>{
  const DIG={0:'M52 6C22 6 8 44 8 82C8 122 22 156 50 156C78 156 92 120 92 80C92 42 80 6 48 7',1:'M22 38C38 32 50 20 60 6L56 156',2:'M12 46C10 18 32 6 52 6C76 6 90 22 90 46C90 84 46 114 8 154C28 144 44 147 58 152C74 158 88 154 97 138',3:'M14 28C22 12 36 6 52 6C74 6 86 20 86 40C86 60 70 74 42 74C74 74 92 90 92 114C92 142 74 156 50 156C30 156 14 146 8 128',4:'M66 6C50 44 28 82 8 108L98 106M74 64L70 156',5:'M88 8L30 9L20 74C32 62 44 58 54 58C78 58 92 78 92 106C92 136 74 156 48 156C28 156 14 146 8 130',6:'M78 8C44 26 10 66 10 108C10 138 26 156 50 156C74 156 90 138 90 112C90 86 74 70 52 70C32 70 16 84 11 104',7:'M6 30C10 8 24 7 38 13C56 20 74 18 94 8C72 50 50 98 42 156',8:'M52 78C28 70 16 58 16 40C16 20 30 6 50 6C70 6 84 20 84 40C84 60 68 70 48 80C24 90 8 100 8 122C8 142 26 156 50 156C74 156 92 142 92 120C92 98 74 86 52 78',9:'M89 58C84 78 68 88 48 88C26 88 10 72 10 48C10 22 28 6 50 6C76 6 90 26 90 54C90 96 62 140 24 156'};
  const cache={},art={},SEG=new Float32Array(14000*8);let n=0;
  // 每段 [x0,y0,x1,y1,粗细,书写次序]，以字高为 1，左上角为原点
  function digits(str){const o=[];let X=0;[...str].forEach((c,i)=>{for(const sub of DIG[c].split(/(?=M)/)){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',sub);const L=p.getTotalLength(),m=Math.ceil(L/3.2);let a=p.getPointAtLength(0);for(let k=1;k<=m;k++){const b=p.getPointAtLength(L*k/m);o.push([X+a.x/160,a.y/160,X+b.x/160,b.y/160,1,(i+k/m)/str.length]);a=b}}X+=.625+.2});return{s:o,w:X-.2}}
  function brush(str){const N=150,o=[];[...str].forEach((ch,gi)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.font=N*.92+'px "Ma Shan Core"';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,N/2,N/2);const im=g.getImageData(0,0,N,N).data,A=new Uint8Array(N*N);for(let i=0;i<N*N;i++)A[i]=im[i*4+3]>110?1:0;const src=A.slice();
      // Zhang–Suen 细化
      for(let go=1;go;){go=0;for(const st of[0,1]){const del=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!A[i])continue;const p=[A[i-N],A[i-N+1],A[i+1],A[i+N+1],A[i+N],A[i+N-1],A[i-1],A[i-N-1]];let b=0,t=0;for(let k=0;k<8;k++){b+=p[k];if(!p[k]&&p[(k+1)%8])t++}if(b<2||b>6||t!==1)continue;if(st?(p[0]&p[2]&p[6])|(p[0]&p[4]&p[6]):(p[0]&p[2]&p[4])|(p[2]&p[4]&p[6]))continue;del.push(i)}for(const i of del)A[i]=0;go|=del.length}}
      const P=new Map();for(let i=0;i<N*N;i++)if(A[i]){const x=i%N,y=i/N|0;let r=1;out:for(;r<12;r++)for(let k=0;k<16;k++){const a=k*.3927,X=Math.round(x+Math.cos(a)*r),Y=Math.round(y+Math.sin(a)*r);if(!src[Y*N+X])break out}P.set(i,{x,y,r})}
      const nb=i=>[1,-1,N,-N,N+1,N-1,-N+1,-N-1].map(d=>P.get(i+d)).filter(Boolean);
      for(let q=0;q<3;q++){const u=[];for(const[i,p]of P){const m=nb(i);if(m.length<2)continue;let x=p.x*2,y=p.y*2,r=p.r*2;for(const v of m){x+=v.x;y+=v.y;r+=v.r}const k=m.length+2;u.push([p,x/k,y/k,r/k])}for(const[p,x,y,r]of u){p.x=x;p.y=y;p.r=r}}
      for(const[i,p]of P)for(const d of[1,N,N+1,N-1]){const v=P.get(i+d);if(!v||(d===N+1&&(P.has(i+1)||P.has(i+N)))||(d===N-1&&(P.has(i-1)||P.has(i+N))))continue;o.push([gi*1.02+p.x/N,p.y/N,gi*1.02+v.x/N,v.y/N,.55+Math.min(1.3,p.r/5),(gi+Math.min(.999,(p.x+p.y*.8)/N/1.8))/str.length])}});
    return{s:o,w:str.length*1.02-.02}}
  const get=str=>cache[str]||(cache[str]=/^\d+$/.test(str)?digits(str):brush(str));
  const put=(a,b,c,d,r,g,bl,w)=>{if(n>=14000)return;const o=n++*8;SEG[o]=a;SEG[o+1]=b;SEG[o+2]=c;SEG[o+3]=d;SEG[o+4]=r;SEG[o+5]=g;SEG[o+6]=bl;SEG[o+7]=w};
  const FADE=3.4;
  return{get,begin(){n=0},get seg(){return SEG},get n(){return n},FADE,
    // 以 (cx,cy) 为中心写字；prog 为书写进度，heat 越高越亮越炸
    write(str,cx,cy,h,prog,alpha,dt,t,o={}){const G=get(str),x0=cx-G.w*h/2,y0=cy-h/2,S=G.s,k=h/160,e=1-Math.exp(-dt*FADE),heat=o.heat||0,lw=(o.lw||1)*Math.max(.62,Math.min(2.1,k*1.25));if(prog<=0||alpha<=0)return null;let head=null;
      for(let i=0;i<S.length;i++){const s=S[i];if(s[5]>prog)continue;const near=prog<1?Math.exp(-(prog-s[5])*(o.cool||26)):0,fl=.72+.5*Math.sin(t*7+i*.37)*Math.sin(t*3.1-i*.11)+(Math.random()-.5)*.5,B=(1.9+heat*3+near*6)*(o.b||1)*fl*e*alpha,ax=x0+s[0]*h,ay=y0+s[1]*h,bx=x0+s[2]*h,by=y0+s[3]*h;
        put(ax,ay,bx,by,B*1.05,B*(.66+near*.2),B*(.27+near*.4),lw*s[4]);put(ax,ay,bx,by,B*.2,B*.075,B*.014,lw*s[4]*3.2);if(!head||s[5]>head[2])head=[bx,by,s[5]]}
      // 从笔画上炸出的细火星
      const len=S.length*h*.021*(o.sp||1),m=len*dt*(3.2+heat*8);let c=m|0;if(Math.random()<m-c)c++;
      for(let i=0;i<c;i++){const s=S[Math.random()*S.length|0];if(s[5]>prog)continue;const a=Math.random()*6.283,L=(4+Math.pow(Math.random(),2.2)*30)*Math.max(.6,k)*(1+heat*.6)*(o.sl||1),x=x0+s[0]*h,y=y0+s[1]*h,B=(.5+Math.random()*1.6)*alpha,X=x+Math.cos(a)*L,Y=y+Math.sin(a)*L+L*.12,w=.42*Math.max(.8,lw*.7);put(x+Math.cos(a)*L*.12,y+Math.sin(a)*L*.12,X,Y,B*1.1,B*.55,B*.17,w);if(Math.random()<.3)for(let j=0;j<4;j++){const q=a+(Math.random()-.5)*2.6,l=L*.3;put(X,Y,X+Math.cos(q)*l,Y+Math.sin(q)*l,B*1.2,B*.8,B*.35,w*.85)}}
      return prog<1?head:null},
    // 静态版本，供贺卡绘制：同粗细的笔画合成一条路径，画好后缓存
    paint(x,str,cx,cy,h,lw,sp=1){const G=get(str),pad=h*.25,key=str+h;let c=art[key];if(!c){c=art[key]=document.createElement('canvas');c.width=Math.ceil(G.w*h+pad*2);c.height=Math.ceil(h+pad*2);const g=c.getContext('2d'),B={};g.lineCap='round';g.globalCompositeOperation='lighter';for(const s of G.s){const k=Math.round(s[4]*4)/4;(B[k]=B[k]||[]).push(s)}
      for(const[w,col,bl]of[[2.6,'rgba(255,130,40,.28)',lw*4],[1,'rgba(255,224,155,.95)',lw*1.6]]){g.strokeStyle=col;g.shadowColor='rgba(255,140,50,.75)';g.shadowBlur=bl;for(const k in B){g.lineWidth=lw*w*k;g.beginPath();for(const s of B[k]){g.moveTo(pad+s[0]*h,pad+s[1]*h);g.lineTo(pad+s[2]*h,pad+s[3]*h)}g.stroke()}}
      g.shadowBlur=0;g.lineWidth=Math.max(.8,lw*.3);for(let i=0;i<G.w*320*sp;i++){const s=G.s[Math.random()*G.s.length|0],q=Math.random()*6.283,L=(.02+Math.pow(Math.random(),2.5)*.17)*h*Math.min(1,sp*1.4),X=pad+s[0]*h,Y=pad+s[1]*h;g.strokeStyle=`rgba(255,${150+Math.random()*70|0},80,${.25+Math.random()*.5})`;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(q)*L,Y+Math.sin(q)*L);g.stroke()}}
      x.drawImage(c,cx-c.width/2,cy-c.height/2)}

  };
})();
