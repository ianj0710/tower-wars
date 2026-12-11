import {COURSES,topicsFor,bankFor,BANK_COUNTS} from './questions.js';
import {worldLayout,mapScenery,attackArc} from './world-map.js';
import {BUILDINGS,ATTACKS,LEVELS,createRoom,join,command,tick,view,productionRates} from './engine.js';
import {RESOURCES,resourceBuilding,rateText,missingResources,upgradeProduction,answerReward,workerArt,smokeArt,scaffoldArt,projectileArt} from './presentation.js';
import {soundEnabled,setSound,unlockSound,playSound} from './sound.js';
import {diplomacy} from './diplomacy.js';
const $=s=>document.querySelector(s), app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Math.floor(x||0).toLocaleString('en-GB');
const btn=(a,label,cls='',data='',disabled=false)=>'<button data-action="'+a+'" class="'+cls+'" '+data+(disabled?' disabled':'')+'>'+label+'</button>';
let state=null, session=null, demo=null, selected=null, tab='kingdom', market='build', pending=false, polling=false,lastDemoBot=0,lastDemoAttack=0, endedShown=false, toastTimer, currentScreen='', offset=0, stream=null, streamSession=null, streamHealthy=false, reconnectAt=0, lastPoll=0, lastStateAt=0, streamFailures=0, helpOpen=false, mapFit=false, lastCountdown=null, frenzyAnnounced=false;
function toast(msg,error=false){const t=$('#toast');t.textContent=msg;t.className='show'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className='',3500);}
const castleCache=new Map();
function buildingArt(key){return '<svg class="building-art" viewBox="0 0 100 100" aria-hidden="true"><use href="/art/buildings.svg#'+key+'"/></svg>';}
function castleArt(level=1,colour='#4e83c4'){
 const l=Math.max(1,Math.min(5,level)),key=l+'-'+colour;
 if(castleCache.has(key))return castleCache.get(key);
 const stone=l<3?'#c9a16c':'#d1d4c6',side=l<3?'#96754d':'#9caea0',shade=l<3?'#7e5e42':'#617970',roof=l===5?'#e3b64b':colour;
 const tower=(x,y,w,h)=>'<g transform="translate('+x+' '+y+')"><path d="M0 0h'+w+'v'+h+'l-10 5-10-5V0" fill="'+stone+'" stroke="'+shade+'" stroke-width="1.4"/><path d="M'+w+' 0l9-5v'+h+'l-9 5Z" fill="'+side+'" stroke="'+shade+'"/><path d="M-4 0L'+(w/2)+' -22 '+(w+12)+' -5 '+(w+4)+' 1Z" fill="'+roof+'" stroke="'+shade+'" stroke-width="1.4"/><path d="M'+(w/2)+' -22L'+(w+12)+' -5 '+(w+4)+' 1Z" fill="#253d36" opacity=".22"/><path d="M'+(w/2-3)+' 14v-7a3 3 0 0 1 6 0v7Z" fill="#40534b"/><path d="M0 26h'+w+'M0 36h'+w+'" stroke="'+shade+'" stroke-width=".7" opacity=".5"/></g>';
 let towers='';const n=l<3?2:l===3?3:4;
 for(let i=0;i<n;i++){const x=29+i*(182/(n-1)),y=69+(i%2?4:0)-l*4;towers+=tower(x,y,19,100-y);}
 const art='<svg class="castleArt" viewBox="0 0 270 156" aria-hidden="true"><ellipse cx="135" cy="130" rx="119" ry="14" fill="#284936" opacity=".3"/><path d="M12 112 136 79 258 112 135 150Z" fill="#7d9f63" stroke="#57764a"/><path d="M12 112 135 150 258 112v8l-123 32-123-32Z" fill="#52764b"/><path d="M44 84 133 61 228 83 228 112 135 141 44 115Z" fill="'+side+'" stroke="'+shade+'" stroke-width="1.5"/><path d="M44 84 135 111 228 83v29l-93 29-91-26Z" fill="'+stone+'" stroke="'+shade+'" stroke-width="1.5"/><path d="M135 111v30m-91-43 91 27 93-28m-72 22v12m-45-16v12m89-24v12" fill="none" stroke="'+shade+'" opacity=".55"/><path d="M94 89V51L135 38 176 50V89L135 105Z" fill="'+stone+'" stroke="'+shade+'" stroke-width="1.5"/><path d="M135 61v44l41-16V50Z" fill="'+side+'"/><path d="M86 51 135 '+(l<3?23:13)+' 184 50 135 69Z" fill="'+roof+'" stroke="'+shade+'" stroke-width="1.5"/><path d="M135 '+(l<3?23:13)+' 184 50 135 69Z" fill="#263d36" opacity=".2"/><path d="M135 '+(l<3?23:13)+'V0" fill="none" stroke="'+shade+'" stroke-width="1.2"/><path class="castle-flag" d="M135 0l30 7-30 7Z" fill="'+colour+'" stroke="'+shade+'" stroke-width="1.2"/>'+towers+'<path d="M44 101v-10l12 4v10l13 4V99l13 4v10l13 4v-10l13 4v10l13 4v-10l14 4 13-4v-10l13-4v10l13-4v-10l13-4v10l13-4v-10l13-4v10l15-4" fill="none" stroke="'+shade+'" stroke-width="1.6"/><path d="M120 136v-15q0-18 15-14t15 14v15l-15 5Z" fill="#50493e" stroke="'+shade+'" stroke-width="1.5"/><path d="M128 119v20m8-22v24m8-22v18" stroke="#a18259" stroke-width="1.4"/><path d="m135 141 18-5 24 8-42 11-23-8z" fill="#c7ad7f"/></svg>';
 castleCache.set(key,art);return art;
}
function header(){const el=$('#headerRight'),html=btn('sound',soundEnabled()?'🔊 Sound on':'🔇 Sound off','small secondary','aria-pressed="'+soundEnabled()+'"')+(state?'<span>'+esc(session?.demo?'SOLO PRACTICE':session?.code||'')+'</span>'+btn('leave','Leave','small secondary'):'<span>CLASSROOM STRATEGY</span>');if(el.innerHTML!==html)el.innerHTML=html;}
function savedSession(){try{return JSON.parse(localStorage.getItem('tower-wars-session')||'null');}catch{return null;}}
function home(mode='splash'){
 currentScreen='home';state=null;header();
 const previous=savedSession(),joinCode=new URLSearchParams(location.search).get('join');
 const rejoin=previous?btn('rejoin','↻ Rejoin previous game','secondary'):'';
 if(mode==='splash'){
  app.innerHTML='<div class="splash"><div class="splash-content"><div class="eyebrow">SJCLEARN PRESENTS</div><h1>TOWER<br><span>WARS</span></h1><p class="tagline">Learn. Build. Conquer.</p><p class="splash-copy">Forge a kingdom. Earn gold through knowledge. Challenge your classmates for the crown.</p><div class="splash-actions">'+btn('home-join','⚔ Join Game','join-cta')+btn('home-create','♜ Create Game','create-cta')+'</div><div class="splash-secondary">'+btn('home-demo','▶ Solo Practice','secondary')+rejoin+'</div><div class="splash-meta">Up to 32 players · 5–45 minutes · No turn-taking</div></div><div class="art-caption">THE KINGDOMS AWAIT</div></div><p class="foot">Tower Wars · v2.5 · Fairer Warfare · SJCLearn</p>';return;
 }
 const isJoin=mode==='join',isDemo=mode==='demo';
 app.innerHTML='<div class="setup-shell"><section class="setup-banner"><div>'+btn('home-back','← Main menu','secondary small')+'<div class="eyebrow">TOWER WARS</div><h1>'+ (isJoin?'Join a battle':isDemo?'Solo practice':'Create a game')+'</h1><p>'+ (isJoin?'Enter the code from your teacher.':isDemo?'Learn the ropes with one gentle rival.':'Choose the subject, topics and match length.')+'</p></div>'+castleArt(3,'#cb9e4b')+'</section><section class="panel setup-card">'+(isJoin?
 '<label class="field">Room code<input id="code" maxlength="6" placeholder="ABC234" autocomplete="off" style="text-transform:uppercase"></label><label class="field">Display name<input id="name" maxlength="24" placeholder="Your classroom name" autocomplete="off"></label>'+btn('join','Join Game →','gold full')+'<p class="muted">Use a teacher-approved display name. No email needed.</p>'+rejoin:
 '<label class="field">Subject / course<select id="course">'+COURSES.map(c=>'<option value="'+esc(c)+'">'+esc(c)+' · '+BANK_COUNTS[c].total+' questions</option>').join('')+'</select></label><div class="sectiontitle"><strong>Topics to revise</strong><button class="secondary small" data-action="toggle-topics">Select / clear all</button></div><div id="topics" class="topics"></div><label class="field">Game duration<select id="duration"><option value="5">5 minutes · Blitz</option><option value="10" selected>10 minutes · Skirmish</option><option value="15">15 minutes · Siege</option><option value="20">20 minutes · Kingdom</option><option value="30">30 minutes · Empire</option><option value="45">45 minutes · Grand Empire</option><option value="custom">Custom (5–45 minutes)</option></select></label><label class="field" id="customWrap" hidden>Custom minutes<input id="custom" type="number" min="5" max="45" value="10"></label><label class="field">Battlefield theme<select id="theme"><option value="medieval">Medieval Kingdoms</option><option value="winter">Christmas Kingdoms</option></select></label>'+(!isDemo?'<label class="field">Teacher access key (if configured)<input type="password" id="hostKey" autocomplete="off"></label>':'')+btn(isDemo?'demo':'create',isDemo?'Prepare practice kingdom →':'Create Game →','gold full')+'<p class="muted">'+(isDemo?'Read the instructions before the timer begins.':'Up to 32 pupils in one game. No bots in classroom matches.')+'</p>')+'</section></div>';
 if(isJoin){if(joinCode)$('#code').value=joinCode.toUpperCase();return;}
 const updateTopics=()=>{const course=$('#course').value,bank=bankFor(course),counts=new Map();for(const q of bank)counts.set(q[0],(counts.get(q[0])||0)+1);$('#topics').innerHTML=topicsFor(course).map(t=>'<label><input type="checkbox" value="'+esc(t)+'" checked> '+esc(t)+' <small>('+counts.get(t)+')</small></label>').join('');};
 $('#course').addEventListener('change',updateTopics);updateTopics();$('#duration').addEventListener('change',()=>$('#customWrap').hidden=$('#duration').value!=='custom');
}
function instructions(){
 const steps=[['01','🧠','Earn gold','Answer questions in the Knowledge Centre. Every correct answer earns gold; streaks earn bonuses.'],['02','🪓','Grow your income','Buy Improved Tools first (200 gold). This upgrades your mine, mill and quarry together. Resources grow automatically.'],['03','🏰','Build your kingdom','Use the Build marketplace to upgrade your castle and construct a barracks, walls and towers.'],['04','⚔️','Challenge a rival','Open World Map, select an opponent and choose an available attack. Build a barracks to unlock archers.'],['05','🛡️','Protect your castle','Use Defend to repair damage or buy a single-use shield. Royal Protection limits repeated attacks. At zero health your castle loses one level, then recovers. Nobody is eliminated.'],['06','👑','Claim the crown','Earn Kingdom Points by building, upgrading, answering correctly and dealing damage. The highest score wins.']];
 return '<section class="panel guide"><div class="guide-heading"><div><div class="eyebrow">YOUR MISSION</div><h2>Build the strongest kingdom</h2><p>Knowledge earns gold. Gold builds your empire. There are no turns, and questions never interrupt the game.</p></div>'+castleArt(3,'#c39848')+'</div><div class="guide-grid">'+steps.map(([n,i,t,d])=>'<div class="guide-step"><span class="step-number">'+n+'</span><span class="guide-icon">'+i+'</span><strong>'+t+'</strong><p>'+d+'</p></div>').join('')+'</div></section>';
}
function gameHint(){
 const p=state.me;if(!p.correct)return ['1 · Earn your first gold reward','Answer a question in the Knowledge Centre.','knowledge'];
 if(!p.tools&&!p.buildCount)return ['2 · Invest in your kingdom','Buy Improved tools or upgrade a resource building.','build'];
 if(!p.buildings.barracks)return ['3 · Unlock attacks','Build a barracks in the marketplace.','build'];
 if(p.level===1)return ['4 · Upgrade your castle','Save gold, wood and stone for the next castle level.','build'];
 if(!p.damage)return ['5 · Challenge a rival','Open World Map, choose an opponent and launch an attack.','world'];
 return ['Keep growing your kingdom','Build, defend and attack to climb the leaderboard.','build'];
}
function readyQuests(p=state?.me){return (p?.diplomacy?.quests||[]).filter(q=>q.unlocked&&!q.claimed&&q.progress>=q.goal);}
function mission(){
 const [title,desc,focus]=gameHint();
 return '<div class="mission"><div class="mission-flow"><span>🧠 Answer</span><i>→</i><span>🪙 Earn</span><i>→</i><span>🏰 Build</span><i>→</i><span>⚔️ Battle</span><i>→</i><span>👑 Win</span></div><div class="mission-next"><div><strong>'+title+'</strong><small>'+desc+'</small></div>'+btn('guide-focus','Go →','gold small','data-key="'+focus+'"')+btn('tab','📜 Royal Quests'+(readyQuests().length?' · '+readyQuests().length:'')+(state.me.diplomacy?.incoming?' · !':''),'gold small '+(readyQuests().length||state.me.diplomacy?.incoming?'quest-ready':''),'data-key="quests"')+btn('help','? How to play','secondary small')+'</div></div>';
}
function settings(){return {course:$('#course').value,topics:[...document.querySelectorAll('#topics input:checked')].map(x=>x.value),duration:Number($('#duration').value==='custom'?$('#custom').value:$('#duration').value),theme:$('#theme').value};}
async function api(path,body){const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await res.json();if(!res.ok||data.error)throw Error(data.error||'Connection failed');return data;}
function store(){if(session&&!session.demo&&!session.spectator){try{localStorage.setItem('tower-wars-session',JSON.stringify(session));}catch{}}}
function accept(s){
 if(state&&state.now>s.now&&state.status!=='paused'&&s.status!=='paused')return;
 const previous=state,prev=state?.me,previousPlayers=state?.players||[];state=s;lastStateAt=Date.now();offset=Date.now()-s.now;
 if(state.me&&!state.players.some(p=>p.id===selected&&p.id!==state.me.id))selected=null;
 render();
 for(const p of state.players){const before=previousPlayers.find(x=>x.id===p.id);if(before&&p.hp<before.hp){const marker=[...document.querySelectorAll('.map-castle')].find(el=>el.dataset.id===p.id);if(marker){marker.classList.remove('hit-flash');void marker.offsetWidth;marker.classList.add('hit-flash');setTimeout(()=>marker.classList.remove('hit-flash'),520);}}}
 if(prev&&state.me&&prev.id===state.me.id&&state.status!=='lobby'){
 const p=state.me;
 const oldReady=new Set(readyQuests(prev).map(q=>q.id));const newlyReady=readyQuests(p).filter(q=>!oldReady.has(q.id));if(newlyReady.length){toast('📜 Quest complete: '+newlyReady[0].title+' — claim your reward!');playSound('streak');}
 if(p.diplomacy?.incoming&&!prev.diplomacy?.incoming){toast('🤝 Alliance request received. Open Royal Quests.');playSound('shield');}
 if(p.diplomacy?.allyId&&p.diplomacy.allyId!==prev.diplomacy?.allyId){toast('🤝 Royal alliance formed!');playSound('upgrade');}
 if(p.answered>prev.answered){
  if(p.correct>prev.correct){const amount=answerReward(p),bonus=p.streak>0&&(p.streak%3===0||p.streak%5===0);flash('.knowledge .reward','reward-flash');flash('[data-resource="gold"]','resource-pulse');floatingReward(document.querySelector('.knowledge .reward')||document.querySelector('[data-resource="gold"]'),'+'+amount+' gold'+(bonus?' · Streak '+p.streak:''),bonus?'streak':'gold');if(p.gems>prev.gems)floatingReward(document.querySelector('[data-resource="gems"]'),'+'+(p.gems-prev.gems)+' gems','gem');playSound(bonus?'streak':'correct');toast(p.feedback||'Correct answer! Gold earned.');}
  else{flash('.knowledge .feedback','wrong-flash');playSound('wrong');}
 }
 if(p.level>prev.level){flash('.castlebig','castle-rise');floatingReward(document.querySelector('.castlebig')||document.querySelector('[data-resource="score"]'),'CASTLE LVL '+p.level,'upgrade');playSound('upgrade');toast('Castle upgraded! '+LEVELS[p.level-1]);}
 else if(Object.keys(BUILDINGS).some(k=>(p.buildings[k]||0)>(prev.buildings[k]||0))){for(const k of Object.keys(BUILDINGS))if((p.buildings[k]||0)>(prev.buildings[k]||0)){flash('.site[data-key="'+k+'"]','construction-done');floatingReward(document.querySelector('.site[data-key="'+k+'"]'),'Level '+p.buildings[k],'build');}playSound('build');}
 else if(p.jobs.length>prev.jobs.length)playSound('build');
 if(p.hp<prev.hp){flash('.castlebig','castle-impact');flash('.castlebig .health','health-impact');floatingReward(document.querySelector('.castlebig'),'-'+Math.max(1,Math.round(prev.hp-p.hp))+' health','damage');playSound('hit');}
 if((p.losses||0)>(prev.losses||0)){flash('.castlebig','castle-collapse');playSound('hit');toast('Your castle has rebuilt'+(p.level<prev.level?' at level '+p.level:'')+'. You have Royal Protection while you recover.');}else if((p.royalUntil||0)>state.now&&(prev.royalUntil||0)<=previous.now){toast('👑 Royal Protection active. Take time to build and revise.');}if(p.defended>prev.defended){flash('.castlebig','shield-flash');playSound('shield');toast('🛡 Your shield absorbed one attack.');}
 if(p.shieldUntil>prev.shieldUntil&&p.shieldUntil>state.now){flash('.castlebig','shield-flash');playSound('shield');}
 const newAttacks=state.attacks.filter(a=>!(previous?.attacks||[]).some(x=>x.id===a.id)),ownAttack=newAttacks.find(a=>a.from===p.id),incoming=newAttacks.find(a=>a.to===p.id);if(ownAttack)playSound(ownAttack.key);if(incoming){playSound('warning');flash('.incomingbanner','warning-flash');}
 }
 if(previous?.status!=='running'&&state.status==='running'&&previous?.status!=='paused'){lastCountdown=null;frenzyAnnounced=false;}
 if(state.status==='running'&&state.now<state.frenzyAt)frenzyAnnounced=false;
 if(state.status==='ended')closeStream();else connectLive();
}
function flash(selector,cls){const node=document.querySelector(selector);if(!node||document.hidden)return;node.classList.remove(cls);void node.offsetWidth;node.classList.add(cls);setTimeout(()=>node.classList.remove(cls),950);}
function floatingReward(anchor,label,kind){if(!anchor||document.hidden||document.querySelectorAll('.floating-reward').length>=12)return;const r=anchor.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const el=document.createElement('div');el.className='floating-reward '+kind;el.textContent=label;el.setAttribute('aria-hidden','true');el.style.left=Math.min(innerWidth-75,Math.max(75,r.left+r.width/2))+'px';el.style.top=Math.max(30,r.top+r.height/2)+'px';document.body.append(el);setTimeout(()=>el.remove(),1350);}
function updateClock(){if(!state||document.hidden)return;const t=$('#timer'),remaining=Math.max(0,state.end-now()),sec=Math.ceil(remaining/1000),running=state.status==='running';if(t){const label='⏱ '+timer();if(t.textContent!==label)t.textContent=label;t.classList.toggle('final-minute',running&&sec<=60);t.classList.toggle('frenzy',running&&now()>=state.frenzyAt);}for(const el of document.querySelectorAll('[data-job-finish]'))el.textContent=countdown(Number(el.dataset.jobFinish)-now());for(const el of document.querySelectorAll('[data-job-start]'))el.style.width=Math.max(0,Math.min(100,100*(now()-Number(el.dataset.jobStart))/Math.max(1,Number(el.dataset.jobEnd)-Number(el.dataset.jobStart))))+'%';const banner=$('#frenzy-clock');if(banner)banner.textContent=countdown(remaining);if(running&&now()>=state.frenzyAt&&!frenzyAnnounced){frenzyAnnounced=true;playSound('frenzy');}if(running&&sec<=10&&sec>0&&lastCountdown!==sec){lastCountdown=sec;playSound('countdown');}}
function closeStream(){const old=stream;stream=null;streamSession=null;streamHealthy=false;if(old){try{old.close();}catch{}}}
function connectLive(){
 if(!session||session.demo||!state||state.status==='ended'||document.hidden)return;
 if(stream&&streamSession===session&&(stream.readyState===0||stream.readyState===1))return;
 if(Date.now()<reconnectAt)return;
 closeStream();const who=session;let ws;
 try{ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/api/room/'+who.code+'/live',['towerwars',who.token]);}catch{reconnectAt=Date.now()+30000;return;}
 stream=ws;streamSession=who;streamHealthy=false;
 ws.onopen=()=>{};
 ws.onmessage=e=>{if(stream!==ws||session!==who)return;try{const d=JSON.parse(e.data);if(d.type==='state'){streamHealthy=true;streamFailures=0;if(!pending)accept(d.state);}}catch{}};
 ws.onclose=()=>{if(stream!==ws)return;stream=null;streamSession=null;streamHealthy=false;streamFailures++;reconnectAt=Date.now()+Math.min(60000,5000*2**Math.min(4,streamFailures-1));};
 ws.onerror=()=>{try{ws.close();}catch{}};
 setTimeout(()=>{if(stream===ws&&!streamHealthy){try{ws.close();}catch{}}},8000);
}
async function send(a){
 if(pending)return;pending=true;
 try{if(session.demo){command(demo,session.token,a);if(a.type==='ally-request'){const bot=demo.players.find(p=>p.id===a.target);const human=demo.players.find(p=>p.token===session.token);try{command(demo,bot.token,{type:'ally-accept',target:human.id});}catch{}}accept(view(demo,session.token));}
 else{const active=session;const r=await api('/api/room/'+active.code,{...a,token:active.token});if(session===active)accept(r.state);}
 if(a.type==='gift')toast('🎁 Sent '+a.amount+' '+a.key+' to your ally.');if(a.type==='quest-claim'){toast('📜 Royal quest reward claimed!');playSound('streak');}
 }catch(e){toast(e.message,true);}finally{pending=false;}
}
async function launch(type){
 if(pending)return;pending=true;
 try{
 if(type==='demo'){const cfg=settings();if(!cfg.topics.length)throw Error('Select at least one topic.');demo=createRoom(cfg);const me=join(demo,'Your kingdom');join(demo,'Oakguard');lastDemoBot=0;lastDemoAttack=0;session={demo:true,token:me.token};selected=null;tab='kingdom';market='build';endedShown=false;accept(view(demo,session.token));}
 else if(type==='create'){const cfg=settings();if(!cfg.topics.length)throw Error('Select at least one topic.');if(!Number.isFinite(cfg.duration)||cfg.duration<5||cfg.duration>45)throw Error('Choose 5–45 minutes.');const r=await api('/api/create',{...cfg,hostKey:$('#hostKey')?.value||''});session={code:r.code,token:r.token};store();endedShown=false;accept(r.state);}
 else {const code=$('#code').value.trim().toUpperCase(),name=$('#name').value.trim();if(!/^[A-Z2-9]{6}$/.test(code)||!name)throw Error('Enter a valid room code and display name.');const r=await api('/api/room/'+code,{type:'join',name});session={code,token:r.token};store();selected=null;tab='kingdom';market='build';endedShown=false;accept(r.state);}
 }catch(e){toast(e.message,true);}finally{pending=false;}
}
function countdown(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function now(){return state?.status==='paused'?state.now:Date.now()-offset;}
function timer(){return state.status==='lobby'?'Lobby':state.status==='ended'?'Finished':state.status==='paused'?'Paused · '+countdown(state.end-state.now):countdown(state.end-now());}
function hp(p){return '<div class="health '+(p.hp<35?'low':'')+'"><span style="width:'+Math.max(0,Math.min(100,p.hp))+'%"></span></div>';}
function leaderboard(limit=32){return state.players.slice(0,limit).map((p,i)=>'<div class="leader"><span class="rank">'+(i+1)+'</span><span class="dot" style="background:'+p.colour+'"></span><b>'+esc(p.name)+(p.id===state.me?.id?' (you)':'')+'</b><span class="pts">'+num(p.score)+'</span></div>').join('')||'<div class="emptytext">Waiting for players…</div>';}
function events(){return '<div class="events">'+(state.events.map(e=>'<div class="event '+esc(e.kind)+'">'+esc(e.text)+'</div>').join('')||'<span class="muted">The battlefield is quiet.</span>')+'</div>';}
const landscapeCache=new Map();
function world(interactive=true){
 const layout=worldLayout(state.players),pos=layout.positions,key=pos.map(p=>p.id).join('|');
 if(!landscapeCache.has(key)){if(landscapeCache.size>8)landscapeCache.clear();landscapeCache.set(key,mapScenery(layout));}
 const byId=new Map(pos.map(p=>[p.id,p]));
 const alliancePaths=pos.filter(v=>v.player.allyId&&v.id.localeCompare(v.player.allyId)<0).map(v=>{const other=byId.get(v.player.allyId);return other?'<path d="M'+v.x+' '+v.y+' L'+other.x+' '+other.y+'" fill="none" stroke="#7866b2" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" opacity=".85"/>':'';}).join('');
 const paths=state.attacks.map(a=>{
  const from=byId.get(a.from),to=byId.get(a.to);if(!from||!to)return '';
  const arc=attackArc(from,to),path='M'+from.x+' '+(from.y-5)+' Q'+arc.cx+' '+arc.cy+' '+arc.X+' '+arc.Y;
  return '<path data-id="'+a.id+'" d="'+path+'" fill="none" stroke="#9b5036" stroke-width=".5" stroke-dasharray="1.5 1" opacity=".8" vector-effect="non-scaling-stroke"/>';
 }).join('');
 const projectiles=state.attacks.map(a=>{
  const from=byId.get(a.from),to=byId.get(a.to);if(!from||!to)return '';
  const remaining=Math.max(0,a.arrive-state.now);if(!remaining)return '';
  const t=Math.max(0,Math.min(1,1-remaining/5000)),arc=attackArc(from,to,t),mid=attackArc(from,to,(1+t)/2);
  const icon=projectileArt(a.key);
  return '<span aria-hidden="true" class="map-projectile '+esc(a.key)+'" data-id="'+a.id+'" style="--sx:'+arc.x+'%;--sy:'+arc.y+'%;--mx:'+mid.x+'%;--my:'+mid.y+'%;--ex:'+arc.X+'%;--ey:'+arc.Y+'%;--flight:'+remaining+'ms">'+icon+'</span>';
 }).join('');
 const markers=pos.map(({player:p,x,y})=>{
  const own=p.id===state.me?.id,ally=state.me?.diplomacy?.allyId===p.id,inc=state.attacks.some(a=>a.to===p.id),protectedNow=p.shieldUntil>state.now,royal=(p.royalUntil||0)>state.now,chosen=selected===p.id;
  const status=(own?'Your kingdom. ':'')+(ally?'Allied kingdom. ':'')+(royal?'Royal Protection. ':'')+(protectedNow?'Single-use shield. ':'')+(inc?'Incoming attack. ':'');
  return '<button class="map-castle '+(own?'own ':'')+(ally?'allied ':'')+(chosen?'chosen ':'')+(inc?'incoming-hit ':'')+(protectedNow?'protected ':'')+(royal?'royal-protected':'')+'" data-action="target" data-id="'+p.id+'" style="left:'+x+'%;top:'+y+'%;--banner:'+p.colour+'" aria-label="'+esc(p.name+', level '+p.level+', health '+p.hp+'%. '+status)+'" title="'+esc(p.name+' · '+p.score+' points · '+p.hp+' health')+'" '+(!interactive||own?'disabled':'')+'><span class="map-health"><span class="map-health-track"><span class="map-health-fill '+(p.hp<35?'critical':p.hp<65?'damaged':'')+'" style="width:'+p.hp+'%"></span></span><span>'+p.hp+'%</span></span><span class="map-castle-art">'+castleArt(p.level,p.colour)+(protectedNow?'<span class="map-shield" title="Single-use shield">🛡</span>':'')+(royal?'<span class="map-royal" title="Royal Protection">👑</span>':'')+(inc?'<span class="map-danger">!</span>':'')+'</span><span class="map-name">'+esc(p.name)+(own?' · YOU':ally?' · ALLY':'')+'</span><span class="map-level">LVL '+p.level+' · '+num(p.score)+' pts</span></button>';
 }).join('');
 return '<div class="map-shell"><div class="map-tools"><span><i class="map-key own-key"></i> Your kingdom <i class="map-key target-key"></i> Selected rival <i class="map-key ally-key"></i> Ally</span><div>'+btn('map-fit',mapFit?'Actual size':'Fit map','secondary small')+(state.me?btn('map-find','Find me','secondary small'):'')+'</div></div><div class="world map-scroll"><div class="map-field '+(mapFit?'fit ':'')+(state.status==='paused'?'map-paused ':'')+(pos.length<=4?'small-map':'')+'" style="--map-width:'+layout.width+'px;--map-height:'+layout.height+'px;--map-cols:'+layout.cols+';--map-castle-width:'+(pos.length<=2?148:pos.length<=4?126:110)+'px">'+landscapeCache.get(key)+'<svg class="map-trajectories" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+alliancePaths+paths+'</svg>'+markers+projectiles+(!pos.length?'<div class="emptytext">Waiting for kingdoms</div>':'')+'<div class="map-compass" aria-hidden="true">✦<small>N</small></div></div></div><p class="map-caption">'+(interactive?'Select a castle directly on the battlefield to attack it.':'Live battlefield · castle positions are shared across the room.')+' '+(pos.length>8?'Scroll to explore all kingdoms.':'')+'</p></div>';
}
function hud(){const p=state.me,active=state.status==='running',rates=p?productionRates(state,p,state.now):{};const cells=p?[...RESOURCES,['score','👑','Score']].map(([k,e,l])=>'<div class="resource '+(k==='score'?'score-resource':'')+'" data-resource="'+k+'"><span class="resource-icon">'+e+'</span><span class="resource-main"><small>'+l+'</small><b>'+num(p[k])+'</b>'+(rates[k]!==undefined?'<span class="resource-rate">'+(active?'+'+rateText(rates[k])+'/sec':'Production paused')+'</span>':'')+'</span></div>').join(''):'<div class="resource">🏰 '+state.players.length+' kingdoms</div>';return '<div class="hud">'+cells+'<div id="timer" class="timer '+(active&&state.now>=state.frenzyAt?'frenzy':'')+'">⏱ '+timer()+'</div></div>';}
function productionBenefit(key){const changes=upgradeProduction(state,state.me,key,state.now);return changes.length?'<span class="production-benefit">'+changes.map(x=>x.icon+' '+rateText(x.before)+' → '+rateText(x.after)+'/s').join(' · ')+'</span>':'';}
function frenzyBanner(){return '<div class="frenzy-banner"><span class="frenzy-fire">🔥</span><div><strong>FINAL FRENZY</strong><small>Double gold rewards &amp; production · Faster building</small></div><b id="frenzy-clock">'+countdown(state.end-now())+'</b></div>';}
function cost(c){return [['gold','🪙'],['wood','🪵'],['stone','🪨'],['gems','💎']].filter(([k])=>c[k]).map(([k,e])=>e+' '+num(c[k])).join(' · ');}
function afford(p,c){return ['gold','wood','stone','gems'].every(k=>p[k]>=(c[k]||0));}
function shopItem(icon,name,desc,c,action,disabled,data=''){
 const key=data.match(/data-key="([a-z]+)"/)?.[1],p=state.me,missing=missingResources(p,c);
 const benefit=(action==='tools'&&(p.tools||0)<3)?productionBenefit('tools'):action==='build'&&resourceBuilding[key]&&(p.buildings[key]||0)<5?productionBenefit(key):'';
 let reason='';
 if(disabled&&action==='build'&&key){const b=BUILDINGS[key],n=p.buildings[key]||0;reason=p.level<b.level?'🔒 Requires castle LVL '+b.level:n>=5?'✓ Maximum level':p.jobs.some(j=>j.key===key)?'⚒ Construction in progress':p.jobs.length>=2?'⚒ Construction queue full':'';}
 else if(disabled&&action==='castle')reason=p.level>=5?'✓ Maximum level':p.jobs.some(j=>j.key==='castle')?'⚒ Castle upgrade in progress':p.jobs.length>=2?'⚒ Construction queue full':'';
 else if(disabled&&action==='tools'&&(p.tools||0)>=3)reason='✓ All tools upgraded';
 else if(disabled&&action==='attack'){const b=ATTACKS[key],target=state.players.find(x=>x.id===selected);reason=(p.recoveryUntil||0)>state.now?'👑 Your kingdom is recovering':target&&p.diplomacy?.allyId===target.id?'🤝 Allied kingdom':target&&(p.diplomacy?.truceUntil?.[target.id]||0)>state.now?'🤝 Temporary truce':p.level<b.level?'🔒 Requires castle LVL '+b.level:!p.buildings[b.building]?'🔒 Build '+BUILDINGS[b.building].name:!target?'Select a rival on the map':(target.royalUntil||0)>state.now?'👑 Royal Protection':state.now<state.prepEnd?'Preparation period':!missing.length?'Attack cooling down or target busy':'';}
 else if(disabled&&action==='repair'&&p.hp>=99)reason='✓ Castle health full';else if(disabled&&action==='shield'&&p.shieldUntil>state.now)reason='🛡 Shield active';else if(disabled&&action==='instant'&&!p.jobs.length)reason='No construction queued';
 const shortages=missing.length&&!reason?'<div class="shortages">Need '+missing.map(x=>esc(x.missing+' more '+x.name.toLowerCase())).join(' · ')+'</div>':'';
 return '<div class="shopitem '+(reason?'locked-item':'')+'">'+(action==='build'&&key?buildingArt(key):'<span class="emoji">'+icon+'</span>')+'<div><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small>'+benefit+'</div>'+(reason?'<div class="shop-reason">'+esc(reason)+'</div>':'')+shortages+btn(action,(action==='build'?'Build / upgrade · ':action==='castle'?'Upgrade · ':action==='attack'?'Launch · ':action==='tools'?'Buy · ':'Use · ')+(cost(c)||'Activate'),'gold',data,disabled||state.status!=='running')+'</div>';
}
function shop(){
 const p=state.me, target=state.players.find(x=>x.id===selected&&x.id!==p.id), queue=p.jobs.length>=2;const allied=target&&p.diplomacy?.allyId===target.id,truce=target&&(p.diplomacy?.truceUntil?.[target.id]||0)>state.now;
 let body='';
 if(market==='build'){
 body+=shopItem('🪓','Improved tools','Boost all resource producers · '+(p.tools||0)+'/3',{gold:200+200*(p.tools||0)},'tools',(p.tools||0)>=3||p.gold<200+200*(p.tools||0));
 body+=shopItem('🏰','Castle level '+Math.min(5,p.level+1),p.level>=5?'Maximum level':LEVELS[p.level]||'',p.castleCost,'castle',p.level>=5||queue||p.jobs.some(j=>j.key==='castle')||!afford(p,p.castleCost));
 for(const [k,b] of Object.entries(BUILDINGS)){const n=p.buildings[k]||0,c=p.costs[k];body+=shopItem(b.icon,b.name+' · Lv '+n,(p.level<b.level?'Requires castle level '+b.level:b.desc),c,'build',p.level<b.level||n>=5||queue||p.jobs.some(j=>j.key===k)||!afford(p,c),'data-key="'+k+'"');}

 }else if(market==='attack'){
 body+='<p class="muted">Target: <strong class="targetname">'+esc(target?.name||'Choose a kingdom on the map')+'</strong></p>';
 if(state.now<state.prepEnd)body+='<div class="notice">Preparation: '+countdown(state.prepEnd-state.now)+'</div>';
 if(target&&(allied||truce))body+='<div class="notice">'+(allied?'🤝 Allied kingdom — attacks disabled.':'🤝 Former ally — temporary truce.')+'</div>';
 if(target)body+=btn('diplomacy-open',allied?'🤝 Manage alliance':'🤝 Diplomacy with '+esc(target.name),'secondary full');
 if((p.recoveryUntil||0)>state.now)body+='<div class="notice">👑 Your kingdom is recovering. Build and revise until protection ends.</div>';
 if((target?.royalUntil||0)>state.now)body+='<div class="notice">👑 This kingdom is under Royal Protection. Select another rival.</div>';else if(target?.shieldUntil>state.now)body+='<div class="notice">🛡 Target has a single-use shield. The first hit will be blocked.</div>';
 for(const [k,b] of Object.entries(ATTACKS)){const ready=p.level>=b.level&&p.buildings[b.building];const cooling=target&&(state.now-p.lastAttack<(state.now>=state.frenzyAt?4500:6500)||(p.targets[target.id]&&state.now-p.targets[target.id]<60000)||(target.royalUntil||0)>state.now||state.attacks.filter(a=>a.to===target.id).length>=2);body+=shopItem(b.icon,b.name,ready?'Damage up to '+b.damage:'Requires castle Lv '+b.level+' and '+BUILDINGS[b.building].name,b,'attack',!ready||!target||allied||truce||cooling||(p.recoveryUntil||0)>state.now||state.now<state.prepEnd||!afford(p,b),'data-key="'+k+'"');}
 }else{
 body+=shopItem('🛠️','Repair castle','Restore 35 health',{gold:160},'repair',p.hp>=99||p.gold<160);
 body+=shopItem('🛡️','Protection shield','Blocks one attack within 60 seconds. Does not stack.',{gold:300},'shield',p.shieldUntil>state.now||p.gold<300);
 body+=shopItem('⚡','Instant construction','Complete the next building',{gems:1},'instant',!p.jobs.length||p.gems<1);
 }
 return '<section class="panel"><h3>Marketplace</h3><div class="tabs">'+['build','attack','defend'].map(k=>btn('market',k[0].toUpperCase()+k.slice(1),'small secondary '+(market===k?'active':''),'data-key="'+k+'"')).join('')+'</div><div class="shoplist">'+body+'</div></section>';
}
function knowledge(){const p=state.me,q=p.question;return '<section class="panel"><h3>🧠 Knowledge Centre</h3><div class="reward">🪙 +'+(state.now>=state.frenzyAt?200:100)+' gold per correct answer</div><span class="muted">'+esc(q.topic)+'</span><div class="question">'+esc(q.prompt)+'</div><div class="options">'+q.options.map((a,i)=>btn('answer',esc(a),'','data-index="'+i+'" data-id="'+q.id+'"',state.status!=='running')).join('')+'</div><div class="feedback" aria-live="polite">'+esc(p.feedback||'Answer whenever you want. The game never pauses.')+'</div><div class="statusline">🔥 Streak '+p.streak+' · '+p.correct+'/'+p.answered+' correct</div><div class="statusline">3 streak: +150 · 5: +250 & gem · 10: +500 & 3 gems</div></section>';}
function kingdom(){
 const p=state.me,inc=state.attacks.filter(a=>a.to===p.id),rates=productionRates(state,p,state.now),castleJob=p.jobs.find(j=>j.key==='castle');
 return '<div class="scene '+(state.status==='paused'?'scene-paused':'')+'"><span class="scene-cloud cloud-one" aria-hidden="true"></span><span class="scene-cloud cloud-two" aria-hidden="true"></span><h2 class="kingdomtitle">'+esc(p.name)+'</h2><div class="kingdomsubtitle">'+LEVELS[p.level-1]+' · Level '+p.level+(p.shieldUntil>state.now?' · 🛡 One-hit shield':'')+((p.royalUntil||0)>state.now?' · 👑 Royal Protection':'')+'</div><div class="castlebig '+(p.shieldUntil>state.now?'castle-protected ':'')+((p.royalUntil||0)>state.now?'royal-castle':'')+'">'+(inc.length?'<span class="projectile" aria-hidden="true">'+projectileArt(inc[0].key)+'</span>':'')+castleArt(p.level,p.colour)+(castleJob?scaffoldArt():'')+hp(p)+'<div class="kingdomsubtitle">'+Math.round(p.hp)+' / 100 health'+(castleJob?' · ⚒ '+countdown(castleJob.finish-state.now):'')+'</div></div><div class="sitegrid">'+Object.entries(BUILDINGS).map(([k,b])=>{
 const job=p.jobs.find(j=>j.key===k),built=p.buildings[k],resource=resourceBuilding[k],working=!!built&&!!resource;
 return '<button class="site '+(!built?'empty ':'')+(job?'building-now ':'')+(working?'working-site':'')+'" data-action="plot" data-key="'+k+'" title="'+esc(b.desc)+'"><span class="site-art">'+buildingArt(k)+(working?workerArt(k):'')+(built&&k==='mill'?'<svg class="mill-wheel" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12" fill="#a8824e" stroke="#725838" stroke-width="3"/><path d="M15 3v24M3 15h24M6 6l18 18M6 24 24 6" stroke="#e2c793" stroke-width="2"/><circle cx="15" cy="15" r="3" fill="#725838"/></svg>':'')+(built&&['workshop','mine','barracks'].includes(k)?smokeArt():'')+(built&&k==='wizard'?'<span class="wizard-spark" aria-hidden="true">✦</span>':'')+(job?scaffoldArt():'')+'</span>'+esc(b.name)+'<br><strong class="'+(job?'constructing':'')+'">'+(job?'⚒ '+countdown(job.finish-state.now):built?'Lv '+built:'Build here')+'</strong>'+(working?'<span class="site-rate">'+(state.status==='running'?'+'+rateText(rates[resource])+'/s':'Paused')+'</span><span class="harvest-puff" aria-hidden="true">'+(resource==='gold'?'🪙':resource==='wood'?'🪵':'🪨')+' +'+rateText(rates[resource])+'</span>':'')+'</button>';
 }).join('')+'</div></div>';
}
function jobs(){const p=state.me;return p.jobs.length?'<div class="panel"><h3>Construction</h3>'+p.jobs.map(j=>{const pct=Number.isFinite(j.started)?Math.max(0,Math.min(100,100*(state.now-j.started)/Math.max(1,j.finish-j.started))):null;return '<div class="job"><strong>⚒ '+esc(j.key==='castle'?'Castle upgrade':BUILDINGS[j.key].name)+'</strong><span data-job-finish="'+j.finish+'">'+countdown(j.finish-state.now)+'</span><div class="construction-track"><i '+(pct===null?'class="indeterminate"':'data-job-start="'+j.started+'" data-job-end="'+j.finish+'" style="width:'+pct+'%"')+'></i></div></div>';}).join('')+'</div>':'';}
function royalQuests(){
 const p=state.me,d=p.diplomacy;if(!d)return '<div class="notice">Royal Quests will be available after the server updates.</div>';
 const ally=state.players.find(x=>x.id===d.allyId),incoming=state.players.find(x=>x.id===d.incoming?.id),outgoing=state.players.find(x=>x.id===d.outgoing?.id),running=state.status==='running';
 let diplomacyPanel='';
 if(ally){diplomacyPanel='<div class="alliance-banner"><span>🤝</span><div><strong>'+esc(ally.name)+'</strong><small>Royal ally · no attacks between you</small></div>'+btn('ally-end','End alliance','secondary small','',!running)+'</div><p class="muted">Send up to 100 resources every 15 seconds. Limits apply across the entire match, even if you change allies.</p><div class="gift-grid">'+RESOURCES.filter(([k])=>k!=='gems').map(([k,icon,label])=>{const left=Math.max(0,d.giftLimits[k]-(d.gifted[k]||0)),max=Math.min(d.giftMax,left,Math.floor(p[k])),cool=d.giftReadyAt>state.now;return '<div class="gift-card"><strong>'+icon+' '+label+'</strong><small>'+left+' remaining to gift</small><div class="gift-buttons">'+[25,50,100].map(n=>btn('gift','Send '+n,'secondary small','data-key="'+k+'" data-amount="'+n+'"',!running||cool||max<n)).join('')+'</div></div>';}).join('')+'</div>'+(d.giftReadyAt>state.now?'<p class="muted">Next gift in '+countdown(d.giftReadyAt-state.now)+'</p>':'');}
 else if(incoming){diplomacyPanel='<div class="alliance-banner"><span>📨</span><div><strong>'+esc(incoming.name)+' invites you to ally</strong><small>Accept or decline · '+countdown(d.incoming.until-state.now)+' remaining</small></div></div><div class="actions">'+btn('ally-accept','Accept alliance','gold','data-id="'+incoming.id+'"',!running)+btn('ally-decline','Decline','secondary','',!running)+'</div>';}
 else if(outgoing){diplomacyPanel='<div class="notice">Request sent to '+esc(outgoing.name)+' · '+countdown(d.outgoing.until-state.now)+' remaining.</div>'+btn('ally-cancel','Cancel request','secondary small','',!running);}
 else{diplomacyPanel='<p class="muted">Choose one partner. Both kingdoms must agree. You keep your own score and crown ambitions.</p><div class="ally-list">'+state.players.filter(x=>x.id!==p.id).map(x=>'<div class="ally-row"><span class="dot" style="background:'+x.colour+'"></span><strong>'+esc(x.name)+'</strong><small>LVL '+x.level+'</small>'+btn('ally-request',x.allyId?'Already allied':'Invite','gold small','data-id="'+x.id+'"',!running||!!x.allyId||(d.truceUntil[x.id]||0)>state.now)+'</div>').join('')+'</div>';}
 const quests=d.quests.filter(q=>q.unlocked),claimed=d.quests.filter(q=>q.claimed).length,locked=d.quests.length-quests.length;
 return '<div class="royal-page"><section class="royal-heading"><div class="eyebrow">ROYAL COMMANDS</div><h2>📜 Royal Quests</h2><p>Optional objectives, extra rewards and alliances. Your Knowledge Centre stays open.</p><strong>'+claimed+' / '+d.quests.length+' rewards claimed</strong></section><section class="royal-section"><h3>🤝 Royal Alliances</h3>'+diplomacyPanel+'</section><section class="royal-section"><h3>Quest scrolls</h3><div class="quest-list">'+quests.map(q=>{const ready=!q.claimed&&q.progress>=q.goal;return '<article class="quest-card '+(ready?'complete ':'')+(q.claimed?'claimed':'')+'"><div class="quest-icon">'+q.icon+'</div><div class="quest-info"><strong>'+esc(q.title)+(q.shared?' · Alliance':'')+'</strong><small>'+esc(q.text)+'</small><div class="quest-track"><i style="width:'+Math.round(100*q.progress/q.goal)+'%"></i></div><span class="quest-progress">'+q.progress+' / '+q.goal+' · Reward: '+cost(q.reward)+'</span></div>'+btn('quest-claim',q.claimed?'Claimed':ready?'Claim':'In progress',ready?'gold small quest-ready':'secondary small','data-key="'+q.id+'"',!running||q.claimed||!ready)+'</article>';}).join('')+'</div>'+(locked?'<p class="muted">🔒 '+locked+' advanced quests unlock after you claim earlier rewards.</p>':'')+'</section></div>';
}
function playerGame(){const p=state.me,inc=state.attacks.filter(a=>a.to===p.id);return '<div class="shell '+(state.theme==='winter'?'winter ':'')+(state.status==='running'&&state.now>=state.frenzyAt?'frenzy-live':'')+'">'+hud()+mission()+(helpOpen?instructions():'')+((p.royalUntil||0)>state.now?'<div class="royal-notice">👑 Royal Protection · '+countdown(p.royalUntil-state.now)+' remaining. Keep building and revising.</div>':'')+(state.status==='paused'?'<div class="notice">The teacher has paused the game.</div>':state.status==='running'&&state.now>=state.frenzyAt?frenzyBanner():'')+(inc.length?'<div class="incomingbanner">⚠ Incoming attack! '+inc.length+' siege attack'+(inc.length>1?'s':'')+' approaching your kingdom.</div>':'')+'<div class="gamegrid"><aside class="side shop">'+shop()+jobs()+'</aside><section class="middle panel"><div class="tabs">'+btn('tab','🏰 My Kingdom','secondary '+(tab==='kingdom'?'active':''),'data-key="kingdom"')+btn('tab','🌍 World Map','secondary '+(tab==='world'?'active':''),'data-key="world"')+'</div>'+(tab==='kingdom'?kingdom():tab==='quests'?royalQuests():'<div class="map-instruction">🌍 Select a kingdom to open attack and diplomacy options.</div>'+world())+'<div style="margin-top:12px"><h3>Battle activity</h3>'+events()+'</div></section><aside class="side knowledge">'+knowledge()+'<section class="panel"><h3>Kingdom leaderboard</h3>'+leaderboard(8)+'</section></aside></div></div>';}
function lobby(){if(session?.demo)return '<div class="shell practice-intro"><div class="notice">Solo practice · one gentle rival · the timer has not started.</div>'+instructions()+'<div class="ready-action">'+btn('begin-demo','Begin Practice →','gold')+'</div></div>';return '<div class="shell"><div class="lobbygrid"><section class="panel"><h2>'+ (state.host?'Your classroom room':'Waiting for the teacher')+'</h2><p>Share the code with pupils.</p><div class="lobbycode">'+esc(session.code)+'</div><div class="actions">'+btn('copyjoin','Copy join link','secondary')+(state.host?btn('spectator','Copy spectator link','secondary'):'')+'</div><p>'+esc(state.course)+' · '+state.duration+' minutes · '+esc(state.theme==='winter'?'Christmas Kingdoms':'Medieval Kingdoms')+'</p><p class="muted">'+esc(state.topics.join(' · '))+'</p>'+(state.host?btn('start','Start battle','gold','',state.players.length===0):'<div class="notice">Your kingdom is ready. Wait for the teacher to start.</div>')+'</section><section class="panel"><h2>Kingdoms ready · '+state.players.length+'/32</h2><div class="playerchips">'+state.players.map(p=>'<span class="chip">🏰 '+esc(p.name)+'</span>').join('')+'</div></section></div>'+(!state.host&&!state.spectator?instructions():'')+'</div>';}
function fairWarfarePanel(){
 if(!state.host)return '';
 const rows=[...state.players].sort((a,b)=>(b.attackMonitoring?.recent||0)-(a.attackMonitoring?.recent||0)||(b.attackMonitoring?.total||0)-(a.attackMonitoring?.total||0));
 return '<section class="panel warfare-monitor"><h3>🛡 Fair play monitoring · teacher only</h3><p class="muted">Accepted attacks, including shielded attacks. Repeated targeting is limited automatically. Review patterns privately; counts alone do not prove bullying.</p><div class="tablewrap"><table><thead><tr><th>Kingdom</th><th>Last 60s</th><th>Total received</th><th>Attackers (match totals)</th><th>Rebuilds</th><th>Protection</th></tr></thead><tbody>'+rows.map(p=>{const m=p.attackMonitoring||{},active=(p.royalUntil||0)>state.now;const attackers=Object.entries(m.byAttacker||{}).sort((a,b)=>b[1]-a[1]).map(([id,n])=>esc(state.players.find(x=>x.id===id)?.name||'Kingdom')+' ('+n+')').join(', ');return '<tr><td>'+esc(p.name)+'</td><td>'+ (m.recent||0)+'/3</td><td>'+(m.total||0)+'</td><td>'+ (attackers||'—')+'</td><td>'+(m.losses||0)+'</td><td>'+(active?'<span class="royal-status">Active · '+countdown(p.royalUntil-state.now)+'</span> ':'')+btn('protect',active?'Extend protection':'Protect 60s','secondary small','data-id="'+p.id+'"')+'</td></tr>';}).join('')+'</tbody></table></div></section>';
}
function teacher(){const totals={};for(const p of state.players)for(const [t,s] of Object.entries(p.topicStats||{})){const v=totals[t]||{answered:0,correct:0};v.answered+=s.answered;v.correct+=s.correct;totals[t]=v;}
 return '<div class="shell '+(state.theme==='winter'?'winter ':'')+(state.status==='running'&&state.now>=state.frenzyAt?'frenzy-live':'')+'">'+hud()+(state.status==='running'&&state.now>=state.frenzyAt?frenzyBanner():'')+(state.host?'<div class="actions" style="margin-bottom:12px">'+btn(state.status==='paused'?'resume':'pause',state.status==='paused'?'Resume':'Pause','secondary')+btn('extend','+5 minutes','secondary')+btn('end','End battle','danger')+btn('spectator','Copy spectator link','secondary')+'</div>':'')+'<div class="teachergrid"><section class="panel"><h2>Kingdom Arena</h2>'+world(false)+'</section><aside class="side"><section class="panel"><h3>Leaderboard</h3>'+leaderboard()+'</section><section class="panel"><h3>Battle activity</h3>'+events()+'</section></aside></div>'+(state.host?'<div class="teachergrid" style="margin-top:12px"><section class="panel"><h3>Learning progress</h3><div class="tablewrap"><table><thead><tr><th>Player</th><th>Correct</th><th>Answered</th><th>Accuracy</th><th>Best streak</th><th>Score</th></tr></thead><tbody>'+state.players.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+p.correct+'</td><td>'+p.answered+'</td><td>'+(p.answered?Math.round(p.correct/p.answered*100)+'%':'—')+'</td><td>'+p.bestStreak+'</td><td>'+num(p.score)+'</td></tr>').join('')+'</tbody></table></div></section><section class="panel"><h3>Topic accuracy</h3>'+Object.entries(totals).sort((a,b)=>a[1].correct/a[1].answered-b[1].correct/b[1].answered).map(([t,s])=>'<div class="leader"><b>'+esc(t)+'</b><span class="pts">'+s.correct+'/'+s.answered+' · '+Math.round(s.correct/s.answered*100)+'%</span></div>').join('')+'</section></div>':'')+fairWarfarePanel()+'</div>';}
function awards(){const p=state.players, top=k=>[...p].sort((a,b)=>b[k]-a[k])[0];const awards=[['👑','Kingdom Champion',top('score'),'score','Highest overall kingdom score','kingdom points'],['🧠','Knowledge Master',top('correct'),'correct','Most questions answered correctly','correct answers'],['🏰','Master Builder',top('buildCount'),'buildCount','Most building constructions and upgrades completed','completed building projects'],['🐉','Dragon Lord',top('damage'),'damage','Most damage dealt to rival kingdoms','damage dealt'],['🛡️','Iron Fortress',top('defended'),'defended','Most incoming attacks blocked with a shield','attacks blocked'],['🔥','Unstoppable',top('bestStreak'),'bestStreak','Longest streak of correct answers','correct answers in a row'],['📜','Quest Master',top('questCount'),'questCount','Most Royal Quest rewards claimed','quests claimed'],['🤝','Royal Diplomat',top('giftTotal'),'giftTotal','Most resources gifted to allies','resources gifted']];
 return '<div class="shell awards-screen"><section class="hero champion-hero"><div><div class="eyebrow">THE CROWN HAS BEEN CLAIMED</div><h1>Battle complete!</h1><p>'+esc(p[0]?.name||'No champion')+' takes the crown with '+num(p[0]?.score)+' kingdom points.</p></div>'+castleArt(5,'#d4a94e')+'</section><section class="panel" style="margin-top:15px"><h2>Kingdom awards</h2><div class="awards">'+awards.map(([e,n,w,k,description,unit])=>{const won=w&&w[k]>0;return '<div class="award"><span class="emoji">'+e+'</span><strong>'+n+'</strong><div class="award-winner">'+esc(won?w.name:'Not awarded')+'</div><div class="award-description">'+description+'</div><div class="award-stat">'+(won?num(w[k])+' '+unit:'No qualifying achievement')+'</div></div>';}).join('')+'</div></section><section class="panel" style="margin-top:15px"><h2>Final leaderboard</h2>'+leaderboard()+(state.host?'<p>'+btn('csv','Export learning results CSV','secondary')+'</p>':'')+'</section></div>';
}
function confetti(){const el=document.createElement('div');el.className='confetti';for(let i=0;i<65;i++){const a=document.createElement('i');a.style.left=Math.random()*100+'%';a.style.background=['#d9a94f','#315c46','#c66d57','#537fb5'][i%4];a.style.animationDelay=Math.random()*.8+'s';a.style.setProperty('--drift',(Math.random()*200-100)+'px');el.append(a);}document.body.append(el);setTimeout(()=>el.remove(),4000);}
// Patch unchanged DOM nodes in place: preserves focus, animations and click targets.
function patchNode(a,b){
 if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b);return;}
 if(a.nodeType===3){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}
 if(a.nodeType!==1)return;
 const key=n=>n.nodeType===1?(n.getAttribute('data-action')||'')+'|'+(n.getAttribute('data-key')||'')+'|'+(n.getAttribute('data-id')||'')+'|'+(n.getAttribute('data-index')||''):'';
 if(key(a)!==key(b)){a.replaceWith(b);return;}
 for(const attr of [...a.attributes])if(!b.hasAttribute(attr.name))a.removeAttribute(attr.name);
 for(const attr of [...b.attributes])if(a.getAttribute(attr.name)!==attr.value)a.setAttributeNS(attr.namespaceURI,attr.name,attr.value);
 if(a.matches('.map-landscape')&&a.outerHTML===b.outerHTML)return;
 if(a.matches('.map-projectile')&&a.getAttribute('data-id')===b.getAttribute('data-id')&&state?.status==='running'){/* child artwork is immutable; styles are refreshed only by the surrounding snapshot. */return;}
 const old=[...a.childNodes],fresh=[...b.childNodes],count=Math.min(old.length,fresh.length);
 for(let i=0;i<count;i++)patchNode(old[i],fresh[i]);
 for(let i=count;i<old.length;i++)old[i].remove();
 for(let i=count;i<fresh.length;i++)a.append(fresh[i]);
}
function render(){if(!state)return;header();let screen=state.status==='ended'?'ended':state.status==='lobby'?'lobby':state.me?'player':'teacher';
 // Preserve keyboard focus and scroll position through live snapshots.
 const active=document.activeElement,focus=active?.dataset?.action?{action:active.dataset.action,key:active.dataset.key,id:active.dataset.id,index:active.dataset.index}:null;
 const shopScroll=$('.shoplist')?.scrollTop||0,eventScroll=$('.events')?.scrollTop||0,mapLeft=$('.map-scroll')?.scrollLeft||0,mapTop=$('.map-scroll')?.scrollTop||0;
 const markup=screen==='ended'?awards():screen==='lobby'?lobby():screen==='player'?playerGame():teacher();
 if(screen===currentScreen&&screen==='player'&&app.firstElementChild){
  const tmp=document.createElement('template');tmp.innerHTML=markup;const next=tmp.content.firstElementChild,old=app.firstElementChild;
  const selectors=['.hud','.mission','.gamegrid .shop','.gamegrid .middle','.gamegrid .knowledge'];
  if(old.className!==next.className)old.className=next.className;
  const shape=Array.from(old.children).map(x=>x.className).join('|'),nextShape=Array.from(next.children).map(x=>x.className).join('|');
  if(shape!==nextShape){app.innerHTML=markup;}
  else{for(const sel of selectors){const a=old.querySelector(sel),b=next.querySelector(sel);if(a&&b&&a.outerHTML!==b.outerHTML)patchNode(a,b);}
   for(const sel of ['.incomingbanner','.notice','.frenzy-banner','.royal-notice']){const a=Array.from(old.children).find(x=>x.matches(sel)),b=Array.from(next.children).find(x=>x.matches(sel));if(a&&b&&a.outerHTML!==b.outerHTML)a.replaceWith(b);}
  }
 }else if(screen===currentScreen&&screen==='teacher'&&app.firstElementChild){const tmp=document.createElement('template');tmp.innerHTML=markup;patchNode(app.firstElementChild,tmp.content.firstElementChild);}else if(screen!==currentScreen||app.innerHTML!==markup){app.innerHTML=markup;}
 currentScreen=screen;
 if($('.shoplist'))$('.shoplist').scrollTop=shopScroll;if($('.events'))$('.events').scrollTop=eventScroll;if($('.map-scroll')){$('.map-scroll').scrollLeft=mapLeft;$('.map-scroll').scrollTop=mapTop;}
 if(focus){const match=[...app.querySelectorAll('button[data-action]')].find(b=>b.dataset.action===focus.action&&b.dataset.key===focus.key&&b.dataset.id===focus.id&&b.dataset.index===focus.index);if(match&&!match.disabled)match.focus({preventScroll:true});}
 if(screen==='ended'&&!endedShown){endedShown=true;confetti();playSound(!state.me||state.players[0]?.id===state.me.id?'victory':'finish');}
}
function exportCSV(){const rows=[['Player','Score','Correct','Answered','Accuracy','Best streak',...state.topics.map(t=>t+' correct/answered')],...state.players.map(p=>[p.name,p.score,p.correct,p.answered,p.answered?Math.round(p.correct/p.answered*100)+'%':'',p.bestStreak,...state.topics.map(t=>{const s=p.topicStats?.[t];return s?s.correct+'/'+s.answered:'';})])];const csv=rows.map(r=>r.map(x=>{let s=String(x);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='tower-wars-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function copy(s){try{await navigator.clipboard.writeText(s);toast('Link copied.');}catch{window.prompt('Copy this link',s);}}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,k=b.dataset.key;
 if(a==='sound'){await setSound(!soundEnabled());header();if(soundEnabled())playSound('correct');return;}
 if(soundEnabled())void unlockSound();
 if(a==='home-join'||a==='home-create'||a==='home-demo'||a==='home-back'){home(a==='home-back'?'splash':a.slice(5));return;}
 if(a==='toggle-topics'){const boxes=[...document.querySelectorAll('#topics input')],all=boxes.every(x=>x.checked);boxes.forEach(x=>x.checked=!all);return;}
 if(a==='begin-demo'){command(demo,demo.host,{type:'start'});lastDemoBot=demo.start;lastDemoAttack=0;accept(view(demo,session.token));return;}
 if(a==='help'){helpOpen=!helpOpen;render();return;}
 if(a==='map-fit'){mapFit=!mapFit;render();return;}
 if(a==='map-find'){const own=document.querySelector('.map-castle.own'),scroll=document.querySelector('.map-scroll');if(own&&scroll){const a=own.getBoundingClientRect(),b=scroll.getBoundingClientRect();scroll.scrollTo({left:scroll.scrollLeft+a.left+a.width/2-b.left-b.width/2,top:scroll.scrollTop+a.top+a.height/2-b.top-b.height/2,behavior:'smooth'});}return;}
 if(a==='plot'){market='build';render();const item=document.querySelector('.shopitem button[data-key="'+k+'"]');item?.closest('.shopitem')?.scrollIntoView({block:'nearest',behavior:'smooth'});if(item&&!item.disabled)item.focus({preventScroll:true});return;}
 if(a==='guide-focus'){if(k==='knowledge'){document.querySelector('.knowledge')?.scrollIntoView({behavior:'smooth',block:'nearest'});document.querySelector('.options button:not(:disabled)')?.focus();return;}if(k==='world'){tab='world';market='attack';}else{tab='kingdom';market='build';}render();return;}
 if(a==='rejoin'){try{const s=JSON.parse(localStorage.getItem('tower-wars-session')||'null');if(!s)throw Error('No saved room.');const r=await api('/api/room/'+s.code,{type:'state',token:s.token});session=s;endedShown=false;accept(r.state);}catch(e){toast(e.message,true);}return;}
 if(['create','join','demo'].includes(a)){await launch(a);return;}
 if(a==='leave'){if(state?.status==='running'&&!confirm('Leave this battle? You can rejoin from this browser.'))return;closeStream();session=null;demo=null;state=null;helpOpen=false;history.replaceState(null,'',location.pathname);home();return;}
 if(a==='copyjoin'){copy(location.origin+'/?join='+session.code);return;}
 if(a==='spectator'){copy(location.origin+'/#watch='+session.code+':'+state.spectatorToken);return;}
 if(a==='csv'){exportCSV();return;}
 if(a==='tab'){tab=k;render();return;}
 if(a==='diplomacy-open'){tab='quests';render();return;}
 if(a==='ally-end'&&!confirm('End this alliance? Neither kingdom can attack the other for 30 seconds.'))return;
 if(a==='market'){market=k;if(k==='attack')tab='world';render();return;}
 if(a==='target'){if(b.dataset.id!==state.me?.id){selected=b.dataset.id;market='attack';tab='world';render();}return;}
 if(a==='end'&&!confirm('End the battle now?'))return;
 const action={type:a};if(k)action.key=k;if(a==='answer'){action.id=b.dataset.id;action.index=Number(b.dataset.index);}if(a==='attack')action.target=selected;if(a==='protect')action.target=b.dataset.id;if(a==='ally-request'||a==='ally-accept')action.target=b.dataset.id;if(a==='gift')action.amount=Number(b.dataset.amount);
 await send(action);
});
function demoStep(){
 const n=Date.now();tick(demo,n);
 // A practice opponent, not a speed-running quiz bot. Live rooms never use this logic.
 if(demo.status==='running'&&n-lastDemoBot>=24000){
  lastDemoBot=n;
  const me=demo.players.find(p=>p.token===session.token);
  const p=demo.players.find(p=>p!==me);
  if(p&&me){
   const attempt=a=>{try{command(demo,p.token,a,n);return true;}catch{return false;}};
   if(diplomacy(p).incoming?.id===me.id)attempt({type:'ally-accept',target:me.id});
   if(p.question){
    const q=p.question,correct=q.options.indexOf(q.answer);
    const wrong=[0,1,2,3].filter(i=>i!==correct);
    const ix=Math.random()<.45?correct:wrong[Math.floor(Math.random()*wrong.length)];
    attempt({type:'answer',id:q.id,index:ix});
   }
   const grace=Math.min(120000,Math.max(75000,demo.duration*60000*.25));
   const attackReady=diplomacy(p).ally!==me.id&&n>=demo.start+grace&&(!lastDemoAttack||n-lastDemoAttack>=60000)&&me.hp>=65&&(me.warfare?.protectedUntil||0)<=n&&!demo.attacks.some(a=>a.to===me.id);
   if(diplomacy(p).ally===me.id){if(p.gold>700&&Math.random()<.45)attempt({type:'gift',key:'gold',amount:50});else if(p.level<5)attempt({type:'castle'});else attempt({type:'build',key:'mine'});}
   else if(p.hp<55){attempt({type:'repair'});}
   else if(!p.buildings.barracks){attempt({type:'build',key:'barracks'});}
   else if(attackReady&&Math.random()<.35){
    // Low-impact practice attacks only; the learner can experiment with stronger attacks.
    if(attempt({type:'attack',key:'archer',target:me.id}))lastDemoAttack=n;
   }else if(Math.random()<.25){attempt({type:'castle'});}
   else {attempt({type:'build',key:['mine','mill','wall','quarry'][Math.floor(Math.random()*4)]});}
  }
 }
 accept(view(demo,session.token,n));
}
setInterval(async()=>{
 if(!session||pending||polling||state?.status==='ended'||document.hidden)return;
 if(session.demo){if(state?.status==='running'&&Date.now()-lastStateAt>=1800)demoStep();return;}
 connectLive();
 const n=Date.now(),active=state?.status==='running';
 if(streamHealthy&&(!active||n-lastStateAt<12000))return;
 if(streamHealthy&&active&&n-lastStateAt>=12000){closeStream();reconnectAt=n+5000;}
 const gap=active?6500:12000;if(n-lastPoll<gap)return;
 lastPoll=n;polling=true;const who=session;
 try{const r=await api('/api/room/'+who.code,{type:'state',token:who.token});if(session===who&&!pending)accept(r.state);}
 catch(e){if(session===who&&n-lastStateAt>20000)toast('Connection interrupted. Reconnecting…',true);}
 finally{polling=false;}
},1200);
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('visuals-paused',document.hidden);if(document.hidden){closeStream();return;}lastPoll=0;reconnectAt=0;if(session&&!session.demo)connectLive();});
setInterval(updateClock,300);
async function init(){home(new URLSearchParams(location.search).has('join')?'join':'splash');const watch=location.hash.match(/^#watch=([A-Z2-9]{6}):([a-f0-9-]+)$/i);let saved=null;try{saved=JSON.parse(localStorage.getItem('tower-wars-session')||'null');}catch{};if(watch)saved={code:watch[1].toUpperCase(),token:watch[2],spectator:true};if(saved&&(!new URLSearchParams(location.search).has('join')||watch)){try{const r=await api('/api/room/'+saved.code,{type:'state',token:saved.token});session=saved;accept(r.state);}catch{if(!watch)toast('Previous room unavailable. Join a new battle.');}}}
init();
