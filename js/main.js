(async()=>{
  const $=s=>document.querySelector(s),cv=$('#stage'),body=document.body,A=ART,M=ART_META;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ?t=2026-12-31T23:59:45 可指定起始时间，方便彩排
  const q=new URLSearchParams(location.search).get('t'),shift=q&&!isNaN(new Date(q))?new Date(q)-Date.now():0,now=()=>Date.now()+shift;
  const NY=+new Date(2027,0,1),CNY=+new Date(2027,1,6),DAY=864e5,R=(a,b)=>a+Math.random()*(b-a);
  const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
  const I={};await Promise.all(Object.keys(A).map(async k=>I[k]=await load(A[k])));
  // 毛笔字体较大，后台加载，不挡画面；只有孔明灯上的字要等它
  await document.fonts.load('40px "Ma Shan Core"','福').catch(()=>{});
  const font=s=>Promise.race([document.fonts.load('40px "Ma Shan"','福').catch(()=>{}),new Promise(r=>setTimeout(r,s*1000))]);
  try{GFX.init(cv,{city:I.city,mask:I.mask,y2027:I.y2027,greet:I.greet,digits:I.digits})}
  catch(e){console.error(e);const d=document.createElement('p');d.id='fail';d.textContent='当前浏览器没有开启硬件加速，画面无法显示。请用新版 Chrome 或 Edge 打开，并在设置里开启“图形加速”。';body.append(d);return}

  let late=false,film=false,lit=0,tl=0,arriveT=0,sho=0,nextShow=0,W,H,wl,port,view=[1,1,0,0],L={},qual=0,cap=2.4e6,phase='count',finalAt=0,lastN=0,num=0,numT=9,preview=false,partyAt=0,t0=0,m=0,mt=0,slow=0;
  function size(){W=innerWidth;H=innerHeight;port=W/H<.85;wl=port?.78:.8;const ih=port?H*.8:Math.max(H,W*9/16),iw=ih*16/9;view=[W/iw,H/ih,0,0];
    qual=Math.min(devicePixelRatio||1,Math.sqrt(cap/(W*H)));GFX.resize(W,H,qual);FX.resize(W,H,H*wl);
    const yh=Math.min(H*.25,W*.86/M.y2027),gh=Math.min(H*.088,W*.6/M.greet);
    const top=port?H*.13:H*.045;L.y={img:'y2027',x:W/2,y:top+yh/2,w:yh*M.y2027,h:yh,gain:1.9};L.g={img:'greet',x:W/2,y:top+yh+gh*.5+H*.02,w:gh*M.greet,h:gh,gain:1.7,seed:4};
    const dh=Math.min(H*.17,W*.142),ad=dh*.79,gap=dh*.6;L.d={h:dh,ad,gap,x0:W/2-(ad*6+gap*3)/2,y:port?H*.25:H*.225};
    $('#label').style.top=L.d.y-dh*.5-Math.max(46,H*.085)+'px';document.querySelectorAll('#units span').forEach((s,i)=>{s.style.left=L.d.x0+(i+1)*ad*2+i*gap+gap*.5-(port?1:0)+'px';s.style.top=L.d.y+dh*.5-(port?17:H*.028)+'px'})}
  size();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,120)});
  const set=p=>{phase=p;body.dataset.phase=p;texts()};

  // 2027 的火星落点
  const PTS=(()=>{const c=document.createElement('canvas');c.width=420;c.height=420/M.y2027|0;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(I.y2027,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data,a=[];for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4]>70)a.push([x/c.width-.5,y/c.height-.5]);for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3400)})();

  let giftText=()=>'';
  function texts(){const s=$('#sub'),gt=giftText();if(gt&&phase!=='final'){s.textContent=gt;if(phase==='count')$('#label').textContent='距离 2027 年还有';return}if(phase==='count'){s.textContent='点夜空放烟花，按住更大';const d=(NY-now())/DAY|0;$('#label').textContent=d>0?`距离 2027 年还有 ${d} 天`:'距离 2027 年还有'}
    else if(phase==='party'){const d=Math.ceil((CNY-now())/DAY),n='初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五'.split(' ');s.textContent=d>1?`再过 ${d} 天，就是羊年春节`:d===1?'今天除夕，明天就是羊年初一':d>-15?`丁未羊年 正月${n[-d]}`:'丁未羊年，万事顺遂'}else s.textContent=''}
  function countdown(at,p){Drones.stop();lit=9;finalAt=at;preview=p;lastN=0;num=0;FX.clearEmbers();set('final')}
  const SHELL=(x,y,s,ty,c)=>FX.launch(W*x,H*y,s,ty,c);
  const bloom=()=>{t0=0;FX.gather(PTS.slice(0,W<760?1700:3400).map(([a,b])=>[L.y.x+a*L.y.w,L.y.y+b*L.y.h]));const y=H*wl*.95;for(const x of port?[.12,.88]:[.17,.83])FX.iron(W*x,y,2,x>.5);nextShow=30};
  // 零点之后打开页面：点灯、铁花凝字，再放一小段
  function arrive(){
    set('party');partyAt=now();t0=-4.4;nextShow=1e9;$('#bJump').textContent='重放跨年';
    FX.later(4.4,()=>{bloom();if(calm)return;const y=H*wl*.95;for(let i=1;i<6;i++)FX.later(i*1.8,()=>{for(const x of port?[.12,.88]:[.22,.78])FX.iron(W*x,y,1,x>.5)});
      for(let i=0;i<9;i++)FX.later(2+i*.95,()=>{const x=R(.06,.28);SHELL(x,R(.14,.4),R(.8,1.2));if(i%2)SHELL(1-x,R(.14,.4),R(.8,1.2))});
      for(let i=0;i<7;i++)FX.later(12+i*.14,()=>SHELL(.07+i*.143,R(.13,.24),1.35,'willow'))});
  }
  function party(){
    set('party');partyAt=now();t0=0;num=0;Drones.stop();$('#bJump').textContent='再放一次';$('#sr').textContent='2027，新年快乐';
    FX.bang(calm?.15:.9);Sound.gong(1);Sound.party(30);
    bloom();nextShow=36;const y=H*wl*.95;
    for(let i=1;i<12;i++)FX.later(i*1.5,()=>{for(const x of port?[.12,.88]:[i%2?.17:.27,i%2?.83:.73])FX.iron(W*x,y,1.15,x>.5)});
    if(calm)return;
    // 编排：两翼对称开场 → 牡丹齐放 → 千轮 → 金柳压轴
    [[.1,.2,1.25,'chrys'],[.9,.2,1.25,'chrys'],[.24,.34,1,'peony','red'],[.76,.34,1,'peony','red']].forEach((a,i)=>FX.later(1.7+(i>>1)*.7,()=>SHELL(...a)));
    for(let i=0;i<16;i++)FX.later(4+i*.62,()=>{const x=R(.05,.3);SHELL(x,R(.14,.42),R(.75,1.2));SHELL(1-x,R(.14,.42),R(.75,1.2))});
    FX.later(6.5,()=>late&&FX.cracker());
    for(let i=0;i<5;i++)FX.later(14.5+i*.55,()=>SHELL(.1+i*.2,R(.16,.3),1.15,'multi'));
    for(let i=0;i<7;i++)FX.later(18.5+i*.28,()=>SHELL(.08+i*.14,.2+Math.abs(i-3)*.045,1.3,'ring',['red','gold','red','gold','red','gold','red'][i]));
    for(let i=0;i<9;i++)FX.later(22.5+i*.12,()=>SHELL(.04+i*.115,R(.12,.24),1.5,'willow'));
  }
  // 孔明灯贴图：把心愿写在纸面上
  function lampTex(text){const c=document.createElement('canvas');c.height=512;c.width=512*M.lamp|0;const g=c.getContext('2d'),w=c.width;g.drawImage(I.lamp,0,0,w,512);const s=[...text];if(s.length){const col=s.length>5?2:1,per=Math.ceil(s.length/col),f=Math.min(320/per,w*(col>1?.27:.36));g.globalCompositeOperation='multiply';g.fillStyle='#4a1206';g.font=f+'px "Ma Shan Core","Ma Shan"';g.textAlign='center';g.textBaseline='middle';s.forEach((x,i)=>g.fillText(x,w*(col>1?(i<per?.64:.36):.5),225+((i%per)-(per-1)/2)*f*1.02))}return GFX.tex(c)}
  [['平安',.13,.3,.5],['喜乐',.88,.2,.42],['顺遂',.27,.47,.34],['团圆',.74,.43,.38],['',.06,.5,.26],['',.95,.46,.24]].forEach(([w,x,y,s])=>FX.wish(lampTex(w),M.lamp,{x:W*x,y:H*y,s,amb:1}));

  if(now()>=NY)arrive();else set('count');
  function digit(out,d,x,y,h,o={}){out.push({img:'digits',x,y,w:h*360/440,h,uv:[d*.1+.002,0,.096,1],gain:1.8,...o})}
  let clk='',old='',ct=1;
  function sprites(t,dt){const o=FX.sprites(t,false);
    const D=1-sho;if(phase==='count'){const V=D*Math.min(1,Math.max(0,(tl-3.4)/1.2));const s=Math.max(0,Math.ceil((NY-now())/1000)),p=n=>String(n).padStart(2,'0'),c=p((s/3600|0)%24)+p((s/60|0)%60)+p(s%60);if(c!==clk){old=clk||c;clk=c;ct=0}ct=Math.min(1,ct+dt/.45);
      for(let i=0;i<6;i++){const x=L.d.x0+L.d.ad*(i+.5)+(i>>1)*L.d.gap,same=old[i]===c[i];if(!same&&ct<1)digit(o,+old[i],x,L.d.y,L.d.h,{alpha:V*(1-ct)*(1-ct),seed:i});digit(o,+c[i],x,L.d.y,L.d.h,{alpha:V*(same?1:ct),seed:i,gain:same?1.8:1.8+(1-ct)*3})}}
    else if(phase==='final'&&num){numT+=dt;const u=Math.min(1,numT/.28),e=1-Math.pow(1-u,3),h=Math.min(H*.34,W*.5)*(1.9-.9*e+numT*.05),a=Math.min(1,u*1.6)*(numT>.68?Math.max(0,1-(numT-.68)/.3):1),y=H*(port?.25:.23),g={alpha:a,gain:2+(1-e)*6,seed:num};if(num===10){digit(o,1,W/2-h*.36,y,h,g);digit(o,0,W/2+h*.36,y,h,g)}else digit(o,num,W/2,y,h,g)}
    else if(phase==='party'){const a=Math.min(1,Math.max(0,(t0-1.7)/1.5)),b=Math.min(1,Math.max(0,(t0-3.4)/1.5));if(a>0)o.push({...L.y,reveal:sho>0?Math.min(a,D):a});if(b>0)o.push({...L.g,reveal:sho>0?Math.min(b,D):b})}
    o.push(...FX.sprites(t,true),...FX.crackers());return o}

  let sec=0,idle=1.2,ironT=2,last=performance.now(),hold=null;
  function tick(){if(phase==='count'){texts();if(NY-now()<=10300)countdown(NY,false)}else if(phase==='party'){texts();if(preview&&NY>now()){if(NY-now()<=10300)countdown(NY,false);else if(now()-partyAt>45e3){preview=false;$('#bJump').textContent='立即跨年';set('count')}}}}
  function frame(ts){requestAnimationFrame(frame);const D2=1-sho;const raw=(ts-last)/1000;last=ts;const dt=Math.min(.04,raw),t=ts/1000;
    if(raw<.2){slow=slow*.98+raw*.02;if(slow>.026&&cap>7e5){cap*=.62;slow=.012;size()}}
    if((sec+=raw)>.2){sec=0;tick()}
    if(phase==='final'){const left=(finalAt-now())/1000,n=Math.ceil(left);if(left<=0)party();else if(n!==lastN&&n<=10){lastN=num=n;numT=0;Sound.drum(1);if(n<=3)Sound.drum(.7,.5);if(!calm)FX.bang(.05)}}
    if(phase==='party'){t0+=Math.min(raw,.2);if(!calm&&!document.hidden&&t0>nextShow&&!Drones.on&&!document.querySelector('dialog[open]')){Drones.start();nextShow=t0+100}}
    tl+=Math.min(raw,.1);lit=calm?9:lit>=2?9:Math.max(0,(tl-.7)/2.9)*1.25;if(tl>3.2)body.classList.add('lit');sho=Drones.dim;body.classList.toggle('dim',sho>.05);
    if(phase!=='final'&&!calm&&tl>5&&!Drones.on&&(phase!=='party'||t0>16)){ironT-=dt;if(ironT<0){ironT=R(3.5,6);FX.iron(W*(Math.random()<.5?R(.12,.3):R(.7,.88)),H*wl*.95,R(.6,1))}idle-=dt;if(idle<0){idle=R(1.5,3.4);const e=phase==='count'&&!port?.2:.3;SHELL(Math.random()<.5?R(.05,e):R(1-e,.95),R(.14,.42),R(.6,1))}}
    if(hold){const p=Math.min(1,(ts-hold.t)/1100);FX.light(hold.x,hold.y,[1,.7,.35],.12+p*.4,30,.05)}
    FX.update(dt,t);m+=((calm?0:mt)-m)*Math.min(1,dt*2.2);view[2]=m*.006;
    const o=FX.out,z0=calm?0:Math.pow(Math.max(0,1-tl/6.2),3),sk=calm?0:o.shake*.0032,cam=[Math.sin(t*61)*sk-m*.004,Math.cos(t*53)*sk,1+z0*.62+(calm||phase==='count'?0:.012-.012*Math.cos(t*.16))].concat(0);
    GFX.frame({...o,cam,lit,dt:Math.max(dt,.001),t,sprites:sprites(t,dt),view,wl,txt:phase==='party'?[D2,port?.23:.21,(L.y.w*.6)/W,port?.17:.25]:[D2,L.d.y/H,(L.d.ad*6+L.d.gap*2)*.6/W,L.d.h*1.1/H]});
  }
  requestAnimationFrame(frame);body.classList.add('ready');

  addEventListener('pointermove',e=>{mt=(e.clientX/innerWidth-.5)*2;if(hold){hold.x=e.clientX;hold.y=e.clientY}});
  cv.addEventListener('pointerdown',e=>{hold={x:e.clientX,y:e.clientY,t:performance.now()}});
  addEventListener('pointerup',()=>{if(!hold)return;const p=Math.min(1,(performance.now()-hold.t)/1100);FX.launch(hold.x,Math.min(hold.y,H*.55),.8+p*1.1);hold=null});addEventListener('pointercancel',()=>hold=null);
  addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===body){e.preventDefault();SHELL(R(.08,.92),R(.12,.42),R(.8,1.4))}});
  // 声音：首次点按自动打开，按钮随时静音
  const bs=$('#bSound');let touched=false;const sound=v=>{touched=true;Sound.set(v);bs.setAttribute('aria-pressed',v);bs.textContent=v?'静音':'开声音'};
  addEventListener('pointerdown',e=>{if(!touched&&e.target!==bs)sound(true)},true);bs.onclick=()=>sound(!Sound.on);
  $('#bDrone').onclick=()=>{if(phase!=='final'&&!Drones.on){Drones.start();nextShow=t0+100}};
  $('#bCracker').onclick=()=>late&&FX.cracker();
  $('#bJump').onclick=()=>{if(phase==='final')return;const real=NY-now();if(real>0&&real<10300)return;countdown(now()+5000,true)};
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

  const dl=$('#dLantern'),wi=$('#wish');
  $('#ideas').append(...['阖家平安','学业有成','万事胜意','早日上岸','所念皆所愿'].map(w=>{const b=document.createElement('button');b.type='button';b.textContent=w;b.onclick=()=>{wi.value=w;wi.focus()};return b}));
  $('#bLantern').onclick=()=>{wi.value='';dl.showModal()};
  dl.querySelector('form').onsubmit=async()=>{await font(3);FX.wish(lampTex(wi.value.trim()||'新年快乐'),M.lamp,{x:W*(Math.random()<.5?R(.24,.34):R(.66,.76)),s:1.35});Sound.chime()};

  const LUCK=[['福气满门','愿你推开的每扇门后，\n都有灯火和笑脸。'],['前程似锦','愿你走过的路都算数，\n想去的地方都到达。'],['学业有成','愿你下笔有神，\n考的都会，蒙的都对。'],['财源广进','愿你钱包鼓起来，\n烦恼瘦下去。'],['平安喜乐','愿你三餐有味，四季有歌，\n所爱皆安。'],['心想事成','愿你惦记的人也惦记你，\n盼望的事正在路上。'],['喜事连连','愿你这一年喜事太多，\n根本来不及发朋友圈。'],['万象更新','愿旧年的遗憾到此为止，\n新年的惊喜由此开场。']];
  const dp=$('#dPacket'),card=$('#card');let li=-1;
  const inTo=$('#to'),inFrom=$('#from'),clean=s=>(s||'').replace(/\s+/g,' ').trim().slice(0,8);
  // 祝福链接的内容放在 # 之后，不会发送给服务器
  const hp=new URLSearchParams(location.hash.slice(1)),gift=hp.has('w')?{to:clean(hp.get('to')),from:clean(hp.get('from')),w:Math.abs(parseInt(hp.get('w'))||0)%LUCK.length}:null;let fromGift=false;
  function deal(n){let i=n;if(i===undefined)do i=Math.random()*LUCK.length|0;while(i===li);li=i;fromGift=n!==undefined;draw(LUCK[i]);dp.classList.remove('open')}
  const redraw=()=>{fromGift=false;draw(LUCK[li])};inTo.oninput=inFrom.oninput=redraw;
  function draw([a,b]){const x=card.getContext('2d'),w=1080,h=1440,c=I.city,sc=1060/c.height,dw=c.width*sc,ox=(w-dw)/2,oy=h-1060;x.globalCompositeOperation='source-over';x.drawImage(c,0,0,c.width,3,ox,0,dw,oy+2);x.drawImage(c,ox,oy,dw,1060);
    x.globalCompositeOperation='lighter';x.lineCap='round';
    for(const[X,Y,r,col,n]of[[150,470,235,'255,150,60',150],[935,440,260,'255,70,45',170],[900,130,170,'255,190,95',110],[170,120,150,'255,80,60',100]]){const g=x.createRadialGradient(X,Y,0,X,Y,r*1.3);g.addColorStop(0,`rgba(${col},.32)`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(X-r*1.3,Y-r*1.3,r*2.6,r*2.6);for(let i=0;i<n;i++){const z=R(-1,1),q=R(0,6.283),s=Math.sqrt(1-z*z)*r,ex=X+Math.cos(q)*s,ey=Y+Math.sin(q)*s+r*.08,mx=X+Math.cos(q)*s*.35,my=Y+Math.sin(q)*s*.35;const l=x.createLinearGradient(mx,my,ex,ey);l.addColorStop(0,`rgba(${col},0)`);l.addColorStop(1,`rgba(${col},.85)`);x.strokeStyle=l;x.lineWidth=1.8;x.beginPath();x.moveTo(mx,my);x.quadraticCurveTo((mx+ex)/2,(my+ey)/2-r*.03,ex,ey);x.stroke();x.fillStyle='rgba(255,240,210,.9)';x.beginPath();x.arc(ex,ey,2.1,0,7);x.fill()}}
    x.globalCompositeOperation='source-over';const sh=x.createRadialGradient(540,330,60,540,330,470);sh.addColorStop(0,'rgba(5,9,15,.72)');sh.addColorStop(1,'rgba(5,9,15,0)');x.fillStyle=sh;x.fillRect(0,0,w,820);
    x.globalCompositeOperation='screen';const W1=760,W2=430;x.drawImage(I.y2027,540-W1/2,96,W1,W1/M.y2027);x.drawImage(I.greet,540-W2/2,392,W2,W2/M.greet);x.globalCompositeOperation='source-over';
    x.textAlign='center';x.textBaseline='middle';x.shadowColor='#000';x.shadowBlur=18;x.fillStyle='#ecc47c';x.font='600 46px "Noto Serif SC","STZhongsong","SimSun",serif';const to=fromGift?gift.to:clean(inTo.value),fr=fromGift?gift.from:clean(inFrom.value);x.fillText([...a].join(' '),540,to||fr?566:590);x.fillStyle='#f6ead2';x.font='400 33px "Noto Serif SC","STZhongsong","SimSun",serif';if(to||fr){x.font='400 30px "Noto Serif SC","STZhongsong","SimSun",serif';const ls=b.split('\n');if(to)ls.unshift(to+'：');ls.forEach((s,i)=>x.fillText(s,540,(to?612:626)+i*41));if(fr){x.fillStyle='#ecc47c';x.fillText('—— '+fr,540,(to?612:626)+ls.length*41+2)}}else b.split('\n').forEach((s,i)=>x.fillText(s,540,654+i*52));x.shadowBlur=0;card.setAttribute('aria-label',a+'，'+b)}
  $('#bPacket').onclick=()=>{deal(gift&&!gift.opened?gift.w:undefined);if(gift){gift.opened=true;$('#bPacket').textContent='开红包';$('#bPacket').classList.remove('gift');texts()}dp.showModal()};
  if(gift){$('#bPacket').textContent='拆红包';$('#bPacket').classList.add('gift');giftText=()=>gift.opened?'':(gift.to?gift.to+'，':'')+(gift.from?gift.from+'给你送来一个新年红包':'你收到一个新年红包');texts()}
  $('#link').onclick=async()=>{const to=clean(inTo.value),fr=clean(inFrom.value),base=location.protocol==='file:'?'https://wb1923895041-glitch.github.io/new-year-2027/':location.origin+location.pathname,h=new URLSearchParams({w:li});if(to)h.set('to',to);if(fr)h.set('from',fr);const u=base+'#'+h;let ok=true;try{await navigator.clipboard.writeText(u)}catch{const a=document.createElement('textarea');a.value=u;dp.append(a);a.select();ok=document.execCommand('copy');a.remove()}const b=$('#link');b.dataset.url=u;b.textContent=ok?'已复制，去发给朋友':'复制失败，请再点一次';setTimeout(()=>b.textContent='复制祝福链接',2600)};$('#again').onclick=()=>{deal();$('#envelope').focus({focusVisible:false})};
  $('#envelope').onclick=()=>{dp.classList.add('open');Sound.chime();$('#link').focus({preventScroll:true,focusVisible:false})};
  $('#save').onclick=()=>card.toBlob(o=>{const a=document.createElement('a');a.href=URL.createObjectURL(o);a.download=`2027新年贺卡-${LUCK[li][0]}.jpg`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.94);
  // 首屏之后再取鞭炮和红包的图
  const sc=document.createElement('script');sc.src='js/art-late.js';sc.onload=async()=>{GFX.put('cracker',await load(ART_LATE.cracker));$('#envelope').style.backgroundImage=`url(${ART_LATE.envelope})`;late=true;
    // 实拍烟花最后加载；手机用半尺寸图集省显存
    const fs=document.createElement('script');fs.src='js/film.js?v=film1';fs.onload=async()=>{for(const k in FILM){const z=Math.min(W*H<5e5?2048:4096,GFX.maxTex),n=32,q=z/n,s=atob(FILM[k].src.split(',')[1]),u=new Uint8Array(s.length),b=await createImageBitmap((()=>{for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:'image/webp'})})(),{resizeWidth:z,resizeHeight:z,resizeQuality:'high'});GFX.sheet(k,z);
      // 分条送进显卡，每帧一条，开场动画不掉帧
      for(let i=0;i<n;i++){const c=await createImageBitmap(b,0,i*q,z,q);await new Promise(requestAnimationFrame);GFX.strip(k,i*q,c);c.close()}b.close();FX.film(k,FILM[k]);FILM[k].src=''}film=true};document.body.append(fs)};document.body.append(sc);
  window.__ny={FX,get late(){return late},get film(){return film},get phase(){return phase},get dq(){return qual.toFixed(2)}};
})();
