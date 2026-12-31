// 全部声音由 WebAudio 现场合成，不依赖音频文件
const Sound=(()=>{
  let ac,master,wet,noise,on=false,tune;
  function init(){
    if(ac)return;
    ac=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.7;
    master.connect(comp);comp.connect(ac.destination);
    // 雪夜城墙的回响：合成冲激响应
    const ir=ac.createBuffer(2,ac.sampleRate*2.8,ac.sampleRate);for(let c=0;c<2;c++){const b=ir.getChannelData(c);let lp=0;for(let i=0;i<b.length;i++){const t=i/b.length;lp+=(Math.random()*2-1-lp)*(.5-.42*t);b[i]=lp*Math.pow(1-t,3.2)*(i<ac.sampleRate*.03?.25:1)}for(const[e,a]of[[.11,.7],[.19,.5],[.31,.36],[.47,.24]])b[(e+c*.013)*ac.sampleRate|0]+=a*3}
    const cv=ac.createConvolver();cv.buffer=ir;wet=ac.createGain();wet.gain.value=.34;wet.connect(cv);cv.connect(comp);
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  const ok=()=>on&&ac&&ac.state==='running';
  function env(t,peak,dur,atk=.002){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(master);g.connect(wet);return g}
  function hiss(t,peak,dur,type,f0,f1,q=.7){const s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1||f0,t+dur);s.connect(f);f.connect(env(t,peak,dur));s.start(t,Math.random());s.stop(t+dur)}
  function tone(t,peak,dur,f0,f1,type='sine'){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1||f0,t+dur);o.connect(env(t,peak,dur));o.start(t);o.stop(t+dur)}
  const api={
    get on(){return on},
    async set(v){init();on=v;if(v){await ac.resume();if(!tune)tune=setInterval(play,250)}else{clearInterval(tune);tune=0;ac.suspend()}},
    boom(p=1){if(!ok())return;const t=ac.currentTime+.16;tone(t,.62*p,.95,96,27);tone(t,.3*p,.25,190,60);hiss(t,.45*p,.9,'lowpass',900,90);for(let i=0;i<8;i++)hiss(t+.25+Math.random()*.7,.05*p,.04,'highpass',3500)},
    rise(){if(!ok())return;tone(ac.currentTime,.035,.65,600,1900)},
    pop(){if(!ok())return;const t=ac.currentTime;hiss(t,.5,.07,'bandpass',1400+Math.random()*1600,500);tone(t,.25,.06,240,70)},
    iron(){if(!ok())return;const t=ac.currentTime;tone(t,.12,.5,1650,1600,'triangle');tone(t,.07,.4,2710);hiss(t+.05,.16,1.5,'highpass',2500,6000)},
    drum(p=1,d=0){if(!ok())return;const t=ac.currentTime+d;tone(t,.75*p,.38,150,52);hiss(t,.18*p,.06,'lowpass',2200,400)},
    gong(p=1,d=0){if(!ok())return;const t=ac.currentTime+d;[196,287,403,519,688].forEach((f,i)=>tone(t,.15*p/(i*.6+1),2.6-i*.35,f*1.03,f*.97,'triangle'));hiss(t,.12*p,.8,'bandpass',2600,1400)},
    cymbal(p=1,d=0){if(!ok())return;hiss(ac.currentTime+d,.16*p,.22,'highpass',5000,7000)},
    party(sec=24){const b=.25;for(let s=0;s<sec/b;s++){const k=s%16;setTimeout(()=>{if([0,3,4,6,8,10,11,12,14,15].includes(k))api.drum(k%8?.55:.9);if([0,4,8,10,12].includes(k))api.cymbal(1);if(k===0)api.gong(.7)},s*b*1000)}},
    chime(){if(!ok())return;[0,1,2,4].forEach((n,i)=>pluck(ac.currentTime+i*.09,[784,880,1047,1175,1319][n],.16))}
  };
  function pluck(t,f,p){tone(t,p,1.2,f,f*.998,'triangle');tone(t,p*.35,.5,f*2.003)}
  // 原创五声小调，循环轻奏
  const S=[523,587,659,784,880,1047,1175,1319],M='4 5 54 3 4  2 3 32 1 2  4 5 64 5 7 6 5 43 2 3 1   '.split('');let i=0,last=0;
  function play(){if(!ok()||document.hidden)return;const c=M[i++%M.length];if(c!==' ')pluck(ac.currentTime+.02,S[+c]/ (i%2?1:1),.07);if(i%8===1)pluck(ac.currentTime+.02,i%16===1?262:196,.07)}
  return api;
})();
