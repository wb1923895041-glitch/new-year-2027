// 无人机灯光秀：光点从城后升起，先拼金羊，再变“福”，最后散作流星
const Drones=(()=>{
  const N=1150,TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a);
  const GOLD=[1,.6,.18],WARM=[1,.86,.62],RED=[1,.1,.05],AMB=[1,.36,.06];
  let d=[],t=-1,goat=null,fu=null;
  // 剪影按 100 单位绘制，y 向上为负
  function goatPts(){
    const P=[],put=(x,y,c)=>P.push({x,y,c}),line=(pts,c,s=1.55)=>{for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[e,f]=pts[i],L=Math.hypot(e-a,f-b),m=Math.max(1,Math.round(L/s));for(let k=0;k<m;k++)put(a+(e-a)*k/m,b+(f-b)*k/m,c)}};
    const curve=(x0,y0,x1,y1,x2,y2)=>{const o=[];for(let i=0;i<=12;i++){const u=i/12,v=1-u;o.push([v*v*x0+2*u*v*x1+u*u*x2,v*v*y0+2*u*v*y1+u*u*y2])}return o};
    const head=[...curve(21,-61,27,-84,40,-89),...curve(40,-89,50,-90,54,-82),[65,-71],...curve(65,-71,67,-63,59,-62),...curve(59,-62,50,-61,45,-64),...curve(45,-64,42,-52,33,-43)];
    const inHead=(x,y)=>x>22+(y+61)*-.18&&x<44&&y<-44&&y>-90;
    const cs=[];for(let i=0;i<12;i++){const a=i/12*TAU;cs.push([Math.cos(a)*28,-47+Math.sin(a)*15])}
    cs.forEach(([cx,cy],i)=>{for(let k=0;k<44;k++){const a=k/44*TAU,x=cx+Math.cos(a)*10.5,y=cy+Math.sin(a)*10.5;if(inHead(x,y)||cs.some(([u,v],j)=>j!==i&&Math.hypot(x-u,y-v)<10.3)||(x/31)**2+((y+47)/18)**2<1)continue;put(x,y,WARM)}
      if(cx<22){const o=[];for(let k=0;k<=20;k++){const u=k/20,a=i/12*TAU+u*1.5*TAU,r=6.2*(1-u*.86);o.push([cx*.93+Math.cos(a)*r,-47+(cy+47)*.93+Math.sin(a)*r])}line(o,GOLD,1.75)}});
    line(head,WARM);line([...curve(58,-61,59,-52,53,-46),...curve(53,-46,53,-54,51,-61)],WARM);
    const horn=[];for(let k=0;k<=46;k++){const u=k/46,a=.5-u*1.35*TAU,r=15*(1-u*.8);horn.push([36+Math.cos(a)*r,-89+Math.sin(a)*r])}line(horn,AMB,1.25);line(horn.map(([x,y])=>[36+(x-36)*.86,-89+(y+89)*.86]).slice(0,30),AMB,1.4);
    line([...curve(38,-75,28,-82,21,-74),...curve(21,-74,28,-70,38,-75)],WARM);
    for(let k=0;k<4;k++)put(52+Math.cos(k*1.57)*.8,-77+Math.sin(k*1.57)*.8,RED);
    line([...curve(-37,-60,-50,-66,-49,-55),...curve(-49,-55,-46,-49,-38,-52)],WARM);
    for(const[x,k]of[[-25,-3],[-12,2],[14,-2],[26,4]])line([[x-4.5,-31],[x-3+k,-2],[x+4+k,-2],[x+5,-31]],WARM,1.75);
    for(let p=0;p<5;p++){const a=p/5*TAU-1.57;for(let k=0;k<9;k++){const q=k/9*TAU;put(Math.cos(a)*5.4+Math.cos(q)*3.5,-47+Math.sin(a)*5.4+Math.sin(q)*3.5,RED)}}
    // 余下的光点铺成脚下的祥云
    let i=0;while(P.length<N){const u=(i*.618)%1,row=i%3;put(-62+u*128,6+row*4.2+Math.sin(u*17+row)*2.2,row?RED:GOLD);i++}
    return P.slice(0,N).map(p=>({x:p.x/100,y:(p.y+42)/100,c:p.c}))}
  function fuPts(){const n=300,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.font=n*.95+'px "Ma Shan Core","Ma Shan"';g.textAlign='center';g.textBaseline='middle';g.fillText('福',n/2,n/2);const im=g.getImageData(0,0,n,n).data;let best=[];
    for(let s=13;s>3;s-=.25){const o=[];for(let y=0,r=0;y<n;y+=s*.87,r++)for(let x=(r%2)*s/2;x<n;x+=s)if(im[((y|0)*n+(x|0))*4+3]>120)o.push({x:(x/n-.5)*.86,y:(y/n-.5)*.86,c:GOLD});if(o.length>N-260)break;best=o}
    const m=N-best.length;for(let i=0;i<m;i++){const a=i/m*TAU*2,r=i<m/2?.53:.565;best.push({x:Math.cos(a)*r,y:Math.sin(a)*r,c:RED})}return best}
  const order=a=>[...a].sort((p,q)=>p.x-q.x||p.y-q.y);
  const ease=u=>u<=0?0:u>=1?1:u*u*u*(u*(u*6-15)+10);
  return{
    get on(){return t>=0},get dim(){return t<0?0:Math.min(1,t/1.2,Math.max(0,(24.6-t)/1.4))},
    start(){if(t>=0)return;goat=goat||order(goatPts());fu=order(fuPts());t=0;d=goat.map((p,i)=>({p,q:fu[i],s:(i/N-.5)*.62,sy:R(0,.05),dl:Math.abs(p.x)*1.3+R(0,.5),d2:Math.abs(fu[i].x)*1.1+R(0,.35),x:null,ph:R(0,TAU),fx:R(-40,40),fy:R(-30,30)}))},
    stop(){t=-1},
    // emit(x0,y0,x1,y1,r,g,b,w)
    update(dt,W,H,wl,emit,k){if(t<0)return;t+=dt;if(t>25){t=-1;return}
      const S=Math.min(H*.315,W*.6),cx=W/2,cy=H*(W/H<.85?.27:.262),yaw1=Math.sin((t-5)*.75)*.5,yaw2=Math.sin((t-15)*.8)*.45,hop=Math.sin(t*2.2)*.012;
      for(const e of d){const a=ease((t-1-e.dl)/3.4),b=ease((t-12.4-e.d2)/2.7),f=Math.max(0,t-21.6-e.dl*.35);
        const gx=e.p.x*Math.cos(yaw1),gz=e.p.x*Math.sin(yaw1),gs=1/(1+gz*.32),qx=e.q.x*Math.cos(yaw2),qz=e.q.x*Math.sin(yaw2),qs=1/(1+qz*.32);
        const X1=cx+gx*gs*S,Y1=cy+(e.p.y*gs+hop)*S,X2=cx+qx*qs*S*.92,Y2=cy+e.q.y*qs*S*.92,X0=cx+e.s*W,Y0=wl*(.8+e.sy);
        let x=X0+(X1-X0)*a,y=Y0+(Y1-Y0)*a;x+=(X2-x)*b;y+=(Y2-y)*b;if(f>0){x+=e.fx*k*f*1.6;y+=e.fy*k*f+95*k*f*f}
        if(e.x===null){e.x=x;e.y=y}
        const fade=f>0?Math.max(0,1-f/2.4):Math.min(1,t/1.5),tw=.86+.14*Math.sin(t*6+e.ph),B=4.6*fade*tw/(1+Math.hypot(x-e.x,y-e.y)/(1.1*k)),c=e.p.c,q=e.q.c;
        emit(e.x,e.y,x,y,(c[0]+(q[0]-c[0])*b)*B,(c[1]+(q[1]-c[1])*b)*B,(c[2]+(q[2]-c[2])*b)*B,(W<760?.74:.86)*k);e.x=x;e.y=y}}
  };
})();
