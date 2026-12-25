/* THE ARENA: pieces, camera, sound, the telling of a fight, one frame. Knows nothing about squads or menus.
   Uses fight() results from sim.js. Entry points at the bottom. */
const $=q=>document.getElementById(q),cv=$('c'),g=cv.getContext('2d',{alpha:false});
const CW=268,CH=198,BW=8*CW,BH=5*CH,K=.66,PS=.77,FS=.6,FX=560,FY=430,TAU=6.2832;
/* every other row stands a little to one side, so a piece is not dead behind the one in front of it */
const JOG=26,px=(x,y)=>[(x+.5)*CW+(y&1?JOG:-JOG),(y+.66)*CH],lin=u=>u<0?0:u>1?1:u,S=u=>(u=lin(u))*u*(3-2*u),lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+Math.random()*(b-a);
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1)}return k[k.length-1][1]};
let W=0,H=0,dpr=1,Z0=.28,A={},img={},J,mode='load',P=[],story=0,real=0,speed=1,rate=1,hold=0,slow=0,paused=false,dir=null,until=0,cam={x:BW/2,y:BH/2-40,z:1},want={x:BW/2,y:BH/2-40,z:1},dim=0,wantDim=0,focus=[],fxp=[BW/2,BH/2],shake=0,DU=[],CH_=[],SP=[],NU=[],CR=[],FL=[],AR=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* EX: figures on their way into a pack, not pieces.  HO: holes.  MO: earth thrown up by the Digger.  runs: beats being told.  QUIET: no sound and no particles (Skip).  MUTE: no sound */
let EX=[],HO=[],MO=[],runs=[],frames=[],QUIET=false;
let MUTE=false;
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';Z0=Math.min(W/(BW+90),H/(BH+215))}
addEventListener('resize',size);size();
/* ---- sound */
let ac=null;const SN={};
const NAMES=['big','stab','fall','step','swing','flick','crowd','clank','lock','bite','pelt','hurl','skit','chit','horn','roar','crack','dig','slam'];let raw={};
/* a sound is made ready as it arrives if the player has already touched the screen, and otherwise at his first touch */
const hear=n=>ac.decodeAudioData(raw[n].slice(0),b=>{SN[n]=b;if(n==='crowd'){const s=ac.createBufferSource();s.buffer=b;s.loop=true;ac.cg=ac.createGain();ac.cg.gain.value=.10;s.connect(ac.cg);ac.cg.connect(ac.out);s.start()}},()=>{});
function wake(){if(ac){ac.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const m=ac.createDynamicsCompressor();ac.top=ac.createGain();m.connect(ac.top);ac.top.connect(ac.destination);ac.out=m;for(const n of NAMES)if(raw[n])hear(n)}
function snd(n,v=1,r=1){if(QUIET||MUTE||!ac||!SN[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SN[n];s.playbackRate.value=r*rnd(.94,1.06);q.gain.value=v;s.connect(q);q.connect(ac.out);s.start()}
function crowd(v){if(QUIET||!ac?.cg)return;const t=ac.currentTime,q=ac.cg.gain;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,.08);q.setTargetAtTime(.10,t+.5,.9)}
/* ---- pieces */
/* a piece whose pictures are not made yet borrows a man of its own family */
const skin=k=>J[k]?k:U[k].fam==='legion'?'shield':k==='brute'&&J.kresh?'kresh':'runt',single=p=>U[p.key].men[1]===1;
/* figures that stand taller or wider than their picture alone would give; 1 when the art is its own */
const STAND={kresh:1.7,brute:1.8,ix:1.35,eggs:1.5,digger:1.35,legate:1.22,centurion:1.12};
function make(k,side,x,y,id,men,pick){const[X,Y]=px(x,y),m=men??U[k].men[0];return{id,key:k,side,x:X,y:Y,men:m,max:m,hp:m*U[k].hp,pick:pick??null,face:side?-1:1,act:null,dk:0,ph:Math.random()*6,wh:0,lock:false,fell:0,sink:0,sinkTo:0,blood:0,spent:0,slide:0,bloodAt:-9,scars:0,seed:Math.random()*1e4|0,skinned:J[k]?1:skin(k)==='kresh'?.92:STAND[k]||1,q:{n:'',x:X,y:Y,z:0,a:0,sy:1,al:1}}}
const picOf=p=>p.im||(p.im=img[skin(p.key)+'_'+p.side]);
const meta=p=>J[skin(p.key)],FALL={o1:'w3',c1:'w1',c2:'w2',c3:'w1',x0:'s0',l:'s0',g:'f3',w3:'w2',w2:'w1',w1:'s0',p1:'h3',h3:'s0',b0:'w3',r1:'r2',r2:'s0',f2:'f1',f3:'s0',f1:'s0'},
 fr=(p,n)=>{const f=meta(p).f,m=Math.max(1,Math.min(p.men,meta(p).n));if(p.hatched){const x=n==='s0'||n==='x0'?'1x0':'1x'+n;if(f[x])return x}while(n&&!f[m+n])n=FALL[n];return m+(n||'s0')};
/* how long the arm takes to come down, and how far off the blow is struck */
const WT={runt:.31,sling:.32,javelin:.34,shield:.36,spearman:.35,standard:.44,centurion:.42,legate:.44,digger:.35,eggs:.42,ix:.34,kresh:.58,brute:.54},
 RD={runt:184,shield:228,spearman:284,kresh:266,brute:230,eggs:211,legate:234,centurion:220,standard:215};
const melee=T=>[[0,'s0'],[T*.14,'w1'],[T*.36,'w2'],[T*.60,'w3'],[T-.05,'b0'],[T,'h3'],[T+.06,'p1'],[T+.24,'r1'],[T+.38,'r2'],[T+.50,'s0']],
 HURT=[[0,'f1'],[.05,'f2'],[.24,'f3'],[.40,'s0']];
const pickf=(L,u)=>{let r=L[0][1];for(let i=0;i<L.length;i++)if(u>=L[i][0])r=L[i][1];return r};
/* what is left of a single fighter, 1 to 0 */
const vigour=p=>p.hp/(p.max*U[p.key].hp);
function restPose(p){if(p.raised)return'w3';if(p.stunned)return'g';if(p.lock||p.fast||p.low&&p.key==='shield'||(p.key==='shield'&&p.upAt!=null&&story-p.upAt<.9))return'l';
 if(p.key==='kresh'&&p.blood&&(p.blood>=6||vigour(p)>=.3))return p.blood>=8?'w3':p.blood>=4?'w2':'w1';if(p.key==='eggs'&&p.hatched)return'x0';if(p.low)return'f3';if(single(p)&&vigour(p)<.45)return'g';return's0'}
function pose(p){const rs=restPose(p),runt=p.key==='runt',q=p.q;let n=rs,x=p.x,y=p.y,z=0,a=0,sy=1+(runt?.018:.009)*Math.sin(story*(runt?5.2:2.8)+p.ph),c=p.act;
 if(single(p)){const w=1-vigour(p);if(w>.25){a-=p.face*.115*S((w-.25)/.6);sy-=.02*w;sy+=.012*w*Math.sin(story*4.4+p.ph)}}
 if(p.blood){const s=Math.min(1,p.blood/12),b=story-p.bloodAt;x+=Math.sin(story*47+p.ph)*3.2*s;sy*=1+.05*s+.07*Math.exp(-b*5)*Math.sin(Math.min(1,b*14)*1.57)}
 if(p.fast)a+=p.face*.03
 if(p.jolt!=null){const u=story-p.jolt;if(u<.5)a+=Math.sin(u*44)*.045*(1-u/.5)*(p.joltp||1)}
 if(c){const u=story-c.t0;
  if(c.k==='move'){const N=c.pts.length-1,v=lin(u/c.d)*N,i=Math.min(N-1,Math.floor(v)),f=v-i,A_=c.pts[i],B=c.pts[i+1],h=runt?46:p.key==='sling'?34:single(p)?14:20;n=p.raised?'w3':p.blood?rs:'s0';const e=N>1?f:S(f);x=lerp(A_[0],B[0],e);y=lerp(A_[1],B[1],e);z=Math.sin(Math.PI*f)*h*(c.hop||1);a+=p.face*(p.key==='shield'?.05:.09)*Math.sin(Math.PI*f)*(c.lean??1)}
  /* fx,fy: where he starts from when he has not gone home since his last blow */
  else if(c.k==='strike'){n=pickf(c.F,u);if(n==='s0')n=rs;if(n==='b0'&&p.key==='standard')n='w3';const T=c.T,g1=S(u/(T*.6)),g2=S((u-T+.12)/.12),m=c.m||0,bk=1-S((u-T-.17-.10*m)/.26),lu=c.lu;if(!c.far){x+=(c.fx||0)*(1-g1)+(c.dx-p.face*(22+lu))*g1*bk+p.face*(22+lu)*g2*bk;y+=(c.fy||0)*(1-g1)+c.dy*g1*bk;a-=p.face*(.05+.10*m)*g1*(1-g2);a+=p.face*.10*m*g2*bk;z=runt?Math.sin(Math.PI*lin((u-T+.2)/.2))*54:0}else x-=p.face*14*g1*bk-p.face*30*g2*bk;if(u>T+.5+.1*m)p.act=null}
  /* struck: the base is shoved along the floor, further and slower home the harder it was */
  else if(c.k==='hurt'){const m=c.m||0;n=pickf(HURT,u*(1-.3*m));if(n==='s0')n=rs;const o=1-Math.pow(1-lin(u/(.16+.10*m)),2.6),b=S((u-.20-.20*m)/(.26+.12*m));x+=c.d*c.pw*o*(1-b);z=c.pw*.07*Math.sin(Math.PI*lin(u/.16));a+=c.d*(.03+.13*m)*o*(1-b);if(u>.5+.35*m)p.act=null}
  /* a blow that did not bite: the arm is thrown back off the shields */
  else if(c.k==='glance'){const o=1-Math.pow(1-lin(u/.12),2),b=S((u-.17)/.22);n=u<.07?'h3':u<.2?'f1':u<.32?'r2':rs;x+=(c.x-c.d*78*o)*(1-b);y+=(c.y+c.v*30*o)*(1-b);a-=c.d*.15*o*(1-b);if(u>.4)p.act=null}
  else if(c.k==='knee'){n='f3';const o=S(u/.12);sy*=1-.2*o;a+=c.d*.13*o;x+=c.d*20*o}
  /* up on its toes and down like a dropped stone */
  else if(c.k==='drop'){z=u<.12?64*S(u/.12):64*Math.max(0,1-Math.pow((u-.12)/.07,2));n=u<.19?'s0':rs;sy*=u<.19?1.03:1-.10*Math.exp(-(u-.19)*9);if(u>.5)p.act=null}
  else if(c.k==='haul'){const v=S(u/c.d);n=c.n||'f2';x=lerp(c.x0,c.x1,v);y=lerp(c.y0,c.y1,v);a+=c.s*.10*Math.sin(Math.PI*lin(u/c.d))}
  else if(c.k==='strain'){const v=Math.abs(Math.sin(u*c.w))*Math.exp(-u*1.2);n=c.n;x+=c.d*c.pw*v;a+=c.d*.05*v;if(u>c.l)p.act=null}
  else if(c.k==='hold'){const o=Math.exp(-u*9)*Math.sin(Math.min(1,u*30)*1.57);x+=c.d*26*o;a+=c.d*.035*o;if(u>.4)p.act=null}
  else if(c.k==='set'){const v=1-S(u/.16);z=v*26;sy*=1-.07*Math.sin(lin((u-.14)/.2)*Math.PI);if(u>.4)p.act=null}
  else if(c.k==='order'){n=u<.09?'w1':'o1';const v=S(u/.14);z=c.slam?0:0;sy*=1+.04*v*(1-S((u-c.d+.12)/.12));if(c.slam)sy*=1-.08*Math.sin(lin((u-.12)/.16)*Math.PI);if(u>c.d)p.act=null}
  else if(c.k==='climb'){n=meta(p).f['1c1']&&p.key==='digger'?pickf(c.F,u):'f1';z=Math.sin(Math.PI*lin(u/c.d))*c.h;if(u>c.d)p.act=null}
 }
 if(p.low)sy*=.82;else if(p.fast)sy*=.95;
 if(p.raised&&(!c||c.k==='set')){a-=p.face*.10;x-=p.face*20}
 /* when one act cuts into another he is carried across, not switched */
 if(c!==p.la){const r=(p.lx??x)-x,v=(p.ly??y)-y;p.rx=Math.abs(r)<200&&Math.abs(v)<150?r:0;p.ry=p.rx?v:0;p.rt=story;p.la=c}
 if(p.rx||p.ry){const k=Math.exp(-(story-p.rt)*17);if(k<.02)p.rx=p.ry=0;else{x+=p.rx*k;y+=p.ry*k}}
 p.lx=x;p.ly=y;if(Math.abs(p.slide)>1){x+=p.slide;a+=p.slide*.0007}
 q.n=fr(p,n);q.x=x;q.y=y;q.z=z;q.a=a;q.sy=sy;q.al=1;return q}

/* A single fighter wears his wounds: gouges cut through the paint to raw wood, grime climbing, and on Kresh the blood he is saving. Made on a small canvas of his own, redrawn only when the picture changes. */
const RS=(s,i)=>{const v=Math.sin(s*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)};
const rimC=document.createElement('canvas');
function worn(p,n){const im=picOf(p),f=meta(p).f,r=f[n],b=p.key==='kresh'?Math.min(6,p.blood/2):0,key=n+'|'+p.scars+'|'+b;if(!p.wc){let w=0,h=0;for(const k in f){w=Math.max(w,f[k][2]);h=Math.max(h,f[k][3])}p.wc=document.createElement('canvas');p.wc.width=Math.ceil(w)+2;p.wc.height=Math.ceil(h)+2;p.wg=p.wc.getContext('2d')}
 if(p.wk===key)return p.wc;p.wk=key;const c=p.wg,[X,Y,w,h,ax,ay]=r;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,p.wc.width,p.wc.height);c.drawImage(im,X,Y,w,h,0,0,w,h);c.globalCompositeOperation='source-atop';
 const big=Math.min(1.25,(f['1s0']||f['8s0']||r)[3]/250);
 if(p.scars){const s=p.scars/8;let q=c.createLinearGradient(0,ay,0,ay-230*big);q.addColorStop(0,`rgba(20,10,5,${.3*s})`);q.addColorStop(1,`rgba(20,10,5,${.04*s})`);c.fillStyle=q;c.fillRect(0,0,w,ay-8)}
 /* blood on wood: it starts on the maul head and runs down in streaks, darkening the paint under it and leaving the face clear; a hot rim only when he is full */
 if(b){const s=b/6,F=x=>x>ax-6*big&&x<ax+78*big;c.globalCompositeOperation='multiply';const q0=c.createLinearGradient(0,0,0,h*(.18+.34*s));q0.addColorStop(0,`rgba(150,26,16,${.3+.36*s})`);q0.addColorStop(1,'rgba(150,26,16,0)');c.fillStyle=q0;c.fillRect(0,0,w,h);
  for(let i=0;i<30;i++){const R=k=>RS(p.seed+i*3,k+50),x=R(1)*w,t=(4+R(2)*9)*big;let l=h*(.12+.16*R(3)+s*(.08+.34*R(4)*R(4)));if(F(x))l=Math.min(l,ay-215*big+30*R(5));if(l<8)continue;const y=l*.25*R(6),d=(R(7)-.5)*14*big,q=c.createLinearGradient(0,y,0,l);q.addColorStop(0,'rgba(132,18,12,0)');q.addColorStop(.25,'rgba(132,18,12,.9)');q.addColorStop(.8,'rgba(120,14,10,.8)');q.addColorStop(1,'rgba(120,14,10,0)');c.fillStyle=q;c.globalAlpha=.26+.2*s;c.beginPath();c.moveTo(x-t,y);c.lineTo(x+t*.8,y);c.lineTo(x+d+t*.5,l*.6);c.lineTo(x+d+t*.25,l);c.lineTo(x+d-t*.3,l*.96);c.lineTo(x+d-t*.7,l*.55);c.fill()}
  c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(im,X,Y,w,h,0,0,w,h);c.globalCompositeOperation='source-atop';
  if(b>=5){const r=rimC.getContext('2d');rimC.width=p.wc.width;rimC.height=p.wc.height;r.drawImage(im,X,Y,w,h,0,0,w,h);r.globalCompositeOperation='destination-out';r.drawImage(im,X,Y,w,h,-2,3,w,h);r.globalCompositeOperation='source-in';const q=r.createLinearGradient(0,0,0,ay-20);q.addColorStop(0,'rgba(255,118,40,.8)');q.addColorStop(1,'rgba(255,70,16,0)');r.fillStyle=q;r.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';c.drawImage(rimC,0,0);c.globalCompositeOperation='source-atop'}}
 for(let i=0;i<p.scars;i++){const R=k=>RS(p.seed+i*7,k),gx=ax+(R(1)-.5)*92*big,gy=ay-(44+R(2)*125)*big,l=(18+R(3)*20)*big,t=(3.2+R(6)*3)*big,k=.15+R(5)*.4;c.save();c.translate(gx,gy);c.rotate((R(4)<.7?-1:.8)+R(5)*.4);
  const cut=(L,T,col,y)=>{c.fillStyle=col;c.beginPath();c.moveTo(-L,y);c.lineTo(-L*.55,y-T*.7);c.lineTo(-L*.1,y-T*.45);c.lineTo(L*k,y-T);c.lineTo(L,y-T*.1);c.lineTo(L*.5,y+T*.5);c.lineTo(L*.05,y+T*.3);c.lineTo(-L*.4,y+T*.8);c.fill()};cut(l*.62,t*1.5,'#120904',0);cut(l*.52,t*.95,'#5f3f22',t*.2);cut(l*.4,t*.4,'#a47a48',t*.35);c.restore()}
 return p.wc}
function sprite(p,q,o){const im=picOf(p),r=meta(p).f[q.n];if(!r||!im)return;const[X,Y,w,h,ax,ay]=r,s=PS/K*p.skinned;g.save();if(o!==undefined)g.globalAlpha=o;
 if(p.sink>.01){g.beginPath();g.ellipse(q.x,q.y+4,132,46,0,0,Math.PI);g.lineTo(q.x-420,q.y);g.lineTo(q.x-420,q.y-900);g.lineTo(q.x+420,q.y-900);g.lineTo(q.x+420,q.y);g.clip()}
 g.translate(q.x,q.y-q.z+p.sink*h*s*(single(p)?1:1.1));if(q.a)g.rotate(q.a);g.scale(p.face*s,q.sy*s);
 if(single(p)&&(p.scars||p.blood))g.drawImage(worn(p,q.n),0,0,w,h,-ax,-ay,w,h);else g.drawImage(im,X,Y,w,h,-ax,-ay,w,h);g.restore()}
/* the pack is nailed down: spears driven through the front of its base, leaning every way */
function spears(p,q){const heave=p.act?.k==='strain'?Math.sin((story-p.act.t0)*p.act.w)*.16:0;kit??=wares();const u=S((story-p.pinAt)/.14);for(let i=0;i<3;i++){const R=k=>RS(p.seed+i*5,k+80),x=q.x+(i-1)*56+(R(1)-.5)*26,y=q.y+16+(i===1?12:0)+R(2)*8,r=Math.PI/2+p.face*(.62-i*.17+(R(3)-.5)*.34)+heave;g.globalAlpha=u;shade(g,x,y+3,70,20,.7*u);g.save();g.globalAlpha=u;g.translate(x,y);g.rotate(r);g.translate(-(1-u)*190,0);const l=300+R(4)*70;g.drawImage(kit.spear,420-l-74,0,l,56,-l*.52,-14,l*.52,28);g.restore()}}
/* ---- wreckage. Splinters that have landed are painted into the floor, so the ground keeps the fight and costs nothing to draw */
const BLUE=['#27477a','#1d355c','#96989c','#a8763c'],EARTH=['#3a2818','#5a4228','#22160c','#77593a','#8a8070'];
const OX=['#6e1f1a','#4c1512','#96989c','#a8763c'];
const COL={shield:BLUE,centurion:BLUE,legate:['#27477a','#a83426','#96989c','#b9923e'],standard:['#27477a','#8a8578','#a83426','#a8763c'],spearman:['#27477a','#a8763c','#d9a25c','#96989c'],javelin:['#27477a','#c8b896','#96989c'],runt:['#8a6a44','#d8ccaa','#7c2a22'],sling:['#6a5a40','#2a5a4c','#d8ccaa'],digger:['#6a4a2c','#d8ccaa','#a83426','#8a6a44'],eggs:['#d8c494','#b8a06a','#6a6a60','#eadfbe'],ix:['#2a5a4c','#8a6a44','#d8ccaa'],kresh:['#4a4d50','#8e9296','#7c2a22','#d8ccaa'],brute:['#4a4d50','#8a6a44','#7c2a22','#d8ccaa']};
const chipOff=(x,y,z,vx,vy,vz,s,c)=>{if(!QUIET&&CH_.length>190)return;const q={t:story,x,y,z,vx,vy,vz,s,k:[.13,.2,.32,.55][Math.random()*4|0],c,w:rnd(-20,20),st:Math.random()<.6};if(!QUIET)CH_.push(q);else if(q.st&&gx)settleChip(q)};
function burst(x,y,n,d,p,pw){const c=p.side&&U[p.key].fam==='legion'?OX:COL[p.key]||BLUE;n=Math.ceil(n*.5);for(let i=0;i<n;i++){const v=rnd(180,1050)*pw,a=rnd(-1.2,1.2);chipOff(x+rnd(-26,26),y+rnd(-14,14),rnd(60,220),d*v*Math.cos(a)*(Math.random()<.25?-.5:1),rnd(-170,210),rnd(150,1000)*pw,rnd(4,13)*(Math.random()<.1?2.2:1),c[Math.random()*c.length|0])}}
function earth(x,y,n,pw){n=Math.ceil(n*.7);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(60,430)*pw;chipOff(x+rnd(-50,50),y+rnd(-14,14),rnd(0,30),v*Math.cos(a),v*Math.sin(a)*.45,rnd(260,1050)*pw,rnd(5,17),EARTH[Math.random()*5|0])}}
function dust(x,y,n,v,r,a=.5,dx=0,l=1){if(QUIET||DU.length>110)return;for(let i=0;i<n;i++){const q=TAU*i/n+rnd(-.3,.3),w=v*rnd(.5,1.1);DU.push({t:story,x,y,vx:w*Math.cos(q)+dx,vy:w*Math.sin(q)*.36-rnd(0,40),r:r*rnd(.7,1.4),a:a*rnd(.6,1),l:l*rnd(.7,1.2),o:rnd(0,6)})}}
const spark=(x,y,s,c)=>{if(!QUIET)SP.push({r:real,x,y,s,q:Math.random()*99,c})},arrow=o=>{if(!QUIET)AR.push(o)},quake=v=>{shake=Math.max(shake,v)};
const num=(x,y,n,s)=>NU.push({r:real,x,y,n,s});
/* the dead stay where they fall. BD: bodies on the floor; past the limit, or where three already lie, a wooden man breaks up instead */
let BD=[];const crowded=(x,y,big)=>!big&&(BD.length>=26||BD.filter(b=>Math.hypot(b.x-x,(b.y-y)*1.4)<95).length>=3);
function drop(t,n,fd,hv){const M=meta(t),one=single(t);for(let k=0;k<n;k++){const o=M.ord,w=o[Math.max(0,Math.min(o.length-1,o.length-t.men-n+k))]; /* the frames were drawn with this man gone next */{const f={t:story,x:t.x+(one?0:rnd(-46,40)),y:t.y+(one?4:rnd(-20,26)),d:fd,V:(one?1:rnd(.72,1.02))*(hv?1:.86),n:M.f['d'+(k&1)]?'d'+(k&1):M.f.d0?'d0':'m'+w,p:t,a:rnd(-.12,.12),keep:t.men<=0&&k===n-1&&!P.some(p=>p&&p!==t&&p.side===t.side&&!p.gone&&p.men>0)};QUIET?land_(f):FL.push(f)}}}
/* which Shield Men have their shields locked: on = ids into P. The build screen uses it too */
function setlocks(on,quiet){let nw=0;for(const p of P){if(!p)continue;const l=on.includes(p.id)&&p.men>0;if(l&&!p.lock){nw++;if(!p.act)p.act={k:'set',t0:story};if(!quiet)dust(p.x,p.y+10,5,110,38,.35,0,.6)}p.lock=l}if(nw&&!quiet)snd('lock',.6);return nw}
/* ---- THE TELLING. A fight is a list of beats, each a small generator that acts out one or a few log entries. The reader starts them in the log's order.
   A beat owns its actors until it lets go of them, and says when the next beat may start (b.open), so small blows by different pieces run into one another
   while a big one has the board to itself. State only ever changes in log order. Every blow is weighed: 0 ordinary, 1 worth a look, 2 stop everything. */
let who_=null,MARK=null,MARKED=false,TRACE=null; /* the log being told, and an entry the tests are waiting for */
/* kept in a scope of its own: its names are everybody's favourite words */
const{tell,tick}=(()=>{
const now=b=>{b.open=true},off=(b,p)=>{const i=b.who.indexOf(p);if(i>=0)b.who.splice(i,1)};
const canStart=(who,alone)=>{if(alone)return!runs.length;for(const b of runs){if(!b.open)return false;for(const p of b.who)if(who.includes(p))return false}return true};
const run=(who,make_)=>{const b={who,open:false,until:story,g:null};b.g=make_(b);runs.push(b);tick(b)};
function tick(b){let n=0;while(!b.end&&story>=b.until&&hold<=0&&n++<40){const r=b.g.next();if(r.done){b.end=true;runs.splice(runs.indexOf(b),1);return}b.until+=r.value;if(b.until<story-.05)b.until=story}}
const PASS=new Set(['die','unpin','headsoff','fastoff','heads','heal','blood','lock']);
const scar=p=>{p.scars=single(p)?Math.min(4,Math.round((1-vigour(p))*4.6)):0};
function pass(e){const a=P[e.a],t=P[e.t];
 if(e.k==='lock')setlocks(e.on);
 else if(e.k==='die'){a.gone=true;a.lock=a.pinned=a.fast=a.stunned=false}
 else if(e.k==='unpin'){if(t.pinned&&!t.gone)burst(t.x,t.y,5,t.face,P[e.a],.3);t.pinned=false}
 else if(e.k==='heads'){t.low=true;t.act={k:'set',t0:story};dust(t.x,t.y+10,7,150,42,.45,0,.6);snd('lock',.45,.8)}
 else if(e.k==='headsoff')t.low=false;
 else if(e.k==='fastoff'){for(const p of P)if(p.side===a.side)p.fast=false}
 else if(e.k==='heal'){a.hp=e.hp;scar(a);a.jolt=story;a.joltp=.5}
 else if(e.k==='blood'){if(e.v){a.blood=e.v;a.bloodAt=story;snd('roar',Math.min(.8,.22+e.v*.05),1.15-Math.min(.4,e.v*.025));dust(a.x,a.y+14,4+Math.min(6,e.v/2),120,34,.35,0,.6)}else a.spent=a.blood}}
const setMen=(p,men,hp)=>{p.men=men;if(men>p.max)p.max=men;if(hp!==undefined)p.hp=hp};
/* an officer gives an order, or the Standard-bearer brings the standard down */
const order=(p,d=.5,slam=false)=>{if(!p||p.gone)return;p.act={k:'order',t0:story,d,slam}};
const hitting=(p,o)=>{p.act={k:'strike',t0:story,dx:0,dy:0,lu:0,...o,F:o.F||melee(o.T)};return p.act};

const bearer=t=>P.find(p=>p.key==='standard'&&p.side===t.side&&!p.gone&&p!==t&&Math.abs(p.x-t.x)/CW+Math.abs(p.y-t.y)/CH<1.2);
const thump=s=>{const x=s.x+s.face*30;snd('slam',.75,.95);snd('fall',.35,.9);quake(11);dust(x,s.y+14,9,300,56,.55,0,.8);earth(x,s.y+10,4,.4);if(!QUIET)CR.push({t:story-8,x,y:s.y+18,s:.24})};
/* ---- a blow. Its weight comes from the damage it did, 0 to 1: how far the arm goes back, how long everything stops, how far the base is shoved and how deep it scores the floor */
const heft=d=>Math.min(1,Math.pow(Math.max(0,d-1)/17,.8));
function struck(e,t,fd,o={}){const a=P[e.a],s=single(t),kill=e.men<=0,m=o.m??heft(e.d),ix=t.x-fd*46,iy=t.y;setMen(t,e.men,e.hp);scar(t);t.wh=real+.045;
 if(o.soft){spark(ix,iy-105,.5,1);dust(ix,iy+12,4,130,36,.3,-fd*60,.5);if(e.n)drop(t,e.n,fd,false);if(kill)t.gone=true;else t.act={k:'hold',t0:story,d:fd*.45};return}
 burst(ix,iy,Math.round(3+16*m+3*Math.min(5,e.n)),fd,t,.38+.5*m);dust(ix,iy+14,3+Math.round(9*m),140+300*m,40+44*m,.45,fd*(50+100*m),.6+.45*m);spark(ix,iy-105,.34+.5*m);drop(t,e.n,fd,m>.5||s);
 if(m>.55||e.by==='cave')if(!QUIET||m>.8)CR.push({t:story,x:t.x,y:t.y+20,s:.2+.6*m});
 if(e.by==='cave'){t.sinkTo=.46;t.act=null;earth(t.x,t.y+10,26,.8);dust(t.x,t.y+16,12,330,80,.6,0,1.2);snd('dig',.9)}
 else if(!kill){const pw=(12+146*m)*(s?.8:1)*(o.kept?.45:1);t.act={k:'hurt',t0:story,d:fd,pw,m};if(m>.3)scrape(t.x,t.y,t.x+fd*pw*.9,t.y)}
 if(kill){t.gone=true;t.lock=false}}
/* a man in the way of the blow's landing place: strike from where he stands instead of through him */
const taken=(a,t,x,y)=>P.some(p=>p&&p!==a&&p!==t&&!p.gone&&!p.hide&&Math.abs(p.x-x)<120&&Math.abs(p.y-y)<70);
function reachFor(a,t,fd,short=0){const near=(RD[a.key]||194)+short;let dx=t.x-fd*near-a.x,dy=t.y+(a.y>t.y+30?26:a.y<t.y-30?-22:4)-a.y;if(a.key==='spearman'&&Math.abs(t.x-a.x)>400)dx=Math.sign(dx)*Math.min(Math.abs(dx),150);if(Math.abs(t.x-a.x)<80)dx=t.x-fd*near*.62-a.x;if(Math.abs(dy)>60&&taken(a,t,a.x+dx,a.y+dy))dy*=.35;return[dx,dy]}
const swingSnd=(a,m)=>snd(a.key==='runt'?'chit':single(a)&&a.key!=='spearman'?'swing':'flick',a.key==='runt'?.45:.55+.4*m,1.08-.34*m);
function*blow(b,e,o){const a=P[e.a],t=P[e.t],{w,last,after,guard}=o,fd0=Math.sign(t.x-a.x)||a.face,fd=Math.abs(t.x-a.x)<40?a.face:fd0,thrown=e.far&&a.key!=='spearman',thr=e.by==='through',high=e.by==='high',follow=e.by==='follow',ranks=e.by==='ranks';
 const s1=bearer(a),heart=!!s1&&s1.pick==='heart',s2=e.held&&t.act?.k!=='order'?bearer(t):null,weak=e.half,m=heft(e.d),kill=e.men<=0,stones=a.key==='sling';
 const soft=!last&&!heart&&!a.spent&&e.by!=='cave'&&(weak||(e.lock||t.fast)&&m<.62)&&e.n<3,mx=(a.x+t.x)/2,my=(a.y+t.y)/2,rage=a.spent;
 let T=(WT[a.key]||.4)*(.70+.62*m);if(a.raised&&!rage)T=.2+.1*m;else if(follow)T=.42;else if(e.by==='twice')T=.24;else if(e.by==='stab'||e.by==='gap')T=.22+.12*m;if(last)T+=.08;if(rage)T+=.10;if(ranks)T+=.08;
 a.stunned=false;if(!thr){a.face=fd;if(!t.lock||Math.abs(t.x-a.x)>40)t.face=-fd}
 look([a,t,...(o.extra||[]).map(q=>P[q.e.t])],w>1?[mx*.4+t.x*.6,my*.4+t.y*.6]:[mx,my],last?1.8:w>1?1.42+.3*m:w?1.24:thrown?1.03:1.08,last?.6:w>1?.55:w?.4:.2);
 if(ranks)yield .14;
 /* cause, then effect: the standard comes down, a breath, and only then does the friend beside it strike */
 if(s1&&heart&&!thr&&(!s1.act||s1.act.k!=='order')&&!s1.pinned){order(s1,.62,true);focus=[a,t,s1];yield .09;thump(s1);yield w?.17:.12}
 /* and the one who guards plants his before the blow comes */
 if(s2&&!s2.act&&s2!==a)order(s2,T+.42,true);
 const sh=weak||guard?150:0,ty=()=>weak?t.y+rnd(-6,20):t.y-rnd(70,140); /* thrown with half a heart: they drop short and skid */
 if(thr){const f0=o.prev,n=Math.min(4,a.men);for(let q=0;q<n;q++)arrow({t:story+q*.03,d:.13,x0:(f0?f0.x:a.x),y0:(f0?f0.y:a.y)-rnd(80,140),x1:t.x-fd*30,y1:t.y-rnd(70,140),h:8,k:a.key});snd('hurl',.6,1.2);yield .13}
 else if(thrown){if(high){wide();focus=[a,t];wantDim=.15}hitting(a,{T,far:1,m});yield T-.1;snd('hurl',.6+.3*m);yield .1;const n=a.men,fl=(high?.5:.10)+Math.hypot(t.x-a.x,t.y-a.y)/6000,peak=high?Math.max(110,Math.min(430,(a.y+t.y)/2-135-(want.y-H/(2*Z0*want.z))-45)):stones?70:a.key==='ix'?30:110,gap=stones&&single(t)?.05:.03;
  for(let q=0;q<n;q++)arrow({t:story+q*gap,d:fl,x0:a.x+(a.key==='ix'?fd*125:fd*rnd(60,110)),y0:a.y-(a.key==='ix'?112:rnd(140,180)),x1:t.x-fd*rnd(20,60)-(weak?fd*rnd(90,170):0),y1:ty(),h:peak,k:a.key,big:high,skid:weak?fd:0});
  if(!w){yield fl*.35;if(!after.length)now(b);yield fl*.65}else{yield fl*.6;if(high)look([a,t],[t.x,t.y],1.2,.4);yield fl*.4}
  /* stones on a big man: each one rocks him */
  if(stones&&single(t)&&!weak&&!guard)for(let q=0;q<Math.min(5,n-1);q++){t.act={k:'hurt',t0:story,d:fd,pw:16+q*5,m:.06*q};t.jolt=story;t.joltp=1.3;snd('pelt',.45,1.1+q*.04);burst(t.x-fd*40,t.y,2,fd,t,.3);yield .055}}
 else{const F=follow?[[0,'p1'],[.16,'w3'],[T-.05,'b0'],[T,'h3'],[T+.08,'p1'],[T+.32,'r1'],[T+.46,'r2'],[T+.58,'s0']]:T<.3?[[0,'w3'],[T-.05,'b0'],[T,'h3'],[T+.06,'p1'],[T+.24,'r1'],[T+.38,'r2'],[T+.5,'s0']]:null,[dx,dy]=reachFor(a,t,fd,weak?70:0),from=a.act?.k==='haul'&&a.act.d>5?[a.act.x0-a.x,a.act.y0-a.y]:[0,0];a.raised=false;
  hitting(a,{T,m,dx,dy,fx:from[0],fy:from[1],lu:weak?0:(a.key==='shield'||a.key==='spearman'?34:22)*(.5+1.7*m)+(heart?26:0)+(follow?30:0),...(F?{F}:{})});if(rage)snd('roar',.7,.9);if(follow){dust(a.x+from[0],a.y+12,8,230,46,.5,0,.7);snd('step',.8,.8)}
  yield Math.max(0,T-.14);swingSnd(a,m);if(!w&&T>.27&&!after.length){yield .05;now(b);yield .09}else yield Math.min(T,.14)}
 /* contact (what a blow sets off is told at contact, so such a blow never lets the next one in early). The Standard-bearer beside them takes some of it: his standard shakes */
 if(s2&&!s2.gone){s2.jolt=story;s2.joltp=.5;dust(s2.x+s2.face*30,s2.y+14,5,150,40,.4,0,.6);snd('slam',.35,1.2)}
 const ix=t.x-fd*46,iy=t.y;
 /* felled by stones: he goes to a knee, and then he falls */
 if(kill&&stones&&single(t)){t.act={k:'knee',t0:story,d:fd};snd('pelt',.9,.8);snd('step',.9,.7);quake(9);burst(ix,iy,7,fd,t,.5);dust(t.x,t.y+14,7,190,48,.45,0,.7);yield .42}
 /* raised shields: most of it bounces off and comes down on the floor */
 if(guard){guard.upAt=story;guard.act={k:'set',t0:story};snd('clank',.85,1.05);quake(7);for(const q of[-34,8,44])spark(t.x+q-fd*20,t.y-150+Math.abs(q)*.4,.4,1);for(let q=0;q<Math.max(2,Math.min(5,a.men-1));q++)arrow({t:story,d:rnd(.36,.52),off:1,x0:t.x-fd*rnd(20,60),y0:t.y-rnd(100,150),x1:t.x-fd*rnd(20,240),y1:t.y+rnd(-50,70),h:rnd(120,230),k:a.key})}
 if(rage)a.blood=a.spent=0;
 const point=o.point&&!kill&&a.act,hx=a.act?.dx||0,hy=a.act?.dy||0;struck(e,t,fd,{m:Math.min(1,m*(guard?.6:1)),soft,kept:!!s2});
 for(const q of o.extra||[]){const v=P[q.e.t];struck(q.e,v,Math.sign(v.x-a.x)||fd,{m:heft(q.e.d)})}
 if(soft){if(weak&&!w)t.jolt=story;quake(w?7:4);snd('clank',weak?.4:.55+.3*m,weak?.85:1);if(!thrown&&!thr&&a.act)a.act={k:'glance',t0:story,x:hx,y:hy,d:fd,v:a.y>t.y?1:-1};after.forEach(pass);if(w)yield .06;now(b);yield .12;off(b,t);yield .16;home(a);return}
 if(heart){quake(15);snd('slam',.6,.85);dust(ix,iy+16,7,300,60,.5,fd*60,.8)}
 hold=(last?.24:m<.2&&!w?0:.008+.12*m+(o.extra?.04:0))/speed;quake(last?32:3+27*m);snd(thrown?'pelt':a.key==='runt'?'bite':'stab',.55+.4*m,1.14-.32*m);if(last||m>.45||w>1)snd('big',last?.8:.2+.6*m,1.3-.4*m);if(m>.6)snd('dig',.45,1.3);crowd(last?1:w>1?.35+.4*m:w?.25:.13);
 if(point){a.act={k:'haul',t0:story,x0:a.x+hx,y0:a.y+hy,x1:a.x+hx,y1:a.y+hy,d:9,s:0,n:'h3'};t.act={k:'hold',t0:story,d:fd};after.forEach(pass);yield .06;now(b);return}
 after.forEach(pass);if(last&&!still&&!QUIET)slow=story+.34;
 /* Follow Through: he does not go home; blade low, he waits a breath over the first man and goes on into the next */
 if(o.chain&&a.act){a.act={k:'haul',t0:story,x0:a.x+hx,y0:a.y+hy,x1:a.x+hx+fd*24,y1:a.y+hy,d:9,s:0,n:'p1'};yield .26;now(b);return}
 if(last){yield 1.0;now(b);home(a);return}
 if(w>1){yield .17+.15*m;now(b);yield .1;home(a);home(t);return}
 if(w)yield .05+.05*m;now(b);yield .09+.10*m;off(b,t);if(!kill)home(t);yield .10+.06*m;home(a)}
/* Strike as One: every arm is already back. Nothing moves, and then it all lands on one frame */
function*volley(b,G,last){const A=[...new Set(G.map(q=>P[q.e.a]))],V_=[...new Set(G.map(q=>P[q.e.t]))];let x=0,y=0;for(const p of V_){x+=p.x;y+=p.y}look([...A,...V_],[x/V_.length,y/V_.length],last?1.5:1.3,.35);const J_=[],C=.52;
 for(const q of G){const a=P[q.e.a],v=P[q.e.t],fd=Math.abs(v.x-a.x)<40?a.face:Math.sign(v.x-a.x);q.fd=fd;a.face=fd;if(!v.lock)v.face=-fd;q.far=q.e.far&&a.key!=='spearman'}
 yield .10;
 for(const q of G)if(q.far)hitting(P[q.e.a],{T:.24,far:1,m:.6});yield .08;
 for(const q of G)if(!q.far){const a=P[q.e.a],[dx,dy]=reachFor(a,P[q.e.t],q.fd);a.raised=false;hitting(a,{T:.36,m:.8,dx,dy:G.some(r=>r!==q&&r.e.t===q.e.t&&!r.far)?dy*.4:dy,lu:70,F:[[0,'w3'],[.31,'b0'],[.36,'h3'],[.44,'p1'],[.72,'r1'],[.86,'r2'],[.98,'s0']]})}
 yield .16;for(const q of G)if(q.far){const a=P[q.e.a],v=P[q.e.t];snd('hurl',.6);for(let n=0;n<a.men;n++)arrow({t:story,d:.2,x0:a.x+q.fd*rnd(60,110),y0:a.y-rnd(140,180),x1:v.x-q.fd*rnd(20,60),y1:v.y-rnd(70,140),h:70,k:a.key})}
 yield .08;snd('swing',1,.8);snd('flick',.9);yield .12;
 for(const q of G){if(q.guard){q.guard.upAt=story;snd('clank',.7)}const v=P[q.e.t];if(v.gone)continue;struck(q.e,v,q.fd,{m:Math.max(.42,heft(q.e.d))})}
 quake(38);snd('big',1,.9);snd('slam',1,.9);snd('stab',1,.8);crowd(1);hold=(last?.26:.18)/speed;if(!still&&!QUIET)slow=story+(last?.4:.16);
 yield last?1.05:.55;now(b);yield .1;for(const p of[...A,...V_])home(p)}

/* ---- moving */
function*walk_(b,a,path,after,o={}){const pts=[[a.x,a.y],...path.map(q=>px(...q))],end=pts[pts.length-1],R=a.key==='runt',big=a.key==='kresh'||a.key==='brute',d=(o.per||(R?.115:big?.19:.15))*(pts.length-1)+.04;if(Math.abs(end[0]-a.x)>9)a.face=Math.sign(end[0]-a.x);a.act={k:'move',t0:story,pts,d};
 if(o.look){look(o.boss?[a,o.boss]:[a],end,o.look,o.dim||.3);if(o.boss){a.act=null;yield .16;snd('lock',.7);a.act={k:'move',t0:story,pts,d}}}else if(!runs.some(r=>r!==b&&!r.open))drift(end);snd(R?'skit':'step',R?.6:big?.9:.45,big?.7:1);if(R&&Math.random()<.35)snd('chit',.3);yield .07;if(!o.shut)now(b);yield d-.07;[a.x,a.y]=end;if(a.act?.k==='move')a.act=null;if(!o.keepface)home(a);dust(a.x,a.y+8,big?8:4,big?200:130,big?52:38,.35,0,.6);if(big){quake(7);snd('fall',.4,1.5)}after.forEach(pass);now(b)}
/* moved out of turn: a stride, a hop back, a shove along the ground */
function*stride(b,a,e,after,o={}){const B1=px(e.x,e.y),d=o.d||.24;if(e.by==='shove'){a.act={k:'haul',t0:story,x0:a.x,y0:a.y,x1:B1[0],y1:B1[1],d,s:Math.sign(B1[0]-a.x)}}else a.act={k:'move',t0:story,pts:[[a.x,a.y],B1],d,hop:e.by==='fall'?1.5:.8,lean:e.by==='fall'?-1.4:1};
 if(!o.free){look([a],B1,1.15,.3);snd('step',.7)}else now(b);if(e.by==='gap'&&!o.free)snd('swing',.35,.8);yield d;[a.x,a.y]=B1;a.act=null;if(o.raise)a.raised=true;dust(a.x,a.y+8,6,150,44,.4,0,.6);after.forEach(pass);now(b)}
const home=p=>{if(p.men>0)p.face=p.side?-1:1};

/* ---- out of the ground. A figure's lower part is cut off at the floor, so it comes up through it */
/* a base dragged over stone leaves pale scores and a dark burr */
function scrape(x0,y0,x1,y1){if(!gx)return;gx.setTransform(FS,0,0,FS,FX,FY);gx.lineCap='round';for(let i=0;i<7;i++){const o=(i-3)*20+rnd(-5,5),oy=Math.sqrt(Math.max(0,1-(o/84)**2))*24;gx.globalAlpha=rnd(.14,.34);gx.strokeStyle=i%3?'#a89478':'#120b07';gx.lineWidth=rnd(1.5,5);gx.beginPath();gx.moveTo(x0+o,y0+oy+rnd(-3,3));gx.lineTo(x1+o,y1+oy+rnd(-3,3));gx.stroke()}gx.globalAlpha=1}
const holeAt=(side,x,y)=>{let r=null,b=1e9;for(const h of HO)if(h.side===side){const d=Math.hypot(h.x-x,(h.y-y)*1.3);if(d<b){b=d;r=h}}return r};
function*climbOut(b,p,h,to,d=.3){p.x=h.x;p.y=h.y;p.sink=1;p.sinkTo=0;p.sinkR=1/d;p.hide=false;h.at=story;p.act={k:'climb',t0:story,d,h:0};earth(h.x,h.y,7,.42);dust(h.x,h.y+10,5,130,42,.45,0,.8);snd('dig',.4,1.3);yield d;p.sink=0;if(to&&Math.hypot(to[0]-h.x,to[1]-h.y)>20){p.act={k:'move',t0:story,pts:[[h.x,h.y],to],d:.2,hop:1.2};snd('skit',.6);yield .2;[p.x,p.y]=to}p.act=null;dust(p.x,p.y+8,4,130,38,.35,0,.6)}
function*fromHole(b,e,after,quick){const to=px(e.x,e.y),h=holeAt(e.side,...to)||{x:to[0],y:to[1]},n=make(e.key,e.side,0,0,e.a,e.men);n.x=to[0];n.y=to[1];n.hide=true;P[e.a]=n;b.who.push(n);const all=e.by==='all',ix=P.find(p=>p.key==='ix'&&p.side===e.side&&!p.gone);
 if(quick)drift(to);else look([n,...(ix&&e.by!=='follow'?[ix]:[])],[to[0],to[1]],all?1.3:1.1,all?.45:.22);if(all){yield .22;order(ix,.6);snd('chit',.8,.8);yield .16;quake(8);earth(h.x,h.y,14,.7);snd('dig',.7)}else if(e.by==='call')order(ix,.4);
 snd('chit',.5);const g_=climbOut(b,n,h,to,all?.3:quick?.16:.24);if(!all)now(b);yield*g_;home(n);after.forEach(pass);if(all)yield .1;now(b)}
function*joinHole(b,e,after){const a=P[e.a],h=holeAt(a.side,...px(...e.hole)),n=make('runt',a.side,0,0,-1,Math.max(1,e.men-a.men));n.x=h.x;n.y=h.y;EX.push(n);order(P.find(p=>p.key==='ix'&&p.side===a.side&&!p.gone),.4);drift([h.x,h.y]);snd('chit',.4);const g_=climbOut(b,n,h,[a.x+rnd(-40,40),a.y-6],.22);now(b);yield*g_;EX.splice(EX.indexOf(n),1);setMen(a,e.men);after.forEach(pass)}
function*joinEdge(b,e,after){const a=P[e.a],bx=a.side?BW+80:-80,n=make('runt',a.side,0,0,-1,Math.max(1,Math.min(3,e.men-a.men)));look([a],[lerp(a.x,bx,.25),a.y],1.12,.5);const lane=[0,1,2,3,4].map(r=>{const y=(r+.66)*CH;let c=Math.abs(y-a.y)/CH*.55;for(const p of P)if(p&&p!==a&&!p.gone&&!p.hide&&Math.abs(p.y-y)<60&&(a.side?p.x>a.x+60:p.x<a.x-60))c++;return[c,y]}).sort((p,q)=>p[0]-q[0])[0][1],dm=.34+Math.abs(bx-a.x)/2600;n.x=bx;n.y=lane;n.act={k:'move',t0:story,pts:Math.abs(lane-a.y)<9?[[bx,lane],[(bx+a.x)/2,lane],[a.x,a.y]]:[[bx,lane],[lerp(bx,a.x,.45),lane],[a.x-n.face*150,lane],[a.x,a.y]],d:dm};EX.push(n);snd('skit',.9);snd('chit',.9);yield dm*.5;snd('skit',.7);yield dm*.5;EX.splice(EX.indexOf(n),1);setMen(a,e.men);a.jolt=story;dust(a.x,a.y+8,7,170,46,.4,0,.7);after.forEach(pass);yield .12;now(b)}
/* the clutch: shells burst, and what was in them comes out over the edge */
function*hatch(b,e,after,first){const to=px(e.x,e.y),sg=P.filter(p=>p.key==='eggs'&&p.side===e.side).sort((p,q)=>Math.hypot(p.x-to[0],p.y-to[1])-Math.hypot(q.x-to[0],q.y-to[1]))[0],n=make(e.key,e.side,0,0,e.a,e.men),brute=e.key==='brute';n.hide=true;n.x=to[0];n.y=to[1];P[e.a]=n;b.who.push(n);const c=sg?[sg.x+(sg.gone?0:sg.face*64),sg.y+6]:to;
 look([n,...(sg&&!sg.gone?[sg]:[])],c,brute?1.42:1.28,.45);
 if(first){if(sg&&!sg.gone){for(let i=0;i<(brute?3:2);i++){sg.jolt=story;sg.joltp=1+i*.5;snd('crack',.6+i*.15,brute?.75:1);burst(c[0],c[1],5,sg.face,sg,.35);yield brute?.2:.15}}snd('crack',1,brute?.7:.95);snd(brute?'big':'stab',.6,1.1);if(sg){sg.hatched=true;burst(c[0],c[1]-10,26,sg.face,sg,.7);burst(c[0],c[1]-10,14,-sg.face,sg,.6);if(!sg.gone&&!brute)sg.act={k:'hold',t0:story,d:-sg.face}}quake(brute?18:12);dust(c[0],c[1]+10,10,300,64,.5,0,.9)}
 n.hide=false;n.x=c[0];n.y=c[1];const d=brute?.4:.28;n.act={k:'move',t0:story,pts:[c,to],d,hop:brute?5:2.4};snd(brute?'roar':'chit',.9,brute?.75:1);if(!brute)snd('skit',.7);yield d;[n.x,n.y]=to;n.act=null;home(n);
 if(brute){CR.push({t:story,x:to[0],y:to[1]+16,s:.8});quake(26);hold=.08/speed;snd('big',.7,.95);dust(to[0],to[1]+14,14,460,90,.6,0,1.2);earth(to[0],to[1],12,.6);yield .4}else{dust(to[0],to[1]+8,7,160,46,.4,0,.7);yield .06}after.forEach(pass);now(b)}

/* ---- the Digger */
function*under(b,a,after){look([a],[a.x,a.y],1.14,.25);snd('dig',.7);a.home=[a.x,a.y];a.sinkTo=1;a.sinkR=2.6;a.jolt=story;for(let i=0;i<3;i++){earth(a.x,a.y+8,8,.55);dust(a.x,a.y+14,5,190,56,.5,0,1);if(i===1)now(b);yield .13}a.hide=true;MO.push({x:a.x,y:a.y+6,t:story,s:1.1,l:1.6,q:a.seed});after.forEach(pass)}
function*rise(b,a,e,hole,after){const to=px(e.x,e.y),h0=a.home||[a.x,a.y],n=Math.max(2,Math.round(Math.hypot(to[0]-h0[0],to[1]-h0[1])/95));a.face=a.side?1:-1;look([a],[lerp(h0[0],to[0],.6),lerp(h0[1],to[1],.6)],1.12,.4);snd('dig',.75,.85);
 for(let i=0;i<=n;i++){const u=i/n,x=lerp(h0[0],to[0],u),y=lerp(h0[1],to[1],u)+6;if(!QUIET)MO.push({x,y:y+rnd(-7,7),t:story,s:1+.35*u,l:1.25,q:a.seed+i});dust(x,y+8,2,90,38,.4,0,.8);if(i%2)earth(x,y,3,.32);quake(3+4*u);if(i===n>>1)aimCam(to[0],to[1]-110,1.32,[],to);yield .5/n}
 fxp=to;if(hole)HO.push(hole);a.x=to[0];a.y=to[1];snd('big',.55,1.15);snd('dig',1);quake(20);earth(to[0],to[1],34,1);dust(to[0],to[1]+12,14,400,86,.6,0,1.2);a.hide=false;const own=!!meta(a).f['1c1']&&J.digger;a.sink=own?0:1;a.sinkTo=0;a.sinkR=4;a.act={k:'climb',t0:story,d:.34,h:own?0:60,F:[[0,'c1'],[.10,'c2'],[.21,'c3']]};yield .34;a.sink=0;a.act=null;after.forEach(pass);now(b)}

/* ---- dragging, and a haul that fails */
function*leap(b,a,e,after,o={}){const t=P[e.t],B1=px(e.x,e.y),n=make('runt',a.side,0,0,e.b,e.to,a.pick);P[e.b]=n;b.who.push(n);const hp=a.hp;a.men=e.men;a.max=e.men;n.x=a.x;n.y=a.y;a.hp=hp-e.to*U.runt.hp;const d=.36,over=[(a.x+B1[0])/2+(Math.abs(B1[0]-a.x)<20?a.face*90:0),Math.min(a.y,B1[1])+(B1[1]===a.y?-CH*.85:(B1[1]-a.y)*.5)];n.act={k:'move',t0:story,pts:[[a.x,a.y],over,B1],d,hop:1.5};look([a,n,t],[t.x,t.y],1.16,.3);snd('chit',.7);snd('skit',.7);yield d;[n.x,n.y]=B1;n.act=null;n.face=Math.abs(t.x-n.x)>9?Math.sign(t.x-n.x):a.face;dust(n.x,n.y+8,6,170,46,.4,0,.7);snd('step',.5);after.forEach(pass);if(o.slow)yield .22;now(b)}
function*grab(b,a,t){const fd=Math.sign(t.x-a.x)||a.face;a.face=fd;look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],1.5,.72);yield .2;hitting(a,{T:.26,dx:(t.x-a.x)*.32,dy:(t.y-a.y)*.32});snd('chit',.8);yield .26;snd('bite',.8);quake(8)}
/* claws in and never out: both slide the whole square together, and the base scores the floor */
function*drag(b,a,t,e,after){yield*grab(b,a,t);const fd=a.face,A1=px(e.x,e.y),B1=px(e.tx,e.ty),d=.62,x0=t.x,y0=t.y,ox=(x0-a.x)*.27,oy=(y0-a.y)*.27;look([a,t],[(A1[0]+x0)/2,(A1[1]+y0)/2],1.5,.72);
 a.act={k:'haul',t0:story,x0:a.x+ox,y0:a.y+oy,x1:A1[0]+ox,y1:A1[1]+oy,d,s:-fd*1.3,n:'h3'};t.act={k:'haul',t0:story,x0,y0,x1:B1[0],y1:B1[1],d,s:-fd*1.4};
 for(let q=0;q<5;q++){const u=S(q/5),v=S((q+1)/5);dust(lerp(x0,B1[0],u)+fd*60,lerp(y0,B1[1],u)+14,4,120,44,.5,0,.8);scrape(lerp(x0,B1[0],u),lerp(y0,B1[1],u),lerp(x0,B1[0],v),lerp(y0,B1[1],v));snd(q&1?'step':'dig',.42,q&1?.8:1.5);quake(5);yield d/5}
 [t.x,t.y]=B1;t.act={k:'hold',t0:story,d:-fd};[a.x,a.y]=A1;a.act={k:'move',t0:story,pts:[[A1[0]+ox,A1[1]+oy],A1],d:.14,hop:.2};dust(...B1,8,190,54,.45,0,.8);snd('fall',.5,1.4);after.forEach(pass);yield .2;a.act=null;now(b)}
/* Hold the Line: they get their claws in and haul twice, the standard comes down, and nothing gives */
function*held(b,a,t,s,after){yield*grab(b,a,t);const fd=a.face;order(s,.8,true);look([a,t,s],[(t.x+s.x)/2,(t.y+s.y)/2],1.4,.6);yield .16;slam(s,1);
 a.act={k:'strain',t0:story,d:-fd,pw:44,w:9,l:.62,n:'f1'};t.act={k:'strain',t0:story,d:-fd,pw:13,w:9,l:.62,n:t.key==='shield'?'l':'s0'};for(let i=0;i<4;i++){dust(a.x,a.y+12,3,130,40,.45,-fd*60,.7);snd(i&1?'step':'chit',.4);yield .14}
 a.act={k:'hurt',t0:story,d:-fd,dy:0,pw:70};snd('clank',.7);after.forEach(pass);yield .25;now(b);home(a)}

/* ---- the Legion's orders */
/* the standard comes down: the ground feels it */
const slam=(s,v)=>{snd('slam',v);snd('big',.5*v,.75);snd('fall',.6*v,.8);quake(22*v);dust(s.x,s.y+14,14,430,72,.6,0,1.1);dust(s.x+s.face*40,s.y+18,5,150,50,.5,0,.8);earth(s.x+s.face*40,s.y+12,7,.45);spark(s.x+s.face*40,s.y-104,.45);if(!QUIET)CR.push({t:story-7.5,x:s.x+s.face*30,y:s.y+18,s:.34})};
/* one of the fallen gets off the ground */
function*getUp(b,a,e,after){const t=P[e.t],M=meta(t),w=M.ord[Math.max(0,M.ord.length-e.men)],sp=[[t.face*150,16],[-t.face*150,16],[0,84],[t.face*110,-50]].map(([u,v],i)=>{const x=t.x+u,y=t.y+v;let c=i*.3+(x<60||x>BW-60||y>BH?2:0);for(const p of P)if(p&&p!==t&&!p.gone&&!p.hide){const d=Math.hypot(p.x-x,(p.y-y)*1.2);if(d<150||p.y>y&&p.y<y+230&&Math.abs(p.x-x)<110)c+=p===a?3:2}return[c,x,y]}).sort((p,q)=>p[0]-q[0])[0],x=sp[1],y=sp[2];
 look([t,a],[x,y],1.34,.5);order(a,1.25,true);yield .13;slam(a,.9);yield .14;const m={up:story,d:.62,x,y,n:'m'+w,l:M.f.d0?'d0':0,p:t,f:t.face};if(!QUIET)FL.push(m);dust(x,y+8,6,130,42,.45,0,.7);snd('step',.5);yield .4;snd('lock',.5);yield .24;m.off=1;snd('lock',.6);setMen(t,e.men,Math.min(t.max*U[t.key].hp,t.hp+U[t.key].hp));t.act={k:'set',t0:story};dust(t.x,t.y+10,6,130,40,.4,0,.6);after.forEach(pass);yield .14;now(b)}
function*back(b,a,t,e,after){const B1=px(e.x,e.y),x0=t.x,y0=t.y,L_=Math.hypot(B1[0]-x0,B1[1]-y0)||1,k=Math.min(1,330/L_),fd=Math.sign(x0-a.x)||a.face,near=Math.min(RD.spearman,Math.max(170,Math.abs(x0-a.x))),far=Math.abs(x0-a.x)<40,ax=far?a.x:x0-fd*near,ay=far?y0-(Math.sign(y0-a.y)||1)*110:y0+(a.y-y0)*.25,d=.30+.20*Math.min(2,L_/CW);a.face=fd;t.face=-fd;
 a.act={k:'haul',t0:story,x0:ax,y0:ay,x1:ax+(B1[0]-x0)*k,y1:ay+(B1[1]-y0)*k,d,s:fd*.5,n:'h3'};t.act={k:'haul',t0:story,x0,y0,x1:B1[0],y1:B1[1],d,s:fd*2};look([a,t],[(x0+B1[0])/2,(y0+B1[1])/2],1.46,.72);snd('swing',.6,.8);snd('stab',.6,.8);
 for(let q=0;q<5;q++){const u=S(q/5),v=S((q+1)/5);dust(lerp(x0,B1[0],v),lerp(y0,B1[1],v)+14,4,110,46,.5,0,.8);scrape(lerp(x0,B1[0],u),lerp(y0,B1[1],u),lerp(x0,B1[0],v),lerp(y0,B1[1],v));snd('dig',.35,1.5);quake(5);yield d/5}
 [t.x,t.y]=B1;t.act={k:'hold',t0:story,d:Math.sign(B1[0]-x0)||fd};snd('fall',.5,1.4);dust(...B1,7,190,50,.45,0,.8);const px_=a.act.x1,py_=a.act.y1;after.forEach(pass);yield .14;a.act={k:'move',t0:story,pts:[[px_,py_],[a.x,a.y]],d:.2,hop:.5};yield .2;a.act=null;home(a);now(b);home(t)}
function*pin(b,a,t,after){t.pinned=true;t.pinAt=story;a.act={k:'set',t0:story};look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],1.24,.35);snd('lock',.9);snd('stab',.5,.8);dust(t.x,t.y+12,8,150,46,.45,0,.7);quake(8);t.jolt=story+.08;after.forEach(pass);if(t.key==='kresh'||t.key==='brute'){yield .16;t.act={k:'strain',t0:story,d:t.face,pw:46,w:8.5,l:.42,n:t.blood?'w3':'f1'};snd('roar',.7,.85);yield .2;quake(9);dust(t.x,t.y+14,7,190,46,.45,0,.7);yield .2;t.stunned=true;t.act=null;snd('fall',.7,1);quake(12);dust(t.x+t.face*90,t.y+16,8,220,48,.5,0,.7);yield .2}else yield .32;now(b)}
/* Strike as One, the order: the sword comes down and every arm in reach goes back together */
function*advance(b,a,st,strikers,after){look([a],[a.x,a.y],1.3,.5);order(a,.6);snd('horn',.9);crowd(.8);yield .38;const S_=[...new Set(strikers)].map(i=>P[i]).filter(p=>!p.gone);let x=0,y=0;for(const p of S_){x+=p.x;y+=p.y}const n=S_.length||1;look(S_.length?S_:[a],S_.length?[x/n+a.face*70,y/n]:[a.x,a.y],n>4?1.12:1.26,.3);
 for(const p of S_){p.raised=p.key!=='javelin';p.act={k:'set',t0:story};dust(p.x,p.y+12,5,170,42,.45,0,.6)}snd('lock',.9);snd('step',.8,.8);after.forEach(pass);yield .30;now(b)}
function*call(b,a,after,L){look([a],[a.x,a.y],1.3,.5);order(a,.9);snd('horn',.9,1.06);crowd(.5);after.forEach(pass);yield .42;wide();focus=L;wantDim=.5;for(const p of L)if(p!==a){p.act={k:'set',t0:story};dust(p.x,p.y+12,8,210,46,.5,0,.8)}snd('lock',.9);snd('slam',.6);quake(12);yield .32;now(b)}
/* Stand Fast: up on their toes, and every base in the Legion comes down on the same instant and breaks the floor */
function*fast(b,a,after){look([a],[a.x,a.y],1.2,.3);order(a,.42);snd('horn',.6,.86);yield .34;const L=P.filter(p=>p&&p.side===a.side&&!p.gone&&!p.hide&&U[p.key].fam==='legion');wide();focus=L;wantDim=.5;yield .12;for(const p of L){if(p!==a)b.who.push(p);p.act={k:'drop',t0:story}}yield .19;for(const p of L){p.fast=true;dust(p.x,p.y+16,9,330,64,.75,0,1);earth(p.x+p.face*30,p.y+12,6,.5);CR.push({t:story,x:p.x,y:p.y+20,s:.85})}snd('slam',1,.85);snd('big',.8,.9);snd('lock',1,.85);snd('fall',.7,.8);quake(34);hold=.11/speed;after.forEach(pass);yield .5;now(b)}
/* the turn he loses: two heaves against the earth and he slips back; only then is he out */
function*missed(b,a,after){look([a],[a.x,a.y],1.36,.55);yield .1;a.act={k:'strain',t0:story,d:a.face,pw:26,w:7.4,l:.8,n:'f1'};for(let q=0;q<2;q++){a.sinkTo=.30;a.sinkR=1.3;earth(a.x,a.y+10,6,.4);dust(a.x,a.y+12,4,120,42,.4,0,.7);snd('dig',.5,1.15);yield .22;a.sinkTo=.46;a.sinkR=2.4;snd('step',.5,.7);yield .18}
 a.act=null;a.jolt=story;a.sinkTo=0;a.sinkR=2.2;earth(a.x,a.y+8,9,.45);dust(a.x,a.y+12,6,150,48,.45,0,.8);snd('dig',.5,1.3);now(b);yield .24;after.forEach(pass)}

/* ---- the reader */
function*tell(R){const L=R.log;who_=R;let i=0,lastHit=-1;const told={};for(let k=0;k<L.length;k++)if(L[k].k==='hit')lastHit=k;const ended=R.win>=0&&lastHit>=0&&L[lastHit].men<=0&&!L.slice(lastHit).some(e=>e.k==='round');
 const after=()=>{const r=[];while(L[i+1]&&!skip.has(L[i+1])&&PASS.has(L[i+1].k)&&!(L[i+1].k==='blood'&&!L[i+1].v))r.push(L[++i]);return r};
 const start=function*(who,mk,alone){while(!canStart(who,alone))yield null;run(who,mk)};
/* the other blows of the same moment, taken out of the log and told now, as long as nothing told later changes the men they are about */
 const skip=new Set(),join_=(from,test)=>{const out=[],T_=new Set();let g=null;for(let j=from;j<L.length;j++){const q=L[j];if(q.k==='round'||q.k==='call')break;if(skip.has(q)||['lock','blood','unpin','headsoff','fastoff','die'].includes(q.k))continue;if(q.k==='up'&&q.men===undefined&&L[j+1]&&L[j+1].k==='hit'&&test(L[j+1])){g=q;continue}
   if(q.k==='hit'&&test(q)){if(T_.has(q.a)||T_.has(q.t)||!P[q.a]||!P[q.t]||j===lastHit&&T_.size){T_.add(q.a);T_.add(q.t)}else{out.push({e:q,guard:g?P[g.a]:null});skip.add(q);if(g)skip.add(g)}g=null;continue}
   for(const k of['a','t','b','s'])if(q[k]!==undefined)T_.add(q[k])}return out};
 let guard=null,prev=null,nth=0;const calls=[0,0];
 for(;i<L.length;i++){const e=L[i],at=i,a=P[e.a],t=P[e.t];if(skip.has(e))continue;told[e.k]=1;if(e===MARK)MARKED=true;if(TRACE)TRACE.push(e.k+':'+(e.by||''),real);
  switch(e.k){
  case'draw':yield .4;while(runs.length)yield null;for(const p of P)p.jolt=story;crowd(.5);snd('step',.5);yield 1.3;break;
  case'round':nth=e.n;if(e.n===1)yield .4;while(!runs.every(b=>b.open))yield null;prev=null;for(const p of P){p.stunned=false;if(p.raised)p.raised=false;if(p.spent)p.blood=p.spent=0;if(p.key==='eggs'&&!p.gone&&!p.hatched){const n=e.n*(p.pick==='big'?1.35:1);if(!p.act){p.jolt=story;p.joltp=.5+n*.3}if(n>1.9){snd('crack',.2+n*.1,p.pick==='big'?.75:1);burst(p.x+p.face*60,p.y,2+n*1.5|0,p.face,p,.3)}}}break;
  case'hit':{if(e.by==='advance'){const G=[{e,guard},...join_(i+1,q=>q.by==='advance')];if(G.length>1){guard=null;const ls=ended&&G.some(q=>q.e===L[lastHit]);yield*start([...new Set(G.flatMap(q=>[P[q.e.a],P[q.e.t]]))],b=>volley(b,G,ls),true);prev=e;break}}
   const extra=e.by==='wide'?join_(i+1,q=>q.by==='wide'&&q.a===e.a):[],af=after(),s=single(t),kill=e.men<=0,last=ended&&(at===lastHit||extra.some(q=>q.e===L[lastHit])),nx=L[i+1],nw=!told[e.a+e.by]&&!['turn','advance','wings'].includes(e.by);told[e.a+e.by]=1;
   const w=last||kill&&s||e.by==='wide'||e.by==='cave'||a.spent>=4||kill&&t.max>=4&&e.n>=4||e.d>=16?2:e.n>=4||kill&&e.n>2||e.d>=11||nw||['stab','follow','again','twice','high','ranks'].includes(e.by)?1:0;
   let chain=false;if(a.key==='centurion'&&e.by==='turn'&&a.pick==='follow')for(let j=i+1;j<L.length&&L[j].k!=='round';j++){const q=L[j];if(q.a===e.a&&(q.k==='hit'||q.k==='move'||q.k==='order')){chain=q.by==='follow';break}if(q.t===e.a)break}
   const o={w,last,after:af,guard,extra:extra.length?extra:null,chain,prev:prev&&P[prev.t],point:!!nx&&nx.k==='back'&&nx.a===e.a};guard=null;yield*start(e.by==='through'?[t]:[a,t],b=>blow(b,e,o),w>1);prev=e;break}
  case'move':{const af=after(),R2=e.by==='ranks',nx=L[i+1];let cen=null;if(R2){const c=cen=P.find(p=>p.key==='centurion'&&p.side===a.side&&!p.gone&&p.pick==='ranks');if(c&&!c.act){order(c,.8);snd('horn',.45,1.5)}}yield*start([a],b=>walk_(b,a,e.path,af,R2?{look:1.24,per:.15,shut:1,dim:.55,boss:cen}:{keepface:nx&&nx.a===e.a&&nx.k==='hit'}));break}
  case'step':{const af=after(),k=e.by==='keep';yield*start([a],b=>stride(b,a,e,af,k?{free:1,d:.24}:{d:e.by==='gap'?.22:.24}));break}
  case'getup':case'up':if(e.men!==undefined){const af=after();yield*start([a,t],b=>getUp(b,a,e,af))}else guard=a;break;
  case'pin':{const af=after();yield*start([a,t],b=>pin(b,a,t,af));break}
  case'back':{const af=after();yield*start([a,t],b=>back(b,a,t,e,af),true);break}
  case'split':{const af=after();yield*start([a,t],b=>leap(b,a,e,af,{slow:nth===1}),nth===1);break}
  case'drag':{const af=after();yield*start([a,t],b=>drag(b,a,t,e,af),true);break}
  case'held':{const af=after(),s=P[e.s];yield*start([a,t,s],b=>held(b,a,t,s,af),true);break}
  case'join':{const af=after();if(e.hole)yield*start([a],b=>joinHole(b,e,af));else if(e.by==='more')yield*start([a],b=>joinEdge(b,e,af));else{yield*start([a],function*(b){setMen(a,e.men,e.men*U[a.key].hp);af.forEach(pass)})}break}
  case'spawn':{const af=after();if(e.by==='call'||e.by==='all'||e.by==='follow')yield*start([],b=>fromHole(b,e,af,e.by==='call'&&calls[e.side]++>1),e.by==='all');else{const f=!(L[at-1]&&L[at-1].k==='spawn'&&L[at-1].by===e.by&&L[at-1].side===e.side);yield*start([],b=>hatch(b,e,af,f),f)}break}
  case'order':{const af=after();yield*start([a],function*(b){order(a,.62);look([a,t],[(a.x+t.x)/2,(a.y+t.y)/2],1.26,.55);snd('horn',.34,1.7);af.forEach(pass);yield .2;t.raised=true;t.act={k:'set',t0:story};snd('lock',.7);dust(t.x,t.y+12,6,170,42,.45,0,.7);yield .2;now(b);yield .3});break}
  case'call':if(e.name==='advance'){const st=[],af=[],hit=[];while(L[i+1]&&(L[i+1].k==='step'&&(L[i+1].by==='advance'||L[i+1].by==='shove')||PASS.has(L[i+1].k))){const q=L[++i];q.k==='step'?st.push(q):af.push(q)}for(let k=i+1;k<L.length&&!(L[k].k==='round'||L[k].k==='hit'&&L[k].by==='turn'||L[k].k==='call');k++)if(L[k].k==='hit'&&L[k].by==='advance'&&P[L[k].a])hit.push(L[k].a);yield*start([a],b=>advance(b,a,st,hit,af),true)}else{const af=after();yield*start([a],b=>call(b,a,af,P.filter(p=>p&&p.side===a.side&&!p.gone&&!p.hide&&U[p.key].fam==='legion'&&(p.y<CH||p.y>4*CH))),true)}break;
  case'fast':{const af=after();yield*start([a],b=>fast(b,a,af),true);break}
  case'cave':break; /* told by the blow that follows it */
  case'missed':{const af=after();yield*start([a],b=>missed(b,a,af));break}
  case'under':{const af=after();yield*start([a],b=>under(b,a,af));break}
  case'hole':{const[x,y]=px(e.x,e.y),h={side:e.side,x,y,at:story-9,q:at},nx=L[i+1];if(nx&&nx.k==='rise'){i++;const af=after(),d=P[nx.a];yield*start([d],b=>rise(b,d,nx,h,af),true)}else if(!HO.some(o=>o.x===x&&o.y===y&&o.side===e.side))HO.push(h);break}
  case'rise':{const af=after();yield*start([a],b=>rise(b,a,e,null,af),true);break}
  default:if(PASS.has(e.k)){while(!runs.every(b=>b.open))yield null;pass(e)}else console.warn('untold',e.k)}}
 while(runs.length)yield null;for(const p of P)if(R.win>=0&&!p.gone&&!p.hide&&p.side===R.win){p.raised=false;p.act={k:'set',t0:story}}if(R.win>=0){snd('slam',.7);snd('lock',.6);crowd(.9)}yield .7;closing();yield .42;const f=HOOK.done;HOOK.done=null;f&&f(R)}
return{tell,tick}})();
/* The camera has two shots.
   WIDE: every living piece whole and in the picture, then as close as that allows, centred on the living and not on the board. If a piece would sit under the buttons at the top right, it eases out a little to make room above.
   CLOSE: the pieces that matter whole, first. Around them it picks the framing, near the one asked for, that cuts through the fewest other heads. */
const headOf=p=>{const M=meta(p);if(!M.top){M.top={};}const m=single(p)?1:Math.min(p.men,M.n);if(!M.top[m]){let h=0;for(const n of['s0','w1','w2','w3','l','o1'])if(M.f[m+n])h=Math.max(h,M.f[m+n][5]);M.top[m]=h*PS/K}return M.top[m]*p.skinned+16};
const all_=()=>P.filter(p=>p&&!p.gone&&!p.hide),SIDE=128,FOOT=58;
/* the box round some pieces, and round where they are going */
const boxOf=(L,B={l:1e9,r:-1e9,t:1e9,b:-1e9})=>{for(const p of L){if(!p||p.gone)continue;const h=headOf(p),add=(X,Y)=>{B.l=Math.min(B.l,X-SIDE);B.r=Math.max(B.r,X+SIDE);B.t=Math.min(B.t,Y-h);B.b=Math.max(B.b,Y+FOOT)},c=p.act;add(p.x,p.y);if(c&&c.pts){const e=c.pts[c.pts.length-1];add(e[0],e[1])}else if(c&&c.x1!==undefined)add(c.x1,c.y1);else if(c&&c.k==='strike'&&!c.far)add(p.x+c.dx,p.y+c.dy)}return B};
const fit=B=>Math.min(W/(Z0*(B.r-B.l)),H/(Z0*(B.b-B.t)));
/* the buttons, as shares of the screen: x .66 to .92 of the width, down to 57 pixels */
const under=(p,x,y,z)=>{const s=Z0*z,X=(p.x-x)*s+W/2,B=(p.y+FOOT-y)*s+H/2;return X+75*s>W*.665&&X-75*s<W*.917&&(p.y-headOf(p)+16-y)*s+H/2<57&&B>8};
let shot=null; /* the wide shot in force: what it leans towards. It is taken again every frame, because pieces walk and die */
function wideShot(){const L=all_();if(!L.length)return;const B=boxOf(L),z0=Math.min(1.4,fit(B)),c=shot;let z=z0,x=0,y=0;
 const mid=(B.l+B.r)/2,free=(X,Y,Z)=>mode!=='fight'||!L.some(p=>under(p,X,Y,Z));
 /* a small step to one side, a little further out, or some of both: whichever moves the picture least. If that is not enough the picture stays as it was */
 let best=1e9;for(let i=0;i<8;i++){const Z=z0*(1-i*.021),w=W/(2*Z0*Z),h=H/(2*Z0*Z),lo=B.b-h,hi=B.t+h,x0=hem(mid+(c?(c[0]-mid)*.12:0),B.l,B.r,w,1),Y=lo>hi?(B.t+B.b)/2:Math.max(lo,Math.min(hi,(B.t+B.b)/2-8)),top=Math.min(lo,hi),sl=Math.min(w*.16,Math.max(0,w-(B.r-B.l)/2));
  if(!i){x=x0;y=Y;z=Z;if(free(x,y,z))break}
  for(let k=0;k<9;k++){const X=k?mid+(k&1?1:-1)*sl*((k+1)>>1)/4:x0,v=i*.05+Math.abs(X-x0)/w*1.1+(Math.abs(X-want.x)/w+Math.abs(Z-want.z)*2)*.4/* and no changing its mind */;if(v<best)for(const q of[Y,top])if(free(X,q,Z)){best=v;x=X;y=q;z=Z;break}}}
 want.x=x;want.y=y;want.z=z}
function closeShot(x,y,z,L,at){shot=null;const B=boxOf(L);B.l-=45;B.r+=45;B.b+=14;/* room to be knocked back */if(at){B.l=Math.min(B.l,at[0]-SIDE);B.r=Math.max(B.r,at[0]+SIDE);B.t=Math.min(B.t,at[1]-300);B.b=Math.max(B.b,at[1]+FOOT)}const zf=Math.min(z,fit(B)),O=all_().filter(p=>!L.includes(p));let best=1e9,bx=x,by=y,bz=zf;
 for(let i=0;i<9;i++){const q=zf*(1-i*.035),w=W/(2*Z0*q),h=H/(2*Z0*q),x0=B.r-w,x1=B.l+w,y0=B.b-h,y1=B.t+h,cx=hem(x,-160,BW+160,w),cy=hem(y,-330,BH+100,h);
  for(let a=0;a<7;a++)for(let b=0;b<11;b++){const X=x1<=x0?(x0+x1)/2:lerp(x0,x1,a/6),Y=y1<=y0?(y0+y1)/2:lerp(y0,y1,b/10);let v=i*.42+Math.abs(X-cx)/w*.8+Math.abs(Y-cy)/h*.9;
   for(const p of O){const l=p.x-55,r=p.x+55,t=p.y-headOf(p)+12,n=t+96;if(r<X-w||l>X+w)continue;if(t<Y-h&&p.y+20>Y-h||t<Y+h&&n>Y+h)v+=3;if(l<X-w||r>X+w)if(n>Y-h&&t<Y+h)v+=1.2}
   if(mode==='fight'){for(const p of L)if(p&&!p.gone&&under(p,X,Y,q))v+=1.6;for(const p of O)if(under(p,X,Y,q))v+=.35}
   if(v<best){best=v;bx=X;by=Y;bz=q}}}
 want.x=bx;want.y=by;want.z=bz}
function aimCam(x,y,z,L,at){closeShot(x,y,z,L||[],at)}
/* the end: everyone who is still standing, clear of the strip along the bottom */
function closing(){focus=[];shot=null;lookAt=-9;wantDim=0;const L=all_();if(!L.length)return wide();let l=1e9,r=-1e9,t=1e9,b=-1e9;for(const p of L){l=Math.min(l,p.x-170);r=Math.max(r,p.x+170);t=Math.min(t,p.y-headOf(p)-30);b=Math.max(b,p.y+66)}const low=84,z=Math.max(.72,Math.min(1.16,W/(Z0*(r-l)),(H-low)/(Z0*(b-t))));want.z=z;want.x=hem((l+r)/2,-200,BW+200,W/(2*Z0*z));want.y=Math.max((t+b)/2+low/(2*Z0*z),b+low/(Z0*z)-H/(2*Z0*z))}
/* hem: hold v so that the window (half each way) stays inside lo..hi; with 1, so that the window covers lo..hi */
const hem=(v,lo,hi,half,cover)=>{if(cover){const a=hi-half,b=lo+half;return v<a?a:v>b?b:v}lo+=half;hi-=half;if(lo>hi)return(lo+hi)/2;return v<lo?lo:v>hi?hi:v};
let lookAt=-9,seenAt=-9;function look(f,c,z,d){focus=f;seenAt=story;lookAt=z>=1.12?story:-9;fxp=c;wantDim=d;/* a half-close shot only cuts people off: it is either worth coming in for or it is told wide */shot=null;if(z>=1.28)closeShot(lerp(BW/2,c[0],.9),lerp(BH/2-70,c[1]-110,.85),z,f);if(z<1.28||want.z<1.2){shot=c;wideShot()}}
/* small things pull the eye a little and no more */
const drift=c=>{focus=[];lookAt=-9;shot=c;wideShot();wantDim=0};
function wide(){focus=[];lookAt=-9;shot=[BW/2,BH/2];wideShot();wantDim=0}
/* ---- one frame */
const NF="800 40px Bitter,Georgia,serif",txt=(s,x,y,k,c,o)=>{g.save();g.translate(x,y);g.scale(k,k);g.font=NF;g.textAlign='center';g.lineJoin='round';g.lineWidth=11;g.strokeStyle=o||'#0c0a09';g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()};
/* the ground itself: floor picture plus everything that has landed on it */
let ground=null,gx=null;const relay=()=>{if(!img.floor)return;if(!ground){ground=document.createElement('canvas');ground.width=img.floor.width;ground.height=img.floor.height;gx=ground.getContext('2d',{alpha:false})}gx.setTransform(1,0,0,1,0,0);gx.globalAlpha=1;gx.drawImage(img.floor,0,0)};
const shard=(c,g,x,y,s,a)=>{const co=Math.cos(a)*s,si=Math.sin(a)*s,q=c.k;g.fillStyle=c.c;g.beginPath();g.moveTo(x-co+si*q*.3,y-si-co*q*.3);g.lineTo(x-co*.2+si*q,y-si*.2-co*q);g.lineTo(x+co*1.1,y+si*1.1);g.lineTo(x+co*.2-si*q,y+si*.2+co*q);g.fill();g.fillStyle='rgba(10,6,4,.45)';g.beginPath();g.moveTo(x-co,y-si);g.lineTo(x+co*1.1,y+si*1.1);g.lineTo(x+co*.2-si*q,y+si*.2+co*q);g.fill()};
const GR=2350,landed=c=>(c.vz+Math.sqrt(c.vz*c.vz+2*GR*c.z))/GR;
function settleChip(c){const m=landed(c),e=(1-Math.exp(-m*1.1))/1.1,x=c.x+c.vx*e,y=c.y+c.vy*e;gx.setTransform(FS,0,0,FS,FX,FY);gx.globalAlpha=.5;gx.fillStyle='#0a0604';gx.beginPath();gx.ellipse(x+2,y+3,c.s*1.3,c.s*.7,0,0,TAU);gx.fill();gx.globalAlpha=.78;shard(c,gx,x,y,Math.min(12,c.s)*1.1,c.w*m);gx.globalAlpha=.3;gx.fillStyle='#120a05';gx.beginPath();gx.arc(x,y,Math.min(12,c.s)*1.2,0,TAU);gx.fill()}
/* a hole: a black mouth with a lip of thrown-up earth, thicker towards us */
let mouth=null;function hole(h){const im=img.hole,u=1+.10*Math.exp(-(story-h.at)*9);g.globalAlpha=lin((story-h.at)*8+.2);if(im){const w=300*u,hh=w*im.height/im.width;g.drawImage(im,h.x-w/2,h.y-hh/2-20,w,hh);g.globalAlpha=1;return}
 if(!mouth){mouth=document.createElement('canvas');mouth.width=300;mouth.height=150;const c=mouth.getContext('2d');c.translate(150,72);const cl=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU+RS(x,i),q=r*(.7+.5*RS(y,i));c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.62)}c.fill()};for(let i=0;i<70;i++){const a=RS(i,1)*TAU,q=1+RS(i,2)*.3;cl(Math.cos(a)*104*q,Math.sin(a)*42*q,8+RS(i,3)*13,EARTH[RS(i,4)*4|0])}c.fillStyle='#050302';c.beginPath();c.ellipse(0,0,98,37,0,0,TAU);c.fill();const q=c.createLinearGradient(0,-38,0,38);q.addColorStop(0,'rgba(96,66,38,.75)');q.addColorStop(.42,'rgba(20,12,6,0)');c.fillStyle=q;c.beginPath();c.ellipse(0,0,94,34,0,0,TAU);c.fill();for(let i=0;i<34;i++){const a=RS(i,7)*Math.PI;cl(Math.cos(a)*102,Math.sin(a)*41+5,8+RS(i,8)*11,EARTH[1+(RS(i,9)*4|0)])}}
 g.drawImage(mouth,h.x-150*u,h.y-88*u,300*u,150*u);g.globalAlpha=1}
/* the ridge the Digger pushes up as he runs under the floor */
function mound(m){const u=story-m.t,v=S(u/.09)*(1-S((u-m.l*.45)/(m.l*.55)));if(v<=0)return;const s=m.s*v;for(let i=0;i<9;i++){const a=RS(m.q,i),b=RS(m.q,i+20),x=m.x+(a-.5)*104*m.s,h=(1-Math.abs(a-.5)*1.7)*52*s,r=(15+b*17)*m.s*(.4+.6*v),y=m.y-h*(.35+.6*RS(m.q,i+40))+b*10;g.fillStyle='#120a05';g.beginPath();g.ellipse(x,y+r*.55,r*1.25,r*.5,0,0,TAU);g.fill();g.fillStyle=EARTH[(i*3+(m.q|0))%5===4?3:[1,0,3][i%3]];g.beginPath();g.moveTo(x-r,y+r*.5);g.lineTo(x-r*.6,y-r*.55);g.lineTo(x+r*.25,y-r*.8);g.lineTo(x+r,y-r*.05);g.lineTo(x+r*.7,y+r*.6);g.fill();g.fillStyle='rgba(214,170,112,.20)';g.beginPath();g.moveTo(x-r*.6,y-r*.55);g.lineTo(x+r*.25,y-r*.8);g.lineTo(x,y-r*.1);g.fill()}}
const SHOW=[],byY=(a,b)=>a.q.y-b.q.y;let dimPic=null;
/* a body: knocked off its feet in one low arc, down flat, one short slide, and there it stays, painted into the floor with its shadow under it */
let blot=null;const shade=(c,x,y,w,h,a)=>{if(!blot){blot=document.createElement('canvas');blot.width=blot.height=64;const b=blot.getContext('2d'),q=b.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'rgba(6,4,3,1)');q.addColorStop(.5,'rgba(6,4,3,.7)');q.addColorStop(1,'rgba(6,4,3,0)');b.fillStyle=q;b.fillRect(0,0,64,64)}c.globalAlpha=a;c.drawImage(blot,x-w/2,y-h/2,w,h);c.globalAlpha=1};
const lies=f=>f.n[0]==='d';
function bodyAt(c,f,x,y,z,u){const p=f.p,im=picOf(p),r=meta(p).f[f.n]||meta(p).f.m0;if(!im||!r)return;const s=PS/K*p.skinned;c.save();
 if(lies(f)){const v=S(u);c.translate(x,y-z-(1-v)*90);c.rotate(-f.d*(1-v)*1.15+f.a*v);c.scale(-f.d*s,s);c.drawImage(im,r[0],r[1],r[2],r[3],-r[4],-r[5],r[2],r[3])}
 else{const v=S(u);c.translate(x,y-z-26-(1-v)*95);c.scale(1,1-.36*v);c.rotate(f.d*(v*1.5+f.a));c.scale(-f.d*s,s);c.drawImage(im,r[0],r[1],r[2],r[3],-r[4]+15*K,-r[5]+165*K,r[2],r[3])}c.restore()}
let sheet=null;
/* the floor's copy is laid in as he comes to rest, and the bright one fades off it, so nothing blinks */
function layDown(f,x,y){if(!gx||!picOf(f.p))return;const big=single(f.p),w=big?620:420;if(!sheet){sheet=document.createElement('canvas');sheet.width=sheet.height=380}const c=sheet.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,380,380);c.setTransform(FS,0,0,FS,190,250);bodyAt(c,f,0,0,0,1);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,11,7,.46)';c.fillRect(0,0,380,380);
 gx.setTransform(FS,0,0,FS,FX,FY);if(!lies(f))shade(gx,x,y+6,w*.62,big?120:84,.75);gx.setTransform(1,0,0,1,0,0);gx.globalAlpha=1;gx.drawImage(sheet,FX+x*FS-190,FY+y*FS-250);BD.push({x,y});f.laid=story}
/* where a body ends up, all at once: for Skip, and for one still in the air when Skip is pressed */
function land_(f){if(f.up!==undefined||f.off)return;if(f.laid){f.off=1;return}const big=single(f.p),x=f.x+f.d*((big?190:170)*f.V+32);if(!f.hit)f.gone=!f.keep&&crowded(x,f.y,big);if(f.gone)smash(f,x);else layDown(f,x,f.y);f.off=1}
function smash(f,x){for(let i=0;i<5;i++){const c=COL[f.p.key];chipOff(x+rnd(-40,40),f.y+rnd(-8,8),20,f.d*rnd(20,320),rnd(-120,120),rnd(120,420),rnd(5,11),c[i%c.length])}}
function fallen(f){if(f.up!==undefined){const u=lin((story-f.up)/f.d),v=S(u),q={...f,d:-f.f,a:0};shade(g,f.x,f.y+6,220,76,.6);if(f.l&&u<.3){bodyAt(g,{...q,n:f.l},f.x,f.y,0,1);}else{const k=S((u-.3)/.45),mv=S((u-.72)/.28);bodyAt(g,{...q,n:f.n},f.x+(f.p.x-f.x)*mv,f.y+(f.p.y-f.y)*mv,0,1-k)}if(u>=1)f.off=1;return}
 const u=story-f.t;if(u<0)return;const big=single(f.p),T=(big?.25:.34)*f.V,G=2300,V_=G*T/2,D_=(big?190:170)*f.V,w=u-T,k=lin(u/T),x=f.x+f.d*(D_*k+(w>0?34*(1-Math.exp(-w*14)):0)),z=w<0?V_*u-G*u*u/2:Math.sin(Math.min(1,w/(big?.17:.13))*Math.PI)*(big?30:8);
 if(w>0&&!f.hit){f.hit=1;f.gone=!f.keep&&crowded(x,f.y,big);snd('fall',big?.85:.32,big?.95:1.3);dust(x,f.y+10,big?13:6,big?280:200,big?74:54,.5,f.d*50,.8);if(big){quake(22);CR.push({t:story,x,y:f.y+14,s:.5});snd('big',.5,1.15)}if(f.gone){smash(f,x);f.off=1;return}}
 if(big&&w>.17&&!f.two){f.two=1;snd('fall',.45,1.35);quake(8);dust(x,f.y+10,6,170,48,.4,0,.6)}
 const RT=big?.30:.22;if(w>RT&&!f.laid)layDown(f,x,f.y);if(f.laid){const v=(story-f.laid)/.7;if(v>=1){f.off=1;return}g.globalAlpha=1-S(v)}
 if(!f.laid&&(w<0||!lies(f)))shade(g,x,f.y+6,(big?380:260)*(.55+.45*k),(big?120:84)*(.55+.45*k),.35+.4*k);bodyAt(g,f,x,f.y,z,k);g.globalAlpha=1}
function dusts(f){for(const d of DU){const u=story-d.t;if(u>d.l||(d.vy>0)!==f)continue;const e=(1-Math.exp(-u*4.2))/4.2,r=d.r*(.55+1.5*Math.sqrt(u/d.l));g.globalAlpha=d.a*Math.pow(1-u/d.l,1.3)*Math.min(1,u*20+.3);g.save();g.translate(d.x+d.vx*e,d.y+d.vy*e-20*u);g.rotate(d.o+u*.5);g.drawImage(img.dust,-r,-r*.8,r*2,r*1.6);g.restore()}}
/* missiles painted the way the figures are: lit from above left, dark underneath, raw edges */
let kit=null,LIT=0;function wares(){const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c},poly=(c,k,...p)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
 /* a spear lying along x, point to the right, 420 by 56, drawn at twice its size on the board */
 const spear=mk(420,56,c=>{poly(c,'#1c110a',0,21,8,17,330,19,330,37,10,38,0,34);const q=c.createLinearGradient(0,18,0,37);q.addColorStop(0,'#b98a55');q.addColorStop(.3,'#8a5c33');q.addColorStop(.68,'#583519');q.addColorStop(1,'#2a170b');c.fillStyle=q;c.fillRect(4,20,326,15);for(let i=0;i<34;i++){c.fillStyle=i%3?'rgba(36,20,10,.5)':'rgba(214,170,116,.4)';c.fillRect(6+RS(i,1)*300,21+RS(i,2)*12,14+RS(i,3)*40,1.4)}
  poly(c,'#160e0a',292,14,330,12,330,43,292,41);poly(c,'#6e2a20',295,17,327,15,327,27,295,27);poly(c,'#3d1510',295,27,327,27,327,40,295,38);for(let i=0;i<4;i++){c.fillStyle='rgba(12,6,4,.55)';c.fillRect(300+i*7,16,2,23)}
  poly(c,'#0f1012',324,16,346,2,418,28,346,54,324,40);poly(c,'#aab0b4',328,19,347,7,411,27,334,27);poly(c,'#e3e4e0',347,7,411,27,372,20);poly(c,'#4c5257',328,37,347,49,411,29,334,29);poly(c,'#737a80',334,26,411,27.5,334,30)});
 const stone=mk(52,48,c=>{poly(c,'#17130f',8,14,22,3,40,6,50,22,44,40,26,46,8,38,2,26);poly(c,'#6f685d',11,16,23,6,39,9,47,23,41,37,26,43,11,35,5,26);poly(c,'#aaa290',11,16,23,6,37,9,28,19,14,22);poly(c,'#3d372f',28,30,47,23,41,37,26,43,11,35);poly(c,'#8a8273',14,22,28,19,28,30,11,33)});
 const dart=mk(210,44,c=>{poly(c,'#120b08',0,8,48,10,48,34,0,38,10,22);poly(c,'#6a3a96',4,11,46,13,46,21,12,21);poly(c,'#371a56',4,35,46,31,46,23,12,23);poly(c,'#130e0a',46,13,86,11,86,33,46,31);poly(c,'#8d877a',49,15,84,13,84,21,49,21);poly(c,'#4a453c',49,29,84,31,84,22,49,22);poly(c,'#15100c',84,10,208,22,84,34);poly(c,'#e2dcc6',88,13,200,21.5,88,21);poly(c,'#988e74',88,31,200,22.5,88,22)});
 return{spear,stone,dart}}
function shaft(a){const u=(story-a.t)/a.d;if(u>1||u<0)return;kit??=wares();const x=lerp(a.x0,a.x1,u),y=lerp(a.y0,a.y1,u)-Math.sin(Math.PI*u)*a.h,b=Math.atan2(a.y1-a.y0-Math.PI*Math.cos(Math.PI*u)*a.h,a.x1-a.x0),gy=lerp(a.y0,a.y1,u)+110;shade(g,x,gy,a.k==='sling'?a.big?96:50:130,a.k==='sling'?a.big?36:19:22,a.big?.62:.4);g.save();g.translate(x,y);
 if(a.k==='sling'){g.rotate(u*14+a.t*9);const k=a.big?1.7:1.15;g.drawImage(kit.stone,-15*k,-14*k,30*k,28*k)}else{g.rotate(b+(a.off?u*5:0));if(a.k==='ix')g.drawImage(kit.dart,-52,-11,105,22);else g.drawImage(kit.spear,-118,-15,215,29)}g.restore()}
function shadowOf(p,q){const im=picOf(p),r=meta(p).f.shadow;if(!im||!r||p.sink>.6)return;const s=PS/K*Math.min(1.35,p.skinned);g.globalAlpha=.9*(1-.4*lin(q.z/300))*(1-p.sink);g.drawImage(im,r[0],r[1],r[2],r[3],q.x-r[4]*s,q.y-r[5]*s,r[2]*s,r[3]*s)}
function figure(p){const q=p.q;if(p.sink>.01&&p.act?.k!=='climb'&&!(p.sinkTo===1))pit(p);sprite(p,q,q.al);if(p.pinned)spears(p,q);if(p.dk>.03){g.globalCompositeOperation='multiply';sprite(p,q,Math.min(1,p.dk)*q.al);if(p.dk>.5&&q.al>.9)sprite(p,q,(p.dk-.5)*1.2);g.globalCompositeOperation='source-over'}if(p.wh>real){g.globalCompositeOperation='lighter';sprite(p,q,.2);g.globalCompositeOperation='source-over'}if(p.sink>.01)lip(p)}
/* caved in: the floor broken open round him, clods in front */
function pit(p){g.fillStyle='#070402';g.beginPath();g.ellipse(p.q.x,p.q.y,138,50,0,0,TAU);g.fill()}
function lip(p){const v=S(p.sink*4);for(let i=0;i<13;i++){const a=(i/12)*Math.PI,b=RS(p.seed,i),r=(17+b*17)*v,x=p.q.x+Math.cos(a)*132,y=p.q.y+6+Math.sin(a)*46;g.fillStyle=EARTH[(i*7+p.seed)%5===4?1:i%3===2?3:i%3];g.beginPath();g.moveTo(x-r,y+r*.4);g.lineTo(x-r*.5,y-r*.7);g.lineTo(x+r*.4,y-r*.8);g.lineTo(x+r,y);g.lineTo(x+r*.5,y+r*.6);g.fill()}}
function draw(){const sc=Z0*cam.z,k=dpr*sc,sx=shake>.3?rnd(-1,1)*shake:0,sy=shake>.3?rnd(-1,1)*shake*.8:0;if(!img.floor)return;if(!ground)relay();
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#0c0907';g.fillRect(0,0,cv.width,cv.height);
 g.setTransform(k,0,0,k,cv.width/2-(cam.x+sx)*k,cv.height/2-(cam.y+sy)*k);
 g.drawImage(ground,-FX/FS,-FY/FS,ground.width/FS,ground.height/FS);
 for(const c of CR){const w=img.crack.width/.7*.82*c.s,h=img.crack.height/.7*.82*c.s;g.globalAlpha=.9*(1-S((story-c.t-9)/4));g.drawImage(img.crack,c.x-w/2,c.y-h/2,w,h)}
 g.globalAlpha=1;for(const h of HO)hole(h);
 if(HOOK.under){g.save();HOOK.under(g);g.restore()}
 SHOW.length=0;for(const p of P)if(p&&!p.gone&&!p.hide)SHOW.push(p);for(const p of EX)SHOW.push(p);for(const p of SHOW)pose(p);SHOW.sort(byY);
 for(const p of SHOW)shadowOf(p,p.q);
 g.globalAlpha=1;
 if(dim>.02){if(!dimPic){dimPic=document.createElement('canvas');dimPic.width=dimPic.height=128;const c=dimPic.getContext('2d'),q=c.createRadialGradient(64,64,10,64,64,64);q.addColorStop(0,'rgba(6,5,4,0)');q.addColorStop(.6,'rgba(6,5,4,.42)');q.addColorStop(1,'rgba(6,5,4,.8)');c.fillStyle=q;c.fillRect(0,0,128,128)}
  const R=1170/cam.z**.3,x=fxp[0],y=fxp[1]-40,w=W/sc/2+60,h=H/sc/2+60,L=cam.x-w,T=cam.y-h,Q=cam.x+w,B=cam.y+h;g.globalAlpha=dim;g.drawImage(dimPic,x-R,y-R,R*2,R*2);g.fillStyle='rgba(6,5,4,.8)';if(L<x-R)g.fillRect(L,T,x-R-L,B-T);if(Q>x+R)g.fillRect(x+R,T,Q-x-R,B-T);const l=Math.max(L,x-R),r=Math.min(Q,x+R);if(r>l){if(T<y-R)g.fillRect(l,T,r-l,y-R-T);if(B>y+R)g.fillRect(l,y+R,r-l,B-y-R)}g.globalAlpha=1}
 for(const s of SP){if(s.c||s.s<.7)continue;const d=(real-s.r)*3.1;if(d<1){g.globalAlpha=.13*(1-d);g.strokeStyle='#cdb088';g.lineWidth=16*(1-d)+2;const r=(70+470*(1-Math.pow(1-d,2.4)))*s.s;g.beginPath();g.ellipse(s.x,s.y+122,r,r*.42,0,0,TAU);g.stroke()}}
 dusts(false);g.globalAlpha=1;
 for(const f of FL)if(f.up===undefined&&f.hit)fallen(f);g.globalAlpha=1;
 for(const m of MO)mound(m);
 for(const f of FL)f.drawn=f.hit||f.up!==undefined;
 for(const p of SHOW){for(const f of FL)if(!f.drawn&&f.y-12<=p.q.y){f.drawn=true;fallen(f)}g.globalAlpha=1;figure(p)}
 for(const f of FL)if(!f.drawn||f.up!==undefined)fallen(f);g.globalAlpha=1;
 for(const a of AR)shaft(a);
 g.globalAlpha=1;
 for(const c of CH_){const u=story-c.t,tl=c.tl||(c.tl=landed(c)),m=Math.min(u,tl),e=(1-Math.exp(-m*1.1))/1.1,x=c.x+c.vx*e,y=c.y+c.vy*e,z=u<tl?Math.max(0,c.z+c.vz*u-GR*u*u/2):0;shard(c,g,x,y-z,c.s*1.35,c.w*Math.min(u,tl+.1))}
 dusts(true);g.globalAlpha=1;
 for(const s of SP){const d=(real-s.r)/.06;if(d<1){const r=1-d*.7;g.globalCompositeOperation='lighter';g.globalAlpha=r;g.fillStyle='rgb(255,206,138)';g.beginPath();for(let i=0;i<6;i++){const a=(i&1?Math.PI:0)+((s.q*7+i*37)%10-5)*.11,l=(90+((s.q*13+i*57)%170))*s.s*(.7+.4*d),w=.05;g.moveTo(s.x+Math.cos(a+w)*8,s.y+Math.sin(a+w)*8);g.lineTo(s.x+Math.cos(a)*l,s.y+Math.sin(a)*l);g.lineTo(s.x+Math.cos(a-w)*8,s.y+Math.sin(a-w)*8)}g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over'}}
 for(const n of NU){const d=(real-n.r)*speed;if(d>1)continue;g.globalAlpha=d<.7?1:1-(d-.7)/.3;txt(String(n.n),n.x,n.y-30*S(d),n.s*3*(1+.7*Math.exp(-d*22))/Math.pow(cam.z,.7),'#ffe6ba');g.globalAlpha=1}
 g.setTransform(1,0,0,1,0,0);const w=cv.width,h=cv.height;g.fillStyle=vig(w,h);g.fillRect(0,0,w,h)}
let vg=null,vk='';function vig(w,h){if(vk!==w+'x'+h){vk=w+'x'+h;vg=g.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.62);vg.addColorStop(0,'rgba(5,4,3,0)');vg.addColorStop(1,'rgba(5,4,3,.5)')}return vg}
const sift=(L,keep)=>{let j=0;for(let i=0;i<L.length;i++)if(keep(L[i]))L[j++]=L[i];L.length=j};
/* nobody may stand in front of the man who strikes or the man who is struck: whoever does slides aside for as long as it takes, further for a big blow */
function clearView(){for(const p of P)if(p)p.wantSlide=0;const big=lookAt>-9;if(!focus.length||focus.length>4||story-seenAt>1.4)return;for(let i=0;i<Math.min(2,focus.length);i++){const o=focus[i],q=focus[1-i];if(!o||o.gone||o.hide)continue;for(const p of P){if(!p||p.gone||p.hide||p.act&&p.act.k!=='set'||focus.includes(p))continue;const dy=p.y-o.y,dx=p.x-o.x,ax=Math.abs(dx);if(dy<60||ax>165||p.y-headOf(p)>o.y-40)continue;const need=d=>168-d*dx+(q&&!q.gone&&p.y-q.y>60&&Math.abs(p.x+d*(168-d*dx)-q.x)<150?200:0)+(p.x+d*150<0||p.x+d*150>BW?120:0),l=need(-1),r=need(1),dir=l<r?-1:1,go_=Math.min(190,Math.max(0,168-dir*dx))*(big?1:.4);if(go_>Math.abs(p.wantSlide))p.wantSlide=dir*go_}}}
function step(dt){real+=dt;if(ac&&ac.muted!==MUTE){ac.muted=MUTE;ac.top.gain.setTargetAtTime(MUTE?0:1,ac.currentTime,.02)}if(mode==='fight'&&paused)return;let d=dt*speed;if(hold>0){hold-=dt;d=0}else d*=story<slow?.4:rate;story+=d;
 if(shot&&mode==='fight')wideShot();
 const e=1-Math.exp(-dt*speed*5.2),e2=shot&&want.z<cam.z-.01?1-Math.exp(-dt*speed*12):e; /* it opens out quicker than it closes in, so nobody is left outside */for(const k of['x','y','z'])cam[k]+=(want[k]-cam[k])*e2;dim+=(wantDim-dim)*e;shake*=Math.exp(-dt*9);
 clearView();for(const p of P){if(!p)continue;let f=!focus.length||focus.includes(p);if(!f)for(const b of runs)if(b.who.includes(p)){f=true;break}p.dk+=((f?0:wantDim*.95)-p.dk)*e;p.slide+=(p.wantSlide-p.slide)*Math.min(1,e*1.9);if(p.sink!==p.sinkTo){const r=(p.sinkR||6)*d;p.sink=p.sink<p.sinkTo?Math.min(p.sinkTo,p.sink+r):Math.max(p.sinkTo,p.sink-r)}}
 for(const p of EX)if(p.sink!==p.sinkTo)p.sink=Math.max(p.sinkTo,p.sink-(p.sinkR||6)*d);
 for(let i=0;i<runs.length;){const b=runs[i];tick(b);if(runs[i]===b)i++}
 if(dir){let n=0;while(dir&&story>=until&&hold<=0&&n++<50){const r=dir.next();if(r.done){dir=null;break}if(r.value===null){until=story;break}until+=r.value;if(until<story-.05)until=story}}
 if(QUIET){for(const f of FL)land_(f);for(const q of CH_)if(q.st&&gx)settleChip(q);if(CR.length>12)CR.splice(0,CR.length-12);sift(CR,q=>story-q.t<13);DU.length=CH_.length=SP.length=NU.length=AR.length=FL.length=MO.length=0;shake=0;slow=0;return}
 sift(DU,q=>story-q.t<q.l);sift(CH_,q=>{const u=story-q.t;if(u<(q.tl||(q.tl=landed(q)))+.12)return true;if(q.st&&gx)settleChip(q);return false});sift(SP,q=>real-q.r<.4);sift(NU,q=>(real-q.r)*speed<1);sift(AR,q=>{if(story-q.t<q.d)return true;if(q.skid)arrow({t:story,d:.24,off:.4,x0:q.x1,y0:q.y1,x1:q.x1+q.skid*rnd(40,90),y1:q.y1+rnd(-8,16),h:14,k:q.k});else if(q.off&&gx&&LIT<46){LIT++;kit??=wares();gx.setTransform(FS,0,0,FS,FX,FY);gx.save();gx.translate(q.x1,q.y1+20);gx.globalAlpha=.8;if(q.k==='sling')gx.drawImage(kit.stone,-12,-11,24,20);else{gx.scale(1,.55);gx.rotate(rnd(0,TAU));gx.drawImage(q.k==='ix'?kit.dart:kit.spear,-90,-11,180,22)}gx.globalAlpha=.4;gx.restore()}return false});sift(FL,q=>!q.off);sift(CR,q=>story-q.t<13);sift(MO,q=>story-q.t<q.l)}
/* ---- entry points (squad.js and the tests use only these, plus P, mode, HOOK, speed, paused, QUIET, LOOK) */
const HOOK={under:null,done:null,frame:null},LOOK=/look/.test(location.hash);
/* atlases are kept already unpacked, so the first frame of a fight does not stop to do it */
const im=(k,u)=>/_[01]$/.test(k)&&window.createImageBitmap?fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.blob()}).then(b=>createImageBitmap(b)).then(b=>{img[k]=b}).catch(()=>pic(k,u)):pic(k,u);
const pic=(k,u)=>new Promise((r,x)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{img[k]=i;r()});i.onerror=x;i.src=u});
/* the pictures a fight needs. need = ['shield_0','runt_1',...]; asked for once each, kept until clearArt */
const SPAWNS={digger:p=>p.pick==='follow_me'?['runt']:[],eggs:p=>p.pick==='big'?['brute']:['runt'],ix:()=>['runt']};
const asked={},artFor=(mine,foe)=>{const w=new Set();for(const[L,s]of[[mine,0],[foe,1]])for(const p of L){w.add(skin(p.key)+'_'+s);for(const q of SPAWNS[p.key]?.(p)||[])w.add(skin(q)+'_'+s)}return[...w]};
const art=need=>Promise.all(need.filter(k=>!img[k]).map(k=>asked[k]??=im(k,`a/${k}.webp`).catch(e=>{delete asked[k];throw e})));
const clearArt=keep=>{for(const k of Object.keys(img))if(/_[01]$/.test(k)&&!keep.includes(k)){img[k].close?.();delete img[k];delete asked[k]}for(const p of P)if(p)p.im=null};
async function loadArena(){J=await(await fetch('a/units.json')).json();for(const n of NAMES)fetch('a/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b){raw[n]=b;if(ac)hear(n)}}).catch(()=>{});await Promise.all([['floor','a/floor.webp'],['dust','a/dust.webp'],['crack','a/crack.webp']].map(([k,u])=>im(k,u)));relay();im('hole','a/hole.webp').catch(()=>{})}
/* put two squads on the board: [{key,x,y,men,pick}] in each side's own terms, x 0 is the back row */
const lay=(L,s)=>L.map(p=>({...p,side:s,x:s?COLS-1-p.x:p.x}));
function stage(mine,foe){mode='set';shot=null;paused=false;dir=null;runs=[];focus=[];story=0;until=0;hold=0;slow=0;rate=1;shake=0;DU=[];CH_=[];SP=[];NU=[];AR=[];FL=[];CR=[];EX=[];HO=[];MO=[];BD=[];LIT=0;P=[...lay(mine,0),...lay(foe,1)].map((q,i)=>make(q.key,q.side,q.x,q.y,i,q.men,q.pick));relay();wide();cam={...want};dim=0}
/* fight it and tell it; cb gets the result object when the telling is over */
function play(mine,foe,cb){wake();const L=fight([...lay(mine,0),...lay(foe,1)]);for(const p of P)p.lock=p.side?false:p.lock;mode='fight';story=0;until=0;HOOK.done=r=>{mode='end';cb&&cb(r)};dir=tell(L);crowd(.4);return L}
let lt=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000||.016);if(HOOK.frame)HOOK.frame(t-lt);lt=t;if(!LOOK){step(dt);if(!HOOK.cover||!HOOK.cover())draw()}}
