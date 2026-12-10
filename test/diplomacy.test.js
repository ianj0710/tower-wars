import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom,join,command,tick,view,castleCost} from '../public/engine.js';
import {questDefinitions} from '../public/diplomacy.js';
const T=1000000;
function game(duration=10){const r=createRoom({duration},T),a=join(r,'Alpha',T),b=join(r,'Bravo',T),c=join(r,'Charlie',T);command(r,r.host,{type:'start'},T);return {r,a,b,c};}
const request=(r,a,b,t=T+1000)=>command(r,a.token,{type:'ally-request',target:b.id},t);
const accept=(r,a,b,t=T+2000)=>command(r,b.token,{type:'ally-accept',target:a.id},t);
const action=(r,p,type,extra={},t=T+3000)=>command(r,p.token,{type,...extra},t);
const quest=(r,p,id,t=T+3000)=>view(r,p.token,t).me.diplomacy.quests.find(q=>q.id===id);
test('mutual consent, private invitations and single alliance',()=>{
 const {r,a,b,c}=game();
 assert.throws(()=>accept(r,a,b),/no longer available/);
 request(r,a,b);assert.equal(view(r,b.token,T+1000).me.diplomacy.incoming.id,a.id);
 assert.equal(view(r,c.token,T+1000).me.diplomacy.incoming,null);
 assert.equal(view(r,c.token,T+1000).players.find(x=>x.id===b.id).incoming,undefined);
 accept(r,a,b);assert.equal(a.diplomacy.ally,b.id);assert.equal(b.diplomacy.ally,a.id);
 assert.throws(()=>request(r,c,b,T+3000),/already allied/);
 assert.equal(quest(r,a,'diplomat').progress,1);
});
test('decline, cancel and expiry allow new requests',()=>{
 const {r,a,b,c}=game();request(r,a,b);action(r,b,'ally-decline');request(r,a,c,T+4000);
 action(r,a,'ally-cancel',{},T+5000);request(r,a,b,T+6000);
 assert.throws(()=>accept(r,a,b,T+67000),/no longer available/);
 request(r,a,c,T+68000);accept(r,a,c,T+69000);assert.equal(a.diplomacy.ally,c.id);
});
test('gift conservation, cap, cooldown and non-allied rejection',()=>{
 const {r,a,b,c}=game();a.gold=10000;b.gold=1000;
 assert.throws(()=>action(r,a,'gift',{key:'gold',amount:25}),/accepted ally/);
 request(r,a,b,T+4000);accept(r,a,b,T+5000);
 tick(r,T+6000);const ag=a.gold,bg=b.gold;
 action(r,a,'gift',{key:'gold',amount:100},T+6000);
 assert.equal(a.gold,ag-100);assert.equal(b.gold,bg+100);
 assert.throws(()=>action(r,a,'gift',{key:'gold',amount:25},T+7000),/15 seconds/);
 assert.throws(()=>action(r,a,'gift',{key:'gold',amount:-10},T+22000),/1–100/);
 assert.throws(()=>action(r,a,'gift',{key:'gems',amount:1},T+22000),/1–100/);
 assert.throws(()=>action(r,a,'gift',{key:'wood',amount:1.5},T+22000),/1–100/);
 for(const t of [T+22000,T+38000,T+54000])action(r,a,'gift',{key:'gold',amount:100},t);
 assert.throws(()=>action(r,a,'gift',{key:'gold',amount:1},T+70000),/limit/);
 assert.equal(a.diplomacy.gifted.gold,400);
 assert.equal(quest(r,a,'helping',T+70000).progress,100);
});
test('allied attacks blocked, mutual truce expires',()=>{
 const {r,a,b}=game();request(r,a,b);accept(r,a,b);a.gold=10000;a.buildings.barracks=1;
 assert.throws(()=>action(r,a,'attack',{key:'archer',target:b.id},T+61000),/Allied/);
 action(r,a,'ally-end',{},T+62000);
 assert.throws(()=>action(r,a,'attack',{key:'archer',target:b.id},T+63000),/truce/);
 action(r,a,'attack',{key:'archer',target:b.id},T+93000);assert.equal(r.attacks.length,1);
});
test('quest rewards are one-time and shared progress is based on post-alliance answers',()=>{
 const {r,a,b}=game(5);a.correct=20;b.correct=20;request(r,a,b);accept(r,a,b);
 assert.equal(quest(r,a,'united').progress,0);
 assert.throws(()=>action(r,a,'quest-claim',{key:'united'}),/not available/);
 action(r,a,'quest-claim',{key:'diplomat'},T+4000);
 assert.throws(()=>action(r,a,'quest-claim',{key:'diplomat'},T+5000),/not available/);
 a.correct+=3;b.correct+=3;tick(r,T+6000);assert.equal(quest(r,a,'united',T+6000).progress,3);
 const g=a.gems;action(r,a,'quest-claim',{key:'united'},T+6000);assert.equal(a.gems,g+1);
 action(r,b,'quest-claim',{key:'diplomat'},T+7000);action(r,b,'quest-claim',{key:'united'},T+7000);assert.equal(b.gems,1);
 action(r,a,'ally-end',{},T+8000);assert.equal(quest(r,a,'united',T+8000).claimed,true);
});
test('late castle levels are harder but early prices remain unchanged',()=>{
 const {r,a}=game();assert.equal(castleCost(r,a).gold,610);a.level=2;assert.equal(castleCost(r,a).gold,840);
 a.level=3;assert.equal(castleCost(r,a).gold,1391);a.level=4;assert.equal(castleCost(r,a).gold,2145);
 assert.ok(questDefinitions(30).find(q=>q.id==='scholar').goal>questDefinitions(5).find(q=>q.id==='scholar').goal);
});
test('pause preserves gift cooldown, request expiry and truces',()=>{
 const {r,a,b}=game();request(r,a,b);accept(r,a,b);action(r,a,'gift',{key:'wood',amount:25},T+3000);
 command(r,r.host,{type:'pause'},T+4000);command(r,r.host,{type:'resume'},T+14000);
 assert.equal(view(r,a.token,T+14000).me.diplomacy.giftReadyAt,T+28000);
 assert.throws(()=>action(r,a,'gift',{key:'wood',amount:25},T+20000),/15 seconds/);
});
