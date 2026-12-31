// 无人机灯光秀：光点从城后升起，先拼金羊，再变“福”，最后散作流星
const Drones=(()=>{
  const N=1250,TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a);
  const GOLD=[1,.6,.18],WARM=[1,.86,.62],RED=[1,.1,.05],AMB=[1,.36,.06];
  let d=[],t=-1,goat=null,fu=null;
  // 羊的线稿由 Flow 生成，tools/build-art.mjs 取成点阵；余下的光点铺成身后的星河
  function goatPts(){const P=ART_META.ram.map(([x,y])=>({x,y,c:y<-.12&&x>.12?AMB:x+y*.6>.2?WARM:GOLD}));let i=0;while(P.length<N){const u=(i*.61803)%1,q=Math.pow(u,.8);P.push({x:-.62-.5*q+Math.sin(i*2.4)*.02,y:.36-.2*q+Math.sin(q*7+i)*.05*(.3+q)+(i%3-1)*.035,c:i%4?GOLD:RED});i++}return P.slice(0,N)}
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
      const S=Math.min(H*.36,W*.62),cx=W/2,cy=H*(W/H<.85?.27:.235),yaw1=Math.sin((t-5)*.6)*.32,yaw2=Math.sin((t-15)*.8)*.45,hop=Math.sin(t*1.5)*.02;
      for(const e of d){const a=ease((t-1-e.dl)/3.4),b=ease((t-12.4-e.d2)/2.7),f=Math.max(0,t-21.6-e.dl*.35);
        const gx=e.p.x*Math.cos(yaw1),gz=e.p.x*Math.sin(yaw1),gs=1/(1+gz*.32),qx=e.q.x*Math.cos(yaw2),qz=e.q.x*Math.sin(yaw2),qs=1/(1+qz*.32);
        const X1=cx+gx*gs*S,Y1=cy+(e.p.y*gs+hop)*S,X2=cx+qx*qs*S*.92,Y2=cy+e.q.y*qs*S*.92,X0=cx+e.s*W,Y0=wl*(.70+e.sy);
        let x=X0+(X1-X0)*a,y=Y0+(Y1-Y0)*a;x+=(X2-x)*b;y+=(Y2-y)*b;if(f>0){x+=e.fx*k*f*1.6;y+=e.fy*k*f+95*k*f*f}
        if(e.x===null){e.x=x;e.y=y}
        const fade=f>0?Math.max(0,1-f/2.4):Math.min(1,t/1.5),tw=.86+.14*Math.sin(t*6+e.ph),B=(W<760?8:5.5)*fade*tw,c=e.p.c,q=e.q.c;
        emit(e.x,e.y,x,y,(c[0]+(q[0]-c[0])*b)*B,(c[1]+(q[1]-c[1])*b)*B,(c[2]+(q[2]-c[2])*b)*B,(W<760?.8:1.02)*k);e.x=x;e.y=y}}
  };
})();
