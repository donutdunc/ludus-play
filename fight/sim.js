/* Rung one: four packs. A pack's health is its men. No dice: the same squads in the same places fight the same fight. */
const COLS=8,ROWS=5;
const U={
 shield:{fam:'legion',men:4,reach:1,move:1,sp:4},     // lock: with a Legion piece beside it, every blow on it fells one fewer
 javelin:{fam:'legion',men:3,reach:3,move:1,sp:6},    // throws over whoever is in front
 runt:{fam:'warren',men:6,reach:1,move:3,sp:7},       // splits round what it reaches; one more falls for each further side
 sling:{fam:'warren',men:3,reach:4,move:1,sp:5}};     // aims at whoever the runts are on, and hits it harder
let T={orth:1,cap:2,sh:[2,1],sl:[1,1],pin:0,jv:[2,1],rn:0};
const D=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)),beside=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
function fight(list){
 const P=list.map((p,i)=>({id:i,key:p.key,side:p.side,x:p.x,y:p.y,men:p.men??U[p.key].men,split:false})),log=[];
 const live=()=>P.filter(p=>p.men>0),at=(x,y)=>live().find(p=>p.x===x&&p.y===y),inb=(x,y)=>x>=0&&y>=0&&x<COLS&&y<ROWS;
 const locked=p=>p.key==='shield'&&live().some(o=>o!==p&&o.side===p.side&&U[o.key].fam==='legion'&&beside(o,p));
 const runtsOn=t=>live().filter(o=>o.key==='runt'&&o.side!==t.side&&D(o,t)<=1).length;
 let lk='';const locks=()=>{const l=live().filter(locked).map(p=>p.id),s=l.join();if(s!==lk){lk=s;log.push({k:'lock',on:l})}};
 const foes=p=>live().filter(o=>o.side!==p.side);
 const path=(p,goalOk,max)=>{const q=[[p.x,p.y]],seen=new Map([[p.x+','+p.y,null]]),f=p.side?-1:1,dirs=[[f,0],[f,-1],[f,1],[0,-1],[0,1],[-f,-1],[-f,1],[-f,0]];
  while(q.length){const[x,y]=q.shift();if((x!==p.x||y!==p.y)&&goalOk(x,y)){const r=[];for(let c=[x,y];c&&!(c[0]===p.x&&c[1]===p.y);c=seen.get(c+''))r.unshift(c);return r.slice(0,max)}
   for(const[a,b]of dirs){const X=x+a,Y=y+b,k=X+','+Y;if(!inb(X,Y)||seen.has(k)||at(X,Y))continue;seen.set(k,[x,y]);q.push([X,Y])}}return null};
 const near=(p,L)=>L.sort((a,b)=>D(a,p)-D(b,p)||Math.abs(a.y-p.y)-Math.abs(b.y-p.y)||a.men-b.men||a.id-b.id)[0];
 locks();let win=null,round=0;
 for(round=1;round<=40&&win===null;round++){
  const order=live().sort((a,b)=>U[b.key].sp-U[a.key].sp||((a.side+round)%2)-((b.side+round)%2)||(a.side?a.x-b.x:b.x-a.x)||a.id-b.id);
  for(const p of order){if(p.men<=0)continue;const u=U[p.key];if(!foes(p).length)break;
   const reach=()=>foes(p).filter(o=>D(o,p)<=u.reach);
   if(!reach().length){const r=path(p,(x,y)=>foes(p).some(o=>Math.max(Math.abs(o.x-x),Math.abs(o.y-y))<=u.reach),u.move);if(r&&r.length){[p.x,p.y]=r[r.length-1];log.push({k:'move',a:p.id,path:r});locks()}}
   let c=reach();if(!c.length)continue;
   const t=p.key==='sling'?c.sort((a,b)=>runtsOn(b)-runtsOn(a)||D(a,p)-D(b,p)||a.men-b.men||a.id-b.id)[0]:p.key==='runt'?c.sort((a,b)=>runtsOn(b)-runtsOn(a)||(U[b.key].reach>1)-(U[a.key].reach>1)||a.men-b.men||a.id-b.id)[0]:near(p,c);
   if(p.key==='runt'&&!p.split&&p.men>=2){const s=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=t.x+a,Y=t.y+b;if(inb(X,Y)&&!at(X,Y))s.push([X,Y,Math.abs(X-p.x)+Math.abs(Y-p.y)+(T.orth&&(a===0||b===0)?3:0)])}s.sort((a,b)=>b[2]-a[2]);
    if(s.length){const h=p.men>>1;p.men-=h;p.split=true;const n={id:P.length,key:'runt',side:p.side,x:s[0][0],y:s[0][1],men:h,split:true};P.push(n);log.push({k:'split',a:p.id,b:n.id,x:n.x,y:n.y,men:p.men,to:h,t:t.id});locks()}}
   let n=p.key==='runt'?(T.orth?Math.max(1,live().filter(o=>o.key==='runt'&&o.side!==t.side&&beside(o,t)).length):runtsOn(t))-(T.rn&&runtsOn(t)>1&&p.men<2?1:0):p.key==='shield'?(p.men>=3?T.sh[0]:T.sh[1]):p.key==='sling'?T.sl[runtsOn(t)?1:0]:D(p,t)>1?(p.men>=2?T.jv[0]:T.jv[1]):1;
   const lock=locked(t)&&!(T.pin&&p.key==='sling'&&runtsOn(t));n=Math.min(n,T.cap+(lock?1:0));if(lock)n-=1;n=Math.max(0,Math.min(n,t.men));t.men-=n;log.push({k:'hit',a:p.id,t:t.id,n,men:t.men,lock,far:D(p,t)>1});locks();
   const s=[0,1].map(k=>live().some(o=>o.side===k));if(!s[0]||!s[1]){win=s[0]?0:1;break}}}
 if(win===null){const h=[0,1].map(k=>live().filter(p=>p.side===k).reduce((n,p)=>n+p.men/U[p.key].men,0));win=h[0]>h[1]?0:1}
 return{win,log,round,P}}
if(typeof module!=='undefined')module.exports={T,fight,U,COLS,ROWS};
