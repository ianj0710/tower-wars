// Royal quests and bilateral diplomacy. All mutations occur in the authoritative engine.
export const GIFT_LIMITS={gold:400,wood:300,stone:300};
export const GIFT_MAX=100, GIFT_COOLDOWN=15000, REQUEST_TTL=60000, TRUCE=30000;
const caps={gold:30000,wood:15000,stone:15000,gems:1000000};
const resources=['gold','wood','stone'];
export function diplomacy(p){
 return p.diplomacy||(p.diplomacy={ally:null,incoming:null,outgoing:null,formed:0,baseline:0,partnerBaseline:0,truceUntil:{},lastGift:0,gifted:{gold:0,wood:0,stone:0},alliances:0,claimed:{},ready:{}});
}
const find=(r,id)=>r.players.find(p=>p.id===id);
const partner=(r,p)=>{const d=diplomacy(p),q=find(r,d.ally);return q&&diplomacy(q).ally===p.id?q:null;};
const activeRequest=(req,now)=>req&&req.until>now?req:null;
export function allied(r,p,q){return !!q&&partner(r,p)?.id===q.id;}
export function attackRestriction(r,p,q,now){
 if(allied(r,p,q))return 'Allied kingdoms cannot attack each other.';
 if((diplomacy(p).truceUntil[q.id]||0)>now||(diplomacy(q).truceUntil[p.id]||0)>now)return 'A former alliance is under a 30-second truce.';
 return '';
}
export function questDefinitions(duration){
 const scholar=duration<=5?6:duration<=10?10:duration<=20?14:18;
 const united=duration<=5?3:duration<=10?6:duration<=20?10:15;
 return [
 {id:'scholar',icon:'🧠',title:'Royal Scholar',text:'Answer '+scholar+' questions correctly',goal:scholar,reward:{gold:200}},
 {id:'craft',icon:'🪓',title:'Master Craftsman',text:'Upgrade tools twice',goal:2,reward:{wood:100}},
 {id:'architect',icon:'🏰',title:'Royal Architect',text:'Reach castle level 3',goal:3,reward:{stone:120}},
 {id:'first_attack',icon:'⚔️',title:'First Battle',text:'Launch an attack on a rival',goal:1,reward:{gold:100}},
 {id:'guardian',icon:'🛡️',title:'Guardian of the Realm',text:'Block an incoming attack with a shield',goal:1,reward:{gems:1}},
 {id:'diplomat',icon:'🤝',title:'Royal Diplomacy',text:'Form a mutually accepted alliance',goal:1,reward:{gold:100}},
 {id:'mastermind',icon:'🔥',title:'Mastermind',text:'Achieve a 10-answer streak',goal:10,reward:{gems:2},requires:'scholar'},
 {id:'imperial',icon:'👑',title:'Imperial Architect',text:'Reach castle level 5',goal:5,reward:{gems:1},requires:'architect'},
 {id:'industry',icon:'⛏️',title:'Industrial Revolution',text:'Raise all three production buildings to level 5',goal:5,reward:{stone:120},requires:'craft'},
 {id:'helping',icon:'🎁',title:'Helping Hand',text:'Gift 100 resources to your ally (total)',goal:100,reward:{gold:100},requires:'diplomat',shared:true},
 {id:'united',icon:'📚',title:'United Minds',text:'Both allies answer '+united+' questions correctly after partnering',goal:united,reward:{gems:1},requires:'diplomat',shared:true},
 {id:'together',icon:'🏯',title:'Stronger Together',text:'Both allies reach castle level 3',goal:3,reward:{stone:100},requires:'diplomat',shared:true},
 {id:'brotherhood',icon:'🌟',title:'Royal Brotherhood',text:'Both allies reach castle level 5',goal:5,reward:{gems:2},requires:'together',shared:true}
 ];
}
function progress(r,p,id){
 const d=diplomacy(p),b=p.buildings||{};const q=['united','together','brotherhood'].includes(id)?partner(r,p):null;
 switch(id){
 case 'scholar':return p.correct||0;
 case 'craft':return p.tools||0;
 case 'architect':case 'imperial':return p.level;
 case 'first_attack':return p.lastAttack?1:0;
 case 'guardian':return p.defended||0;
 case 'diplomat':return d.alliances;
 case 'mastermind':return p.bestStreak||0;
 case 'industry':return Math.min(b.mine||0,b.mill||0,b.quarry||0);
 case 'helping':return resources.reduce((n,k)=>n+(d.gifted[k]||0),0);
 case 'united':return q?Math.max(0,Math.min(p.correct-d.baseline,q.correct-d.partnerBaseline)):0;
 case 'together':case 'brotherhood':return q?Math.min(p.level,q.level):0;
 default:return 0;
 }
}
export function refreshQuests(r){
 const definitions=questDefinitions(r.duration);
 for(const p of r.players){
  const d=diplomacy(p);
  // Record achievements even before a prerequisite reward is claimed, so a partner cannot take them away.
  for(const q of definitions)if(!d.ready[q.id]&&progress(r,p,q.id)>=q.goal)d.ready[q.id]=true;
 }
}
export function questView(r,p){
 const d=diplomacy(p);
 return questDefinitions(r.duration).map(q=>({...q,progress:Math.min(q.goal,d.ready[q.id]?q.goal:progress(r,p,q.id)),unlocked:!q.requires||!!d.claimed[q.requires],claimed:!!d.claimed[q.id]}));
}
export function diplomacyView(r,p,now){
 const d=diplomacy(p),q=partner(r,p),incoming=activeRequest(d.incoming,now),outgoing=activeRequest(d.outgoing,now);
 return {allyId:q?.id||null,incoming:incoming?{id:incoming.id,until:incoming.until}:null,outgoing:outgoing?{id:outgoing.id,until:outgoing.until}:null,gifted:{...d.gifted},giftReadyAt:d.lastGift?d.lastGift+GIFT_COOLDOWN:0,giftLimits:GIFT_LIMITS,giftMax:GIFT_MAX,alliances:d.alliances,truceUntil:{...d.truceUntil},quests:questView(r,p)};
}
export const diplomacyActions=['ally-request','ally-accept','ally-decline','ally-cancel','ally-end','gift','quest-claim'];
function clearRequest(r,p){
 const d=diplomacy(p);
 if(d.outgoing){const q=find(r,d.outgoing.id);if(q&&diplomacy(q).incoming?.id===p.id)diplomacy(q).incoming=null;}
 if(d.incoming){const q=find(r,d.incoming.id);if(q&&diplomacy(q).outgoing?.id===p.id)diplomacy(q).outgoing=null;}
 d.incoming=null;d.outgoing=null;
}
function pruneRequests(r,p,now){
 const d=diplomacy(p);
 if((d.incoming&&d.incoming.until<=now)||(d.outgoing&&d.outgoing.until<=now))clearRequest(r,p);
}
export function shiftDiplomacy(p,delta){
 const d=diplomacy(p);if(d.formed)d.formed+=delta;if(d.lastGift)d.lastGift+=delta;
 if(d.incoming)d.incoming.until+=delta;if(d.outgoing)d.outgoing.until+=delta;
 for(const id in d.truceUntil)d.truceUntil[id]+=delta;
}
export function handleDiplomacy(r,p,a,now,emit){
 const d=diplomacy(p);pruneRequests(r,p,now);
 if(a.type==='quest-claim'){
  refreshQuests(r);
  const q=questDefinitions(r.duration).find(q=>q.id===a.key);
  if(!q||d.claimed[q.id]||!d.ready[q.id]||(q.requires&&!d.claimed[q.requires]))throw Error('Quest reward is not available.');
  // Mark before crediting so the same request can never claim twice.
  d.claimed[q.id]=true;for(const [k,v] of Object.entries(q.reward))p[k]=Math.min(caps[k],(p[k]||0)+v);
  emit(p.name+' completed '+q.title,'quest');return;
 }
 if(a.type==='ally-cancel'||a.type==='ally-decline'){
  if(a.type==='ally-cancel'&&!activeRequest(d.outgoing,now))throw Error('No active request to cancel.');
  if(a.type==='ally-decline'&&!activeRequest(d.incoming,now))throw Error('No active request to decline.');
  clearRequest(r,p);return;
 }
 if(a.type==='ally-end'){
  const q=partner(r,p);if(!q)throw Error('You have no active alliance.');
  refreshQuests(r);const other=diplomacy(q);d.ally=null;other.ally=null;d.truceUntil[q.id]=now+TRUCE;other.truceUntil[p.id]=now+TRUCE;
  emit(p.name+' and '+q.name+' ended their alliance; 30-second truce','alliance');return;
 }
 if(a.type==='gift'){
  const q=partner(r,p);if(!q)throw Error('Only an accepted ally can receive resources.');
  const key=a.key,amount=a.amount;
  if(!resources.includes(key)||!Number.isInteger(amount)||amount<1||amount>GIFT_MAX)throw Error('Choose 1–100 gold, wood or stone.');
  if(d.lastGift&&now-d.lastGift<GIFT_COOLDOWN)throw Error('Wait 15 seconds between gifts.');
  if(d.gifted[key]+amount>GIFT_LIMITS[key])throw Error('Your match gifting limit for this resource is reached.');
  if(p[key]<amount)throw Error('Not enough '+key+' to gift.');
  if(q[key]+amount>caps[key])throw Error('Your ally has no room for that resource.');
  p[key]-=amount;q[key]+=amount;d.gifted[key]+=amount;d.lastGift=now;
  // Private transfer details stay between allies; only an aggregate achievement is public.
  return;
 }
 const q=find(r,a.target);if(!q||q===p)throw Error('Select another kingdom.');
 const other=diplomacy(q);pruneRequests(r,q,now);
 if(a.type==='ally-request'){
  if(partner(r,p)||partner(r,q))throw Error('One of these kingdoms is already allied.');
  if(d.incoming||d.outgoing||other.incoming||other.outgoing)throw Error('A diplomacy request is already pending.');
  if((d.truceUntil[q.id]||0)>now)throw Error('Wait until your truce expires.');
  d.outgoing={id:q.id,until:now+REQUEST_TTL};other.incoming={id:p.id,until:now+REQUEST_TTL};return;
 }
 if(a.type==='ally-accept'){
  if(partner(r,p)||partner(r,q)||activeRequest(d.incoming,now)?.id!==q.id||activeRequest(other.outgoing,now)?.id!==p.id)throw Error('Alliance request is no longer available.');
  // Do not create an alliance while the two kingdoms have active attacks in flight.
  if(r.attacks.some(x=>(x.from===p.id&&x.to===q.id)||(x.from===q.id&&x.to===p.id)))throw Error('Wait for attacks between your kingdoms to resolve.');
  clearRequest(r,p);d.ally=q.id;other.ally=p.id;d.formed=other.formed=now;d.baseline=p.correct;other.baseline=q.correct;d.partnerBaseline=q.correct;other.partnerBaseline=p.correct;d.alliances++;other.alliances++;
  emit(p.name+' and '+q.name+' formed a royal alliance','alliance');return;
 }
 throw Error('Unknown diplomacy action.');
}
