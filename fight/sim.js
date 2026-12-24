/* Ludus fight rules: twelve kits, 24 picks. No dice, and nothing here knows left from right.

 fight(list,{log})   list: [{key,side:0|1,x,y,men?,pick?}]   pick is an id from PICKS[key], or left out.
 returns {win:0|1, round, log, P}, or win:-1, draw:true, round 0 when both set-ups are identical.  Pass {log:false} when only the winner is wanted.

 THE LOG, one entry per visible thing, in order. a = who does it, t = who it happens to, ids index P.
  round{n}                      lock{on:[ids]}  whole list of Shield Men with shields locked
  move{a,path,by}               walk; path is every square, last one is where it stops (by:'ranks': Change Ranks, out of turn)
  hit{a,t,d,n,men,hp,lock,far,by,half}  d damage after everything, n men killed, men and hp left; by says why it struck:
      turn, through, stab, fall, gap, follow, again, keep, ranks, twice (second bite), advance, wings, high, heads, wide, cave
  die{a}                        piece gone from the board (follows the hit)
  split{a,b,x,y,men,to,t}       b leaps out of a
  join{a,men,hole|by}           a runt climbs out into pack a, or More of Us (by:'more'); men is the new count
  spawn{a,key,men,x,y,by}       new piece: hatch, brute, break, call, all, follow
  drag{a,t,x,y,tx,ty}           a steps back to x,y and t is pulled to tx,ty        held{a,t,s}  s the Standard-bearer stopped a haul
  pin{a,t} unpin{a,t}           cover{a,t} (the next hit lands on a)                back{a,t,x,y}  Hold Off sends t back
  step{a,x,y,by}                moved out of turn: fall, gap, keep, shove, advance
  up{a,t,men}                   Get Up                heads{t} headsoff{t}          fast{a} fastoff{a}  Stand Fast
  call{a,name}                  advance, wings        order{a,t}  Strike Again      cave{a,t} missed{a}
  under{a} rise{a,x,y} hole{side,x,y}                 blood{a,v}  Kresh's next swing adds v   heal{a,hp}  Blood Feeds */
const COLS=8,ROWS=5;
/* per man: health, damage. cost = points, per man for packs */
const U={
 shield:{fam:'legion',men:[4,8],hp:6,dmg:2,reach:1,move:1,sp:4,cost:3},
 javelin:{fam:'legion',men:[3,6],hp:3,dmg:2,reach:3,move:1,sp:6,cost:4},
 spearman:{fam:'legion',men:[1,1],hp:14,dmg:5,reach:2,move:1,sp:5,cost:12},
 standard:{fam:'legion',men:[1,1],hp:22,dmg:4,reach:1,move:1,sp:3,cost:12},
 centurion:{fam:'legion',men:[1,1],hp:22,dmg:6,reach:1,move:1,sp:2,cost:16},
 legate:{fam:'legion',men:[1,1],hp:26,dmg:7,reach:1,move:1,sp:8,cost:24},
 runt:{fam:'warren',men:[6,12],hp:3,dmg:1,reach:1,move:3,sp:7,cost:2},
 sling:{fam:'warren',men:[4,8],hp:3,dmg:1,reach:4,move:1,sp:5,cost:3},
 digger:{fam:'warren',men:[1,1],hp:14,dmg:5,reach:1,move:2,sp:6,cost:12},
 eggs:{fam:'warren',men:[1,1],hp:14,dmg:3,reach:1,move:0,sp:3,cost:12},
 ix:{fam:'warren',men:[1,1],hp:18,dmg:4,reach:3,move:1,sp:3,cost:20},
 kresh:{fam:'warren',men:[1,1],hp:30,dmg:9,reach:1,move:2,sp:1,cost:22},
 brute:{fam:'warren',men:[1,1],hp:34,dmg:10,reach:1,move:2,sp:4,cost:0,token:1}};
const PICKS={shield:['pin','cover'],javelin:['through','fall'],spearman:['holdoff','gap'],standard:['getup','keep'],centurion:['ranks','follow'],legate:['wings','fast'],
 runt:['drag','more'],sling:['heads','high'],digger:['cave','follow_me'],eggs:['big','break'],ix:['all','send'],kresh:['wide','own']};
/* the dials */
const T={
 lock:2,pinRest:2,coverDiv:2,                          /* Shield Men: off each hit */
 wall:1,through:.5,fallRest:2,                         /* Javelins: added a man behind a friend */
 holdRest:1,                                           /* Spearman */
 getupRest:2,getupMen:1,                               /* Standard-bearer */
 ranksNear:2,ranksRest:0,                  /* Centurion: how near a friend must die */
 wingsWalk:3,wingsAt:2,wingsEnd:0,fastDiv:2,fastAt:.75,                     /* Legate */
 side:3,dragRest:2,dragBite:2,moreAt:2,moreMen:3,      /* Runts: added to a bite per extra side */
 pile:1,headsDiv:2,highRest:3,highDmg:2,   /* Slingers */
 caveHit:2,comeMen:2,comeLeap:0,                                          /* Digger */
 hatchRound:4,hatchPacks:2,hatchMen:4,bigRound:3,breakMen:6, /* Egg-carrier */
 callMen:1,allMen:3,allWithin:2,everyRest:1,           /* Ix */
 blood:2,wideRest:2,wideFlat:5,feed:3};                /* Kresh */
const man=(a)=>a<0?-a:a,D=(a,b)=>Math.max(man(a.x-b.x),man(a.y-b.y)),beside=(a,b)=>man(a.x-b.x)+man(a.y-b.y)===1;
const pool=p=>p.men<=0?0:(p.men-1)*U[p.key].hp+p.top;
const price=l=>l.reduce((s,p)=>s+U[p.key].cost*(U[p.key].men[1]>1?(p.men??U[p.key].men[0]):1),0);
const inb=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS,N4=[[1,0],[0,-1],[0,1],[-1,0]];
const DIRS=[1,-1].map(f=>[[f,0],[f,-1],[f,1],[0,-1],[0,1],[-f,-1],[-f,1],[-f,0]]);
const SEEN=new Int32Array(40),FROM=new Int32Array(40),DIST=new Int32Array(40),Q=new Int32Array(40);let stamp=0;

function fight(list,opt={}){
 const P=[],log=[],keep=opt.log!==false,say=e=>{if(keep)log.push(e)};
 const G=new Array(40).fill(null),holes=[[],[]];
 let round=0,win=null,fast=[null,null],lk='';
 const add=(key,side,x,y,men,pick)=>{const u=U[key],p={id:P.length,key,u,side,f:side?-1:1,x,y,men,max:men,top:u.hp,pick,ready:1,split:false,kin:null,born:round,under:false,miss:false,heads:false,blood:0,
   pinBy:null,pins:null,stabbed:0,covered:0,again:0,done:false,done2:false};P.push(p);return p};
 const at=(x,y)=>inb(x,y)?G[y*8+x]:null,free=(x,y)=>inb(x,y)&&!G[y*8+x];
 const put=(p,x,y)=>{p.x=x;p.y=y;G[y*8+x]=p},lift=p=>{if(G[p.y*8+p.x]===p)G[p.y*8+p.x]=null},go=(p,x,y)=>{lift(p);put(p,x,y)};
 const on=p=>p.men>0&&!p.under,has=(p,k)=>p.pick===k;
 const foes=p=>{const r=[];for(const o of P)if(o.side!==p.side&&o.men>0&&!o.under)r.push(o);return r};
 const inReach=(p,r=p.u.reach)=>{const c=[];for(const o of P)if(o.side!==p.side&&o.men>0&&!o.under&&D(o,p)<=r)c.push(o);return c};
 const engaged=(p,x=p.x,y=p.y)=>{for(const o of P)if(o.side!==p.side&&o.men>0&&!o.under&&Math.max(man(o.x-x),man(o.y-y))<=p.u.reach)return true;return false};
 const pals=p=>{const r=[];for(const[a,b]of N4){const o=at(p.x+a,p.y+b);if(o&&o.side===p.side)r.push(o)}return r.sort((a,b)=>a.id-b.id)};
 const locked=p=>{if(p.key!=='shield')return false;for(const[a,b]of N4){const o=at(p.x+a,p.y+b);if(o&&o.side===p.side&&o.u.fam==='legion')return true}return false};
 const stand=p=>{for(const[a,b]of N4){const o=at(p.x+a,p.y+b);if(o&&o.side===p.side&&o.key==='standard')return o}return null};
 const runtsOn=t=>{let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const o=at(t.x+a,t.y+b);if(o&&o.key==='runt'&&o.side!==t.side)n++}return n};
 const sides=t=>{let n=0;for(const[a,b]of N4){const o=at(t.x+a,t.y+b);if(o&&o.key==='runt'&&o.side!==t.side)n++}return n};
 const pinned=p=>{const s=p.pinBy;return!!(s&&on(s)&&s.pins===p&&beside(s,p))};
 /* after anything moves or dies: let go of stale pins, and tell the animator which shields are locked */
 const settle=()=>{for(const p of P)if(p.pinBy&&(p.men<=0||!pinned(p))){const s=p.pinBy;p.pinBy=null;if(s.pins===p)s.pins=null;say({k:'unpin',a:s.id,t:p.id})}
  if(keep){const l=P.filter(p=>on(p)&&locked(p)).map(p=>p.id),s=l.join();if(s!==lk){lk=s;log.push({k:'lock',on:l})}}};
 /* nearest empty square to x,y: by distance, sides before corners, then the way f points, then upper row */
 const spot=(x,y,f,from=0,max=9)=>{let b=null,bs=1e9;for(let X=0;X<COLS;X++)for(let Y=0;Y<ROWS;Y++){if(G[Y*8+X])continue;const dx=man(X-x),dy=man(Y-y),d=Math.max(dx,dy);if(d<from||d>max)continue;const s=d*10000+(dx+dy)*500-(X-x)*f*20+Y;if(s<bs){bs=s;b=[X,Y]}}return b};
 /* shortest walk to a square that ok() accepts */
 const path=(p,ok,max)=>{stamp++;let h=0,t=0;const s0=p.y*8+p.x;SEEN[s0]=stamp;FROM[s0]=-1;Q[t++]=s0;const dirs=DIRS[p.side];
  while(h<t){const c=Q[h++],x=c&7,y=c>>3;if(c!==s0&&ok(x,y)){const r=[];for(let q=c;q!==s0;q=FROM[q])r.unshift([q&7,q>>3]);return r.slice(0,max)}
   for(let i=0;i<8;i++){const X=x+dirs[i][0],Y=y+dirs[i][1];if(X<0||Y<0||X>7||Y>4)continue;const k=Y*8+X;if(SEEN[k]===stamp||G[k])continue;SEEN[k]=stamp;FROM[k]=c;Q[t++]=k}}return null};
 const spawn=(key,side,x,y,men,by)=>{const n=add(key,side,x,y,men);put(n,x,y);say({k:'spawn',a:n.id,side,key,men,x,y,by});return n};
 const beaten=()=>{if(win!==null)return true;let a=0,b=0;for(const p of P)if(p.men>0)p.side?b++:a++;if(!a||!b)win=a?0:1;return win!==null};

 /* ---------- striking ---------- */
 const near=(p,L)=>{let b=L[0];for(const o of L){if(o===b)continue;const d=D(o,p)-D(b,p)||man(o.y-p.y)-man(b.y-p.y)||pool(o)-pool(b)||o.id-b.id;if(d<0)b=o}return b};
 const best=(L,f)=>{let b=null,bs;for(const o of L){const s=f(o);if(b){let i=0;while(i<s.length&&s[i]===bs[i])i++;if(i===s.length||s[i]>bs[i])continue}b=o;bs=s}return b}; /* smallest tuple */
 const aim=(p,c)=>p.key==='sling'?best(c,o=>[-runtsOn(o),D(o,p),pool(o),o.id]):p.key==='runt'?best(c,o=>[-runtsOn(o),beside(o,p)?0:1,o.men,pool(o),o.id]):near(p,c);
 const power=(p,t)=>{let d=p.men*p.u.dmg;if(p.key==='javelin'){const o=at(p.x+p.f,p.y);if(o&&o.side===p.side)d+=p.men*T.wall}
  else if(p.key==='sling'){if(runtsOn(t))d+=p.men*T.pile}else if(p.key==='runt')d+=T.side*Math.max(0,sides(t)-1);else if(p.key==='kresh')d+=p.blood;return d};
 const lose=(t,n,by)=>{/* n men of t died: Kresh hears it, then whatever a death sets off */
  if(t.u.fam==='warren')for(const k of P)if(k.key==='kresh'&&k!==t&&k.side===t.side&&on(k)&&D(k,t)<=2){k.blood+=T.blood*n;if(has(k,'own')&&k.top<k.u.hp){k.top=Math.min(k.u.hp,k.top+T.feed*n);say({k:'heal',a:k.id,hp:k.top})}say({k:'blood',a:k.id,v:k.blood})}
  if(t.men<=0){lift(t);say({k:'die',a:t.id});if(t.key==='legate'&&fast[t.side]===t){fast[t.side]=null;say({k:'fastoff',a:t.id})}}
  if(t.men<=0&&t.key==='eggs'&&has(t,'break')&&!t.done)spawn('runt',t.side,t.x,t.y,T.breakMen,'break');
  const k=t.kin;if(k&&k.more&&!k.used){let m=0;for(const o of P)if(o.kin===k)m+=Math.max(0,o.men);if(m<=T.moreAt){const o=P.find(o=>o.kin===k&&on(o));if(o){k.used=true;o.men+=T.moreMen;o.max=Math.max(o.max,o.men);say({k:'join',a:o.id,men:o.men,by:'more'})}}}
  if(t.men<=0){settle();if(!beaten()){gap(t.side,t.x,t.y,t.f);ranks(t)}}else settle()};
 const hit=(a,t,d,by)=>{ /* returns men killed */
  if(a.men<=0||a.stun===round||win!==null||t.men<=0||t.under)return 0;
  let cov=false;const c=t.key==='shield'?null:pals(t).find(o=>has(o,'cover')&&o.covered!==round&&!o.miss);if(c){cov=true;c.covered=round;say({k:'cover',a:c.id,t:t.id});t=c}
  let half=false;if(cov)d=Math.ceil(d/T.coverDiv);if(a.heads){d=Math.ceil(d/T.headsDiv);half=true}
  if(fast[t.side]&&t.u.fam==='legion')d=Math.ceil(d/T.fastDiv);
  const lock=locked(t);if(lock)d-=T.lock;d=Math.max(1,d);
  if(by==='heads')t.heads=true;
  const m0=t.men,left=Math.max(0,pool(t)-d),h=t.u.hp;t.men=Math.ceil(left/h);t.top=t.men?left-(t.men-1)*h:0;const n=m0-t.men;
  say({k:'hit',a:a.id,t:t.id,d,n,men:t.men,hp:left,lock,far:D(a,t)>1,by,half});if(by==='heads'){if(t.men>0)say({k:'heads',t:t.id});for(const o of pals(t))if(!o.heads){o.heads=true;say({k:'heads',t:o.id})}}
  if(n)lose(t,n,a);beaten();return n};
 const basic=(p,by,t)=>{if(win!==null||!on(p)||p.miss||p.stun===round)return 0;if(!t){const c=inReach(p);if(!c.length)return 0;t=aim(p,c)}const d=power(p,t);if(p.key==='kresh'&&p.blood){p.blood=0;say({k:'blood',a:p.id,v:0})}return hit(p,t,d,by)};
 const gap=(side,x,y,f)=>{const s=at(x-f,y);if(s&&s.side===side&&has(s,'gap')&&!s.miss&&!pinned(s)&&free(x,y)){go(s,x,y);say({k:'step',a:s.id,x,y,by:'gap'});settle();for(const o of inReach(s))basic(s,'gap',o)}};

 /* Change Ranks: t died near a Centurion; the nearest Shield Men with nobody to fight walk into its square and strike */
 const ranks=t=>{if(win!==null||t.u.fam!=='legion'||!free(t.x,t.y))return;const c=P.find(o=>has(o,'ranks')&&o.side===t.side&&on(o)&&!o.miss&&o.ready<=round&&D(o,t)<=T.ranksNear);if(!c)return;let b=null,bp=null;
  for(const o of P)if(o.key==='shield'&&o.side===t.side&&on(o)&&!o.miss&&!pinned(o)){const w=path(o,(x,y)=>x===t.x&&y===t.y,99);if(w&&(!b||w.length<bp.length)){b=o;bp=w}}
  if(b){c.ready=round+T.ranksRest+1;go(b,t.x,t.y);say({k:'move',a:b.id,path:bp,by:'ranks'});settle();basic(b,'ranks')}};

 /* ---------- a piece arrives: Stab First, Hold Off, Fall Back, Pin. True if it was sent back ---------- */
 const arrive=(p,from,leapt)=>{const watch=P.filter(o=>o.side!==p.side&&on(o)&&!o.miss);
  for(const s of watch)if(s.key==='spearman'&&on(s)&&on(p)&&s.stabbed!==round&&D(s,p)<=2&&(beside(s,p)||pals(s).some(o=>beside(o,p)))){
   s.stabbed=round;basic(s,'stab',p);if(win!==null||!on(p))return true;
   if(has(s,'holdoff')&&s.ready<=round&&from){const b=free(from[0],from[1])?from:spot(from[0],from[1],-p.f);if(b){s.ready=round+T.holdRest+1;go(p,b[0],b[1]);say({k:'back',a:s.id,t:p.id,x:b[0],y:b[1]});settle();return true}}}
  for(const j of watch)if(j.key==='javelin'&&has(j,'fall')&&on(j)&&on(p)&&j.ready<=round&&beside(j,p)&&!pinned(j)){
   const o=[[2*j.x-p.x,2*j.y-p.y],[j.x-j.f,j.y]].find(([x,y])=>free(x,y));if(o){j.ready=round+T.fallRest+1;go(j,o[0],o[1]);say({k:'step',a:j.id,x:o[0],y:o[1],by:'fall'});settle();basic(j,'fall',p);if(win!==null||!on(p))return true}}
  if(from&&!leapt)for(const s of watch)if(has(s,'pin')&&s.key==='shield'&&on(s)&&!s.pins&&s.ready<=round&&beside(s,p)&&!p.pinBy){s.pins=p;p.pinBy=s;s.ready=round+T.pinRest+1;say({k:'pin',a:s.id,t:p.id});p.stun=round}
  return false};
 const walk=(p,max=p.u.move)=>{if(!max||pinned(p)||engaged(p))return;const r=path(p,(x,y)=>engaged(p,x,y),max);if(!r||!r.length)return;const from=[p.x,p.y],e=r[r.length-1];
  const side=p.key==='standard'&&has(p,'keep')?pals(p):null;
  go(p,e[0],e[1]);say({k:'move',a:p.id,path:r});settle();
  if(side){const dx=e[0]-from[0],dy=e[1]-from[1];side.sort((a,b)=>(b.x-a.x)*p.f||a.y-b.y);for(const o of side){if(!on(o)||!o.u.move||pinned(o)||engaged(o)||!free(o.x+dx,o.y+dy))continue;const w=[o.x,o.y];go(o,o.x+dx,o.y+dy);say({k:'step',a:o.id,x:o.x,y:o.y,by:'keep'});settle();arrive(o,w);if(on(o))basic(o,'keep');if(win!==null)return}}
  arrive(p,from)};

 /* ---------- each kit's own turn ---------- */
 const splitUp=(p,t)=>{if(p.split||p.men<2||pinned(p))return;const s=[];for(const[a,b]of N4){const X=t.x+a,Y=t.y+b;if(free(X,Y))s.push([X,Y,(man(X-p.x)+man(Y-p.y))*100+(X-t.x)*p.f*10-Y])}
  if(!s.length)return;s.sort((a,b)=>b[2]-a[2]);const h=p.men>>1,from=[p.x,p.y];p.men-=h;p.max=p.men;p.split=true;const n=add('runt',p.side,s[0][0],s[0][1],h,p.pick);n.split=true;n.kin=p.kin;put(n,n.x,n.y);
  say({k:'split',a:p.id,b:n.id,x:n.x,y:n.y,men:p.men,to:h,t:t.id});settle();arrive(n,from,true)};
 const friendsAt=(t,x,y)=>{let n=0;for(const[a,b]of N4){const o=at(x+a,y+b);if(o&&o!==t&&o.side===t.side)n++}return n};
 const dragOut=p=>{const L=inReach(p).filter(o=>beside(o,p));while(L.length){const t=aim(p,L);if(pull(p,t))return true;L.splice(L.indexOf(t),1)}};
 const pull=(p,t)=>{const k=p.kin;if(!k||k.ready>round||!beside(p,t)||pinned(p))return;const X=2*p.x-t.x,Y=2*p.y-t.y;if(!free(X,Y))return;const was=friendsAt(t,t.x,t.y);if(!was||friendsAt(t,p.x,p.y)>=was)return;
  const s=stand(t);if(s){if(!k.held){k.held=true;say({k:'held',a:p.id,t:t.id,s:s.id})}return}
  const o=[p.x,p.y],w=[t.x,t.y];k.ready=round+T.dragRest+1;lift(p);lift(t);put(p,X,Y);put(t,o[0],o[1]);say({k:'drag',a:p.id,t:t.id,x:X,y:Y,tx:o[0],ty:o[1]});settle();gap(t.side,w[0],w[1],t.f);return true};
 const plan=(p)=>{/* the whole line one step on: who steps, who is shoved, how many would then reach someone */
  const steps=[],shove=[],where=new Map(),cols=[];for(const o of P)if(o.side===p.side&&on(o)&&o.u.fam==='legion')(cols[o.x]??=[]).push(o);
  for(let i=0;i<COLS;i++){const x=p.side?i:COLS-1-i,c=cols[x];if(!c)continue;c.sort((a,b)=>a.y-b.y);const sh=[];let ok=true;
   for(const o of c){const X=x+p.f;if(!inb(X,o.y)||pinned(o)||o.miss){ok=false;break}const q=G[o.y*8+X];if(!q)continue;if(q.side===p.side){if(where.has(q))continue;ok=false;break}if(!free(X+p.f,o.y)||stand(q)){ok=false;break}sh.push(q)}
   if(ok)for(const o of c){steps.push(o);where.set(o,[x+p.f,o.y])}if(ok)for(const q of sh){shove.push(q);where.set(q,[q.x+p.f,q.y])}}
  const pos=o=>where.get(o)||[o.x,o.y];let men=0,can=0;for(const o of P)if(o.side===p.side&&on(o)&&o.u.fam==='legion'&&o.u.reach<3){men++;const[a,b]=pos(o);if(P.some(q=>{if(q.side===p.side||!on(q))return false;const[c,d]=pos(q);return Math.max(man(a-c),man(b-d))<=o.u.reach}))can++}
  return{steps,shove,men,can}};
 const advance=p=>{const g=plan(p);if(g.men<2||g.can<Math.max(2,Math.ceil(g.men/2)))return false;p.done=true;say({k:'call',a:p.id,name:'advance'});
  const mv=[...g.shove.map(o=>[o,'shove']),...g.steps.map(o=>[o,'advance'])];for(const[o]of mv)lift(o);for(const[o,by]of mv){put(o,o.x+p.f,o.y);say({k:'step',a:o.id,x:o.x,y:o.y,by})}settle();
  const L=P.filter(o=>o.side===p.side&&on(o)&&o.u.fam==='legion').sort((a,b)=>(b.x-a.x)*p.f||a.y-b.y);for(const o of L)basic(o,'advance');return true};
 const wings=p=>{const L=P.filter(o=>o.side===p.side&&on(o)&&o.u.fam==='legion'&&(o.y===0||o.y===ROWS-1)&&!o.miss).sort((a,b)=>(b.x-a.x)*p.f||a.y-b.y);if(!L.length)return false;say({k:'call',a:p.id,name:'wings'});
  for(const o of L){if(win!==null)return true;if(!on(o))continue;walk(o,T.wingsWalk);basic(o,'wings');o.acted=round}return true};
 const standFast=p=>{let n=0;for(const o of P)if(o.side===p.side&&on(o)&&o.u.fam==='legion'&&pool(o)<=T.fastAt*o.max*o.u.hp)n++;if(n<2)return false;p.done2=true;fast[p.side]=p;p.fastAt=round;say({k:'fast',a:p.id});return true};
 const rise=(p,x,y,by)=>{p.under=false;put(p,x,y);say({k:'rise',a:p.id,x,y});settle();arrive(p,null)};
 const dig=(p,x,y)=>{holes[p.side].push({x,y,by:p});say({k:'hole',side:p.side,x,y})};
 const nearHole=(side,far)=>{let b=null,bs=99;for(const h of holes[side])for(const o of P)if(o.side!==side&&on(o)){const d=D(o,h)*10+man(o.x-h.x)+man(o.y-h.y);if(d<bs){bs=d;b=h}}return b&&{h:b,d:Math.floor(bs/10)}};
 const byHole=(o,h)=>man(o.x-h.x)+man(o.y-h.y)<=1;

 const plain=p=>{walk(p);basic(p,'turn')};
 const TURN={shield:plain,spearman:plain,brute:plain,
  runt(p){walk(p);if(win!==null||!on(p)||p.stun===round)return;let c=inReach(p);if(!c.length)return;let t=aim(p,c);let bites=1;if(has(p,'drag')){if(dragOut(p))bites=T.dragBite;if(win!==null||!on(p))return;c=inReach(p);if(!c.length)return;t=aim(p,c)}splitUp(p,t);for(let i=0;i<bites;i++)if(win===null&&on(p)&&on(t)&&D(t,p)<=1)basic(p,i?'twice':'turn',t)},
  sling(p){walk(p);if(win!==null||!on(p)||p.stun===round)return;const c=inReach(p);if(!c.length)return;
   if(has(p,'high')&&p.ready<=round){const t=best(foes(p),o=>[-o.x*p.f,pool(o),o.id]);p.ready=round+T.highRest+1;hit(p,t,p.men*T.highDmg,'high');return}
   const t=aim(p,c);if(has(p,'heads')&&runtsOn(t))hit(p,t,power(p,t),'heads');else basic(p,'turn',t)},
  javelin(p){walk(p);if(win!==null||!on(p)||p.stun===round)return;const c=inReach(p);if(!c.length)return;const t=aim(p,c),d=power(p,t),b=at(t.x+p.f,t.y);hit(p,t,d,'turn');if(has(p,'through')&&b&&b.side!==p.side&&on(b))hit(p,b,Math.ceil(d*T.through),'through')},
  standard(p){walk(p);if(win!==null||!on(p))return;if(has(p,'getup')&&p.ready<=round){const t=best(pals(p).filter(o=>o.u.men[1]>1&&o.men<o.max),o=>[o.men-o.max,-o.u.hp,o.id]);if(t){p.ready=round+T.getupRest+1;t.men=Math.min(t.max,t.men+T.getupMen);say({k:'up',a:p.id,t:t.id,men:t.men})}}basic(p,'turn')},
  centurion(p){walk(p);if(win!==null||!on(p))return;
   if(basic(p,'turn')&&has(p,'follow'))basic(p,'follow');if(win!==null||!on(p))return;
   const t=best(pals(p).filter(o=>o.key!=='centurion'&&o.again!==round&&!o.miss&&engaged(o)),o=>{const q=aim(o,inReach(o));return[-power(o,q),o.id]});if(t){t.again=round;say({k:'order',a:p.id,t:t.id});basic(t,'again')}},
  legate(p){if(fast[p.side]===p){fast[p.side]=null;say({k:'fastoff',a:p.id})}
   if(round===T.wingsAt&&has(p,'wings')&&wings(p)&&(T.wingsEnd||win!==null||!on(p)))return;if(!p.done&&advance(p))return;if(!p.done2&&has(p,'fast'))standFast(p);walk(p);basic(p,'turn')},
  digger(p){if(round===1&&!pinned(p)){p.under=true;lift(p);p.home=[p.x,p.y];say({k:'under',a:p.id});settle();return}
   if(p.under){const L=foes(p);const t=best(L,o=>[man(o.y-p.home[1]),o.y,-o.x*p.f,o.id]);if(!t&&round<3)return;const s=t?(free(t.x+p.f,t.y)?[t.x+p.f,t.y]:spot(t.x,t.y,p.f)):spot(p.home[0],p.home[1],p.f);if(!s)return;dig(p,s[0],s[1]);rise(p,s[0],s[1]);
    if(has(p,'follow_me')&&win===null){const q=spot(s[0],s[1],p.f);if(q){const n=spawn('runt',p.side,q[0],q[1],T.comeMen,'follow');n.split=!T.comeLeap;settle();arrive(n,null)}}
    if(win!==null||!on(p))return;if(t&&on(t)&&D(t,p)<=1){if(has(p,'cave')){t.miss=true;say({k:'cave',a:p.id,t:t.id});hit(p,t,p.u.dmg*T.caveHit,'cave')}else basic(p,'turn',t)}else basic(p,'turn');return}
   walk(p);basic(p,'turn')},
  eggs(p){if(!p.done&&round>=(has(p,'big')?T.bigRound:T.hatchRound)){p.done=true;if(has(p,'big')){const s=spot(p.x,p.y,p.f);if(s)spawn('brute',p.side,s[0],s[1],1,'brute')}
    else{let left=T.hatchPacks*T.hatchMen,last=null;for(let i=0;i<T.hatchPacks;i++){const s=spot(p.x,p.y,p.f);if(!s)break;last=spawn('runt',p.side,s[0],s[1],T.hatchMen,'hatch');left-=T.hatchMen}if(last&&left){last.men+=left;last.max+=left;say({k:'join',a:last.id,men:last.men})}}settle()}
   if(!P.some(o=>o!==p&&o.side===p.side&&o.men>0)){walk(p,1);if(win!==null||!on(p))return}basic(p,'turn')},
  ix(p){walk(p);if(win!==null||!on(p))return;const H=holes[p.side];
   if(has(p,'all')&&!p.done){const n=nearHole(p.side);if(n&&n.d<=T.allWithin){const s=spot(n.h.x,n.h.y,p.f);if(s){p.done=true;const r=spawn('runt',p.side,s[0],s[1],T.allMen,'all');settle();arrive(r,null);if(win!==null||!on(p))return;basic(p,'turn');return}}}
   const every=has(p,'send')&&H.length>1&&p.ready<=round;if(every)p.ready=round+T.everyRest+1;for(const n of every?H.map(h=>({h})):[nearHole(p.side)])if(n&&win===null){let j=null;for(const o of P)if(o.side===p.side&&on(o)&&o.key==='runt'&&byHole(o,n.h)){j=o;break}
    if(j){j.men+=T.callMen;j.max=Math.max(j.max,j.men);say({k:'join',a:j.id,men:j.men,hole:[n.h.x,n.h.y]})}else{const s=spot(n.h.x,n.h.y,p.f,0,1);if(s){const r=spawn('runt',p.side,s[0],s[1],T.callMen,'call');r.split=true;settle();arrive(r,null)}}}
   if(win===null)basic(p,'turn')},
  kresh(p){walk(p);if(win!==null||!on(p)||p.stun===round)return;let c=inReach(p);if(!c.length)return;
   const wing=t=>(t.x!==p.x?[[t.x,t.y-1],[t.x,t.y+1]]:[[t.x+p.f,t.y],[t.x-p.f,t.y]]).map(([x,y])=>at(x,y)).filter(o=>o&&o.side!==p.side);
   if(has(p,'wide')&&p.ready<=round){const t=best(c,o=>[-wing(o).length,D(o,p),man(o.y-p.y),pool(o),o.id]),w=wing(t);if(w.length){p.ready=round+T.wideRest+1;const d=power(p,t);if(p.blood){p.blood=0;say({k:'blood',a:p.id,v:0})}for(const o of[t,...w])if(on(p))hit(p,o,o===t?d:T.wideFlat,'wide');return}}
   basic(p,'turn')}};

 /* ---------- set up and run ---------- */
 for(const l of list){const u=U[l.key],p=add(l.key,l.side,l.x,l.y,l.men??u.men[0],l.pick);put(p,p.x,p.y);if(p.key==='runt')p.kin={more:has(p,'more'),used:false,ready:1}}
 for(const p of P)if(p.key==='ix'){const x=p.x+p.f;dig(p,inb(x,p.y)?x:p.x,p.y)}
 /* Equal speeds take turns, one piece from each side. The squad set up further forward goes first, then it swaps every round. */
 const fwd=k=>P.filter(p=>p.side===k).map(p=>p.side?COLS-1-p.x:p.x).sort((a,b)=>b-a);
 const lead=(()=>{const a=fwd(0),b=fwd(1),q=v=>v.reduce((m,x)=>m+x,0);if(q(a)!==q(b))return q(a)>q(b)?0:1;for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i])return(a[i]??-1)>(b[i]??-1)?0:1;
  const w=[0,1].map(k=>list.filter(p=>p.side===k).map(p=>[p.key,p.men??U[p.key].men[0],p.pick||'',p.y,p.side?COLS-1-p.x:p.x].join()).sort().join('|'));return w[0]===w[1]?-1:w[0]>w[1]?0:1})();
 /* two identical set-ups: nothing on the board can tell the sides apart, so it is a draw and nobody fights */
 if(lead<0){say({k:'draw'});return{win:-1,draw:true,log,round:0,P}}
 const order=()=>{const s=P.filter(p=>p.men>0).sort((a,b)=>b.u.sp-a.u.sp||a.side-b.side||(b.x-a.x)*a.f||a.y-b.y||a.id-b.id),out=[];
  for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j].u.sp===s[i].u.sp)j++;const q=[[],[]];for(let k=i;k<j;k++)q[s[k].side].push(s[k]);let f=round%2?lead:lead^1;while(q[0].length||q[1].length){if(q[f].length)out.push(q[f].shift());f^=1}i=j}return out};
 settle();beaten();
 while(win===null&&round<40){round++;say({k:'round',n:round});
  for(const p of order()){if(win!==null)break;if(p.men<=0)continue;
   if(p.acted===round)continue;
   if(p.miss){p.miss=false;say({k:'missed',a:p.id})}else TURN[p.key](p);
   if(p.heads){p.heads=false;if(p.men>0)say({k:'headsoff',t:p.id})}beaten()}}
 if(win===null){const h=[0,1].map(k=>P.reduce((n,p)=>n+(p.side===k?pool(p)/p.u.hp*(p.u.cost||18):0),0));win=h[0]===h[1]?lead^1:h[0]>h[1]?0:1}
 return{win,log,round,P}}
/* what each piece is, in words; numbers come from U and T */
const FAM={shield:'Legion · wall'};
const PRO={
 shield:{name:'Shield Men',stars:1,role:'Legion · wall',moves:()=>[['Stab','Hits the nearest enemy.'],['Lock Shields',`Beside another Legion piece, every hit on them does ${T.lock} less.`]],
  picks:[{id:'pin',name:'Pin',text:`An enemy that walks up beside them is held and loses that attack. Then rests ${T.pinRest} turns.`},{id:'cover',name:'Cover',text:'Each round they take the first hit on Javelins beside them, halved.'}]},
 javelin:{name:'Javelins',stars:1,role:'Legion · shooter',moves:()=>[['Throw','Hits the nearest enemy, over anyone in the way.'],['Over the Wall',`With a friend directly in front, each man does ${T.wall} more.`]],
  picks:[{id:'through',name:'Run Through',text:'The throw also does half to the enemy directly behind the target.'},{id:'fall',name:'Fall Back',text:`When an enemy steps beside them, they step back and throw. Then rests ${T.fallRest} turns.`}]},
 runt:{name:'Runts',stars:1,role:'Warren · swarm',moves:()=>[['Get Round','Half of them leap round their target.'],['Pack Hunt',`Each side runts hold after the first adds ${T.side} to the pack’s bite.`]],
  picks:[{id:'drag',name:'Drag Out',text:`Step back and pull an enemy out of its line, then bite twice. Then rests ${T.dragRest} turns.`},{id:'more',name:'More of Us',text:`Once a fight, cut to two or fewer, ${T.moreMen===3?'three':T.moreMen} more join. None if all are dead.`}]},
 sling:{name:'Slingers',stars:1,role:'Warren · shooter',moves:()=>[['Sling','Hits over anyone in the way.'],['Pile On',`They aim at whoever runts are touching, and each does ${T.pile} more.`]],
  picks:[{id:'heads',name:'Heads Down',text:'If runts touch the target, it and friends beside it do half damage next turn.'},{id:'high',name:'High Throw',text:`With an enemy in range, hit the rearmost one instead, for double. Then rests ${T.highRest} turns.`}]}};
if(typeof module!=='undefined')module.exports={T,fight,U,PICKS,COLS,ROWS,price,PRO};
