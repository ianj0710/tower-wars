import {COURSES,topicsFor} from './questions.js';
import {BUILDINGS,ATTACKS,LEVELS,createRoom,join,command,tick,view} from './engine.js';
const $=s=>document.querySelector(s), app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Math.floor(x||0).toLocaleString('en-GB');
const btn=(a,label,cls='',data='',disabled=false)=>'<button data-action="'+a+'" class="'+cls+'" '+data+(disabled?' disabled':'')+'>'+label+'</button>';
let state=null, session=null, demo=null, selected=null, tab='kingdom', market='build', pending=false, polling=false,lastDemoBot=0,lastDemoAttack=0, endedShown=false, toastTimer, currentScreen='', offset=0;
function toast(msg,error=false){const t=$('#toast');t.textContent=msg;t.className='show'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className='',3500);}
function castleArt(level=1,colour='#4e83c4'){
 const l=Math.max(1,Math.min(5,level)),stone=l<3?'#b28c62':'#c8c6bd',shade=l<3?'#806243':'#858e88',roof=l===5?'#dfad48':colour;
 let towers='';for(let i=0;i<l+1;i++){const x=40+i*160/l,y=42+(i%2?13:0)-l*2,h=100-y;
 towers+='<g><path d="M'+(x-12)+' '+y+'h24v'+h+'h-24z" fill="'+stone+'" stroke="'+shade+'" stroke-width="2"/><path d="M'+(x-15)+' '+y+'l15 -17 15 17z" fill="'+roof+'" stroke="'+shade+'"/><path d="M'+(x-3)+' '+(y+13)+'h6v13h-6z" fill="#3e4944"/></g>';}
 return '<svg class="castleArt" viewBox="0 0 240 138" aria-hidden="true"><ellipse cx="120" cy="117" rx="106" ry="15" fill="#50764b" opacity=".24"/><path d="M16 105L45 91H204L224 105 120 131Z" fill="#8ba36c"/><path d="M39 63h162v45H39z" fill="'+stone+'" stroke="'+shade+'" stroke-width="2"/><path d="M39 63V55h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8h8" fill="'+stone+'" stroke="'+shade+'" stroke-width="2"/><path d="M94 108V35h52v73" fill="'+stone+'" stroke="'+shade+'" stroke-width="2"/><path d="M88 35l32 -24 32 24z" fill="'+roof+'" stroke="'+shade+'" stroke-width="2"/><path d="M120 11V0l26 5-26 5" fill="'+colour+'" stroke="'+shade+'"/>'+towers+'<path d="M107 108V90a13 13 0 0 1 26 0v18" fill="#5d5140" stroke="'+shade+'" stroke-width="2"/><path d="M112 92v16m8-21v21m8-16v16" stroke="#9d8665" stroke-width="1.5"/></svg>';
}
function header(){ $('#headerRight').innerHTML=state?'<span>'+esc(session?.demo?'SOLO DEMO':session?.code||'')+'</span>'+btn('leave','Leave','small secondary'):'<span>CLASSROOM STRATEGY</span>'; }
function home(){
 currentScreen='home';state=null;header();app.innerHTML='<div class="home"><section class="hero"><div><h1>Build your<br>kingdom.</h1><p>Outbuild, outsmart and outlast your rivals. Knowledge earns gold. Gold builds an empire.</p></div>'+castleArt(4,'#d4a94e')+'</section><div class="homegrid"><section class="panel"><h2>Host a classroom battle</h2><label class="field">Subject / course<select id="course">'+COURSES.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label><span class="muted">Select the topics to revise</span><div id="topics" class="topics"></div><label class="field">Game duration<select id="duration"><option value="5">5 minutes · Blitz</option><option value="10" selected>10 minutes · Skirmish</option><option value="15">15 minutes · Siege</option><option value="20">20 minutes · Kingdom</option><option value="30">30 minutes · Empire</option><option value="45">45 minutes · Grand Empire</option><option value="custom">Custom (5–45 minutes)</option></select></label><label class="field" id="customWrap" hidden>Custom minutes<input id="custom" type="number" min="5" max="45" value="10"></label><label class="field">Battlefield theme<select id="theme"><option value="medieval">Medieval Kingdoms</option><option value="winter">Christmas Kingdoms</option></select></label><label class="field">Teacher access key (if configured)<input type="password" id="hostKey" autocomplete="off"></label><div class="actions">'+btn('create','Create classroom room','gold')+btn('demo','Play solo demo','secondary')+'</div><p class="muted">Up to 32 pupils. Live classroom games have no bots. Solo demo uses one gentle practice rival.</p></section><section class="panel"><h2>Join a battle</h2><label class="field">Room code<input id="code" maxlength="6" placeholder="ABC234" autocomplete="off" style="text-transform:uppercase"></label><label class="field">Display name<input id="name" maxlength="24" placeholder="Your classroom name" autocomplete="off"></label>'+btn('join','Join kingdom','full')+'<p class="muted">Use a teacher-approved display name. No email or account required. Rejoin using the same browser.</p><hr style="border:0;border-top:1px solid #e2e6da;margin:18px 0"><h3>How to win</h3><p>Build a kingdom, upgrade your castle, earn gold from optional questions and challenge any rival. Your kingdom score determines the champion.</p><p class="muted">Your castle cannot be permanently destroyed. Everyone stays in the battle until time runs out.</p></section></div><p class="foot">Tower Wars · v1.0 classroom pilot · SJCLearn</p></div>';
 const updateTopics=()=>$('#topics').innerHTML=topicsFor($('#course').value).map(t=>'<label><input type="checkbox" value="'+esc(t)+'" checked> '+esc(t)+'</label>').join('');
 $('#course').addEventListener('change',updateTopics);updateTopics();$('#duration').addEventListener('change',()=>$('#customWrap').hidden=$('#duration').value!=='custom');
 let previous=null;try{previous=JSON.parse(localStorage.getItem('tower-wars-session')||'null');}catch{};if(previous){const resume=document.createElement('button');resume.dataset.action='rejoin';resume.className='secondary full';resume.style.marginTop='8px';resume.textContent='Rejoin previous room ('+previous.code+')';$('#name').closest('section').querySelector('button[data-action="join"]').after(resume);}
 const joinCode=new URLSearchParams(location.search).get('join');if(joinCode)$('#code').value=joinCode.toUpperCase();
}
function settings(){return {course:$('#course').value,topics:[...document.querySelectorAll('#topics input:checked')].map(x=>x.value),duration:Number($('#duration').value==='custom'?$('#custom').value:$('#duration').value),theme:$('#theme').value};}
async function api(path,body){const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await res.json();if(!res.ok||data.error)throw Error(data.error||'Connection failed');return data;}
function store(){if(session&&!session.demo&&!session.spectator){try{localStorage.setItem('tower-wars-session',JSON.stringify(session));}catch{}}}
function accept(s){state=s;offset=Date.now()-s.now;if(state.me&&!state.players.some(p=>p.id===selected&&p.id!==state.me.id))selected=state.players.find(p=>p.id!==state.me.id)?.id||null;render();}
async function send(a){
 if(pending)return;pending=true;
 try{if(session.demo){command(demo,session.token,a);accept(view(demo,session.token));}
 else{const r=await api('/api/room/'+session.code,{...a,token:session.token});accept(r.state);}
 }catch(e){toast(e.message,true);}finally{pending=false;}
}
async function launch(type){
 if(pending)return;pending=true;
 try{
 if(type==='demo'){const cfg=settings();if(!cfg.topics.length)throw Error('Select at least one topic.');demo=createRoom(cfg);const me=join(demo,'Your kingdom');join(demo,'Oakguard');command(demo,demo.host,{type:'start'});lastDemoBot=demo.start;lastDemoAttack=0;session={demo:true,token:me.token};selected=null;tab='kingdom';market='build';endedShown=false;accept(view(demo,session.token));}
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
function world(interactive=true){
 return '<div class="world">'+(state.players.map(p=>{const isMe=p.id===state.me?.id,inc=state.attacks.some(a=>a.to===p.id);return '<button class="territory '+(isMe?'mine ':'')+(selected===p.id?'selected':'')+'" data-action="target" data-id="'+p.id+'" '+(!interactive?'disabled':'')+'>'+ (inc?'<span class="incoming" title="Incoming attack">☄️</span>':'')+castleArt(p.level,p.colour)+'<strong>'+esc(p.name)+(isMe?' · You':'')+'</strong>'+hp(p)+'<small>Lv '+p.level+' · '+num(p.score)+' pts</small>'+(p.shieldUntil>state.now?'<div class="shieldtag">🛡 Protected</div>':'')+'</button>';}).join('')||'<div class="emptytext">Waiting for kingdoms</div>')+'</div>';
}
function hud(){const p=state.me;return '<div class="hud">'+(p?[['🪙',p.gold,'Gold'],['🪵',p.wood,'Wood'],['🪨',p.stone,'Stone'],['💎',p.gems,'Gems'],['👑',p.score,'Score']].map(([e,n,l])=>'<div class="resource">'+e+' '+num(n)+' <small>'+l+'</small></div>').join(''):'<div class="resource">🏰 '+state.players.length+' kingdoms</div>')+'<div id="timer" class="timer '+(state.status==='running'&&state.now>=state.frenzyAt?'frenzy':'')+'">⏱ '+timer()+'</div></div>';}
function cost(c){return [['gold','🪙'],['wood','🪵'],['stone','🪨'],['gems','💎']].filter(([k])=>c[k]).map(([k,e])=>e+' '+num(c[k])).join(' · ');}
function afford(p,c){return ['gold','wood','stone','gems'].every(k=>p[k]>=(c[k]||0));}
function shopItem(icon,name,desc,c,action,disabled,data=''){return '<div class="shopitem"><span class="emoji">'+icon+'</span><div><strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small></div>'+btn(action,cost(c)||'Activate','gold',data,disabled||state.status!=='running')+'</div>';}
function shop(){
 const p=state.me, target=state.players.find(x=>x.id===selected&&x.id!==p.id), queue=p.jobs.length>=2;
 let body='';
 if(market==='build'){
 body+=shopItem('🏰','Castle level '+Math.min(5,p.level+1),p.level>=5?'Maximum level':LEVELS[p.level]||'',p.castleCost,'castle',p.level>=5||queue||p.jobs.some(j=>j.key==='castle')||!afford(p,p.castleCost));
 for(const [k,b] of Object.entries(BUILDINGS)){const n=p.buildings[k]||0,c=p.costs[k];body+=shopItem(b.icon,b.name+' · Lv '+n,(p.level<b.level?'Requires castle level '+b.level:b.desc),c,'build',p.level<b.level||n>=5||queue||p.jobs.some(j=>j.key===k)||!afford(p,c),'data-key="'+k+'"');}
 body+=shopItem('🪓','Improved tools','Upgrade all resource producers · '+(p.tools||0)+'/3',{gold:200+200*(p.tools||0)},'tools',(p.tools||0)>=3||p.gold<200+200*(p.tools||0));
 }else if(market==='attack'){
 body+='<p class="muted">Target: <strong class="targetname">'+esc(target?.name||'Choose a kingdom on the map')+'</strong></p>';
 if(state.now<state.prepEnd)body+='<div class="notice">Preparation: '+countdown(state.prepEnd-state.now)+'</div>';
 if(target?.shieldUntil>state.now)body+='<div class="notice">Target is protected.</div>';
 for(const [k,b] of Object.entries(ATTACKS)){const ready=p.level>=b.level&&p.buildings[b.building];const cooling=target&&(state.now-p.lastAttack<(state.now>=state.frenzyAt?4500:6500)||state.now-(p.targets[target.id]||0)<24000||target.shieldUntil>state.now||state.attacks.filter(a=>a.to===target.id).length>=2);body+=shopItem(b.icon,b.name,ready?'Damage up to '+b.damage:'Requires castle Lv '+b.level+' and '+BUILDINGS[b.building].name,b,'attack',!ready||!target||cooling||state.now<state.prepEnd||!afford(p,b),'data-key="'+k+'"');}
 }else{
 body+=shopItem('🛠️','Repair castle','Restore 35 health',{gold:160},'repair',p.hp>=99||p.gold<160);
 body+=shopItem('🛡️','Protection shield','Protect your kingdom for 20 seconds',{gold:300},'shield',p.shieldUntil>state.now||p.gold<300);
 body+=shopItem('⚡','Instant construction','Complete the next building',{gems:1},'instant',!p.jobs.length||p.gems<1);
 }
 return '<section class="panel"><h3>Marketplace</h3><div class="tabs">'+['build','attack','defend'].map(k=>btn('market',k[0].toUpperCase()+k.slice(1),'small secondary '+(market===k?'active':''),'data-key="'+k+'"')).join('')+'</div><div class="shoplist">'+body+'</div></section>';
}
function knowledge(){const p=state.me,q=p.question;return '<section class="panel"><h3>🧠 Knowledge Centre</h3><div class="reward">🪙 +'+(state.now>=state.frenzyAt?200:100)+' gold per correct answer</div><span class="muted">'+esc(q.topic)+'</span><div class="question">'+esc(q.prompt)+'</div><div class="options">'+q.options.map((a,i)=>btn('answer',esc(a),'','data-index="'+i+'" data-id="'+q.id+'"',state.status!=='running')).join('')+'</div><div class="feedback" aria-live="polite">'+esc(p.feedback||'Answer whenever you want. The game never pauses.')+'</div><div class="statusline">🔥 Streak '+p.streak+' · '+p.correct+'/'+p.answered+' correct</div><div class="statusline">3 streak: +150 · 5: +250 & gem · 10: +500 & 3 gems</div></section>';}
function kingdom(){const p=state.me;return '<div class="scene"><h2 class="kingdomtitle">'+esc(p.name)+'</h2><div class="kingdomsubtitle">'+LEVELS[p.level-1]+' · Level '+p.level+(p.shieldUntil>state.now?' · 🛡 Protected':'')+'</div><div class="castlebig">'+castleArt(p.level,p.colour)+hp(p)+'<div class="kingdomsubtitle">'+Math.round(p.hp)+' / 100 health</div></div><div class="sitegrid">'+Object.entries(BUILDINGS).map(([k,b])=>'<div class="site '+(!p.buildings[k]?'empty':'')+'"><span class="emoji">'+b.icon+'</span>'+esc(b.name)+'<br><strong>'+(p.buildings[k]?'Lv '+p.buildings[k]:'Empty plot')+'</strong></div>').join('')+'</div></div>';}
function jobs(){const p=state.me;return p.jobs.length?'<div class="panel"><h3>Construction</h3>'+p.jobs.map(j=>'<div class="job">⚒ '+esc(j.key==='castle'?'Castle upgrade':BUILDINGS[j.key].name)+' · '+countdown(j.finish-state.now)+'</div>').join('')+'</div>':'';}
function playerGame(){const p=state.me,inc=state.attacks.filter(a=>a.to===p.id);return '<div class="shell '+(state.theme==='winter'?'winter':'')+'">'+hud()+(state.status==='paused'?'<div class="notice">The teacher has paused the game.</div>':state.status==='running'&&state.now>=state.frenzyAt?'<div class="notice">🔥 FINAL FRENZY · Double answer gold and resource production; faster construction!</div>':'')+(inc.length?'<div class="incomingbanner">⚠ Incoming attack! '+inc.length+' siege attack'+(inc.length>1?'s':'')+' approaching your kingdom.</div>':'')+'<div class="gamegrid"><aside class="side shop">'+shop()+jobs()+'</aside><section class="middle panel"><div class="tabs">'+btn('tab','🏰 My Kingdom','secondary '+(tab==='kingdom'?'active':''),'data-key="kingdom"')+btn('tab','🌍 World Map','secondary '+(tab==='world'?'active':''),'data-key="world"')+'</div>'+(tab==='kingdom'?kingdom():world())+'<div style="margin-top:12px"><h3>Battle activity</h3>'+events()+'</div></section><aside class="side knowledge">'+knowledge()+'<section class="panel"><h3>Kingdom leaderboard</h3>'+leaderboard(8)+'</section></aside></div></div>';}
function lobby(){return '<div class="shell"><div class="lobbygrid"><section class="panel"><h2>'+ (state.host?'Your classroom room':'Waiting for the teacher')+'</h2><p>Share the code with pupils.</p><div class="lobbycode">'+esc(session.code)+'</div><div class="actions">'+btn('copyjoin','Copy join link','secondary')+(state.host?btn('spectator','Copy spectator link','secondary'):'')+'</div><p>'+esc(state.course)+' · '+state.duration+' minutes · '+esc(state.theme==='winter'?'Christmas Kingdoms':'Medieval Kingdoms')+'</p><p class="muted">'+esc(state.topics.join(' · '))+'</p>'+(state.host?btn('start','Start battle','gold','',state.players.length===0):'<div class="notice">Your kingdom is ready. Wait for the teacher to start.</div>')+'</section><section class="panel"><h2>Kingdoms ready · '+state.players.length+'/32</h2><div class="playerchips">'+state.players.map(p=>'<span class="chip">🏰 '+esc(p.name)+'</span>').join('')+'</div></section></div></div>';}
function teacher(){const totals={};for(const p of state.players)for(const [t,s] of Object.entries(p.topicStats||{})){const v=totals[t]||{answered:0,correct:0};v.answered+=s.answered;v.correct+=s.correct;totals[t]=v;}
 return '<div class="shell '+(state.theme==='winter'?'winter':'')+'">'+hud()+(state.host?'<div class="actions" style="margin-bottom:12px">'+btn(state.status==='paused'?'resume':'pause',state.status==='paused'?'Resume':'Pause','secondary')+btn('extend','+5 minutes','secondary')+btn('end','End battle','danger')+btn('spectator','Copy spectator link','secondary')+'</div>':'')+'<div class="teachergrid"><section class="panel"><h2>Kingdom Arena</h2>'+world(false)+'</section><aside class="side"><section class="panel"><h3>Leaderboard</h3>'+leaderboard()+'</section><section class="panel"><h3>Battle activity</h3>'+events()+'</section></aside></div>'+(state.host?'<div class="teachergrid" style="margin-top:12px"><section class="panel"><h3>Learning progress</h3><div class="tablewrap"><table><thead><tr><th>Player</th><th>Correct</th><th>Answered</th><th>Accuracy</th><th>Best streak</th><th>Score</th></tr></thead><tbody>'+state.players.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+p.correct+'</td><td>'+p.answered+'</td><td>'+(p.answered?Math.round(p.correct/p.answered*100)+'%':'—')+'</td><td>'+p.bestStreak+'</td><td>'+num(p.score)+'</td></tr>').join('')+'</tbody></table></div></section><section class="panel"><h3>Topic accuracy</h3>'+Object.entries(totals).sort((a,b)=>a[1].correct/a[1].answered-b[1].correct/b[1].answered).map(([t,s])=>'<div class="leader"><b>'+esc(t)+'</b><span class="pts">'+s.correct+'/'+s.answered+' · '+Math.round(s.correct/s.answered*100)+'%</span></div>').join('')+'</section></div>':'')+'</div>';}
function awards(){const p=state.players, top=k=>[...p].sort((a,b)=>b[k]-a[k])[0];const awards=[['👑','Kingdom Champion',top('score'),'score'],['🧠','Knowledge Master',top('correct'),'correct'],['🏰','Master Builder',top('buildCount'),'buildCount'],['🐉','Dragon Lord',top('damage'),'damage'],['🛡️','Iron Fortress',top('defended'),'defended'],['🔥','Unstoppable',top('bestStreak'),'bestStreak']];
 return '<div class="shell"><section class="hero"><div><h1>Battle complete!</h1><p>'+esc(p[0]?.name||'No champion')+' takes the crown with '+num(p[0]?.score)+' kingdom points.</p></div>'+castleArt(5,'#d4a94e')+'</section><section class="panel" style="margin-top:15px"><h2>Kingdom awards</h2><div class="awards">'+awards.map(([e,n,w,k])=>'<div class="award"><span class="emoji">'+e+'</span><strong>'+n+'</strong><div>'+esc(w&&w[k]>0?w.name:'—')+'</div><span class="muted">'+num(w?.[k])+'</span></div>').join('')+'</div></section><section class="panel" style="margin-top:15px"><h2>Final leaderboard</h2>'+leaderboard()+(state.host?'<p>'+btn('csv','Export learning results CSV','secondary')+'</p>':'')+'</section></div>';
}
function confetti(){const el=document.createElement('div');el.className='confetti';for(let i=0;i<65;i++){const a=document.createElement('i');a.style.left=Math.random()*100+'%';a.style.background=['#d9a94f','#315c46','#c66d57','#537fb5'][i%4];a.style.animationDelay=Math.random()*.8+'s';a.style.setProperty('--drift',(Math.random()*200-100)+'px');el.append(a);}document.body.append(el);setTimeout(()=>el.remove(),4000);}
function render(){if(!state)return;header();let screen=state.status==='ended'?'ended':state.status==='lobby'?'lobby':state.me?'player':'teacher';
 // Preserve keyboard focus and scroll position through live snapshots.
 const active=document.activeElement,focus=active?.dataset?.action?{action:active.dataset.action,key:active.dataset.key,id:active.dataset.id,index:active.dataset.index}:null;
 const shopScroll=$('.shoplist')?.scrollTop||0,eventScroll=$('.events')?.scrollTop||0;
 app.innerHTML=screen==='ended'?awards():screen==='lobby'?lobby():screen==='player'?playerGame():teacher();currentScreen=screen;
 if($('.shoplist'))$('.shoplist').scrollTop=shopScroll;if($('.events'))$('.events').scrollTop=eventScroll;
 if(focus){const match=[...app.querySelectorAll('button[data-action]')].find(b=>b.dataset.action===focus.action&&b.dataset.key===focus.key&&b.dataset.id===focus.id&&b.dataset.index===focus.index);if(match&&!match.disabled)match.focus({preventScroll:true});}
 if(screen==='ended'&&!endedShown){endedShown=true;confetti();}
}
function exportCSV(){const rows=[['Player','Score','Correct','Answered','Accuracy','Best streak',...state.topics.map(t=>t+' correct/answered')],...state.players.map(p=>[p.name,p.score,p.correct,p.answered,p.answered?Math.round(p.correct/p.answered*100)+'%':'',p.bestStreak,...state.topics.map(t=>{const s=p.topicStats?.[t];return s?s.correct+'/'+s.answered:'';})])];const csv=rows.map(r=>r.map(x=>{let s=String(x);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='tower-wars-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function copy(s){try{await navigator.clipboard.writeText(s);toast('Link copied.');}catch{window.prompt('Copy this link',s);}}
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,k=b.dataset.key;
 if(a==='rejoin'){try{const s=JSON.parse(localStorage.getItem('tower-wars-session')||'null');if(!s)throw Error('No saved room.');const r=await api('/api/room/'+s.code,{type:'state',token:s.token});session=s;endedShown=false;accept(r.state);}catch(e){toast(e.message,true);}return;}
 if(['create','join','demo'].includes(a)){await launch(a);return;}
 if(a==='leave'){if(state?.status==='running'&&!confirm('Leave this battle? You can rejoin from this browser.'))return;session=null;demo=null;state=null;history.replaceState(null,'',location.pathname);home();return;}
 if(a==='copyjoin'){copy(location.origin+'/?join='+session.code);return;}
 if(a==='spectator'){copy(location.origin+'/#watch='+session.code+':'+state.spectatorToken);return;}
 if(a==='csv'){exportCSV();return;}
 if(a==='tab'){tab=k;render();return;}
 if(a==='market'){market=k;if(k==='attack')tab='world';render();return;}
 if(a==='target'){if(b.dataset.id!==state.me?.id){selected=b.dataset.id;market='attack';tab='world';render();}return;}
 if(a==='end'&&!confirm('End the battle now?'))return;
 const action={type:a};if(k)action.key=k;if(a==='answer'){action.id=b.dataset.id;action.index=Number(b.dataset.index);}if(a==='attack')action.target=selected;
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
   if(p.question){
    const q=p.question,correct=q.options.indexOf(q.answer);
    const wrong=[0,1,2,3].filter(i=>i!==correct);
    const ix=Math.random()<.45?correct:wrong[Math.floor(Math.random()*wrong.length)];
    attempt({type:'answer',id:q.id,index:ix});
   }
   const grace=Math.min(120000,Math.max(75000,demo.duration*60000*.25));
   const attackReady=n>=demo.start+grace&&(!lastDemoAttack||n-lastDemoAttack>=60000)&&me.hp>=65&&me.shieldUntil<=n&&!demo.attacks.some(a=>a.to===me.id);
   if(p.hp<55){attempt({type:'repair'});}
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
setInterval(async()=>{if(!session||pending||polling||state?.status==='ended')return;if(session.demo){demoStep();return;}polling=true;const s=session;try{const r=await api('/api/room/'+s.code,{type:'state',token:s.token});if(session===s&&!pending)accept(r.state);}catch(e){if(session===s)toast('Connection interrupted. Reconnecting…',true);}finally{polling=false;}},2200);
setInterval(()=>{const t=$('#timer');if(t&&state)t.textContent='⏱ '+timer();},300);
async function init(){home();const watch=location.hash.match(/^#watch=([A-Z2-9]{6}):([a-f0-9-]+)$/i);let saved=null;try{saved=JSON.parse(localStorage.getItem('tower-wars-session')||'null');}catch{};if(watch)saved={code:watch[1].toUpperCase(),token:watch[2],spectator:true};if(saved){try{const r=await api('/api/room/'+saved.code,{type:'state',token:saved.token});session=saved;accept(r.state);}catch{if(!watch)toast('Previous room unavailable. Join a new battle.');}}}
init();
