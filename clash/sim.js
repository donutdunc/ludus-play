/* The rules, apart from the pictures. No dice: the same squads in the same places fight the same fight.
   STAND-IN NUMBERS: plain hit, health, reach, pace. No special abilities yet. */
const COLS=9,ROWS=6;
const U={
 horde_grol:{n:'Grol',hp:20,hit:6,fells:2,reach:1,move:2,sp:3},
 horde_smith:{n:'Smith',hp:17,hit:5,fells:2,reach:1,move:2,sp:2},
 horde_bolt:{n:'Crossbow',hp:10,hit:3,fells:1,reach:4,move:1,sp:4},
 riff_bouncer:{n:'Bouncer',hp:16,hit:4,fells:1,reach:1,move:2,sp:5},
 riff_widow:{n:'The Widow',hp:10,hit:4,fells:1,reach:1,move:3,sp:8},
 riff_bow:{n:'Bow',hp:8,hit:3,fells:1,reach:4,move:1,sp:7},
 legion_centurion:{n:'Centurion',hp:18,hit:5,fells:1,reach:1,move:2,sp:5},
 legion_soldier:{n:'Spearman',hp:14,hit:4,fells:1,reach:1,move:2,sp:6},
 legion_rank:{n:'Rank of four',gang:4,reach:1,move:2,sp:4},
 warren_kresh:{n:'Kresh',hp:20,hit:6,fells:2,reach:1,move:2,sp:3},
 warren_third:{n:'Rask',hp:12,hit:5,fells:1,reach:1,move:3,sp:9},
 warren_ix:{n:'Ix',hp:9,hit:4,fells:1,reach:3,move:1,sp:6}};
function fight(list){
 const P=list.map((p,i)=>({id:i,key:p.key,side:p.side,x:p.x,y:p.y,hp:U[p.key].gang??U[p.key].hp})),log=[];
 const live=()=>P.filter(p=>p.hp>0),D=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y)),at=(x,y)=>live().find(p=>p.x===x&&p.y===y);
 const walk=p=>{const u=U[p.key],foes=live().filter(o=>o.side!==p.side);if(foes.some(o=>D(o,p)<=u.reach))return null;
  const q=[[p.x,p.y]],seen=new Map([[p.x+','+p.y,null]]);let goal=null;const f=p.side?-1:1,dirs=[[f,0],[f,-1],[f,1],[0,-1],[0,1],[-f,0],[-f,-1],[-f,1]];
  while(q.length){const[x,y]=q.shift();if((x!==p.x||y!==p.y)&&foes.some(o=>Math.max(Math.abs(o.x-x),Math.abs(o.y-y))<=u.reach)){goal=[x,y];break}
   for(const[a,b]of dirs){const X=x+a,Y=y+b,k=X+','+Y;if(X<0||Y<0||X>=COLS||Y>=ROWS||seen.has(k)||at(X,Y))continue;seen.set(k,[x,y]);q.push([X,Y])}}
  if(!goal)return null;const path=[];for(let c=goal;c&&!(c[0]===p.x&&c[1]===p.y);c=seen.get(c+''))path.unshift(c);return path.slice(0,u.move)};
 let win=null,round=0;
 for(round=1;round<=40&&win===null;round++){
  const order=live().sort((a,b)=>U[b.key].sp-U[a.key].sp||((a.side+round)%2)-((b.side+round)%2)||a.id-b.id);
  for(const p of order){if(p.hp<=0)continue;const u=U[p.key],path=walk(p);if(path&&path.length){[p.x,p.y]=path[path.length-1];log.push({k:'move',a:p.id,path})}
   const t=live().filter(o=>o.side!==p.side&&D(o,p)<=u.reach).sort((a,b)=>D(a,p)-D(b,p)||Math.abs(a.y-p.y)-Math.abs(b.y-p.y)||a.hp-b.hp||a.id-b.id)[0];
   if(t){const g=U[t.key].gang,n=Math.min(t.hp,g?(u.fells??1):(u.gang?p.hp+1:u.hit)),shown=g?n:(u.gang?p.hp+1:u.hit);t.hp-=n;log.push({k:'hit',a:p.id,t:t.id,n:shown,hp:t.hp,men:g?n:0,far:D(p,t)>1})}
   const s=[0,1].map(k=>live().some(o=>o.side===k));if(!s[0]||!s[1]){win=s[0]?0:1;break}}}
 if(win===null){const h=[0,1].map(k=>live().filter(p=>p.side===k).reduce((n,p)=>n+p.hp/(U[p.key].gang??U[p.key].hp),0));win=h[0]>=h[1]?0:1}
 return{win,log,round}}
if(typeof module!=='undefined')module.exports={fight,U,COLS,ROWS};
