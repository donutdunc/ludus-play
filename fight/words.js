/* what each piece is, in words; numbers come from U and T */
const PRO=(()=>{const W=(n,a)=>`${n} ${a}${n===1?'':'s'}`,rest=n=>` Then rests ${W(n,'turn')}.`,num=n=>['none','one','two','three','four','five','six','seven','eight','nine'][n]||n;return{
 /* one vocabulary: hit = damage, strike = act, shot = from range. beside = four sides, next to = corners too */
 shield:{name:'Shield Men',stars:1,trick:()=>['Lock Shields',`Beside another Legion piece, every hit on them does ${T.lock} less.`],
  picks:[{id:'pin',name:'Pin',text:`An enemy walking up beside them is held and loses that strike.${rest(T.pinRest)}`},{id:'up',name:'Shields Up',text:'Shots at them, or at a friend beside them, do a quarter less.'}]},
 javelin:{name:'Javelins',stars:1,trick:()=>['Over the Wall',`With a friend directly in front, each man hits for ${T.wall} more.`],
  picks:[{id:'through',name:'Run Through',text:'Their shot also hits the enemy directly behind the target, a quarter less.'},{id:'fall',name:'Fall Back',text:`When an enemy steps beside them, they step back and strike.${rest(T.fallRest)}`}]},
 spearman:{name:'Spearman',stars:2,trick:()=>['Stab First','Once a round, he strikes first at an enemy stepping up to him or a friend beside him.'],
  picks:[{id:'holdoff',name:'Hold Off',text:'An enemy that walked or leapt in is then pushed back where it came from.'},{id:'gap',name:'Fill the Gap',text:'When the friend in front dies or is dragged, he steps in and hits all in reach.'}]},
 standard:{name:'Standard-bearer',stars:3,trick:()=>['Hold the Line',`Friends beside him cannot be dragged, and every hit on them does ${T.hold} less.`],
  picks:[{id:'getup',name:'Get Up',text:`One dead man in a pack beside him stands up again.${rest(T.getupRest)}`},{id:'heart',name:'Take Heart',text:`Every hit by a friend beside him does ${T.heart} more.`}]},
 centurion:{name:'Centurion',stars:4,trick:()=>['Strike Again','On his turn, the friend in front of him strikes again.'],
  picks:[{id:'ranks',name:'Change Ranks',text:`When a Legion piece within ${T.ranksNear} dies, the nearest Shield Men step in and strike.`},{id:'follow',name:'Follow Through',text:'When he kills a man, he strikes again. Once a turn.'}]},
 legate:{name:'Legate',stars:5,trick:()=>['Strike as One','Once a fight, when he first strikes, every Legion piece in reach of an enemy strikes too.'],
  picks:[{id:'wings',name:'Close the Wings',text:`Round ${T.wingsAt}: Legion in the top and bottom rows charge ${T.wingsWalk} squares and strike.`},{id:'fast',name:'Stand Fast',text:`In round ${T.fastAt}, while he stands, every hit on the Legion does half.`}]},
 runt:{name:'Runts',stars:1,trick:()=>['Get Round',`Half leap to the target’s far side. Each side held after the first adds ${T.side} to a hit.`],
  picks:[{id:'drag',name:'Drag Out',text:`Step back, pull an enemy out of its line and strike twice.${rest(T.dragRest)}`},{id:'more',name:'More of Us',text:`Once a fight, when only one or two are left, ${num(T.moreMen)} more join.`}]},
 sling:{name:'Slingers',stars:1,trick:()=>['Pile On',`They aim at enemies next to your runts, corners count, and each man hits for ${T.pile} more.`],
  picks:[{id:'heads',name:'Heads Down',text:'With runts next to it, the target and friends beside it hit for half next turn.'},{id:'high',name:'High Throw',text:`In reach of an enemy, they hit the rearmost one for double.${rest(T.highRest)}`}]},
 digger:{name:'Digger',stars:2,trick:()=>['Tunnel','Under in round 1. In round 2, up by the rearmost enemy in the row nearest his.'],
  picks:[{id:'cave',name:'Cave In',text:'Whoever he comes up by is hit for double and misses its next turn.'},{id:'follow_me',name:'Follow Me',text:`${T.comeMen===2?'Two':'Three'} runts come up with him, and act from the next round.`}]},
 eggs:{name:'Egg-carrier',stars:3,trick:()=>['Clutch',`Stays put unless alone. In round ${T.hatchRound}, ${num(T.hatchPacks*T.hatchMen)} runts hatch around her, if she still lives.`],
  picks:[{id:'big',name:'One Big Egg',text:`In round ${T.bigRound}, one brute hatches instead: ${U.brute.hp} health, ${U.brute.dmg} damage.`},{id:'break',name:'Break Out',text:`If she is killed before they hatch, ${num(T.breakMen)} hatch at once.`}]},
 ix:{name:'Ix',stars:4,trick:()=>['Call Them Up','Each turn a runt climbs from the hole in front of her, or a Digger’s if nearer an enemy.'],
  picks:[{id:'all',name:'All of Them',text:`Once a fight, when an enemy is within ${T.allWithin} of a hole, ${num(T.allMen)} runts climb out together.`},{id:'two',name:'Two at a Time',text:'Two runts climb out each turn, not one.'}]},
 kresh:{name:'Kresh',stars:5,trick:()=>['Blood Up',`Each runt or other Warren friend that dies within 2 squares adds ${T.blood} to his next hit.`],
  picks:[{id:'wide',name:'Wide Swing',text:`Also hits the enemies either side of his target for ${T.wideFlat}.${rest(T.wideRest)}`},{id:'own',name:'Blood Feeds',text:`Each of those deaths also heals him ${T.feed}.`}]}}})();
const FAM=Object.fromEntries(Object.entries({shield:'wall',javelin:'shooters',spearman:'guard',standard:'support',centurion:'officer',legate:'commander',runt:'swarm',sling:'shooters',digger:'raider',eggs:'support',ix:'caller',kresh:'champion'}).map(([k,r])=>[k,(U[k].fam==='legion'?'Legion':'Warren')+' · '+r]));
if(typeof module!=='undefined')module.exports={PRO,FAM};
