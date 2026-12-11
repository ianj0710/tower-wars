import {bankFor,topicsFor,COURSES,questionPool,isFreshQuestion} from './questions.js';
import {diplomacy,diplomacyView,diplomacyActions,handleDiplomacy,refreshQuests,shiftDiplomacy,attackRestriction} from './diplomacy.js';
export const BUILDINGS={
 mill:{name:'Lumber mill',icon:'🪵',gold:140,wood:30,stone:0,level:1,points:35,desc:'Produces wood'},
 quarry:{name:'Stone quarry',icon:'🪨',gold:140,wood:30,stone:0,level:1,points:35,desc:'Produces stone'},
 mine:{name:'Gold mine',icon:'🪙',gold:200,wood:45,stone:30,level:1,points:45,desc:'Produces gold'},
 wall:{name:'Castle walls',icon:'🧱',gold:150,wood:40,stone:75,level:1,points:50,desc:'Reduces incoming damage'},
 tower:{name:'Guard tower',icon:'🏹',gold:240,wood:60,stone:90,level:2,points:75,desc:'Reduces incoming damage'},
 barracks:{name:'Barracks',icon:'⚔️',gold:220,wood:70,stone:35,level:1,points:65,desc:'Unlocks archers and knights'},
 workshop:{name:'Siege workshop',icon:'⚒️',gold:350,wood:100,stone:80,level:3,points:100,desc:'Unlocks siege engines'},
 wizard:{name:'Wizard tower',icon:'🔮',gold:500,wood:100,stone:140,level:4,points:140,desc:'Unlocks legendary attacks'}
};
export const ATTACKS={
 archer:{name:'Archer volley',icon:'🏹',gold:140,wood:0,stone:0,gems:0,level:1,building:'barracks',damage:22},
 knight:{name:'Knight charge',icon:'⚔️',gold:260,wood:0,stone:0,gems:0,level:2,building:'barracks',damage:35},
 catapult:{name:'Catapult',icon:'🪨',gold:380,wood:55,stone:25,gems:0,level:3,building:'workshop',damage:53},
 cannon:{name:'Cannon barrage',icon:'💥',gold:520,wood:40,stone:60,gems:0,level:4,building:'workshop',damage:70},
 dragon:{name:'Dragon',icon:'🐉',gold:250,wood:0,stone:0,gems:3,level:5,building:'wizard',damage:95}
};
export const LEVELS=['Settlement','Wooden Fort','Stone Castle','Royal Fortress','Imperial Citadel'];
const COLOURS=['#4e83c4','#c65855','#b8882e','#8965ad','#298b7f','#d2783e','#597b45','#ad598b'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const uid=()=>crypto.randomUUID();
export const COMBAT={shield:60000,repeat:60000,window:60000,limit:3,incoming:2,royal:30000,recovery:45000,teacher:60000};
function warfare(p){return p.warfare||(p.warfare={received:[],total:0,byAttacker:{},protectedUntil:0,protectReason:'',losses:0});}
function recent(p,now){return warfare(p).received.filter(x=>x.at>now-COMBAT.window);}
export function royalProtection(p,now){const w=warfare(p),hits=recent(p,now);return Math.max(w.protectedUntil,hits.length>=COMBAT.limit?hits[hits.length-COMBAT.limit].at+COMBAT.window:0);}
function grantProtection(p,now,duration,reason){const w=warfare(p);if(now+duration>=w.protectedUntil||reason==='teacher'||reason==='recovery'){w.protectedUntil=Math.max(w.protectedUntil,now+duration);w.protectReason=reason;}}
function refund(p,c){for(const k of ['gold','wood','stone','gems'])p[k]=Math.min(k==='gold'?30000:k==='gems'?1000000:15000,p[k]+(c?.[k]||0));p.spent=Math.max(0,p.spent-(c?.gold||0));}
export function createRoom(input,now=Date.now()){
 const duration=clamp(Math.round(Number(input.duration)||10),5,45);
 const course=COURSES.includes(input.course)?input.course:COURSES[0];
 const topics=topicsFor(course).filter(t=>Array.isArray(input.topics)&&input.topics.includes(t));
 return {version:3,host:uid(),spectator:uid(),course,topics:topics.length?topics:topicsFor(course),duration,theme:input.theme==='winter'?'winter':'medieval',status:'lobby',created:now,players:[],attacks:[],events:[],lastTick:now,start:0,end:0,pausedAt:0};
}
const pace=r=>clamp(10/r.duration,.5,1.8);
export const frenzyAt=r=>r.end-Math.min(120000,r.duration*12000);
const frenzy=(r,now)=>now>=frenzyAt(r);
// Shared authoritative production formula for the engine and its interface.
export function productionRates(r,p,now=Date.now()){
 const f=pace(r)*(frenzy(r,now)?2:1),b=p.buildings;
 return {gold:(.7+(b.mine||0)*.8)*f,wood:(.45+(b.mill||0)*.65)*f,stone:(.4+(b.quarry||0)*.6)*f};
}
export function event(r,text,now,kind='info'){r.events.unshift({id:uid(),text,now,kind});r.events=r.events.slice(0,24);}
export function join(r,name,now=Date.now()){
 if(r.status!=='lobby')throw Error('This battle has already started.');
 if(r.players.length>=32)throw Error('This room is full.');
 name=String(name||'').trim().slice(0,24);if(!name)throw Error('Enter a display name.');
 if(r.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('That name is taken.');
 const p={id:uid(),token:uid(),name,colour:COLOURS[r.players.length%COLOURS.length],gold:420,wood:170,stone:140,gems:0,level:1,hp:100,buildings:{mill:1,quarry:1,mine:1},jobs:[],correct:0,answered:0,streak:0,bestStreak:0,damage:0,defended:0,buildCount:0,spent:0,shieldUntil:0,lastAttack:0,targets:{},incoming:0,question:null,seen:[],feedback:'',topicStats:{},joined:now};
 diplomacy(p);warfare(p);r.players.push(p);nextQuestion(r,p);return p;
}
function shuffle(xs){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function nextQuestion(r,p){
 const selected=questionPool(r.course,r.topics),bank=selected.length?selected:questionPool(r.course,topicsFor(r.course));
 const seen=new Set(p.seen);let available=bank.filter(x=>!seen.has(x.i));if(!available.length){p.seen=[];available=bank;}
 const fresh=available.filter(x=>isFreshQuestion(r.course,x.i));
 const pool=fresh.length&&(p.seen.length===0||Math.random()<.7)?fresh:available;
 const pick=pool[Math.floor(Math.random()*pool.length)];p.seen.push(pick.i);
 const [topic,prompt,answer,...wrong]=pick.q;p.question={id:uid(),topic,prompt,options:shuffle([answer,...wrong]),answer};
}
export function score(p){return p.level*180+Object.entries(p.buildings).reduce((n,[k,v])=>n+BUILDINGS[k].points*v,0)+p.correct*12+Math.floor(p.damage/3)+Math.floor(p.hp/5);}
export function costFor(r,p,key){const b=BUILDINGS[key],n=p.buildings[key]||0;const factor=(1+n*.75)*Math.sqrt(1/pace(r));return {gold:Math.ceil(b.gold*factor),wood:Math.ceil(b.wood*factor),stone:Math.ceil(b.stone*factor),gems:0};}
export function castleCost(r,p){const f=Math.sqrt(1/pace(r)),m=p.level>=4?1.65:p.level===3?1.3:1;return {gold:Math.ceil((380+p.level*230)*f*m),wood:Math.ceil((75+p.level*40)*f*m),stone:Math.ceil((65+p.level*50)*f*m),gems:0};}
function spend(p,c){for(const k of ['gold','wood','stone','gems'])if(p[k]<(c[k]||0))throw Error('Not enough '+k+'. Answer questions or collect resources.');for(const k of ['gold','wood','stone','gems'])p[k]-=c[k]||0;p.spent+=c.gold||0;}
function prep(r){return Math.min(60,Math.round(r.duration*60*.12))*1000;}
export function tick(r,now=Date.now()){
 if(r.status!=='running')return false;
 const until=Math.min(now,r.end),dt=Math.max(0,(until-r.lastTick)/1000);if(dt<=0)return false;
 for(const p of r.players){
  const rates=productionRates(r,p,until);
  p.gold=Math.min(30000,p.gold+dt*rates.gold);
  p.wood=Math.min(15000,p.wood+dt*rates.wood);
  p.stone=Math.min(15000,p.stone+dt*rates.stone);
  p.hp=Math.min(100,p.hp+dt*.08);
  const done=p.jobs.filter(j=>j.finish<=until);p.jobs=p.jobs.filter(j=>j.finish>until);
  for(const j of done){if(j.key==='castle'){p.level++;p.hp=100;event(r,p.name+' upgraded to '+LEVELS[p.level-1],j.finish,'build');}else{p.buildings[j.key]=(p.buildings[j.key]||0)+1;p.buildCount++;}}
 }
 const due=r.attacks.filter(a=>a.arrive<=until).sort((a,b)=>a.arrive-b.arrive);r.attacks=r.attacks.filter(a=>a.arrive>until);
 for(const a of due){
  const p=r.players.find(x=>x.id===a.from),t=r.players.find(x=>x.id===a.to);if(!p||!t)continue;
  // Automatic protection blocks NEW launches. Previously committed volleys still resolve,
  // except recovery/teacher protection, which also safely cancels queued impacts.
  const w=warfare(t);
  if((w.protectReason==='recovery'||w.protectReason==='teacher')&&w.protectedUntil>a.arrive){refund(p,ATTACKS[a.key]);continue;}
  if(t.shieldUntil>a.arrive){t.shieldUntil=0;t.defended++;event(r,t.name+' blocked an attack with a shield!',a.arrive,'shield');continue;}
  const reduction=Math.min(.58,(t.buildings.wall||0)*.07+(t.level>=2?(t.buildings.tower||0):0)*.10+(t.level-1)*.025);
  const dmg=Math.min(t.hp,Math.round(a.damage*(1-reduction)));
  t.hp=Math.max(0,t.hp-dmg);p.damage+=dmg;
  event(r,p.name+' hit '+t.name+' for '+Math.round(dmg)+' damage',a.arrive,'attack');
  if(t.hp<=0){
   const old=t.level;t.level=Math.max(1,t.level-1);t.hp=100;t.shieldUntil=0;w.losses++;
   // Refund the recorded cost of the cancelled castle upgrade and any newly locked project.
   const cancelled=t.jobs.filter(j=>j.key==='castle'||BUILDINGS[j.key]?.level>t.level);
   for(const job of cancelled){refund(t,job.cost||(job.key==='castle'?castleCost(r,{...t,level:old}):costFor(r,t,job.key)));}
   t.jobs=t.jobs.filter(j=>!cancelled.includes(j));
   grantProtection(t,a.arrive,COMBAT.recovery,'recovery');
   // Remove pending attacks so rebuilding is not interrupted. Refund unspent attack costs.
   for(const pending of r.attacks.filter(x=>x.to===t.id)){const sender=r.players.find(x=>x.id===pending.from);if(sender)refund(sender,ATTACKS[pending.key]);}
   r.attacks=r.attacks.filter(x=>x.to!==t.id);
   event(r,t.name+(old>1?' lost a castle level':' rebuilt their settlement')+' · recovery protection',a.arrive,'recovery');
  }
 }
 refreshQuests(r);r.lastTick=until;if(now>=r.end){r.status='ended';r.attacks=[];event(r,'The battle is over!',now,'end');}return true;
}
function applyCommand(r,token,a,now=Date.now()){
 tick(r,now);const host=token===r.host,p=r.players.find(x=>x.token===token);
 if(a.type==='start'&&host){if(r.status!=='lobby'||!r.players.length)throw Error('Add players first.');r.start=now;r.end=now+r.duration*60000;r.lastTick=now;r.status='running';event(r,'The kingdoms awaken!',now);return;}
 if(a.type==='pause'&&host&&r.status==='running'){r.status='paused';r.pausedAt=now;return;}
 if(a.type==='resume'&&host&&r.status==='paused'){const delta=now-r.pausedAt;r.start+=delta;r.end+=delta;r.lastTick=now;for(const p of r.players){shiftDiplomacy(p,delta);if(p.shieldUntil)p.shieldUntil+=delta;const w=warfare(p);if(w.protectedUntil)w.protectedUntil+=delta;for(const hit of w.received)hit.at+=delta;if(p.lastAttack)p.lastAttack+=delta;for(const k in p.targets)p.targets[k]+=delta;for(const j of p.jobs){j.finish+=delta;if(Number.isFinite(j.started))j.started+=delta;}}for(const a of r.attacks)a.arrive+=delta;r.status='running';return;}
 if(a.type==='extend'&&host&&['running','paused'].includes(r.status)){r.end+=300000;return;}
 if(a.type==='end'&&host&&['running','paused'].includes(r.status)){r.status='ended';r.attacks=[];event(r,'The teacher ended the battle.',now,'end');return;}
 if(a.type==='protect'){
  if(!host||!['running','paused'].includes(r.status))throw Error('Only the teacher can grant Royal Protection.');
  const target=r.players.find(x=>x.id===a.target);if(!target)throw Error('Select a kingdom.');
  const at=r.status==='paused'?r.pausedAt:now;grantProtection(target,at,COMBAT.teacher,'teacher');
  for(const attack of r.attacks.filter(x=>x.to===target.id)){const sender=r.players.find(x=>x.id===attack.from);if(sender)refund(sender,ATTACKS[attack.key]);}
  r.attacks=r.attacks.filter(x=>x.to!==target.id);return;
 }
 if(!p)throw Error('You are not a player in this room.');
 if(r.status!=='running')throw Error('The battle is not running.');
 if(diplomacyActions.includes(a.type)){handleDiplomacy(r,p,a,now,(message,kind)=>event(r,message,now,kind));return;}
 if(a.type==='answer'){
  if(!p.question||a.id!==p.question.id||!Number.isInteger(a.index)||a.index<0||a.index>3)throw Error('That question has expired.');
  if(p.lastAnswer&&now-p.lastAnswer<1200)throw Error('Take a moment to read the question.');
  p.lastAnswer=now;const q=p.question,correct=q.options[a.index]===q.answer; p.answered++;const stats=p.topicStats[q.topic]||{answered:0,correct:0};stats.answered++;p.topicStats[q.topic]=stats;
  if(correct){stats.correct++;p.correct++;p.streak++;p.bestStreak=Math.max(p.bestStreak,p.streak);let reward=frenzy(r,now)?200:100;if(p.streak%10===0){reward+=500;p.gems+=3;}else if(p.streak%5===0){reward+=250;p.gems++;}else if(p.streak%3===0)reward+=150;p.gold+=reward;p.feedback='Correct! +'+reward+' gold'+(p.streak%5===0?' · gem bonus':'');}else{p.streak=0;p.feedback='Not quite. Correct answer: '+q.answer;}
  nextQuestion(r,p);return;
 }
 if(a.type==='build'){
  const k=a.key,b=BUILDINGS[k];if(!Object.hasOwn(BUILDINGS,k)||p.level<b.level)throw Error('Upgrade your castle to unlock this building.');
  if((p.buildings[k]||0)>=5||p.jobs.some(j=>j.key===k)||p.jobs.length>=2)throw Error('Construction queue full or maximum level reached.');
  const cost=costFor(r,p,k);spend(p,cost);p.jobs.push({key:k,cost,started:now,finish:now+Math.round(7000/pace(r)/(frenzy(r,now)?1.7:1))});return;
 }
 if(a.type==='castle'){if(p.level>=5||p.jobs.length>=2||p.jobs.some(j=>j.key==='castle'))throw Error('Castle already upgrading or fully upgraded.');
  const cost=castleCost(r,p);spend(p,cost);p.jobs.push({key:'castle',cost,started:now,finish:now+Math.round(10000/pace(r)/(frenzy(r,now)?1.7:1))});return;
 }
 if(a.type==='tools'){if((p.tools||0)>=3)throw Error('Tools are fully upgraded.');spend(p,{gold:200+200*(p.tools||0)});p.tools=(p.tools||0)+1;for(const k of ['mill','quarry','mine'])p.buildings[k]=Math.min(5,(p.buildings[k]||0)+1);return;}
 if(a.type==='repair'){if(p.hp>=99)throw Error('Castle health is already full.');spend(p,{gold:160});p.hp=Math.min(100,p.hp+35);return;}
 if(a.type==='shield'){if(p.shieldUntil>now)throw Error('A shield is already active.');spend(p,{gold:300});p.shieldUntil=now+COMBAT.shield;return;}
 if(a.type==='instant'){if(!p.jobs.length)throw Error('No building is under construction.');spend(p,{gems:1});p.jobs[0].finish=now;tick(r,now+1);return;}
 if(a.type==='attack'){
  const b=ATTACKS[a.key],t=r.players.find(x=>x.id===a.target);if(!Object.hasOwn(ATTACKS,a.key)||!t||t===p)throw Error('Choose a valid opponent.');
  if(['teacher','recovery'].includes(warfare(p).protectReason)&&warfare(p).protectedUntil>now)throw Error('Your kingdom is recovering. Build and revise until recovery ends.');
  const restriction=attackRestriction(r,p,t,now);if(restriction)throw Error(restriction);
  if(now<r.start+prep(r))throw Error('Preparation period: attacks unlock shortly.');
  if(p.level<b.level||!p.buildings[b.building])throw Error('Build the required facility first.');
  if(royalProtection(t,now)>now)throw Error('This kingdom is under Royal Protection. Select another rival.');
  if(now-p.lastAttack<(frenzy(r,now)?4500:6500)||(p.targets[t.id]&&now-p.targets[t.id]<COMBAT.repeat))throw Error('Attack cooling down. Choose another target soon.');
  if(r.attacks.filter(x=>x.to===t.id).length>=COMBAT.incoming)throw Error('That kingdom already has incoming attacks. Choose another.');
  spend(p,b);const w=warfare(t);w.received=recent(t,now);w.received.push({at:now,from:p.id});w.total++;w.byAttacker[p.id]=(w.byAttacker[p.id]||0)+1;if(w.received.length>=COMBAT.limit)grantProtection(t,now,COMBAT.royal,'limit');p.lastAttack=now;p.targets[t.id]=now;r.attacks.push({id:uid(),from:p.id,to:t.id,key:a.key,damage:b.damage,arrive:now+5000});event(r,p.name+' sent '+b.name+' towards '+t.name,now,'launch');return;
 }
 throw Error('Unknown action.');
}
export function command(r,token,a,now=Date.now()){applyCommand(r,token,a,now);refreshQuests(r);}
export function view(r,token,now=Date.now()){
 const host=token===r.host,spectator=token===r.spectator,p=r.players.find(x=>x.token===token);
 if(!host&&!spectator&&!p)throw Error('Invalid room access.');
 const at=r.status==='paused'?r.pausedAt:now;
 const safe=x=>({id:x.id,name:x.name,colour:x.colour,level:x.level,hp:Math.round(x.hp),buildings:x.buildings,score:score(x),correct:x.correct,answered:x.answered,bestStreak:x.bestStreak,damage:x.damage,defended:x.defended,buildCount:x.buildCount,shieldUntil:x.shieldUntil,royalUntil:royalProtection(x,at),allyId:diplomacy(x).ally,questCount:Object.keys(diplomacy(x).claimed).length,allianceCount:diplomacy(x).alliances,giftTotal:Object.values(diplomacy(x).gifted).reduce((a,b)=>a+b,0),...(host?{topicStats:x.topicStats,attackMonitoring:{total:warfare(x).total,recent:recent(x,at).length,byAttacker:{...warfare(x).byAttacker},losses:warfare(x).losses}}:{})});
 let me=null;if(p){const {token,question,seen,diplomacy:privateDiplomacy,warfare:privateWarfare,...rest}=p;const {answer,...publicQ}=question;me={...rest,royalUntil:royalProtection(p,at),recoveryUntil:['teacher','recovery'].includes(warfare(p).protectReason)?warfare(p).protectedUntil:0,losses:warfare(p).losses,diplomacy:diplomacyView(r,p,r.status==='paused'?r.pausedAt:now),question:publicQ,score:score(p),gold:Math.floor(p.gold),wood:Math.floor(p.wood),stone:Math.floor(p.stone),costs:Object.fromEntries(Object.keys(BUILDINGS).map(k=>[k,costFor(r,p,k)])),castleCost:castleCost(r,p)};}
 return {status:r.status,course:r.course,topics:r.topics,duration:r.duration,theme:r.theme,frenzyAt:frenzyAt(r),now:r.status==='paused'?r.pausedAt:now,start:r.start,end:r.end,prepEnd:r.start+prep(r),players:r.players.map(safe).sort((a,b)=>b.score-a.score),attacks:r.attacks,events:r.events,me,host,spectator,...(host?{spectatorToken:r.spectator}:{})};
}
