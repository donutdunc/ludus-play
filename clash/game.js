(()=>{
const $=q=>document.getElementById(q),cv=$('c'),g=cv.getContext('2d',{alpha:false});
const CW=268,CH=198,BW=9*CW,BH=6*CH,K=.66,PS=.83,FS=.6,FX=560,FY=430,TAU=6.2832;
const MINE=['horde_grol','horde_smith','horde_bolt','riff_bouncer','riff_widow','riff_bow'],THEIRS=['legion_centurion','legion_soldier','legion_rank','warren_kresh','warren_third','warren_ix'];
const START={horde_grol:[2,2],horde_smith:[2,4],horde_bolt:[0,3],riff_bouncer:[1,1],riff_widow:[1,5],riff_bow:[0,0]};
const px=(x,y)=>[(x+.5)*CW,(y+.66)*CH],lin=u=>u<0?0:u>1?1:u,S=u=>(u=lin(u))*u*(3-2*u),lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+Math.random()*(b-a);
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1)}return k[k.length-1][1]};
let W=0,H=0,dpr=1,Z0=.28,A={},img={},J,mode='load',P=[],story=0,real=0,speed=1,rate=1,hold=0,slow=0,paused=false,dir=null,until=0,cam={x:BW/2,y:BH/2-40,z:1},want={x:BW/2,y:BH/2-40,z:1},dim=0,wantDim=0,focus=[],fxp=[BW/2,BH/2],shake=0,DU=[],CH_=[],SP=[],NU=[],CR=[],FL=[],AR=[],foe=null,mine={...START},drag=null,frames=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';Z0=Math.min(W/(BW+90),H/(BH+215))}
addEventListener('resize',size);size();
/* ---- sound */
let ac=null;const SN={};
const NAMES=['big','chop','stab','shot','fall','step','swing','flick','grab','crowd'];let raw={};
function wake(){if(ac){ac.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const m=ac.createDynamicsCompressor();m.connect(ac.destination);ac.out=m;for(const n of NAMES)if(raw[n])ac.decodeAudioData(raw[n].slice(0),b=>{SN[n]=b;if(n==='crowd'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;ac.cg=ac.createGain();ac.cg.gain.value=.10;s.connect(ac.cg);ac.cg.connect(ac.out);s.start()}},()=>{})}
function snd(n,v=1,r=1){if(!ac||!SN[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SN[n];s.playbackRate.value=r*rnd(.94,1.06);q.gain.value=v;s.connect(q);q.connect(ac.out);s.start()}
function crowd(v){if(!ac?.cg)return;const t=ac.currentTime,q=ac.cg.gain;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,.08);q.setTargetAtTime(.10,t+.5,.9)}
/* ---- pieces */
function make(k,side,x,y,id){const[X,Y]=px(x,y),u=U[k];return{id,key:k,side,x:X,y:Y,hp:u.gang??u.hp,men:u.gang||0,face:side?-1:1,act:null,dk:0,see:1,ph:Math.random()*6,red:-9,wh:0}}
const meta=p=>J[p.key],nm=(p,n)=>{const f=meta(p).f,m=p.men&&p.men<4?p.men:'';return f[m+n]?m+n:f[n]?n:m+'s0'};
const HV=T=>[[0,0],[T*.52,7],[T-.17,10],[T-.075,11.3],[T,13],[T+.05,14.5],[T+.22,18],[T+.55,24],[T+.8,30]];
const SF=[0,1.5,3,5,7,9,10,13,14.5,16,18,21,24,27,30],FF=[0,.7,1.5,2.7,4,6,8,10,12,14.5,17.5],near=(L,v)=>L.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
const strikeFrame=(p,u,T)=>{const m=meta(p),kd=m.kind;
 if(kd==='heavy'||kd==='chop'||kd==='stab'){const f=kf(u,HV(T));if(f>10.15&&f<12.98)return f<11.2?'b0':f<12.2?'b1':'b2';return's'+near(SF,f)}
 const L=m.L??=Object.keys(m.f).filter(k=>/^s\d+$/.test(k)).map(k=>+k.slice(1)).sort((a,b)=>a-b),h=m.hit;if(m.f.b0&&u>T-.05&&u<T&&!(p.men&&p.men<4))return'b0';const f=kf(u,[[0,0],[T-.05,h-1],[T,h],[T+.2,h+4],[T+.8,L[L.length-1]]]);if(p.men&&p.men<4)return's'+near([0,5,9,10,11,12,13,16,20,24],f);return's'+near(L,f)};
const foldFrame=(p,u)=>meta(p).f['f1.5']?'f'+near(FF,kf(u,[[0,1.5],[.14,4],[.34,7],[.62,12],[1,17.5]])):'f'+near(p.men&&p.men<4?[1,3,5]:[0,1,2,3,5,7,9],kf(u,[[0,1],[.1,2],[.55,9]]));
function pose(p){let n='s0',x=p.x,y=p.y,z=0,a=0,sy=1+.010*Math.sin(story*2.8+p.ph),mid=false,al=1;const c=p.act;
 if(c){const u=story-c.t0;
  if(c.k==='move'){const N=c.pts.length-1,q=lin(u/c.d)*N,i=Math.min(N-1,Math.floor(q)),f=q-i,A_=c.pts[i],B=c.pts[i+1];x=lerp(A_[0],B[0],S(f));y=lerp(A_[1],B[1],S(f));z=Math.sin(Math.PI*f)*34;a=p.face*.09*Math.sin(Math.PI*f);if(u>=c.d){p.act=null}}
  else if(c.k==='strike'){n=strikeFrame(p,u,c.T);const g1=S(u/(c.T*.6)),g2=S((u-c.T+.14)/.14),bk=1-S((u-c.T-.34)/.34),lu=c.lu;x+=(c.dx-p.face*(26+lu)*(1-0))*g1*bk+p.face*(26+lu)*g2*bk;y+=c.dy*g1*bk;if(Math.abs(c.dx)+Math.abs(c.dy)>60)z=Math.abs(Math.sin(Math.PI*lin(u/(c.T*.6))))*22;if(u>c.T+.8)p.act=null}
  else if(c.k==='shot'){n=strikeFrame(p,u,c.T);x-=p.face*26*(S((u-c.T)/.05)-S((u-c.T-.08)/.3));if(u>c.T+.8)p.act=null}
  else if(c.k==='hurt'){n=foldFrame(p,u);const o=1-Math.pow(1-lin(u/.34),2.6),b=S((u-.42)/.42);x+=c.d*c.pw*o*(1-b);y+=c.dy*o*(1-b);z=c.pw*.30*Math.sin(Math.PI*lin(u/.24));a=c.d*.10*c.pw/190*Math.sin(Math.PI*lin(u/.34));if(u>1)p.act=null}
  else if(c.k==='die'){const f=meta(p).f;n=f.f4?'f4':p.men?'1f3':'f2';const V=c.V,T=c.T,Gv=2*V*1.0/T,w=u-T;x+=c.d*(V*Math.min(u,T)*c.h+(w>0?80*(1-Math.exp(-w*5)):0));y+=6*lin(u/T);z=w<0?V*u-Gv*u*u/2:Math.abs(Math.sin(Math.min(1,w/.24)*Math.PI))*26;a=c.d*(1.5*(1-Math.pow(1-lin(u/T),1.5))+(w>0?.05*Math.sin(w*24)*Math.exp(-w*7):0));al=1-S((u-T-1.1)/.5);if(al<=0)p.gone=true;sy=1}
 }
 return{n:nm(p,n),x,y,z,a,sy,al}}
function sprite(p,q,o){const im=img[p.key+'_'+p.side],r=meta(p).f[q.n];if(!r)return;const[X,Y,w,h,ax,ay]=r;g.save();g.translate(q.x,q.y-q.z);if(q.a)g.rotate(q.a);g.scale(p.face*PS/K,q.sy*PS/K);if(o!==undefined)g.globalAlpha=o;g.drawImage(im,X,Y,w,h,-ax,-ay,w,h);g.restore()}
/* ---- wreckage */
const COL={horde:['#7a5a38','#4e3a22','#8a8a8c'],riff:['#c8b896','#7a5030','#8c6a44'],legion:['#27477a','#1d355c','#96989c'],warren:['#d8ccaa','#4a4a50','#7c5a3a']};
function burst(x,y,n,d,p,pw){const c=COL[p.key.split('_')[0]];for(let i=0;i<n;i++){const v=rnd(180,1050)*pw,a=rnd(-1.2,1.2);CH_.push({t:story,x:x+rnd(-26,26),y:y+rnd(-14,14),z:rnd(60,220),vx:d*v*Math.cos(a)*(Math.random()<.25?-.5:1),vy:rnd(-170,210),vz:rnd(150,1000)*pw,s:rnd(4,13)*(Math.random()<.1?2.2:1),k:[.13,.2,.32,.55][Math.random()*4|0],c:c[Math.random()*c.length|0],w:rnd(-20,20)})}}
function dust(x,y,n,v,r,a=.5,dx=0,l=1){for(let i=0;i<n;i++){const q=TAU*i/n+rnd(-.3,.3),w=v*rnd(.5,1.1);DU.push({t:story,x,y,vx:w*Math.cos(q)+dx,vy:w*Math.sin(q)*.36-rnd(0,40),r:r*rnd(.7,1.4),a:a*rnd(.6,1),l:l*rnd(.7,1.2),o:rnd(0,6)})}}
const num=(x,y,n,s)=>NU.push({r:real,x,y,n,s});
/* ---- the telling: a list of beats, read one after another */
function*tell(L){const by=id=>P[id];let hits=L.log.filter(q=>q.k==='hit').length,seen=0;yield .35;
 for(let i=0;i<L.log.length;i++){const e=L.log[i],a=by(e.a);
  if(e.k==='move'){const pts=[[a.x,a.y],...e.path.map(q=>px(...q))],d=.19*e.path.length+.04;a.face=Math.abs(pts[pts.length-1][0]-a.x)>9?Math.sign(pts[pts.length-1][0]-a.x):a.face;a.act={k:'move',t0:story,pts,d};const nx=L.log[i+1],own=nx&&nx.k==='hit'&&nx.a===e.a;
   if(own)look([a],pts[pts.length-1],1.12,.45);else if(!(nx&&nx.k==='move'))wide();snd('step',.5);const end=pts[pts.length-1],t0=story;yield d*.5;if(e.path.length>1)snd('step',.4);yield d*.5;a.x=end[0];a.y=end[1];a.act=null;dust(a.x,a.y+8,6,150,46,.4,0,.7);snd('step',.55);if(!own){if(!(nx&&nx.k==='move')){yield .12;home(a)}else yield .02}continue}
  seen++;const t=by(e.t),m=meta(a),kill=e.hp<=0,last=seen===hits,big=last||kill||e.n>=6||e.men>=2,shot=m.kind==='shot'||e.far;let fd=Math.sign(t.x-a.x)||a.face;if(Math.abs(t.x-a.x)<40)fd=a.face;a.face=fd;t.face=-fd;
  const T=shot?.5:m.kind==='heavy'?(big?.86:.74):m.kind==='stab'?.46:.56,D=Math.max(205,Math.min((m.reach-88)*PS,330));
  look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],shot?1.06:last?1.72:big?1.5:1.27,big?.62:.45);
  if(shot){a.act={k:m.kind==='shot'?'shot':'strike',t0:story,T,dx:0,dy:0,lu:0};yield T;const fr=m.fr||[150,200],sx=a.x+fd*fr[0]*PS,sy=a.y-fr[1]*PS;snd('shot',.9);AR.push({t:story,d:.13,x0:sx,y0:sy,x1:t.x-fd*30,y1:t.y-122,k:a.key});yield .13}
  else{const cx=t.x-fd*D,cy=t.y+4;a.act={k:'strike',t0:story,T,dx:cx-a.x,dy:cy-a.y,lu:m.kind==='heavy'?40:24};
   if(m.kind==='chop'){yield T*.62;snd('grab',.7);dust(a.x+a.act.dx+fd*90,t.y+8,4,120,40,.3,0,.6);yield T*.22;snd('flick',.7);yield T*.16}
   else{yield T-(m.kind==='heavy'?.36:.18);if(m.kind==='heavy'&&big)rate=.62;snd(m.kind==='heavy'?'swing':'flick',.8);yield m.kind==='heavy'?.28:.12;rate=1;if(m.kind==='heavy'){snd('step',.7);dust(a.x+a.act.dx,t.y+12,6,200,54,.4,fd*40,.7)}yield m.kind==='heavy'?.08:.06}}
  // it lands
  const hv=m.kind==='heavy'&&!shot,ix=t.x-fd*42,iy=t.y,pw=hv?1:.6;t.hp=e.hp;t.red=real;t.wh=real+.07;hold=(last?.24:big?.15:.07)/speed;shake=Math.max(shake,last?34:hv?(big?28:17):big?16:8);snd(shot?'stab':m.kind==='stab'?'stab':hv?'big':'chop',big?1:.75);if(big)snd('big',hv?.4:.35,1.25);crowd(last?1:kill?.7:big?.45:.2);
  num(t.x+fd*20,t.y-(t.key==='horde_grol'?285:262),e.n,last?1.25:big?1:.7);burst(ix,iy,Math.round((big?46:20)*pw+4),fd,t,big?1:.65);dust(ix,iy+14,hv?14:7,hv?560:260,hv?96:58,.5,fd*110,1.1);SP.push({r:real,x:ix,y:iy-108,s:hv?1:.6,q:Math.random()*99});
  if(hv&&big){CR.push({t:story,x:ix,y:iy+16,s:kill?1.1:.9});CR.push&&CR.length>9&&CR.shift()}
  const gang=!!U[t.key].gang;if(gang){const lost=e.men;for(let k=0;k<lost;k++){FL.push({t:story,x:t.x+rnd(-50,40),y:t.y+rnd(-10,20),d:fd,V:rnd(.8,1.1),n:'m'+((4-t.men+k)%4),p:t})}t.men=e.hp;if(kill){t.gone=true;t.men=0}else t.act={k:'hurt',t0:story,d:fd,dy:0,pw:hv?240:150}}
  else if(kill)t.act={k:'die',t0:story,d:fd,V:hv||last?900:640,T:hv||last?.78:.6,h:hv||last?.95:.6};
  else t.act={k:'hurt',t0:story,d:fd,dy:0,pw:hv?270:shot?90:150};
  if(big&&!still)slow=story+(last?.55:.3);
  if(kill&&!gang){const q=t.act;yield q.T||.3;if(q.k==='die'){snd('fall',hv||last?1:.6);shake=Math.max(shake,hv||last?22:10);const ex=t.x+fd*q.V*q.T*q.h+fd*40;dust(ex,t.y+10,hv||last?18:9,hv||last?460:240,hv||last?104:64,.6,0,1.3);burst(ex,t.y,12,fd,t,.45)}yield last?1.3:.4}
  else yield big?.62:.44;
  home(a);if(!kill)home(t)}
 wide();yield .8;done(L)}
const home=p=>{if(p.hp>0)p.face=p.side?-1:1};
function look(f,c,z,d){focus=f;fxp=c;want={x:lerp(BW/2,c[0],z>1.05?.86:.4),y:lerp(BH/2-40,c[1]-110,z>1.05?.8:.3),z};wantDim=d}
function wide(){focus=[];want={x:BW/2,y:BH/2-46,z:1};wantDim=0}
/* ---- one frame */
const NF="800 40px Bitter,Georgia,serif",txt=(s,x,y,k,c,o)=>{g.save();g.translate(x,y);g.scale(k,k);g.font=NF;g.textAlign='center';g.lineJoin='round';g.lineWidth=11;g.strokeStyle=o||'#0c0a09';g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()};
function draw(){const sc=Z0*cam.z,k=dpr*sc,sx=shake>.3?rnd(-1,1)*shake:0,sy=shake>.3?rnd(-1,1)*shake*.8:0;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#0c0907';g.fillRect(0,0,cv.width,cv.height);
 g.setTransform(k,0,0,k,cv.width/2-(cam.x+sx)*k,cv.height/2-(cam.y+sy)*k);
 g.drawImage(img.floor,-FX/FS,-FY/FS,img.floor.width/FS,img.floor.height/FS);
 for(const c of CR){const w=img.crack.width/.7*.82*c.s,h=img.crack.height/.7*.82*c.s;g.globalAlpha=.9*(1-S((story-c.t-9)/4));g.drawImage(img.crack,c.x-w/2,c.y-h/2,w,h)}
 if(mode==='set'){g.globalAlpha=1;if(drag){for(let x=0;x<3;x++)for(let y=0;y<6;y++){const on=drag.c&&drag.c[0]===x&&drag.c[1]===y;g.fillStyle=on?'#f0c06a55':'#f0c06a1c';g.fillRect(x*CW+5,y*CH+5,CW-10,CH-10)}}
  const q=g.createLinearGradient(3*CW,0,5*CW,0);q.addColorStop(0,'#0c090700');q.addColorStop(1,'#0c0907f4');g.fillStyle=q;g.fillRect(3*CW,-900,BW+2000,BH+1800)}
 const V=P.filter(p=>!p.gone&&!(mode==='set'&&p.side)).map(p=>[p,pose(p)]).sort((a,b)=>a[1].y-b[1].y);
 for(const[p,q]of V){const im=img[p.key+'_'+p.side],r=meta(p).f.shadow;if(!im||!r)continue;g.save();g.globalAlpha=.9*q.al*(1-.4*lin(q.z/300));g.translate(q.x,q.y);g.scale(PS/K,PS/K);g.drawImage(im,r[0],r[1],r[2],r[3],-r[4],-r[5],r[2],r[3]);g.restore()}
 g.globalAlpha=1;
 if(dim>.02){const R=780/cam.z**.3,q=g.createRadialGradient(fxp[0],fxp[1]-40,R*.25,fxp[0],fxp[1]-40,R*1.5);q.addColorStop(0,'rgba(6,5,4,0)');q.addColorStop(.6,`rgba(6,5,4,${.42*dim})`);q.addColorStop(1,`rgba(6,5,4,${.8*dim})`);g.fillStyle=q;const w=W/sc,h=H/sc;g.fillRect(cam.x-w/2-60,cam.y-h/2-60,w+120,h+120)}
 for(const s of SP){const d=(real-s.r)*3.1;if(d<1){g.globalAlpha=.26*(1-d);g.strokeStyle='#ffe2b4';g.lineWidth=16*(1-d)+2;const r=(70+470*(1-Math.pow(1-d,2.4)))*s.s;g.beginPath();g.ellipse(s.x,s.y+122,r,r*.42,0,0,TAU);g.stroke()}}
 const dusts=f=>{for(const d of DU){const u=story-d.t;if(u>d.l||(d.vy>0)!==f)continue;const e=(1-Math.exp(-u*4.2))/4.2,r=d.r*(.55+1.5*Math.sqrt(u/d.l));g.globalAlpha=d.a*Math.pow(1-u/d.l,1.3)*Math.min(1,u*20+.3);g.save();g.translate(d.x+d.vx*e,d.y+d.vy*e-20*u);g.rotate(d.o+u*.5);g.drawImage(img.dust,-r,-r*.8,r*2,r*1.6);g.restore()}};
 dusts(false);g.globalAlpha=1;
 for(const f of FL){const u=story-f.t,T=.72*f.V,V_=840*f.V,G=2*V_/T,w=u-T,r=meta(f.p).f[f.n],im=img[f.p.key+'_'+f.p.side],x=f.x+f.d*(640*f.V*Math.min(u,T)+(w>0?110*(1-Math.exp(-w*4.5)):0)),z=w<0?V_*u-G*u*u/2:Math.abs(Math.sin(Math.min(1,w/.26)*Math.PI))*30,a=f.d*(w<0?(u/T)*(TAU*.75+0):TAU*.75);if(w>0&&!f.hit){f.hit=1;snd('fall',.35,1.3);dust(x,f.y+6,8,220,62,.5,f.d*40,.8)}const al=1-S((w-1)/.5);if(al<=0){f.off=1;continue}g.save();g.globalAlpha=al;g.translate(x,f.y-z-125+Math.min(1,u/T)*80);g.rotate(a);g.scale(-f.d*PS/K,PS/K);g.drawImage(im,r[0],r[1],r[2],r[3],-r[4]+15*K,-r[5]+165*K,r[2],r[3]);g.restore()}
 for(const[p,q]of V){sprite(p,q,q.al);if(p.dk>.02){g.globalCompositeOperation='multiply';sprite(p,q,p.dk);if(p.dk>.5)sprite(p,q,(p.dk-.5)*1.2);g.globalCompositeOperation='source-over'}if(p.wh>real){g.globalCompositeOperation='lighter';sprite(p,q,.75);g.globalCompositeOperation='source-over'}}
 for(const[p,q]of V){if(p.act?.k!=='die'&&p.hp>0&&q.z<60){const d=real-p.red;g.globalAlpha=1-.6*p.dk;txt(String(p.hp),q.x-(p.side?-1:1)*92,q.y+34-q.z*.3,(1.05/Math.pow(cam.z,.55))*(1+.55*Math.exp(-d*6)),d<.45?'#ff7a56':'#fff0d8');g.globalAlpha=1}}
 for(const a of AR){const u=(story-a.t)/a.d;if(u>1)continue;const x=lerp(a.x0,a.x1,u),y=lerp(a.y0,a.y1,u),b=Math.atan2(a.y1-a.y0,a.x1-a.x0);g.save();g.translate(x,y);g.rotate(b);if(a.k==='warren_ix'){g.globalAlpha=.9;g.fillStyle='#b98cf0';g.beginPath();g.ellipse(-30,0,70,13,0,0,TAU);g.fill();g.fillStyle='#f4e8ff';g.beginPath();g.arc(20,0,15,0,TAU);g.fill()}else{g.globalAlpha=.35;g.fillStyle='#fff0d0';g.fillRect(-260,-4,220,8);g.globalAlpha=1;g.fillStyle='#8a6238';g.fillRect(-60,-4,110,8);g.fillStyle='#d8dadc';g.beginPath();g.moveTo(78,0);g.lineTo(46,-11);g.lineTo(46,11);g.fill()}g.restore()}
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
 DU=DU.filter(q=>story-q.t<q.l);CH_=CH_.filter(q=>story-q.t<2.7);SP=SP.filter(q=>real-q.r<.4);NU=NU.filter(q=>(real-q.r)*speed<1);AR=AR.filter(q=>story-q.t<q.d);FL=FL.filter(q=>!q.off);CR=CR.filter(q=>story-q.t<13)}
let lt=0;function loop(t){const dt=Math.min(.05,(t-lt)/1000||.016);if(mode==='fight'&&!paused&&lt)frames.push(t-lt);lt=t;if(!LOOK){step(dt);draw()}requestAnimationFrame(loop)}
/* ---- choosing */
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function newFoe(){const o={},far=THEIRS.filter(k=>U[k].reach>1),near_=shuffle(THEIRS.filter(k=>U[k].reach<2)),rows=shuffle([0,1,2,3,4,5]);near_.forEach((k,i)=>{const y=rows[i];o[k]=[6+(y+(rows[0]&1))%2,y]});const b=shuffle([0,1,2,3,4,5]);far.forEach((k,i)=>o[k]=[8,b[i]]);return o}
function setup(){mode='set';paused=false;dir=null;story=0;until=0;hold=0;slow=0;rate=1;DU=[];CH_=[];SP=[];NU=[];AR=[];FL=[];CR=[];foe??=newFoe();P=[...MINE.map(k=>[k,0,mine[k]]),...THEIRS.map(k=>[k,1,foe[k]])].map(([k,s,c],i)=>make(k,s,c[0],c[1],i));wide();cam={...want};dim=0;$('set').hidden=false;$('run').hidden=true;$('end').hidden=true;$('fps').textContent=''}
function go(){wake();const L=fight([...MINE.map(k=>({key:k,side:0,x:mine[k][0],y:mine[k][1]})),...THEIRS.map(k=>({key:k,side:1,x:foe[k][0],y:foe[k][1]}))]);mode='fight';frames=[];story=0;until=0;dir=tell(L);crowd(.4);$('set').hidden=true;$('run').hidden=false;T0=performance.now()}
let T0=0;function done(L){mode='end';$('run').hidden=true;$('end').hidden=false;$('res').textContent=L.win===0?'Won':'Lost';const f=frames.slice().sort((a,b)=>a-b);if(f.length)$('fps').textContent=`${Math.round(1000*f.length/f.reduce((a,b)=>a+b,0))} frames a second · slowest 1 in 20: ${Math.round(1000/f[f.length*.95|0])} · ${Math.round((performance.now()-T0)/1000)} s`}
$('go').onclick=go;$('mix').onclick=()=>{foe=newFoe();setup()};$('again').onclick=setup;$('next').onclick=()=>{foe=newFoe();setup()};$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'❚❚'};$('spd').onclick=()=>{speed=speed===1?1.5:speed===1.5?2.5:1;$('spd').textContent=speed+'×'};
const world=e=>{const s=Z0*cam.z;return[(e.clientX-W/2)/s+cam.x,(e.clientY-H/2)/s+cam.y]};
cv.addEventListener('pointerdown',e=>{if(mode!=='set')return;const[x,y]=world(e);let b=null,bd=190;for(const p of P)if(!p.side){const d=Math.hypot(p.x-x,(p.y-110-y)*.8);if(d<bd){bd=d;b=p}}if(b){drag={p:b,ox:b.x-x,oy:b.y-y,x0:b.x,y0:b.y,c:null};cv.setPointerCapture?.(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=world(e);drag.p.x=x+drag.ox;drag.p.y=y+drag.oy;const cx=Math.floor(drag.p.x/CW),cy=Math.floor((drag.p.y-CH*.1)/CH);drag.c=cx>=0&&cx<3&&cy>=0&&cy<6?[cx,cy]:null});
const drop=()=>{if(!drag)return;const p=drag.p,c=drag.c,o=mine[p.key];if(c){const w=MINE.find(k=>k!==p.key&&mine[k][0]===c[0]&&mine[k][1]===c[1]);if(w){mine[w]=o;const q=P.find(z=>z.key===w&&!z.side);[q.x,q.y]=px(...o)}mine[p.key]=c;dust(...px(...c),6,150,46,.4,0,.7);snd('step',.6)}[p.x,p.y]=px(...mine[p.key]);drag=null};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
/* ---- loading */
const LOOK=/look/.test(location.hash);
const im=(k,u)=>new Promise((r,x)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{img[k]=i;r()});i.onerror=x;i.src=u});
(async()=>{try{J=await(await fetch('a/units.json')).json();for(const n of NAMES)fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>raw[n]=b).catch(()=>{});
 let n=0;const all=[['floor','a/floor.webp'],['dust','a/dust.webp'],['crack','a/crack.webp'],...MINE.map(k=>[k+'_0',`a/${k}_0.webp`]),...THEIRS.map(k=>[k+'_1',`a/${k}_1.webp`])];await Promise.all(all.map(([k,u])=>im(k,u).then(()=>{$('load').textContent=`Setting the pieces… ${++n} of ${all.length}`})));
 $('load').hidden=true;setup();requestAnimationFrame(loop)}catch(e){$('load').textContent='The pieces did not load. Refresh to try again.';console.error(e)}})();
window.__g={go,setup,step,draw,get mode(){return mode},get story(){return story},set foe(f){foe=f},P:()=>P};
})();
