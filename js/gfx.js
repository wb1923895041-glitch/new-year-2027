// WebGL2 HDR 渲染：实景底图 + 长曝光烟花 + 辉光 + 水面倒影 + 飘雪
const GFX=(()=>{
  let cv,gl,W,H,w,h,q=1,P={},T={},F={},vao,seg,segBuf,SEGMAX=26000;
  const V=`#version 300 es
  out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;
  // 约定：所有着色器内 v 以左上角为原点；FBO 采样用 fb()
  const HEAD=`#version 300 es
  precision highp float;in vec2 v;out vec4 o;
  vec2 fb(vec2 p){return vec2(p.x,1.-p.y);}
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}
  `;
  const SEGV=`#version 300 es
  layout(location=0) in vec4 ab;layout(location=1) in vec4 cw;uniform vec2 res;out vec2 l;out vec3 c;out float len;
  void main(){vec2 a=ab.xy,b=ab.zw,d=b-a;float L=length(d);vec2 t=L>.001?d/L:vec2(1,0),n=vec2(-t.y,t.x);float r=cw.w*2.2;
  float s=float(gl_VertexID&1)*2.-1.,e=float(gl_VertexID>>1);vec2 p=mix(a-t*r,b+t*r,e)+n*s*r;l=vec2(mix(-r,L+r,e),s*r)/cw.w;len=L/cw.w;c=cw.rgb;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
  const SEGF=`#version 300 es
  precision highp float;in vec2 l;in vec3 c;in float len;uniform float solid;out vec4 o;void main(){float x=l.x-clamp(l.x,0.,len);float d=x*x+l.y*l.y;if(solid>.5){float a=smoothstep(1.3,.8,d);o=vec4(c*a,a);}else o=vec4(c*exp(-d*1.6),0);}`;
  const FADE=HEAD+`uniform sampler2D t;uniform vec3 k;void main(){o=vec4(max(texture(t,fb(v)).rgb*k-.0004,0.),1);}`;
  const SPRV=`#version 300 es
  uniform vec4 r,uvr;uniform vec2 res;uniform float rot;out vec2 v,q;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);q=c;v=uvr.xy+c*uvr.zw;vec2 p=(c-.5)*r.zw;float s=sin(rot),k=cos(rot);p=mat2(k,s,-s,k)*p+r.xy;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
  const SPRF=HEAD.replace('in vec2 v;','in vec2 v,q;')+`uniform sampler2D t;uniform float mode,reveal,alpha,gain,time,cut,seed;
  void main(){vec3 c=texture(t,v).rgb;float m=max(c.r,max(c.g,c.b));vec3 L=pow(c,vec3(2.2));
   if(mode<.5){float a=smoothstep(.055,.19,m);float n=fbm(q*vec2(9,4)+seed)*.75+noise(q*vec2(90,40))*.25;float d=reveal*1.25-n;float on=smoothstep(0.,.03,d);float hot=exp(-max(d,0.)*16.)*step(reveal,.999);
    float s=q.x+q.y*.25-fract(time*.11+seed*.1)*2.6+.6;float sw=exp(-s*s*160.);
    vec3 g=L*gain*(1.+sw*3.2)+L*vec3(9,4.2,1.3)*hot*2.4+vec3(1.,.42,.1)*hot*a*.5;o=vec4(g*a,a)*on*alpha;}
   else if(mode<1.5){float a=smoothstep(.03,.16,m);o=vec4(L*gain*a,a)*alpha;}
   else{float a=smoothstep(.07,.2,m);float e=cut-q.y+(noise(q*vec2(14,60))-.5)*.03;a*=smoothstep(0.,.006,e);vec3 g=L*gain+L*vec3(6,2.5,.6)*exp(-max(e,0.)*40.)*step(cut,.995);o=vec4(g*a,a)*alpha;}}`;
  // 实拍烟花：相邻两帧按炸开半径对齐后再混合，24 帧素材也能顺滑播放
  const FILMF=HEAD.replace('in vec2 v;','in vec2 v,q;')+`uniform sampler2D t;uniform vec4 cell,look;uniform vec2 sc;uniform vec3 tint;uniform float mixf,own;
  vec3 at(vec2 p,vec2 c){float e=smoothstep(.89,.70,length(p));vec2 u=(c+clamp(p*.5+.5,.004,.996))/8.;return texture(t,u).rgb*e;}
  void main(){vec2 p=(q*2.-1.)*vec2(look.w,1.);vec3 c=mix(at(p*sc.x,cell.xy),at(p*sc.y,cell.zw),mixf);
   float tw=mix(1.,.35+1.3*hash(floor(q*150.)+floor(look.z)),look.y);c=max(c-look.y*.22,0.)*tw;c*=smoothstep(.06,.42,max(c.r,max(c.g,c.b)));vec3 L=pow(c,vec3(2.2));
   float hi=max(L.r,max(L.g,L.b)),lo=min(L.r,min(L.g,L.b));L=own<.5?vec3(lo)+tint*(hi-lo):L*tint;
   o=vec4(L*look.x*(1.+hi*hi),0);}`;
  const COMP=HEAD+`uniform sampler2D city,mask,trail,stars,over;uniform vec4 view;uniform float wl,asp,time;uniform vec4 txt,cam,lp[8],smk[8];uniform float lit;uniform vec3 lc[8];
  vec2 cuv(vec2 p){return vec2(.5+(p.x-.5)*view.x+view.z,.748+(p.y-wl)*view.y);}
  vec3 cityAt(vec2 u){vec3 c=texture(city,vec2(u.x,clamp(u.y,.004,.996))).rgb;c=pow(c,vec3(2.2));float g=dot(c,vec3(.3,.6,.1));return max(mix(vec3(g),c,1.12),0.)*1.35;}
  void main(){vec2 p=vec2(.5,.62)+(v-vec2(.5,.62))/cam.z+cam.xy;bool wat=p.y>wl;vec2 u=cuv(p);float dep=wat?(p.y-wl)/(1.-wl):0.;
   float r1=0.,r2=0.;if(wat){float z=1./(dep+.09);r1=noise(vec2(p.x*asp*22.*(.4+z*.12),z*9.+time*.9))-.5;r2=noise(vec2(p.x*asp*60.*(.3+z*.1)+9.,z*22.-time*1.3))-.5;u+=vec2(r1*.004+r2*.003,(r1+r2)*.006)*(.35+dep);}
   vec3 c=cityAt(u);
   float onL=1.;if(lit<2.){float sk=wat?0.:texture(mask,vec2(u.x,clamp(u.y,0.,1.))).r;float w=lit*1.6-abs(u.x-.5)*1.7-noise(vec2(u.x*46.,u.y*18.))*.34*(1.-sk);float on=smoothstep(0.,mix(.10,.75,sk),w);onL=on;float g=dot(c,vec3(.3,.55,.15));float warm=smoothstep(.0,.10,c.r-c.b);vec3 nite=vec3(.42,.55,.85)*g*mix(.62,.10,warm);float ar=mix(1.,smoothstep(.2,.5,u.y),sk);c=mix(c,mix(nite,c*(1.+1.6*exp(-w*w*40.)*step(0.,w)*(1.-sk)),on),ar);}float hot=smoothstep(.12,.5,c.r)*step(.4,u.y);c*=1.+hot*(.35+.22*(noise(vec2(floor(u.x*260.),time*2.6))-.5));
   float sky=texture(mask,vec2(u.x,clamp(u.y,0.,1.))).r;if(wat)sky=0.;
   vec3 amb=vec3(0),glow=vec3(0);float cl=fbm(vec2(p.x*asp*2.6+time*.02,p.y*4.-time*.012));
   for(int i=0;i<8;i++){vec2 d=(p-lp[i].xy)*vec2(asp,1);float I=lp[i].z,dd=dot(d,d);glow+=lc[i]*I*exp(-dd*lp[i].w)*(.25+cl*1.3);amb+=lc[i]*I/(1.+dd*5.);}
   if(!wat){glow=glow/(1.+dot(glow,vec3(.5)));amb=amb/(1.+dot(amb,vec3(.4)));c+=glow*.085*mix(.1,1.,sky);c*=1.+amb*mix(1.3,.3,sky);
    float mist=fbm(vec2(p.x*asp*3.-time*.03,p.y*7.+time*.02))*smoothstep(.4,.62,p.y)*smoothstep(wl,.66,p.y);c+=vec3(.16,.055,.022)*mist*.32*onL;
    vec2 td=(p-vec2(.5,txt.y))/txt.zw;td*=td;float sm=0.;for(int i=0;i<8;i++){if(smk[i].w<=0.)continue;vec2 d=(p-smk[i].xy)*vec2(asp,1.2);sm+=smk[i].w*exp(-dot(d,d)/(smk[i].z*smk[i].z));}if(sm>.002){float f=fbm(p*vec2(asp,1.)*7.+vec2(-time*.05,time*.03))*1.5-.32;sm=clamp(sm*max(f,0.),0.,.85)*sky;c=mix(c,vec3(.030,.027,.031)+glow*.30+vec3(.05,.018,.006)*smoothstep(.1,.6,p.y),sm);}vec3 tr=(texture(trail,fb(p)).rgb+texture(stars,fb(p)).rgb)*(1.-txt.x*.72*exp(-dot(td*td,vec2(1.2))));c+=tr*sky;vec4 ov=texture(over,fb(p));c=c*(1.-ov.a)+ov.rgb+tr*ov.a*.12;
   }else{vec3 R=vec3(0);float W=0.;for(int i=0;i<10;i++){float f=(float(i)-4.5)/10.;float y=wl-(p.y-wl)*3.6+f*(.05+dep*.16)+r1*.05;vec2 s=vec2(p.x+(r1*.03+r2*.02)*(.25+dep)+f*r2*.02,y);if(s.y<0.||s.y>wl)continue;vec4 ov=texture(over,fb(s));vec3 a=(texture(trail,fb(s)).rgb+texture(stars,fb(s)).rgb)*texture(mask,cuv(s)).r*(1.-ov.a)+ov.rgb;float k=1.-abs(f)*1.2;R+=min(a,vec3(5))*k;W+=k;}
    R/=max(W,1.);float gl=.55+1.5*smoothstep(-.1,.42,r1+r2*.7);c=c*(1.+amb*.9)+R*.42*gl+amb*vec3(.012,.012,.016)*gl;vec4 ov=texture(over,fb(p));c=c*(1.-ov.a)+ov.rgb+(texture(trail,fb(p)).rgb+texture(stars,fb(p)).rgb)*.6;c*=mix(1.,.34,smoothstep(wl+.03,1.,p.y));}
   o=vec4(min(c,vec3(60)),1);}`;
  const DOWN=HEAD+`uniform sampler2D t;uniform vec2 px;void main(){vec2 u=fb(v);vec3 s=vec3(0);s+=texture(t,u).rgb*.25;for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2){s+=texture(t,u+px*vec2(x,y)).rgb*.125;s+=texture(t,u+px*2.*vec2(x,y)*vec2(1,.0)).rgb*.03125;s+=texture(t,u+px*2.*vec2(x,y)*vec2(0,1)).rgb*.03125;}o=vec4(s,1);}`;
  const UP=HEAD+`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec2 u=fb(v);vec3 s=texture(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 d=i<2?vec2(i*2-1,0):vec2(0,i*2-5);s+=texture(t,u+px*d).rgb*2.;vec2 e=vec2((i&1)*2-1,(i>>1)*2-1);s+=texture(t,u+px*e).rgb;}o=vec4(s/16.*k,1);}`;
  const FIN=HEAD+`uniform sampler2D s,b;uniform float asp,time,flash,wl;uniform vec3 fcol;
  vec3 tone(vec3 x){vec3 a=vec3(.5);return mix(x,a+(1.-a)*(1.-exp(-(x-a)/(1.-a))),step(a,x));}
  float snow(vec2 p){float s=0.;for(int i=0;i<4;i++){float f=float(i),z=5.+f*5.5;vec2 q=p*z;q.y-=time*(.55+.12*f);q.x+=sin(time*.35+f*2.+q.y*.35)*.6+time*.12;vec2 c=floor(q),r=fract(q)-.5;float n=hash(c+f*31.);vec2 off=vec2(hash(c+3.1),hash(c+7.7))-.5;float d=length(r-off*.7);float rad=mix(.05,.085,hash(c+1.7));s+=step(.6,n)*smoothstep(rad,rad*.15,d)*mix(.75,.35,f/3.);}return s;}
  void main(){vec3 c=texture(s,fb(v)).rgb,bl=texture(b,fb(v)).rgb*.034;c+=bl;c+=fcol*flash;
   float sn=snow(vec2(v.x*asp,v.y));c+=sn*(vec3(.10,.12,.15)+bl*2.2)*smoothstep(1.1,.7,v.y);
   vec2 d=(v-.5)*vec2(1.05,1.);c*=1.-dot(d,d)*.62;c=tone(c);c=pow(c,vec3(1./2.2));c+=(hash(v*vec2(911.,733.)+fract(time))-.5)*.022;o=vec4(c,1);}`;
  function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x)+'\n'+s.slice(0,200));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]={l:gl.getUniformLocation(p,a.name),t:a.type}}return{p,u}}
  function use(P,o){gl.useProgram(P.p);let unit=0;for(const k in o){const u=P.u[k];if(!u)continue;const x=o[k];if(u.t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u.l,unit++)}else if(u.t===gl.FLOAT)gl.uniform1f(u.l,x);else if(u.t===gl.FLOAT_VEC2)gl.uniform2fv(u.l,x);else if(u.t===gl.FLOAT_VEC3)gl.uniform3fv(u.l,x);else gl.uniform4fv(u.l,x)}}
  function tex(src,mip=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.MIRRORED_REPEAT);return t}
  function fbo(a,b){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,a,b,0,gl.RGBA,gl.HALF_FLOAT,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w:a,h:b}}
  const free=f=>{if(f){gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f)}};
  const to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:w,f?f.h:h)};
  const quad=()=>{gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,3)};
  function init(canvas,imgs){cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('no-webgl2');
    P={seg:prog(SEGV,SEGF),fade:prog(V,FADE),film:prog(SPRV,FILMF),spr:prog(SPRV,SPRF),comp:prog(V,COMP),down:prog(V,DOWN),up:prog(V,UP),fin:prog(V,FIN)};
    vao=gl.createVertexArray();seg=gl.createVertexArray();gl.bindVertexArray(seg);segBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,segBuf);gl.bufferData(gl.ARRAY_BUFFER,SEGMAX*32,gl.DYNAMIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);
    for(const k in imgs)T[k]=tex(imgs[k],true)}
  function resize(a,b,quality){W=a;H=b;q=quality;w=Math.round(W*q);h=Math.round(H*q);cv.width=w;cv.height=h;for(const k in F)Array.isArray(F[k])?F[k].forEach(free):free(F[k]);F={a:fbo(w,h),b:fbo(w,h),sa:fbo(w,h),sb:fbo(w,h),film:fbo(w,h),over:fbo(w,h),scene:fbo(w,h),m:[]};let x=w,y=h;for(let i=0;i<7&&x>8&&y>8;i++){x>>=1;y>>=1;F.m.push(fbo(x,y))}}
  function segs(data,n,solid){if(!n)return;n=Math.min(n,SEGMAX);gl.bindBuffer(gl.ARRAY_BUFFER,segBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*8);use(P.seg,{res:[W,H],solid:solid?1:0});gl.bindVertexArray(seg);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
  function frame(s){
    gl.disable(gl.BLEND);[F.a,F.b]=[F.b,F.a];to(F.a);const d=s.dt;use(P.fade,{t:F.b.t,k:[Math.exp(-d*3.1),Math.exp(-d*4),Math.exp(-d*5.2)]});quad();
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);segs(s.seg,s.segN);
    // 礼花单独一层，余晖更短，火星才显得是点而不是线
    gl.disable(gl.BLEND);[F.sa,F.sb]=[F.sb,F.sa];to(F.sa);use(P.fade,{t:F.sb.t,k:[Math.exp(-d*7.5),Math.exp(-d*9),Math.exp(-d*11)]});quad();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);segs(s.star,s.starN);
    to(F.film);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);use(P.fade,{t:F.sa.t,k:[1,1,1]});quad();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    for(const x of s.shots){if(!T[x.t])continue;use(P.film,{t:T[x.t],res:[W,H],r:[x.x,x.y,x.d,x.d],uvr:[0,0,1,1],rot:x.rot,cell:x.cell,sc:x.sc,mixf:x.f,tint:x.tint,own:x.own,look:x.look});gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    to(F.over);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    for(const x of s.sprites){use(P.spr,{t:x.tex||T[x.img],res:[W,H],r:[x.x,x.y,x.w,x.h],uvr:x.uv||[0,0,1,1],rot:x.rot||0,mode:x.mode||0,reveal:x.reveal??1,alpha:x.alpha??1,gain:x.gain??1.5,time:s.t,cut:x.cut??1,seed:x.seed||0});gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    segs(s.paper,s.paperN,true);gl.disable(gl.BLEND);
    to(F.scene);const lp=new Float32Array(32),lc=new Float32Array(24);s.lights.slice(0,8).forEach((l,i)=>{lp.set([l.x/W,l.y/H,l.i,l.k],i*4);lc.set(l.c,i*3)});
    use(P.comp,{city:T.city,mask:T.mask,trail:F.a.t,stars:F.film.t,over:F.over.t,view:s.view,txt:s.txt,wl:s.wl,asp:W/H,time:s.t,lp,lc,smk:s.smoke,cam:s.cam,lit:s.lit});quad();
    let src=F.scene;for(const m of F.m){to(m);use(P.down,{t:src.t,px:[1/src.w,1/src.h]});quad();src=m}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=F.m.length-1;i>0;i--){to(F.m[i-1]);use(P.up,{t:F.m[i].t,px:[1/F.m[i].w,1/F.m[i].h],k:.82});quad()}gl.disable(gl.BLEND);
    to(null);const B=F.m[0];use(P.fin,{s:F.scene.t,b:B.t,asp:W/H,time:s.t,flash:s.flash,fcol:[1,.72,.42],wl:s.wl});quad();
  }
  return{init,resize,frame,tex,put:(k,i)=>{T[k]=tex(i)},sheet(k,z){const t=T[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGB565,z,z);for(const a of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR);for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)},strip(k,y,i){gl.bindTexture(gl.TEXTURE_2D,T[k]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGB,gl.UNSIGNED_SHORT_5_6_5,i)},get maxTex(){return gl.getParameter(gl.MAX_TEXTURE_SIZE)},del:t=>gl.deleteTexture(t)};
})();
