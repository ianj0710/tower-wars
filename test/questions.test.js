import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES,BANK_COUNTS,bankFor,topicsFor,isFreshQuestion,questionPool} from '../public/questions.js';
import {createRoom,join,command} from '../public/engine.js';
test('expanded banks are valid, distinct and mapped to course topics',()=>{
 for(const c of COURSES){
  const bank=bankFor(c);assert.equal(bank.length,BANK_COUNTS[c].total);
  assert.equal(bank.filter((q,i)=>isFreshQuestion(c,i)).length,BANK_COUNTS[c].new);
  assert.equal(new Set(bank.map(q=>q[1].normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase())).size,bank.length);
  for(const q of bank){assert.equal(q.length,6);assert.equal(new Set(q.slice(2)).size,4);assert.ok(q.every(s=>typeof s==='string'&&s.trim()));}
 }
});
test('every topic draws an original question first when available, with no repeats until exhaustion',()=>{
 const t=1000000;
 for(const course of COURSES)for(const topic of topicsFor(course)){
  const pool=questionPool(course,[topic]),r=createRoom({course,duration:45,topics:[topic]},t),p=join(r,'Test',t);
  command(r,r.host,{type:'start'},t);
  if(pool.some(x=>isFreshQuestion(course,x.i)))assert.ok(isFreshQuestion(course,p.seen[0]));
  const seen=new Set();
  for(let i=0;i<pool.length;i++){
   const q=p.question;assert.equal(q.topic,topic);assert.ok(!seen.has(q.prompt));assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));
   seen.add(q.prompt);command(r,p.token,{type:'answer',id:q.id,index:q.options.indexOf(q.answer)},t+2000*(i+1));
  }
 }
});
