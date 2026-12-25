/* Named foes, ready-made squads, and a rival who studies yours.
   Every list is written from its own side: x 0 is its back column, x 2 its front, y 0 the top row. Mirror x to 7-x for the right-hand side. */
const LADDER=[
 {name:'The Gate Watch',blurb:'A short wall, javelins behind it.',face:'shield',pts:55,list:[
  {key:'shield',x:2,y:1,men:4,pick:'pin'},{key:'shield',x:2,y:2,men:5,pick:'up'},{key:'shield',x:2,y:3,men:4,pick:'pin'},{key:'javelin',x:1,y:2,men:4,pick:'fall'}]},
 {name:'The Quarry Hands',blurb:'Slingers, and one shield pack to hold you off them.',face:'sling',pts:63,list:[
  {key:'shield',x:1,y:2,men:5,pick:'pin'},
  {key:'sling',x:0,y:0,men:6,pick:'high'},
  {key:'sling',x:0,y:1,men:5,pick:'high'},
  {key:'sling',x:0,y:2,men:5,pick:'high'}]},
 {name:'Ditch Rats',blurb:'Nothing but runts. They come from every side.',face:'runt',pts:68,list:[
  {key:'runt',x:2,y:1,men:11,pick:'more'},
  {key:'runt',x:2,y:2,men:6,pick:'drag'},
  {key:'runt',x:2,y:3,men:8,pick:'drag'},
  {key:'runt',x:1,y:2,men:9,pick:'more'}]},
 {name:'The Undermen',blurb:'He digs for whoever stands furthest back.',face:'digger',pts:78,list:[
  {key:'runt',x:2,y:4,men:12,pick:'drag'},
  {key:'sling',x:1,y:0,men:6,pick:'heads'},
  {key:'digger',x:0,y:2,men:1,pick:'cave'},
  {key:'runt',x:0,y:4,men:12,pick:'more'}]},
 {name:'The Brood',blurb:'Reach her before round 4.',face:'eggs',pts:84,list:[
  {key:'shield',x:2,y:2,men:8,pick:'pin'},
  {key:'runt',x:0,y:2,men:12,pick:'more'},
  {key:'eggs',x:0,y:3,men:1,pick:'break'},
  {key:'sling',x:0,y:4,men:8,pick:'high'}]},
 {name:'The Third Century',blurb:'Where one falls, the next steps in.',face:'centurion',pts:87,list:[
  {key:'shield',x:2,y:2,men:7,pick:'pin'},
  {key:'shield',x:2,y:4,men:5,pick:'pin'},
  {key:'shield',x:1,y:0,men:5,pick:'up'},
  {key:'javelin',x:1,y:3,men:5,pick:'fall'},
  {key:'centurion',x:0,y:0,men:1,pick:'ranks'}]},
 {name:'The Spear Fence',blurb:'Whoever steps up is stabbed first.',face:'spearman',pts:91,list:[
  {key:'shield',x:2,y:0,men:6,pick:'up'},
  {key:'spearman',x:2,y:1,men:1,pick:'holdoff'},
  {key:'shield',x:2,y:3,men:6,pick:'pin'},
  {key:'shield',x:2,y:4,men:5,pick:'up'},
  {key:'centurion',x:1,y:1,men:1,pick:'ranks'},
  {key:'sling',x:1,y:3,men:4,pick:'high'}]},
 {name:'The Deep Warren',blurb:'Ix calls more up every turn.',face:'ix',pts:99,list:[
  {key:'runt',x:2,y:2,men:10,pick:'drag'},
  {key:'runt',x:1,y:3,men:6,pick:'more'},
  {key:'ix',x:0,y:0,men:1,pick:'two'},
  {key:'sling',x:0,y:1,men:7,pick:'heads'},
  {key:'runt',x:0,y:2,men:6,pick:'more'},
  {key:'eggs',x:0,y:3,men:1,pick:'break'}]},
 {name:'Kresh and His Own',blurb:'Every runt you kill makes his next swing bigger.',face:'kresh',pts:101,list:[
  {key:'runt',x:2,y:1,men:9,pick:'more'},
  {key:'sling',x:2,y:4,men:7,pick:'heads'},
  {key:'runt',x:1,y:0,men:6,pick:'more'},
  {key:'runt',x:1,y:2,men:8,pick:'drag'},
  {key:'runt',x:1,y:3,men:6,pick:'more'},
  {key:'kresh',x:0,y:0,men:1,pick:'own'}]},
 {name:"Varro's Line",blurb:'One order, and the whole line strikes.',face:'legate',pts:105,list:[
  {key:'shield',x:2,y:0,men:8,pick:'up'},
  {key:'shield',x:2,y:2,men:8,pick:'up'},
  {key:'legate',x:1,y:4,men:1,pick:'wings'},
  {key:'shield',x:0,y:0,men:5,pick:'up'},
  {key:'javelin',x:0,y:2,men:5,pick:'through'}]},
 {name:'The Long Siege',blurb:'Stones from the back, a tunnel to yours, eggs if you wait.',face:'digger',pts:112,list:[
  {key:'shield',x:2,y:2,men:6,pick:'up'},
  {key:'eggs',x:1,y:0,men:1,pick:'big'},
  {key:'digger',x:0,y:1,men:1,pick:'cave'},
  {key:'sling',x:0,y:2,men:8,pick:'high'},
  {key:'ix',x:0,y:3,men:1,pick:'all'},
  {key:'sling',x:0,y:4,men:8,pick:'heads'}]},
 {name:'The Old Company',blurb:'The best of both, and used to each other.',face:'kresh',pts:113,list:[
  {key:'standard',x:2,y:1,men:1,pick:'heart'},
  {key:'shield',x:2,y:2,men:7,pick:'up'},
  {key:'shield',x:2,y:3,men:8,pick:'pin'},
  {key:'kresh',x:1,y:0,men:1,pick:'own'},
  {key:'centurion',x:1,y:2,men:1,pick:'ranks'},
  {key:'sling',x:1,y:4,men:6,pick:'high'}]}];
const STARTERS=[
 {name:'Shield Wall',list:[
  {key:'shield',x:2,y:1,men:6,pick:'pin'},
  {key:'shield',x:2,y:2,men:7,pick:'up'},
  {key:'shield',x:2,y:3,men:7,pick:'pin'},
  {key:'centurion',x:1,y:1,men:1,pick:'ranks'},
  {key:'javelin',x:1,y:2,men:6,pick:'through'}]},
 {name:'The Flood',list:[{key:'runt',x:2,y:1,men:9,pick:'drag'},
  {key:'runt',x:2,y:2,men:9,pick:'drag'},
  {key:'runt',x:2,y:3,men:9,pick:'drag'},
  {key:'sling',x:1,y:1,men:8,pick:'heads'},
  {key:'kresh',x:1,y:2,men:1,pick:'own'}]},
 {name:'Stones and Spears',list:[{key:'shield',x:2,y:2,men:8,pick:'pin'},
  {key:'spearman',x:1,y:2,men:1,pick:'holdoff'},
  {key:'sling',x:0,y:1,men:6,pick:'high'},
  {key:'javelin',x:0,y:2,men:6,pick:'through'},
  {key:'sling',x:0,y:4,men:7,pick:'high'}]},
 {name:'Under and Over',list:[{key:'runt',x:2,y:1,men:9,pick:'drag'},
  {key:'shield',x:1,y:3,men:7,pick:'pin'},
  {key:'eggs',x:0,y:0,men:1,pick:'break'},
  {key:'digger',x:0,y:2,men:1,pick:'cave'},
  {key:'sling',x:0,y:3,men:5,pick:'heads'},
  {key:'ix',x:0,y:4,men:1,pick:'two'}]}];
/* the rival: he knows which pieces you bring and how many men, never where they stand or which abilities they have. He tries his squads against
   sensible guesses at your set-up and picks at random among those that do well, so he can be wrong and he varies. A set amount of work, so a slow
   phone gets the same rival; ms only stops it running away. */
const rival=(()=>{
 const BOOK=[
  'shield4/pin@22 javelin5/through@13 shield7/pin@23 shield5/up@12 javelin5/fall@20 digger/cave@14',
  'shield6/pin@21 shield6/up@13 shield8/pin@22 javelin4/through@14 shield8/pin@23',
  'ix/two@01 sling4/heads@10 spearman/gap@12 shield4/up@13 shield7/up@20 shield7/pin@22',
  'runt12/drag@22 runt10/drag@13 runt6/drag@12 sling6/heads@24 runt7/more@20 runt6/more@23',
  'legate/fast@10 javelin6/through@14 javelin3/fall@11 shield7/up@13 shield7/pin@23',
  'standard/getup@11 shield6/pin@20 sling7/high@02 javelin3/through@01 runt6/more@00 shield8/pin@21',
  'sling7/high@10 sling6/high@04 ix/all@02 digger/follow_me@11 sling5/high@01 sling4/high@12',
  'digger/follow_me@04 shield7/pin@11 sling7/high@03 shield8/pin@10 ix/two@02',
  'runt6/more@22 runt6/more@20 sling7/high@12 runt11/more@21 shield5/pin@24 sling6/heads@14',
  'sling8/heads@10 ix/all@04 sling6/high@01 sling8/high@14 eggs/break@02',
  'runt8/more@20 kresh/own@13 spearman/holdoff@11 ix/two@04 runt8/drag@03 sling4/heads@22',
  'legate/fast@14 centurion/ranks@12 shield5/pin@22 shield8/up@11 shield7/pin@23',
  'spearman/holdoff@24 shield5/pin@21 centurion/follow@13 shield8/up@22 runt9/more@10 shield5/pin@20',
  'shield5/pin@14 shield6/pin@12 shield4/pin@13 legate/wings@00 javelin5/through@01 standard/getup@04'].map(t=>t.split(' ').map(w=>{const[,key,m,pick,x,y]=w.match(/^([a-z]+)(\d*)\/(\w+)@(\d)(\d)$/);return{key,x:+x,y:+y,men:+m||1,pick}}));
 /* the columns each piece usually stands in, likeliest twice */
 const COL={shield:[2,2,1],javelin:[1,1,0],spearman:[1,1,2],standard:[1,1,2],centurion:[1,1,0],legate:[1,1,0],runt:[2,2,1],sling:[0,0,1],digger:[0,1,2],eggs:[0,0,1],ix:[0,0,1],kresh:[1,2,2]};
 const GUESS=5,TWEAK=6,ONE=k=>U[k].men[1]===1,sum=l=>l.reduce((n,p)=>n+U[p.key].cost*(ONE(p.key)?1:p.men),0),cp=l=>l.map(p=>({...p})),any=n=>Math.random()*n|0,KEYS=Object.keys(PICKS);
 const legal=l=>l.length>0&&l.length<7&&sum(l)<101&&new Set(l.map(p=>p.x*5+p.y)).size===l.length&&KEYS.every(k=>!ONE(k)||l.filter(p=>p.key===k).length<2);
 const cell=l=>{const o=[];for(let i=0;i<15;i++)if(!l.some(p=>p.x*5+p.y===i))o.push(i);return o[any(o.length)]};
 const trim=l=>{for(let i=0;i<60&&sum(l)>100;i++){const p=l[any(l.length)];if(p.men>U[p.key].men[0])p.men--}for(let i=0;i<60&&sum(l)<98;i++){const p=l[any(l.length)];if(p.men<U[p.key].men[1]&&sum(l)+U[p.key].cost<101)p.men++}return l};
 const change=l0=>{const l=cp(l0),q=Math.random(),p=l[any(l.length)];if(q<.35){const c=cell(l);p.x=c/5|0;p.y=c%5}else if(q<.55){const b=l[any(l.length)];[p.x,b.x]=[b.x,p.x];[p.y,b.y]=[b.y,p.y]}
  else if(q<.75)p.pick=PICKS[p.key].find(z=>z!==p.pick);else{const k=KEYS[any(12)];p.key=k;p.men=ONE(k)?1:U[k].men[0]+any(3);p.pick=PICKS[k][any(2)]}return trim(l)};
 const guess=what=>{const l=[],r=any(3);for(const{key,men}of what){let x,y,n=0;do{x=n<9?COL[key][any(3)]:any(3);y=n<5?r+any(3):any(5);n++}while(l.some(p=>p.x===x&&p.y===y));l.push({key,men,x,y,pick:PICKS[key][any(2)]})}return l};
 const lay=(l,s)=>l.map(p=>({...p,side:s,x:s?COLS-1-p.x:p.x})),bag=l=>l.map(p=>p.key+(ONE(p.key)?1:p.men)).sort().join();
 return(list,ms=400)=>{const now=()=>typeof performance!=='undefined'?performance.now():Date.now(),end=now()+ms;
  /* all he is told: names and sizes, in an order that says nothing */
  const what=list.map(({key,men})=>({key,men:ONE(key)?1:men})).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:b.men-a.men),mine=bag(what);
  const pool=[...BOOK,...STARTERS.map(q=>q.list)].filter(l=>legal(l)&&bag(l)!==mine).map(cp).sort(()=>Math.random()-.5);if(!what.length)return pool[0];
  const forms=Array.from({length:GUESS},()=>lay(guess(what),0)),score=l=>{const r=lay(l,1);let n=0;for(const f of forms)if(fight([...f,...r],{log:false}).win===1)n++;return n};
  const seen=[];for(const l of pool.slice(0,8)){seen.push([score(l),l]);if(now()>end)break}
  for(let i=0;i<TWEAK&&now()<end;i++){seen.sort((a,b)=>b[0]-a[0]);const l=change(seen[any(Math.min(5,seen.length))][1]);if(legal(l)&&bag(l)!==mine)seen.push([score(l),l])}
  seen.sort((a,b)=>b[0]-a[0]);const good=seen.filter(e=>e[0]>=seen[0][0]-1).slice(0,6);return good[any(good.length)][1]}})();
if(typeof module!=='undefined')module.exports={LADDER,STARTERS,rival};
