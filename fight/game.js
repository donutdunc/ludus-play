(()=>{
const $=q=>document.getElementById(q),cv=$('c'),g=cv.getContext('2d',{alpha:false});
const CW=268,CH=198,BW=8*CW,BH=5*CH,K=.66,PS=.83,FS=.6,FX=560,FY=430,TAU=6.2832;
const SQ={legion:['shield','shield','shield','javelin','javelin'],warren:['runt','runt','runt','sling','sling']},ST={legion:[[2,1],[2,2],[2,4],[0,1],[0,3]],warren:[[2,1],[2,2],[2,3],[0,1],[0,3]]},ORD={shield:[0,1,2,3],javelin:[0,1,2],runt:[3,5,2,4,1,0],sling:[2,0,1]};
let fam='legion';const other=()=>fam==='legion'?'warren':'legion';
const px=(x,y)=>[(x+.5)*CW,(y+.66)*CH],lin=u=>u<0?0:u>1?1:u,S=u=>(u=lin(u))*u*(3-2*u),lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+Math.random()*(b-a);
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1)}return k[k.length-1][1]};
let W=0,H=0,dpr=1,Z0=.28,A={},img={},J,mode='load',P=[],story=0,real=0,speed=1,rate=1,hold=0,slow=0,paused=false,dir=null,until=0,cam={x:BW/2,y:BH/2-40,z:1},want={x:BW/2,y:BH/2-40,z:1},dim=0,wantDim=0,focus=[],fxp=[BW/2,BH/2],shake=0,DU=[],CH_=[],SP=[],NU=[],CR=[],FL=[],AR=[],foe=null,mine=ST.legion.map(c=>[...c]),drag=null,frames=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';Z0=Math.min(W/(BW+90),H/(BH+215))}
addEventListener('resize',size);size();
/* ---- sound */
let late=[];let ac=null;const SN={};
const NAMES=['big','stab','fall','step','swing','flick','crowd','clank','lock','bite','pelt','hurl','skit','chit'];let raw={};
function wake(){if(ac){ac.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const m=ac.createDynamicsCompressor();m.connect(ac.destination);ac.out=m;for(const n of NAMES)if(raw[n])ac.decodeAudioData(raw[n].slice(0),b=>{SN[n]=b;if(n==='crowd'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;ac.cg=ac.createGain();ac.cg.gain.value=.10;s.connect(ac.cg);ac.cg.connect(ac.out);s.start()}},()=>{})}
function snd(n,v=1,r=1){if(!ac||!SN[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SN[n];s.playbackRate.value=r*rnd(.94,1.06);q.gain.value=v;s.connect(q);q.connect(ac.out);s.start()}
function crowd(v){if(!ac?.cg)return;const t=ac.currentTime,q=ac.cg.gain;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,.08);q.setTargetAtTime(.10,t+.5,.9)}
/* ---- pieces */
function make(k,side,x,y,id,men){const[X,Y]=px(x,y);return{id,key:k,side,x:X,y:Y,men:men??U[k].men,face:side?-1:1,act:null,dk:0,ph:Math.random()*6,wh:0,lock:false,fell:U[k].men-(men??U[k].men)}}
const meta=p=>J[p.key],fr=(p,n)=>{const f=meta(p).f,m=Math.max(1,p.men);return f[m+n]?m+n:m+'s0'};
const FRS={melee:T=>[[0,'s0'],[T*.18,'w1'],[T*.40,'w2'],[T*.62,'w3'],[T-.05,'b0'],[T,'h3'],[T+.06,'p1'],[T+.26,'r1'],[T+.42,'r2'],[T+.56,'s0']],hurt:[[0,'f1'],[.05,'f2'],[.26,'f3'],[.44,'s0']]};
const pickf=(L,u)=>{let r=L[0][1];for(const[t,n]of L)if(u>=t)r=n;return r};
function pose(p){const rest=p.lock?'l':'s0';let n=rest,x=p.x,y=p.y,z=0,a=0,sy=1+(p.key==='runt'?.018:.009)*Math.sin(story*(p.key==='runt'?5.2:2.8)+p.ph),al=1;const c=p.act;
 if(c){const u=story-c.t0;
  if(c.k==='move'){const N=c.pts.length-1,q=lin(u/c.d)*N,i=Math.min(N-1,Math.floor(q)),f=q-i,A_=c.pts[i],B=c.pts[i+1],h=p.key==='runt'?46:p.key==='sling'?34:20;n='s0';x=lerp(A_[0],B[0],S(f));y=lerp(A_[1],B[1],S(f));z=Math.sin(Math.PI*f)*h*(c.hop||1);a=p.face*(p.key==='shield'?.05:.10)*Math.sin(Math.PI*f)}
  else if(c.k==='strike'){n=pickf(FRS.melee(c.T),u);if(n==='s0')n=rest;const g1=S(u/(c.T*.6)),g2=S((u-c.T+.12)/.12),bk=1-S((u-c.T-.20)/.28),lu=c.lu;if(!c.far){x+=(c.dx-p.face*(22+lu))*g1*bk+p.face*(22+lu)*g2*bk;y+=c.dy*g1*bk;z=p.key==='runt'?Math.sin(Math.PI*lin((u-c.T+.2)/.2))*54:0}else x-=p.face*14*g1*bk-p.face*30*g2*bk;if(u>c.T+.6)p.act=null}
  else if(c.k==='hurt'){n=pickf(FRS.hurt,u);if(n==='s0')n=rest;const o=1-Math.pow(1-lin(u/.24),2.6),b=S((u-.30)/.34);x+=c.d*c.pw*o*(1-b);y+=c.dy*o*(1-b);z=c.pw*.22*Math.sin(Math.PI*lin(u/.2));if(u>.7)p.act=null}
  else if(c.k==='hold'){const o=Math.exp(-u*9)*Math.sin(Math.min(1,u*30)*1.57);x+=c.d*26*o;a=c.d*.035*o;if(u>.5)p.act=null}
  else if(c.k==='set'){const v=1-S(u/.16);z=v*26;sy=1+.07*Math.sin(lin((u-.14)/.2)*Math.PI)*-1;if(u>.4)p.act=null}
 }
 return{n:fr(p,n),x,y,z,a,sy,al}}
function sprite(p,q,o){const im=img[p.key+'_'+p.side],r=meta(p).f[q.n];if(!r)return;const[X,Y,w,h,ax,ay]=r;g.save();g.translate(q.x,q.y-q.z);if(q.a)g.rotate(q.a);g.scale(p.face*PS/K,q.sy*PS/K);if(o!==undefined)g.globalAlpha=o;g.drawImage(im,X,Y,w,h,-ax,-ay,w,h);g.restore()}
/* ---- wreckage */
const COL={shield:['#27477a','#1d355c','#96989c','#a8763c'],javelin:['#27477a','#c8b896','#96989c'],runt:['#8a6a44','#d8ccaa','#7c2a22'],sling:['#6a5a40','#2a5a4c','#d8ccaa']};
function burst(x,y,n,d,p,pw){const c=COL[p.key];for(let i=0;i<n;i++){const v=rnd(180,1050)*pw,a=rnd(-1.2,1.2);CH_.push({t:story,x:x+rnd(-26,26),y:y+rnd(-14,14),z:rnd(60,220),vx:d*v*Math.cos(a)*(Math.random()<.25?-.5:1),vy:rnd(-170,210),vz:rnd(150,1000)*pw,s:rnd(4,13)*(Math.random()<.1?2.2:1),k:[.13,.2,.32,.55][Math.random()*4|0],c:c[Math.random()*c.length|0],w:rnd(-20,20)})}}
function dust(x,y,n,v,r,a=.5,dx=0,l=1){for(let i=0;i<n;i++){const q=TAU*i/n+rnd(-.3,.3),w=v*rnd(.5,1.1);DU.push({t:story,x,y,vx:w*Math.cos(q)+dx,vy:w*Math.sin(q)*.36-rnd(0,40),r:r*rnd(.7,1.4),a:a*rnd(.6,1),l:l*rnd(.7,1.2),o:rnd(0,6)})}}
const num=(x,y,n,s)=>NU.push({r:real,x,y,n,s});
/* ---- the telling: a list of beats, read one after another */
function drop(t,n,fd,hv,ix){for(let k=0;k<n;k++){const w=ORD[t.key][Math.min(ORD[t.key].length-1,t.fell++)];FL.push({t:story,x:t.x+rnd(-46,40),y:t.y+rnd(-14,20),d:fd,V:rnd(.72,1.05)*(hv?1:.86),n:'m'+w,p:t})}}
function setlocks(on,quiet){const s=new Set(on);let nw=0;for(const p of P){const l=s.has(p.id)&&p.men>0;if(l&&!p.lock){nw++;p.act={k:'set',t0:story};if(!quiet)dust(p.x,p.y+10,5,110,38,.35,0,.6)}p.lock=l}if(nw&&!quiet)snd('lock',.75);return nw}
function*tell(L){const by=id=>P[id],left=L.log.filter(q=>q.k==='hit'&&q.n).length;let seen=0;yield .45;
 for(let i=0;i<L.log.length;i++){const e=L.log[i];
  if(e.k==='lock'){if(setlocks(e.on))yield .22;continue}
  const a=by(e.a);
  if(e.k==='move'){const pts=[[a.x,a.y],...e.path.map(q=>px(...q))],R=a.key==='runt',d=(R?.15:.22)*e.path.length+.03,end=pts[pts.length-1];if(Math.abs(end[0]-a.x)>9)a.face=Math.sign(end[0]-a.x);a.act={k:'move',t0:story,pts,d};let j=i+1;while(L.log[j]&&L.log[j].k==='lock')j++;const nx=L.log[j],own=nx&&(nx.k==='hit'||nx.k==='split')&&nx.a===e.a;
   if(own)look([a],end,1.10,.3);else wide();snd(R?'skit':'step',R?.7:.5);if(R&&Math.random()<.4)snd('chit',.35);yield d*(own?1:.55);if(own){a.x=end[0];a.y=end[1];a.act=null;dust(a.x,a.y+8,5,140,42,.35,0,.6)}else{const A_=a,E_=end;late.push([story+d*.45,()=>{A_.x=E_[0];A_.y=E_[1];if(A_.act?.k==='move')A_.act=null;home(A_);dust(A_.x,A_.y+8,5,140,42,.35,0,.6);snd('step',.4)}])}continue}
  if(e.k==='split'){while(late.length)yield .05;const t=by(e.t),[bx,byy]=px(e.x,e.y);a.men=e.men;a.fell=0;const b=make('runt',a.side,0,0,e.b,e.to);b.fell=0;b.x=a.x;b.y=a.y;P[e.b]=b;const over=[(a.x+bx)/2+(Math.abs(bx-a.x)<20?a.face*90:0),Math.min(a.y,byy)+(byy===a.y?-CH*.85:(byy-a.y)*.5)];b.act={k:'move',t0:story,pts:[[a.x,a.y],over,[bx,byy]],d:.42,hop:1.5};look([a,b,t],[t.x,t.y],1.22,.35);snd('chit',.8);snd('skit',.8);yield .42;b.x=bx;b.y=byy;b.act=null;b.face=Math.abs(t.x-bx)>9?Math.sign(t.x-bx):a.face;dust(bx,byy+8,7,170,46,.4,0,.7);snd('step',.6);yield .08;continue}
  while(late.length)yield .05;
  const t=by(e.t),kill=e.men<=0;if(e.n)seen++;const last=seen===left&&e.n>0,big=last||kill||e.n>=2;let fd=Math.sign(t.x-a.x)||a.face;if(Math.abs(t.x-a.x)<40)fd=a.face;a.face=fd;if(!t.lock||Math.abs(t.x-a.x)>40)t.face=-fd;
  const far=e.far,T=far?.44:a.key==='runt'?.40:.52,D=a.key==='runt'?196:a.key==='shield'?244:206;
  look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],far?1.06:last?1.62:big?1.34:1.2,big?.5:.36);
  if(far){a.act={k:'strike',t0:story,T,dx:0,dy:0,lu:0,far:1};yield T-.12;snd('hurl',.8);yield .12;const n=a.men,fl=.17+Math.hypot(t.x-a.x,t.y-a.y)/5200;for(let q=0;q<n;q++)AR.push({t:story+q*.035,d:fl,x0:a.x+fd*rnd(60,110),y0:a.y-rnd(150,190),x1:t.x-fd*rnd(20,60),y1:t.y-rnd(70,150),h:a.key==='sling'?70:110,k:a.key});yield fl}
  else{a.act={k:'strike',t0:story,T,dx:t.x-fd*D-a.x,dy:t.y+(a.y>t.y+30?26:a.y<t.y-30?-22:4)-a.y,lu:a.key==='shield'?34:20};yield T-.16;snd(a.key==='runt'?'chit':'flick',a.key==='runt'?.5:.8);yield .16}
  const ix=t.x-fd*46,iy=t.y;
  if(!e.n){hold=.05/speed;shake=Math.max(shake,8);snd('clank',.95);t.act={k:'hold',t0:story,d:fd};t.wh=real+.05;SP.push({r:real,x:ix,y:iy-105,s:.62,q:Math.random()*99,c:1});dust(ix,iy+12,4,130,36,.3,-fd*60,.5);if(!far)a.act={k:'strike',t0:story-T-.1,T,dx:a.act.dx,dy:a.act.dy,lu:0};yield .32;home(a);continue}
  t.men=e.men;t.wh=real+.07;hold=(last?.24:big?.12:.05)/speed;shake=Math.max(shake,last?32:big?20:9);snd(far?'pelt':a.key==='runt'?'bite':'stab',.9);if(big)snd('big',last?.8:.4,1.2);crowd(last?1:kill?.6:big?.35:.16);
  burst(ix,iy,Math.round((big?26:12)+4*e.n),fd,t,big?.8:.5);dust(ix,iy+14,big?11:6,big?420:220,big?78:50,.45,fd*90,1);SP.push({r:real,x:ix,y:iy-105,s:big?.8:.5,q:Math.random()*99});drop(t,e.n,fd,big);
  if(kill){t.gone=true;t.lock=false}else t.act={k:'hurt',t0:story,d:fd,dy:0,pw:big?130:70};
  if((last||kill)&&!still)slow=story+(last?.6:.22);
  yield last?1.5:kill?.62:big?.46:.32;home(a);if(!kill)home(t)}
 while(late.length)yield .05;wide();yield .7;done(L)}
const home=p=>{if(p.men>0)p.face=p.side?-1:1};
function look(f,c,z,d){focus=f;fxp=c;want={x:lerp(BW/2,c[0],z>1.05?.86:.4),y:lerp(BH/2-40,c[1]-110,z>1.05?.8:.3),z};wantDim=d}
function wide(){focus=[];want={x:BW/2,y:BH/2-46,z:1};wantDim=0}
/* ---- one frame */
const NF="800 40px Bitter,Georgia,serif",txt=(s,x,y,k,c,o)=>{g.save();g.translate(x,y);g.scale(k,k);g.font=NF;g.textAlign='center';g.lineJoin='round';g.lineWidth=11;g.strokeStyle=o||'#0c0a09';g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()};
function draw(){const sc=Z0*cam.z,k=dpr*sc,sx=shake>.3?rnd(-1,1)*shake:0,sy=shake>.3?rnd(-1,1)*shake*.8:0;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#0c0907';g.fillRect(0,0,cv.width,cv.height);
 g.setTransform(k,0,0,k,cv.width/2-(cam.x+sx)*k,cv.height/2-(cam.y+sy)*k);
 g.drawImage(img.floor,-FX/FS,-FY/FS,img.floor.width/FS,img.floor.height/FS);
 for(const c of CR){const w=img.crack.width/.7*.82*c.s,h=img.crack.height/.7*.82*c.s;g.globalAlpha=.9*(1-S((story-c.t-9)/4));g.drawImage(img.crack,c.x-w/2,c.y-h/2,w,h)}
 if(mode==='set'){g.globalAlpha=1;if(drag){for(let x=0;x<3;x++)for(let y=0;y<5;y++){const on=drag.c&&drag.c[0]===x&&drag.c[1]===y;g.fillStyle=on?'#f0c06a55':'#f0c06a1c';g.fillRect(x*CW+5,y*CH+5,CW-10,CH-10)}}
  const q=g.createLinearGradient(3*CW,0,5*CW,0);q.addColorStop(0,'#0c090700');q.addColorStop(1,'#0c0907f4');g.fillStyle=q;g.fillRect(3*CW,-900,BW+2000,BH+1800)}
 const V=P.filter(p=>!p.gone&&!(mode==='set'&&p.side)).map(p=>[p,pose(p)]).sort((a,b)=>a[1].y-b[1].y);
 for(const[p,q]of V){const im=img[p.key+'_'+p.side],r=meta(p).f.shadow;if(!im||!r)continue;g.save();g.globalAlpha=.9*q.al*(1-.4*lin(q.z/300));g.translate(q.x,q.y);g.scale(PS/K,PS/K);g.drawImage(im,r[0],r[1],r[2],r[3],-r[4],-r[5],r[2],r[3]);g.restore()}
 g.globalAlpha=1;
 if(dim>.02){const R=780/cam.z**.3,q=g.createRadialGradient(fxp[0],fxp[1]-40,R*.25,fxp[0],fxp[1]-40,R*1.5);q.addColorStop(0,'rgba(6,5,4,0)');q.addColorStop(.6,`rgba(6,5,4,${.42*dim})`);q.addColorStop(1,`rgba(6,5,4,${.8*dim})`);g.fillStyle=q;const w=W/sc,h=H/sc;g.fillRect(cam.x-w/2-60,cam.y-h/2-60,w+120,h+120)}
 for(const s of SP){if(s.c)continue;const d=(real-s.r)*3.1;if(d<1){g.globalAlpha=.26*(1-d);g.strokeStyle='#ffe2b4';g.lineWidth=16*(1-d)+2;const r=(70+470*(1-Math.pow(1-d,2.4)))*s.s;g.beginPath();g.ellipse(s.x,s.y+122,r,r*.42,0,0,TAU);g.stroke()}}
 const dusts=f=>{for(const d of DU){const u=story-d.t;if(u>d.l||(d.vy>0)!==f)continue;const e=(1-Math.exp(-u*4.2))/4.2,r=d.r*(.55+1.5*Math.sqrt(u/d.l));g.globalAlpha=d.a*Math.pow(1-u/d.l,1.3)*Math.min(1,u*20+.3);g.save();g.translate(d.x+d.vx*e,d.y+d.vy*e-20*u);g.rotate(d.o+u*.5);g.drawImage(img.dust,-r,-r*.8,r*2,r*1.6);g.restore()}};
 dusts(false);g.globalAlpha=1;
 for(const f of FL){const u=story-f.t,T=.72*f.V,V_=840*f.V,G=2*V_/T,w=u-T,r=meta(f.p).f[f.n],im=img[f.p.key+'_'+f.p.side],x=f.x+f.d*(640*f.V*Math.min(u,T)+(w>0?110*(1-Math.exp(-w*4.5)):0)),z=w<0?V_*u-G*u*u/2:Math.abs(Math.sin(Math.min(1,w/.26)*Math.PI))*30,a=f.d*(w<0?(u/T)*(TAU*.75+0):TAU*.75);if(w>0&&!f.hit){f.hit=1;snd('fall',.35,1.3);dust(x,f.y+6,8,220,62,.5,f.d*40,.8)}const al=1-S((w-1)/.5);if(al<=0){f.off=1;continue}g.save();g.globalAlpha=al;g.translate(x,f.y-z-125+Math.min(1,u/T)*80);g.rotate(a);g.scale(-f.d*PS/K,PS/K);g.drawImage(im,r[0],r[1],r[2],r[3],-r[4]+15*K,-r[5]+165*K,r[2],r[3]);g.restore()}
 for(const[p,q]of V){sprite(p,q,q.al);if(p.dk>.02){g.globalCompositeOperation='multiply';sprite(p,q,p.dk);if(p.dk>.5)sprite(p,q,(p.dk-.5)*1.2);g.globalCompositeOperation='source-over'}if(p.wh>real){g.globalCompositeOperation='lighter';sprite(p,q,.75);g.globalCompositeOperation='source-over'}}
 for(const a of AR){const u=(story-a.t)/a.d;if(u>1||u<0)continue;const x=lerp(a.x0,a.x1,u),y=lerp(a.y0,a.y1,u)-Math.sin(Math.PI*u)*a.h,b=Math.atan2(a.y1-a.y0-Math.PI*Math.cos(Math.PI*u)*a.h,a.x1-a.x0);g.save();g.translate(x,y);g.rotate(b);if(a.k==='sling'){g.globalAlpha=.28;g.fillStyle='#fff0d0';g.fillRect(-110,-5,100,10);g.globalAlpha=1;g.fillStyle='#8c867c';g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.fillStyle='#c8c2b4';g.beginPath();g.arc(-3,-4,5,0,TAU);g.fill()}else{g.fillStyle='#9a6a38';g.fillRect(-95,-4.5,150,9);g.fillStyle='#a83426';g.fillRect(48,-6,12,12);g.fillStyle='#e4e6e8';g.beginPath();g.moveTo(104,0);g.lineTo(58,-13);g.lineTo(58,13);g.fill()}g.restore()}
 g.globalAlpha=1;
 for(const c of CH_){const u=story-c.t,G=2350,tl=(c.vz+Math.sqrt(c.vz*c.vz+2*G*c.z))/G,m=Math.min(u,tl),e=(1-Math.exp(-m*1.1))/1.1,x=c.x+c.vx*e,y=c.y+c.vy*e,z=u<tl?Math.max(0,c.z+c.vz*u-G*u*u/2):0,s=c.s*1.35*(u<2.2?1:Math.max(0,1-(u-2.2)/.5)),a=c.w*Math.min(u,tl+.1),co=Math.cos(a)*s,si=Math.sin(a)*s,q=c.k;g.fillStyle=c.c;g.beginPath();g.moveTo(x-co+si*q*.3,y-z-si-co*q*.3);g.lineTo(x-co*.2+si*q,y-z-si*.2-co*q);g.lineTo(x+co*1.1,y-z+si*1.1);g.lineTo(x+co*.2-si*q,y-z+si*.2+co*q);g.fill()}
 dusts(true);g.globalAlpha=1;
 for(const s of SP){const d=(real-s.r)/.09;if(d<1){const r=1-d*.8;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,214,140,${r})`;for(let i=0;i<13;i++){const a=(s.q*7+i*2.399)%TAU,l=(70+((s.q*13+i*57)%240))*s.s*(.6+.5*d),w=.035;g.beginPath();g.moveTo(s.x+Math.cos(a+w)*14,s.y+Math.sin(a+w)*14);g.lineTo(s.x+Math.cos(a)*l,s.y+Math.sin(a)*l*.8);g.lineTo(s.x+Math.cos(a-w)*14,s.y+Math.sin(a-w)*14);g.fill()}g.fillStyle=`rgba(255,240,200,${r})`;g.beginPath();g.arc(s.x,s.y,34*s.s*r,0,TAU);g.fill();g.globalCompositeOperation='source-over'}}
 for(const n of NU){const d=(real-n.r)*speed;if(d>1)continue;g.globalAlpha=d<.7?1:1-(d-.7)/.3;txt(String(n.n),n.x,n.y-30*S(d),n.s*3*(1+.7*Math.exp(-d*22))/Math.pow(cam.z,.7),'#ffe6ba');g.globalAlpha=1}
 g.setTransform(1,0,0,1,0,0);const w=cv.width,h=cv.height;g.fillStyle=vig(w,h);g.fillRect(0,0,w,h)}
let vg=null,vk='';function vig(w,h){if(vk!==w+'x'+h){vk=w+'x'+h;vg=g.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.62);vg.addColorStop(0,'rgba(5,4,3,0)');vg.addColorStop(1,'rgba(5,4,3,.5)')}return vg}
function step(dt){real+=dt;if(mode==='fight'&&paused)return;let d=dt*speed;if(hold>0){hold-=dt;d=0}else d*=story<slow?.4:rate;story+=d;
 const e=1-Math.exp(-dt*speed*5.2);for(const k of['x','y','z'])cam[k]+=(want[k]-cam[k])*e;dim+=(wantDim-dim)*e;for(const p of P)p.dk+=((focus.length&&!focus.includes(p)?wantDim*.95:0)-p.dk)*e;shake*=Math.exp(-dt*9);
 if(dir){let n=0;while(dir&&story>=until&&hold<=0&&n++<50){const r=dir.next();if(r.done){dir=null;break}until+=r.value;if(until<story-.05)until=story}}
 DU=DU.filter(q=>story-q.t<q.l);CH_=CH_.filter(q=>story-q.t<2.7);SP=SP.filter(q=>real-q.r<.4);NU=NU.filter(q=>(real-q.r)*speed<1);AR=AR.filter(q=>story-q.t<q.d);if(late.length)late=late.filter(([t,f])=>story<t||(f(),false));FL=FL.filter(q=>!q.off);CR=CR.filter(q=>story-q.t<13)}
let lt=0;function loop(t){const dt=Math.min(.05,(t-lt)/1000||.016);if(mode==='fight'&&!paused&&lt)frames.push(t-lt);lt=t;if(!LOOK){step(dt);draw()}requestAnimationFrame(loop)}
/* ---- choosing */
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const lay=(f,s,pos)=>SQ[f].map((k,i)=>({key:k,side:s,x:s?COLS-1-pos[i][0]:pos[i][0],y:pos[i][1]}));
const any=()=>{const c=[];for(let x=0;x<3;x++)for(let y=0;y<ROWS;y++)c.push([x,y]);return shuffle(c).slice(0,5)};
/* a foe worth fighting: tries line-ups against thirty of ours and keeps one that is neither hopeless nor a gift */
let beat=null;
/* you won with this: the next one has studied it */
function answer(){for(let t=0;t<2500;t++){const p=any();if(fight([...lay(fam,0,beat),...lay(other(),1,p)]).win===1)return p}return null}
function newFoe(){const f=other();if(beat){const a=answer();beat=null;if(a)return a}let best=null,bd=9;for(let t=0;t<26;t++){const p=any();if(p.slice(0,3).some(c=>c[0]===0)||p.slice(3).some(c=>c[0]===2))continue;let w=0;for(let i=0;i<30;i++)w+=fight([...lay(fam,0,any()),...lay(f,1,p)]).win===0;const d=Math.abs(w/30-(fam==='legion'?.30:.45));if(d<bd){bd=d;best=p}if(d<.05)break}return best||any()}
function setup(){mode='set';paused=false;$('pause').textContent='❚❚';dir=null;late=[];story=0;until=0;hold=0;slow=0;rate=1;DU=[];CH_=[];SP=[];NU=[];AR=[];FL=[];CR=[];foe??=newFoe();P=[...lay(fam,0,mine),...lay(other(),1,foe)].map((q,i)=>make(q.key,q.side,q.x,q.y,i));relock();wide();cam={...want};dim=0;$('set').hidden=false;$('run').hidden=true;$('end').hidden=true;$('fps').textContent=''}
/* the wall shows while you place it */
function relock(loud){const at=P.filter(p=>!p.side).map((p,i)=>[p,mine[i]]),on=[];if(fam==='legion')for(const[p,c]of at)if(p.key==='shield'&&at.some(([q,d])=>q!==p&&Math.abs(c[0]-d[0])+Math.abs(c[1]-d[1])===1))on.push(p.id);setlocks(on,!loud)}
function go(){wake();const L=fight([...lay(fam,0,mine),...lay(other(),1,foe)]);for(const p of P)p.lock=p.side?false:p.lock;mode='fight';frames=[];story=0;until=0;dir=tell(L);crowd(.4);$('set').hidden=true;$('run').hidden=false;T0=performance.now()}
async function swap(){beat=null;$('swap').disabled=$('go').disabled=true;ST[fam]=mine;fam=other();mine=ST[fam].map(c=>[...c]);await art();foe=newFoe();setup();$('swap').disabled=$('go').disabled=false}
let T0=0;function done(L){mode='end';$('run').hidden=true;$('end').hidden=false;$('res').textContent=L.win===0?'Won':'Lost';beat=L.win===0?mine.map(c=>[...c]):null;const f=frames.slice().sort((a,b)=>a-b);if(f.length)$('fps').textContent=`${Math.round(1000*f.length/f.reduce((a,b)=>a+b,0))} frames a second · slowest 1 in 20: ${Math.round(1000/f[f.length*.95|0])} · ${Math.round((performance.now()-T0)/1000)} s`}
$('go').onclick=go;$('swap').onclick=swap;$('mix').onclick=()=>{foe=newFoe();setup()};$('again').onclick=setup;$('next').onclick=()=>{foe=newFoe();setup()};$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'❚❚'};$('spd').onclick=()=>{speed=speed===1?1.5:speed===1.5?2.5:1;$('spd').textContent=speed+'×'};
const world=e=>{const s=Z0*cam.z;return[(e.clientX-W/2)/s+cam.x,(e.clientY-H/2)/s+cam.y]};
cv.addEventListener('pointerdown',e=>{if(mode!=='set')return;const[x,y]=world(e);let b=null,bd=190;for(const p of P)if(p&&!p.side){const d=Math.hypot(p.x-x,(p.y-110-y)*.8);if(d<bd){bd=d;b=p}}if(b){drag={p:b,ox:b.x-x,oy:b.y-y,x0:b.x,y0:b.y,c:null};cv.setPointerCapture?.(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=world(e);drag.p.x=x+drag.ox;drag.p.y=y+drag.oy;const cx=Math.floor(drag.p.x/CW),cy=Math.floor((drag.p.y-CH*.1)/CH);drag.c=cx>=0&&cx<3&&cy>=0&&cy<5?[cx,cy]:null});
const put=()=>{if(!drag)return;const p=drag.p,c=drag.c,o=mine[p.id];if(c){const w=mine.findIndex((m,i)=>i!==p.id&&m[0]===c[0]&&m[1]===c[1]);if(w>=0){mine[w]=o;[P[w].x,P[w].y]=px(...o)}mine[p.id]=c;dust(...px(...c),6,150,46,.4,0,.7);snd('step',.6)}[p.x,p.y]=px(...mine[p.id]);drag=null;relock(true)};
cv.addEventListener('pointerup',put);cv.addEventListener('pointercancel',put);
/* ---- loading */
const LOOK=/look/.test(location.hash);
const im=(k,u)=>new Promise((r,x)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{img[k]=i;r()});i.onerror=x;i.src=u});
async function art(){const need=[...new Set(SQ[fam])].map(k=>k+'_0').concat([...new Set(SQ[other()])].map(k=>k+'_1'));for(const k of Object.keys(img))if(/_[01]$/.test(k)&&!need.includes(k))delete img[k];await Promise.all(need.filter(k=>!img[k]).map(k=>im(k,`a/${k}.webp`)))}
(async()=>{try{J=await(await fetch('a/units.json')).json();for(const n of NAMES)fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>raw[n]=b).catch(()=>{});
 await Promise.all([['floor','a/floor.webp'],['dust','a/dust.webp'],['crack','a/crack.webp']].map(([k,u])=>im(k,u)));await art();
 $('load').hidden=true;setup();requestAnimationFrame(loop)}catch(e){$('load').textContent='The pieces did not load. Refresh to try again.';console.error(e)}})();
window.__g={swap,go,setup,step,draw,get mode(){return mode},get story(){return story},set foe(f){foe=f},set mine(m){mine=m},get L(){return P.map(p=>[p.key,p.men,p.lock])},P:()=>P};
})();
