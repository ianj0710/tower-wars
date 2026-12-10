import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom,join,command,tick,view,productionRates} from '../public/engine.js';
import {upgradeProduction,missingResources,answerReward,workerArt,projectileArt} from '../public/presentation.js';
const t=1000000;
function game(duration=10){const r=createRoom({duration},t),p=join(r,'Alpha',t);command(r,r.host,{type:'start'},t);return {r,p};}
test('displayed production rates match engine at all presets',()=>{
 for(const duration of [5,10,15,20,30,45]){
  const {r,p}=game(duration);
  const snapshot=view(r,p.token,t),rates=productionRates(snapshot,snapshot.me,t),base={gold:p.gold,wood:p.wood,stone:p.stone};
  tick(r,t+1000);
  for(const key of Object.keys(rates))assert.ok(Math.abs(p[key]-base[key]-rates[key])<1e-8);
  const final=productionRates(r,p,r.end-1000);
  for(const key of Object.keys(rates))assert.ok(Math.abs(final[key]-2*rates[key])<1e-8);
 }
});
test('tools forecast matches actual simultaneous upgrades and caps',()=>{
 const {r,p}=game();const changes=upgradeProduction(r,p,'tools',t);
 command(r,p.token,{type:'tools'},t);const actual=productionRates(r,p,t);
 assert.equal(changes.length,3);
 for(const c of changes)assert.ok(Math.abs(c.after-actual[c.key])<1e-8);
 p.buildings={mill:5,mine:5,quarry:5};assert.equal(upgradeProduction(r,p,'tools',t).length,0);
});
test('missing resources and precise streak reward',()=>{
 assert.deepEqual(missingResources({gold:100,wood:20,stone:10,gems:0},{gold:100,wood:45,stone:20,gems:1}).map(x=>[x.key,x.missing]),[['wood',25],['stone',10],['gems',1]]);
 assert.equal(answerReward({feedback:'Correct! +600 gold · gem bonus'}),600);
 assert.equal(answerReward({feedback:'Not quite.'}),0);
});
test('construction progress timestamps pause with the game',()=>{
 const {r,p}=game();p.gold=10000;p.wood=10000;p.stone=10000;
 command(r,p.token,{type:'build',key:'barracks'},t+1000);
 assert.equal(p.jobs[0].started,t+1000);const old=p.jobs[0].finish;
 command(r,r.host,{type:'pause'},t+2000);command(r,r.host,{type:'resume'},t+12000);
 assert.equal(p.jobs[0].started,t+11000);assert.equal(p.jobs[0].finish,old+10000);
});
test('animated artwork available for all producer and attack types',()=>{
 for(const key of ['mill','mine','quarry'])assert.ok(workerArt(key).includes('worker-arm'));
 for(const key of ['archer','knight','catapult','cannon','dragon'])assert.ok(projectileArt(key).includes('attack-art '+key));
});
