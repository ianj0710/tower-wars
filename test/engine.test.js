import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom,join,command,tick,view} from '../public/engine.js';
const t=1000000;
function game(duration=10){
 const r=createRoom({course:'OCR Computer Science',topics:['Programming'],duration},t);
 const a=join(r,'Alpha',t),b=join(r,'Bravo',t);command(r,r.host,{type:'start'},t);return {r,a,b};
}
test('question rewards, filtering, expiry, streaks and private answers',()=>{
 const {r,a}=game();assert.equal(a.question.topic,'Programming');assert.equal(view(r,a.token,t).me.question.answer,undefined);
 assert.equal(view(r,a.token,t).me.token,undefined);const q=a.question,g=a.gold;
 command(r,a.token,{type:'answer',id:q.id,index:q.options.indexOf(q.answer)},t+2000);assert.ok(a.gold>=g+100);
 assert.throws(()=>command(r,a.token,{type:'answer',id:q.id,index:0},t+4000),/expired/);
 const next=a.question;command(r,a.token,{type:'answer',id:next.id,index:(next.options.indexOf(next.answer)+1)%4},t+5000);assert.equal(a.streak,0);
});
test('build, attack, preparation, cooldown and protection',()=>{
 const {r,a,b}=game();a.gold=10000;a.wood=10000;a.stone=10000;
 command(r,a.token,{type:'build',key:'barracks'},t+1000);tick(r,t+9000);assert.equal(a.buildings.barracks,1);
 assert.throws(()=>command(r,a.token,{type:'attack',key:'archer',target:b.id},t+10000),/Preparation/);
 command(r,a.token,{type:'attack',key:'archer',target:b.id},t+61000);tick(r,t+67000);assert.ok(b.hp<100);
 assert.throws(()=>command(r,a.token,{type:'attack',key:'archer',target:b.id},t+68000),/cooling/);
 b.gold=1000;command(r,b.token,{type:'shield'},t+90000);command(r,a.token,{type:'attack',key:'archer',target:b.id},t+122000);tick(r,t+128000);assert.equal(b.defended,1);assert.equal(b.shieldUntil,0);
});
test('teacher timing and access control',()=>{
 const {r,a}=game();assert.throws(()=>command(r,a.token,{type:'end'},t+1000));assert.throws(()=>view(r,'invalid',t));
 command(r,r.host,{type:'pause'},t+2000);const end=r.end;command(r,r.host,{type:'resume'},t+22000);assert.equal(r.end,end+20000);
 command(r,r.host,{type:'extend'},t+23000);assert.equal(r.end,end+320000);tick(r,r.end+1);assert.equal(r.status,'ended');
});
test('whole class capacity and 30 minute game',()=>{
 const r=createRoom({duration:30},t);for(let i=0;i<32;i++)join(r,'Player '+i,t);assert.throws(()=>join(r,'Overflow',t),/full/);assert.equal(r.duration,30);
});
test('final frenzy doubles the basic gold reward',()=>{
 const {r,a}=game(5);const at=r.end-10000;tick(r,at);const g=a.gold,q=a.question;
 command(r,a.token,{type:'answer',id:q.id,index:q.options.indexOf(q.answer)},at);assert.equal(a.gold,g+200);
});
test('insufficient funds and invalid construction keys',()=>{
 const {r,a}=game();a.gold=0;assert.throws(()=>command(r,a.token,{type:'castle'},t+1),/Not enough/);assert.ok(a.gold>=0);
 assert.throws(()=>command(r,a.token,{type:'build',key:'__proto__'},t+2));
});
