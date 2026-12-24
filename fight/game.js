(()=>{
const $=q=>document.getElementById(q),cv=$('c'),g=cv.getContext('2d',{alpha:false});
const CW=268,CH=198,BW=8*CW,BH=5*CH,K=.66,PS=.83,FS=.6,FX=560,FY=430,TAU=6.2832;
const POINTS=75,sq=(...L)=>L.map(([key,x,y,men,pick])=>({key,x,y,men,pick}));
const START={legion:()=>sq(['shield',1,1,5,'pin'],['shield',1,2,5,'up'],['shield',1,3,5,'pin'],['javelin',0,2,3,'through'],['javelin',0,1,3,'fall']),warren:()=>sq(['runt',2,1,8,'drag'],['runt',2,2,8,'more'],['runt',2,3,8,'drag'],['sling',0,1,4,'heads'],['sling',0,3,4,'high'])};
const ST={legion:START.legion(),warren:START.warren()},KEYS=f=>START[f]().map(p=>p.key);
const costOf=L=>L.reduce((n,p)=>n+p.men*U[p.key].cost,0),copy=L=>L.map(p=>({...p}));
let fam='legion';const other=()=>fam==='legion'?'warren':'legion';
const px=(x,y)=>[(x+.5)*CW,(y+.66)*CH],lin=u=>u<0?0:u>1?1:u,S=u=>(u=lin(u))*u*(3-2*u),lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+Math.random()*(b-a);
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1)}return k[k.length-1][1]};
let W=0,H=0,dpr=1,Z0=.28,A={},img={},J,mode='load',P=[],story=0,real=0,speed=1,rate=1,hold=0,slow=0,paused=false,dir=null,until=0,cam={x:BW/2,y:BH/2-40,z:1},want={x:BW/2,y:BH/2-40,z:1},dim=0,wantDim=0,focus=[],fxp=[BW/2,BH/2],shake=0,DU=[],CH_=[],SP=[],NU=[],CR=[],FL=[],AR=[],foe=null,mine=copy(ST.legion),drag=null,frames=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';Z0=Math.min(W/(BW+90),H/(BH+215))}
addEventListener('resize',size);size();
/* ---- sound */
let late=[];let ac=null;const SN={};
const NAMES=['big','stab','fall','step','swing','flick','crowd','clank','lock','bite','pelt','hurl','skit','chit'];let raw={};
function wake(){if(ac){ac.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const m=ac.createDynamicsCompressor();m.connect(ac.destination);ac.out=m;for(const n of NAMES)if(raw[n])ac.decodeAudioData(raw[n].slice(0),b=>{SN[n]=b;if(n==='crowd'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;ac.cg=ac.createGain();ac.cg.gain.value=.10;s.connect(ac.cg);ac.cg.connect(ac.out);s.start()}},()=>{})}
function snd(n,v=1,r=1){if(!ac||!SN[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SN[n];s.playbackRate.value=r*rnd(.94,1.06);q.gain.value=v;s.connect(q);q.connect(ac.out);s.start()}
function crowd(v){if(!ac?.cg)return;const t=ac.currentTime,q=ac.cg.gain;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,.08);q.setTargetAtTime(.10,t+.5,.9)}
/* ---- pieces */
function make(k,side,x,y,id,men){const[X,Y]=px(x,y);return{id,key:k,side,x:X,y:Y,men:men??U[k].men[0],pick:null,face:side?-1:1,act:null,dk:0,ph:Math.random()*6,wh:0,lock:false,fell:0}}
const meta=p=>J[p.key],fr=(p,n)=>{const f=meta(p).f,m=Math.max(1,Math.min(p.men,meta(p).n));return f[m+n]?m+n:m+'s0'};
const FRS={melee:T=>[[0,'s0'],[T*.18,'w1'],[T*.40,'w2'],[T*.62,'w3'],[T-.05,'b0'],[T,'h3'],[T+.06,'p1'],[T+.26,'r1'],[T+.42,'r2'],[T+.56,'s0']],hurt:[[0,'f1'],[.05,'f2'],[.26,'f3'],[.44,'s0']]};
const pickf=(L,u)=>{let r=L[0][1];for(const[t,n]of L)if(u>=t)r=n;return r};
function pose(p){const rest=p.lock||(p.key==='shield'&&p.upAt!=null&&story-p.upAt<.9)?'l':'s0';let n=rest,x=p.x,y=p.y,z=0,a=0,sy=1+(p.key==='runt'?.018:.009)*Math.sin(story*(p.key==='runt'?5.2:2.8)+p.ph),al=1;const c=p.act;
 if(c){const u=story-c.t0;
  if(c.k==='move'){const N=c.pts.length-1,q=lin(u/c.d)*N,i=Math.min(N-1,Math.floor(q)),f=q-i,A_=c.pts[i],B=c.pts[i+1],h=p.key==='runt'?46:p.key==='sling'?34:20;n='s0';x=lerp(A_[0],B[0],S(f));y=lerp(A_[1],B[1],S(f));z=Math.sin(Math.PI*f)*h*(c.hop||1);a=p.face*(p.key==='shield'?.05:.10)*Math.sin(Math.PI*f)}
  else if(c.k==='strike'){n=pickf(FRS.melee(c.T),u);if(n==='s0')n=rest;const g1=S(u/(c.T*.6)),g2=S((u-c.T+.12)/.12),bk=1-S((u-c.T-.20)/.28),lu=c.lu;if(!c.far){x+=(c.dx-p.face*(22+lu))*g1*bk+p.face*(22+lu)*g2*bk;y+=c.dy*g1*bk;z=p.key==='runt'?Math.sin(Math.PI*lin((u-c.T+.2)/.2))*54:0}else x-=p.face*14*g1*bk-p.face*30*g2*bk;if(u>c.T+.6)p.act=null}
  else if(c.k==='hurt'){n=pickf(FRS.hurt,u);if(n==='s0')n=rest;const o=1-Math.pow(1-lin(u/.24),2.6),b=S((u-.30)/.34);x+=c.d*c.pw*o*(1-b);y+=c.dy*o*(1-b);z=c.pw*.22*Math.sin(Math.PI*lin(u/.2));if(u>.7)p.act=null}
  else if(c.k==='haul'){const q=S(u/c.d);n='f2';x=lerp(c.x0,c.x1,q);y=lerp(c.y0,c.y1,q);a=c.s*.10*Math.sin(Math.PI*lin(u/c.d))}
  else if(c.k==='hold'){const o=Math.exp(-u*9)*Math.sin(Math.min(1,u*30)*1.57);x+=c.d*26*o;a=c.d*.035*o;if(u>.5)p.act=null}
  else if(c.k==='set'){const v=1-S(u/.16);z=v*26;sy=1+.07*Math.sin(lin((u-.14)/.2)*Math.PI)*-1;if(u>.4)p.act=null}
 }
 if(p.low){sy*=.84;if(!c)n='f3'}
 return{n:fr(p,n),x,y,z,a,sy,al}}
function sprite(p,q,o){const im=img[p.key+'_'+p.side],r=meta(p).f[q.n];if(!r)return;if(!im)return;const[X,Y,w,h,ax,ay]=r;g.save();g.translate(q.x,q.y-q.z);if(q.a)g.rotate(q.a);g.scale(p.face*PS/K,q.sy*PS/K);if(o!==undefined)g.globalAlpha=o;g.drawImage(im,X,Y,w,h,-ax,-ay,w,h);g.restore()}
/* the pack is nailed down: spears driven through the front of its base, leaning every way */
function spears(p,q){const u=S((story-p.pinAt)/.14);for(const[x,y,r,l]of[[-62,18,-.42,186],[-8,30,.16,204],[56,20,.5,178]]){g.save();g.translate(q.x+x,q.y+y);g.rotate(r);g.translate(0,-(1-u)*190);g.globalAlpha=u;g.fillStyle='#120b06';g.fillRect(-6.5,-l,13,l);g.fillStyle='#a8743a';g.fillRect(-4.5,-l+2,9,l-30);g.fillStyle='#d9a25c';g.fillRect(-4.5,-l+2,3,l-30);g.fillStyle='#d5dbe0';g.beginPath();g.moveTo(-9,-34);g.lineTo(9,-34);g.lineTo(3,0);g.lineTo(-3,0);g.fill();g.restore()}}
/* ---- wreckage */
const COL={shield:['#27477a','#1d355c','#96989c','#a8763c'],javelin:['#27477a','#c8b896','#96989c'],runt:['#8a6a44','#d8ccaa','#7c2a22'],sling:['#6a5a40','#2a5a4c','#d8ccaa']};
function burst(x,y,n,d,p,pw){const c=COL[p.key];for(let i=0;i<n;i++){const v=rnd(180,1050)*pw,a=rnd(-1.2,1.2);CH_.push({t:story,x:x+rnd(-26,26),y:y+rnd(-14,14),z:rnd(60,220),vx:d*v*Math.cos(a)*(Math.random()<.25?-.5:1),vy:rnd(-170,210),vz:rnd(150,1000)*pw,s:rnd(4,13)*(Math.random()<.1?2.2:1),k:[.13,.2,.32,.55][Math.random()*4|0],c:c[Math.random()*c.length|0],w:rnd(-20,20)})}}
function dust(x,y,n,v,r,a=.5,dx=0,l=1){for(let i=0;i<n;i++){const q=TAU*i/n+rnd(-.3,.3),w=v*rnd(.5,1.1);DU.push({t:story,x,y,vx:w*Math.cos(q)+dx,vy:w*Math.sin(q)*.36-rnd(0,40),r:r*rnd(.7,1.4),a:a*rnd(.6,1),l:l*rnd(.7,1.2),o:rnd(0,6)})}}
const num=(x,y,n,s)=>NU.push({r:real,x,y,n,s});
/* ---- the telling: a list of beats, read one after another */
function drop(t,n,fd,hv,ix){for(let k=0;k<n;k++){const o=J[t.key].ord,w=o[Math.max(0,o.length-t.men-n+k)]; /* the frames were drawn with this man gone next */FL.push({t:story,x:t.x+rnd(-46,40),y:t.y+rnd(-14,20),d:fd,V:rnd(.72,1.05)*(hv?1:.86),n:'m'+w,p:t})}}
function setlocks(on,quiet){const s=new Set(on);let nw=0;for(const p of P){const l=s.has(p.id)&&p.men>0;if(l&&!p.lock){nw++;p.act={k:'set',t0:story};if(!quiet)dust(p.x,p.y+10,5,110,38,.35,0,.6)}p.lock=l}if(nw&&!quiet)snd('lock',.75);return nw}
function*tell(L){let up=null;const by=id=>P[id],left=L.log.filter(q=>q.k==='hit'&&q.n).length;let seen=0;yield .45;
 for(let i=0;i<L.log.length;i++){const e=L.log[i];
  if(e.k==='lock'){if(setlocks(e.on))yield .22;continue}
  const a=by(e.a);
  if(e.k==='move'){const pts=[[a.x,a.y],...e.path.map(q=>px(...q))],R=a.key==='runt',d=(R?.15:.22)*e.path.length+.03,end=pts[pts.length-1];if(Math.abs(end[0]-a.x)>9)a.face=Math.sign(end[0]-a.x);a.act={k:'move',t0:story,pts,d};let j=i+1;while(L.log[j]&&L.log[j].k==='lock')j++;const nx=L.log[j],own=nx&&(nx.k==='hit'||nx.k==='split')&&nx.a===e.a;
   if(own)look([a],end,1.10,.3);else wide();snd(R?'skit':'step',R?.7:.5);if(R&&Math.random()<.4)snd('chit',.35);yield d*(own?1:.55);if(own){a.x=end[0];a.y=end[1];a.act=null;dust(a.x,a.y+8,5,140,42,.35,0,.6)}else{const A_=a,E_=end;late.push([story+d*.45,()=>{A_.x=E_[0];A_.y=E_[1];if(A_.act?.k==='move')A_.act=null;home(A_);dust(A_.x,A_.y+8,5,140,42,.35,0,.6);snd('step',.4)}])}continue}
  if(['round','die','unpin','headsoff','held','fastoff'].includes(e.k)){if(e.k==='unpin')by(e.t).pinned=false;if(e.k==='headsoff')by(e.t).low=false;continue}
  if(e.k==='pin'){while(late.length)yield .05;const t=by(e.t);t.pinned=true;t.pinAt=story;a.act={k:'set',t0:story};look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],1.25,.35);snd('lock',.9);snd('stab',.5,.8);dust(t.x,t.y+12,8,150,46,.45,0,.7);shake=Math.max(shake,7);yield .42;continue}
  if(e.k==='heads'){const t=by(e.t);t.low=true;dust(t.x,t.y+10,5,90,36,.3,0,.5);yield .1;continue}
  if(e.k==='up'){up=a;continue}
  if(e.k==='step'){while(late.length)yield .05;const B1=px(e.x,e.y);a.act={k:'move',t0:story,pts:[[a.x,a.y],B1],d:.24,hop:1.4};look([a],B1,1.15,.3);snd('step',.7);yield .24;[a.x,a.y]=B1;a.act=null;dust(a.x,a.y+8,6,150,44,.4,0,.6);continue}
  if(e.k==='join'){a.men=e.men;continue}
  if(e.k==='spawn'){while(late.length)yield .05;const[bx,byy]=px(e.x,e.y),sx=e.side?BW+160:-160,b=make(e.key,e.side,0,0,e.a,e.men);b.x=sx;b.y=byy;P[e.a]=b;const d=.35+Math.abs(bx-sx)/1800;b.act={k:'move',t0:story,pts:[[sx,byy],[(sx+bx)/2,byy],[bx,byy]],d};look([b],[bx,byy],1.12,.25);snd('skit',.9);snd('chit',.8);yield d;b.x=bx;b.y=byy;b.act=null;home(b);dust(bx,byy+8,7,160,46,.4,0,.7);yield .1;continue}
  if(e.k==='more'){look([a],[a.x,a.y],1.2,.3);const bx=a.side?BW+80:-80,g3=make('runt',a.side,0,0,-1,3);g3.x=bx;g3.y=a.y;g3.act={k:'move',t0:story,pts:[[bx,a.y],[(bx+a.x)/2,a.y-30],[a.x,a.y]],d:.55};P.push(g3);snd('skit',.8);snd('chit',.7);yield .55;P.pop();a.men=e.men;a.fell=0;dust(a.x,a.y+8,7,170,46,.4,0,.7);yield .15;continue}
  if(e.k==='drag'){while(late.length)yield .05;const t=by(e.t),A1=px(e.x,e.y),B1=px(e.tx,e.ty),fd=Math.sign(t.x-a.x)||a.face;a.face=fd;look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],1.4,.5);yield .26;a.act={k:'strike',t0:story,T:.3,dx:(t.x-a.x)*.35,dy:(t.y-a.y)*.35,lu:0};snd('chit',.8);yield .3;snd('bite',.8);shake=Math.max(shake,8);const d=.46;a.act={k:'move',t0:story,pts:[[a.x,a.y],A1],d,hop:.35};t.act={k:'haul',t0:story,x0:t.x,y0:t.y,x1:B1[0],y1:B1[1],d,s:-fd};for(let q=0;q<4;q++){dust(lerp(t.x,B1[0],q/4),lerp(t.y,B1[1],q/4)+10,4,120,44,.45,0,.8);snd('step',.45,.8);yield d/4}[a.x,a.y]=A1;[t.x,t.y]=B1;a.act=t.act=null;dust(...B1,8,190,54,.45,0,.8);yield .12;continue}
  if(e.k==='split'){while(late.length)yield .05;const t=by(e.t),[bx,byy]=px(e.x,e.y);a.men=e.men;a.fell=0;const b=make('runt',a.side,0,0,e.b,e.to);b.fell=0;b.x=a.x;b.y=a.y;P[e.b]=b;const over=[(a.x+bx)/2+(Math.abs(bx-a.x)<20?a.face*90:0),Math.min(a.y,byy)+(byy===a.y?-CH*.85:(byy-a.y)*.5)];b.act={k:'move',t0:story,pts:[[a.x,a.y],over,[bx,byy]],d:.42,hop:1.5};look([a,b,t],[t.x,t.y],1.22,.35);snd('chit',.8);snd('skit',.8);yield .42;b.x=bx;b.y=byy;b.act=null;b.face=Math.abs(t.x-bx)>9?Math.sign(t.x-bx):a.face;dust(bx,byy+8,7,170,46,.4,0,.7);snd('step',.6);yield .08;continue}
  while(late.length)yield .05;
  const t=by(e.t),kill=e.men<=0;if(e.n)seen++;
const guard=up;up=null;if(guard)guard.upAt=story;
const last=seen===left&&e.n>0,big=last||kill||e.d>=U[t.key].hp*2;let fd=Math.sign(t.x-a.x)||a.face;if(Math.abs(t.x-a.x)<40)fd=a.face;a.face=fd;if(!t.lock||Math.abs(t.x-a.x)>40)t.face=-fd;
  const far=e.far,T=far?.44:a.key==='runt'?.40:.52,D=a.key==='runt'?196:a.key==='shield'?244:206;
  look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],far?1.06:last?1.62:big?1.34:1.2,big?.5:.36);
  const high=e.by==='high',thr=e.by==='through';
  if(thr){const f0=L.log[i-1]&&by(L.log[i-1].t),n=Math.min(4,a.men);for(let q=0;q<n;q++)AR.push({t:story+q*.03,d:.13,x0:(f0?f0.x:a.x),y0:(f0?f0.y:a.y)-rnd(80,140),x1:t.x-fd*30,y1:t.y-rnd(70,140),h:8,k:a.key});snd('hurl',.6,1.2);yield .13}
  else if(far){a.act={k:'strike',t0:story,T,dx:0,dy:0,lu:0,far:1};yield T-.12;snd('hurl',.8);yield .12;const n=a.men,fl=(high?.5:.17)+Math.hypot(t.x-a.x,t.y-a.y)/5200;if(high)wide();for(let q=0;q<n;q++)AR.push({t:story+q*.035,d:fl,x0:a.x+fd*rnd(60,110),y0:a.y-rnd(150,190),x1:t.x-fd*rnd(20,60),y1:t.y-rnd(70,150),h:high?620:a.key==='sling'?70:110,k:a.key});yield fl}
  else{a.act={k:'strike',t0:story,T,dx:t.x-fd*D-a.x,dy:t.y+(a.y>t.y+30?26:a.y<t.y-30?-22:4)-a.y,lu:a.key==='shield'?34:20};yield T-.16;snd(a.key==='runt'?'chit':'flick',a.key==='runt'?.5:.8);yield .16}
  /* raised shields: sparks along the rim, and half of what was thrown skips off over their heads */
  if(guard){guard.upAt=story;snd('clank',.75,1.1);for(const o of[-34,8,44])SP.push({r:real,x:t.x+o-fd*20,y:t.y-150+Math.abs(o)*.4,s:.34,q:Math.random()*99,c:1});for(let q=0;q<3;q++)AR.push({t:story,d:.42,x0:t.x-fd*30,y0:t.y-120,x1:t.x+fd*rnd(-60,150),y1:t.y+rnd(-30,60),h:rnd(130,220),k:a.key})}
  const ix=t.x-fd*46,iy=t.y;
  if(!e.n&&e.lock){hold=.05/speed;shake=Math.max(shake,8);snd('clank',.95);t.act={k:'hold',t0:story,d:fd};t.wh=real+.05;SP.push({r:real,x:ix,y:iy-105,s:.62,q:Math.random()*99,c:1});dust(ix,iy+12,4,130,36,.3,-fd*60,.5);if(!far)a.act={k:'strike',t0:story-T-.1,T,dx:a.act.dx,dy:a.act.dy,lu:0};yield .32;home(a);continue}
  t.men=e.men;t.wh=real+.07;hold=(last?.24:big?.12:e.n?.05:.025)/speed;shake=Math.max(shake,last?32:big?20:9);snd(far?'pelt':a.key==='runt'?'bite':'stab',.9);if(big)snd('big',last?.8:.4,1.2);crowd(last?1:kill?.6:big?.35:.16);
  burst(ix,iy,Math.round((big?26:e.n?12:5)+4*e.n),fd,t,big?.8:.5);dust(ix,iy+14,big?11:6,big?420:220,big?78:50,.45,fd*90,1);SP.push({r:real,x:ix,y:iy-105,s:big?.8:.5,q:Math.random()*99});drop(t,e.n,fd,big);
  if(kill){t.gone=true;t.lock=false}else t.act={k:'hurt',t0:story,d:fd,dy:0,pw:big?130:e.n?70:44};
  if((last||kill)&&!still)slow=story+(last?.6:.22);
  yield last?1.5:kill?.62:big?.46:.32;home(a);if(!kill)home(t);}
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
 for(const[p,q]of V){sprite(p,q,q.al);if(p.pinned)spears(p,q);if(p.dk>.02){g.globalCompositeOperation='multiply';sprite(p,q,p.dk);if(p.dk>.5)sprite(p,q,(p.dk-.5)*1.2);g.globalCompositeOperation='source-over'}if(p.wh>real){g.globalCompositeOperation='lighter';sprite(p,q,.75);g.globalCompositeOperation='source-over'}}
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
let lt=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000||.016);if(mode==='fight'&&!paused&&lt)frames.push(t-lt);lt=t;if(!LOOK){step(dt);if(sel!==null)drawP();else draw()}}
/* ---- choosing */
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const lay=(L,s)=>L.map(p=>({...p,side:s,x:s?COLS-1-p.x:p.x}));
const cells=()=>{const c=[];for(let x=0;x<3;x++)for(let y=0;y<ROWS;y++)c.push([x,y]);return shuffle(c)};
/* any legal squad: the five packs, sized at random until the points are gone */
const any=(f,free)=>{const L=KEYS(f).map(key=>({key,men:U[key].men[0],pick:PRO[key].picks?PRO[key].picks[Math.random()*2|0].id:undefined}));let left=POINTS-costOf(L);for(let i=0;i<60&&left>0;i++){const p=L[Math.random()*5|0],u=U[p.key];if(p.men<u.men[1]&&u.cost<=left){p.men++;left-=u.cost}}
 const c=cells(),used=new Set();for(const p of L){const front=U[p.key].reach===1,q=c.find(q=>!used.has(q+'')&&(free||(front?q[0]>0:q[0]<2)));used.add(q+'');[p.x,p.y]=q}return L};
/* a foe worth fighting: neither hopeless nor a gift */
let beat=null;
/* you won with this: the next one has studied it */
function answer(){for(let t=0;t<1500;t++){const p=any(other());if(fight([...lay(beat,0),...lay(p,1)]).win===1)return p}return null}
function newFoe(){const f=other();if(beat){const a=answer();beat=null;if(a)return a}let best=null,bd=9;for(let t=0;t<16;t++){const p=any(f);let w=0;for(let i=0;i<24;i++)w+=fight([...lay(any(fam),0),...lay(p,1)]).win===0;const d=Math.abs(w/24-.42);if(d<bd){bd=d;best=p}if(d<.06)break}return best}
function setup(){mode='set';paused=false;$('pause').textContent='❚❚';dir=null;late=[];story=0;until=0;hold=0;slow=0;rate=1;DU=[];CH_=[];SP=[];NU=[];AR=[];FL=[];CR=[];foe??=newFoe();P=[...lay(mine,0),...lay(foe,1)].map((q,i)=>make(q.key,q.side,q.x,q.y,i,q.men));relock();wide();cam={...want};dim=0;purse();$('set').hidden=false;$('run').hidden=true;$('end').hidden=true;$('fps').textContent=''}
/* the wall shows while you place it */
function relock(loud){const at=P.filter(p=>!p.side).map((p,i)=>[p,[mine[i].x,mine[i].y]]),on=[];if(fam==='legion')for(const[p,c]of at)if(p.key==='shield'&&at.some(([q,d])=>q!==p&&Math.abs(c[0]-d[0])+Math.abs(c[1]-d[1])===1))on.push(p.id);setlocks(on,!loud)}
function go(){wake();const L=fight([...lay(mine,0),...lay(foe,1)]);for(const p of P)p.lock=p.side?false:p.lock;mode='fight';purse();frames=[];story=0;until=0;dir=tell(L);crowd(.4);$('set').hidden=true;$('run').hidden=false;T0=performance.now()}
async function swap(){const B=['swap','go','mix'];if($('swap').disabled)return;for(const b of B)$(b).disabled=true;put();const was=fam;ST[fam]=mine;fam=other();try{const need=await art();beat=null;mine=copy(ST[fam]);foe=newFoe();setup();clear(need)}catch(e){fam=was;console.error(e)}for(const b of B)$(b).disabled=false}
let T0=0;function done(L){mode='end';$('run').hidden=true;$('end').hidden=false;$('res').textContent=L.win===0?'Won':'Lost';beat=L.win===0?copy(mine):null;const f=frames.slice().sort((a,b)=>a-b);if(f.length)$('fps').textContent=`${Math.round(1000*f.length/f.reduce((a,b)=>a+b,0))} frames a second · slowest 1 in 20: ${Math.round(1000/f[f.length*.95|0])} · ${Math.round((performance.now()-T0)/1000)} s`}
$('go').onclick=go;$('swap').onclick=swap;$('mix').onclick=()=>{foe=newFoe();setup()};$('again').onclick=setup;$('next').onclick=()=>{foe=newFoe();setup()};$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'❚❚'};$('spd').onclick=()=>{speed=speed===1?1.5:speed===1.5?2.5:1;$('spd').textContent=speed+'×'};
const world=e=>{const s=Z0*cam.z;return[(e.clientX-W/2)/s+cam.x,(e.clientY-H/2)/s+cam.y]};
cv.addEventListener('pointerdown',e=>{if(mode!=='set'||$('swap').disabled)return;const[x,y]=world(e);let b=null,bd=190;for(const p of P)if(p&&!p.side){const d=Math.hypot(p.x-x,(p.y-110-y)*.8);if(d<bd){bd=d;b=p}}if(b){drag={p:b,ox:b.x-x,oy:b.y-y,x0:b.x,y0:b.y,c:null,sx:e.clientX,sy:e.clientY,far:0};cv.setPointerCapture?.(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.far&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<9)return;drag.far=1;const[x,y]=world(e);drag.p.x=x+drag.ox;drag.p.y=y+drag.oy;const cx=Math.floor(drag.p.x/CW),cy=Math.floor((drag.p.y-CH*.1)/CH);drag.c=cx>=0&&cx<3&&cy>=0&&cy<5?[cx,cy]:null});
const put=()=>{if(!drag)return;if(!drag.far){drag=null;return}const p=drag.p,c=drag.c,me=mine[p.id],o=[me.x,me.y];if(c){const w=mine.findIndex((m,i)=>i!==p.id&&m.x===c[0]&&m.y===c[1]);if(w>=0){[mine[w].x,mine[w].y]=o;[P[w].x,P[w].y]=px(...o)}[me.x,me.y]=c;dust(...px(...c),6,150,46,.4,0,.7);snd('step',.6)}[p.x,p.y]=px(me.x,me.y);drag=null;relock(true)};
cv.addEventListener('pointerup',()=>{const t=drag&&!drag.far?drag.p.id:null;put();if(t!==null)openP(t)});cv.addEventListener('pointercancel',put);
/* ---- a piece's profile: every number is read from the rules. sel = which of my five */
const pc=$('fig'),pg=pc.getContext('2d'),BIG={};let sel=null,bigAt=null;
const spare=()=>POINTS-costOf(mine);
function purse(){const n=spare();$('pts').innerHTML=`<b>${n}</b> points left`;$('pts').hidden=!(mode==='set');$('pts').classList.toggle('none',n===0)}
const shown=(k,m)=>Math.min(m,J[k].n);
function figure(G,k,side,f_,cx,by,sc,flip){const im=img[k+'_'+side],f=J[k].f;if(!im)return;for(const n of['shadow',f_]){const q=f[n];if(!q)continue;G.save();G.translate(cx,by);G.scale(flip?-sc/K:sc/K,sc/K);G.drawImage(im,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);G.restore()}}
/* the sharp portraits come one at a time, when first asked for */
const big=n=>{if(!BIG[n]){BIG[n]=new Image();BIG[n].src=`a/big/${n}.webp`}return BIG[n]};
async function openP(v){sel=v;bigAt??=await(await fetch('a/big/place.json')).json();$('pro').hidden=false;fill()}
const ACTS=['first','second','third','last'];
/* health and damage on one scale for every piece: a notch a man, and an empty notch for the next one you could buy */
const bar=(each,m,max,all)=>`<div class="bar">${Array.from({length:m},()=>`<i style="width:${100*each/all}%"></i>`).join('')}${m<max?`<i class="next" style="width:${100*each/all}%"></i>`:''}</div>`;
function fill(){const me=mine[sel],k=me.key,i=PRO[k],u=U[k],m=me.men,A=Object.values(U).filter(q=>q.men),speeds=[...new Set(Object.keys(PRO).map(q=>U[q].sp))].sort((a,b)=>b-a);
 const top=q=>Math.max(...Object.keys(PRO).map(z=>U[z][q]*U[z].men[1])),t=i.trick();
 $('pn').textContent=i.name;$('ps').textContent='★'.repeat(i.stars);$('pro').dataset.fam=fam;
 $('pst').innerHTML=`<div class="n"><span>Health</span><b>${u.hp*m}</b>${bar(u.hp,m,u.men[1],top('hp'))}<span>Damage</span><b>${u.dmg*m}</b>${bar(u.dmg,m,u.men[1],top('dmg'))}</div><div class="s"><span>Reach</span><b>${u.reach}</b><span>Move</span><b>${u.move}</b><span>Acts</span><b>${ACTS[speeds.indexOf(u.sp)]}</b></div>`;
 $('ptn').textContent=t[0];$('ptt').textContent=t[1];
 $('ppk').innerHTML=i.picks.map(q=>`<button data-p="${q.id}" aria-pressed="${me.pick===q.id}"><b>${q.name}</b><p>${q.text}</p></button>`).join('');
 $('pc').innerHTML=`<b>${m}</b> men`;$('pcost').innerHTML=`${u.cost} points a man, <b>${spare()}</b> left`;$('less').disabled=m<=u.men[0];$('more').disabled=m>=u.men[1]||u.cost>spare();
 $('less').onclick=()=>more(-1);$('more').onclick=()=>more(1);for(const b of $('ppk').children)b.onclick=()=>{me.pick=b.dataset.p;snd('lock',.35);fill()};
 mini();trickPic();psize();for(const d of[-1,1])if(m+d>=u.men[0]&&m+d<=u.men[1])big(k+'_'+(m+d))}
function more(d){const me=mine[sel];me.men+=d;P[sel].men=me.men;snd('step',.6);purse();fill()}
/* where this pack stands: my five on my fifteen squares */
function mini(){const w=$('mini');w.innerHTML='';mine.forEach((p,i)=>{const b=document.createElement('button');b.style.gridColumn=p.x+1;b.style.gridRow=p.y+1;b.textContent=p.men;b.setAttribute('aria-label',PRO[p.key].name);b.setAttribute('aria-pressed',i===sel);b.dataset.k=p.key;b.onclick=()=>{sel=i;fill()};w.append(b)})}
/* the trick, shown with the pieces themselves */
function trickPic(){const c=$('ptp'),b=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3),G=c.getContext('2d'),w=c.width=b.width*d,h=c.height=b.height*d,k=mine[sel].key,sd=x=>KEYS(fam).includes(x)?0:1,sc=h/430;
 const say=(t,x,y)=>{G.font=`800 ${17*d}px Bitter,Georgia,serif`;G.textAlign='center';G.lineJoin='round';G.lineWidth=4*d;G.strokeStyle='#120b06';G.strokeText(t,x,y);G.fillStyle='#ffd58a';G.fillText(t,x,y)};
 if(k==='shield'){const s2=sc*.92;figure(G,k,sd(k),'4l',w*.27,h*.84,s2);figure(G,k,sd(k),'4l',w*.70,h*.84,s2);say(`−${T.lock}`,w*.27,h*.2);say(`−${T.lock}`,w*.72,h*.2)}
 if(k==='javelin'){figure(G,k,sd(k),'3h3',w*.25,h*.82,sc);figure(G,'shield',sd('shield'),'4l',w*.70,h*.82,sc);say(`+${T.wall}`,w*.24,h*.24)}
 if(k==='runt'){const s2=sc*.8;figure(G,'shield',sd('shield'),'4s0',w*.5,h*.80,s2,sd('shield'));figure(G,k,sd(k),'3s0',w*.17,h*.84,s2);figure(G,k,sd(k),'3s0',w*.84,h*.84,s2,1);say(`+${T.side}`,w*.5,h*.22)}
 if(k==='sling'){const s2=sc*.8;figure(G,k,sd(k),'3h3',w*.18,h*.82,s2);figure(G,'shield',sd('shield'),'4s0',w*.84,h*.78,s2,sd('shield'));figure(G,'runt',sd('runt'),'3s0',w*.60,h*.86,s2);say(`+${T.pile}`,w*.5,h*.24)}}
function psize(){const b=pc.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3),w=Math.round(b.width*d),h=Math.round(b.height*d);if(pc.width!==w||pc.height!==h){pc.width=w;pc.height=h}}
let had=null;
function drawP(){if(sel===null||!bigAt)return;const w=pc.width,h=pc.height,p=mine[sel],n=p.key+'_'+p.men,im=big(n);if(im.complete&&im.naturalWidth)had=n;pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,w,h);if(!had)return;
 const[ax,ay,iw,ih]=bigAt[had],d=w/pc.clientWidth,floor=h*.80,L=w*.27,R_=w*.985,sc=Math.min((R_-L)/960,(floor-6*d)/930),cx=L+(R_-L)/2-(iw/2-ax)*sc,q=pg.createRadialGradient(w*.62,h*.5,0,w*.62,h*.5,h*.62);
 q.addColorStop(0,'#c98f4a66');q.addColorStop(.55,'#7a4d2430');q.addColorStop(1,'#0000');pg.fillStyle=q;pg.fillRect(0,0,w,h);
 const e=pg.createRadialGradient(0,0,0,0,0,1);e.addColorStop(0,'#000d');e.addColorStop(.6,'#0008');e.addColorStop(1,'#0000');pg.save();pg.translate(cx+12*d,floor-(ih-ay)*sc*.45);pg.scale(440*sc,150*sc);pg.fillStyle=e;pg.fillRect(-1,-1,2,2);pg.restore();
 const y=1+.005*Math.sin(real*2.6),by=floor-(ih-ay)*sc;pg.imageSmoothingQuality='high';pg.save();pg.translate(cx,by);pg.drawImage(BIG[had],-ax*sc,-ay*sc*y,iw*sc,ih*sc*y);pg.restore()}
$('px').onclick=()=>{sel=null;$('pro').hidden=true};addEventListener('resize',()=>sel!==null&&(psize(),trickPic()));
/* ---- loading */
const LOOK=/look/.test(location.hash);
const im=(k,u)=>new Promise((r,x)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{img[k]=i;r()});i.onerror=x;i.src=u});
async function art(){const need=[...new Set(KEYS(fam))].map(k=>k+'_0').concat([...new Set(KEYS(other()))].map(k=>k+'_1'));await Promise.all(need.filter(k=>!img[k]).map(k=>im(k,`a/${k}.webp`)));return need}
/* the old side's pictures go only once its pieces are off the board */
const clear=need=>{for(const k of Object.keys(img))if(/_[01]$/.test(k)&&!need.includes(k))delete img[k]};
(async()=>{try{J=await(await fetch('a/units.json')).json();for(const n of NAMES)fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>raw[n]=b).catch(()=>{});
 await Promise.all([['floor','a/floor.webp'],['dust','a/dust.webp'],['crack','a/crack.webp']].map(([k,u])=>im(k,u)));await art();
 $('load').hidden=true;setup();requestAnimationFrame(loop)}catch(e){$('load').textContent='The pieces did not load. Refresh to try again.';console.error(e)}})();
window.__g={openP,drawP,swap,go,setup,step,draw,get mode(){return mode},get story(){return story},set foe(f){foe=f},get mine(){return mine},set mine(m){mine=m},get foe(){return foe},any,START,get L(){return P.map(p=>[p.key,p.men,p.lock])},P:()=>P};
})();
