import test from 'node:test';
import assert from 'node:assert/strict';
import {worldLayout,attackArc,mapScenery} from '../public/world-map.js';
const players=n=>Array.from({length:n},(_,i)=>({id:'p'+String(i).padStart(2,'0'),score:i,level:1}));
test('stable non-overlapping kingdom locations for 1–32 players',()=>{
 for(let n=1;n<=32;n++){
  const input=players(n),map=worldLayout(input),reordered=worldLayout(input.reverse());
  assert.deepEqual(map.positions.map(p=>[p.id,p.x,p.y]),reordered.positions.map(p=>[p.id,p.x,p.y]));
  assert.equal(map.positions.length,n);
  for(const p of map.positions){assert.ok(p.x>7&&p.x<94&&p.y>8&&p.y<92);assert.ok(Math.abs(p.x-50)>9);}
  const size=n<=2?148:n<=4?126:110;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const a=map.positions[i],b=map.positions[j],dx=Math.abs(a.x-b.x)*map.width/100,dy=Math.abs(a.y-b.y)*map.height/100;
   assert.ok(dx>=size||dy>=100,'Map markers overlap for '+n+' players');
  }
 }
});
test('attack curves start and end at the correct castles',()=>{
 const a={x:26,y:50},b={x:74,y:50};
 assert.equal(attackArc(a,b,0).x,26);assert.equal(attackArc(a,b,0).y,45);
 assert.equal(attackArc(a,b,1).x,74);assert.equal(attackArc(a,b,1).y,45);
 assert.ok(attackArc(a,b,.5).y<45);
});
test('scenery contains a shared river and roads without tile cards',()=>{
 const s=mapScenery(worldLayout(players(32)));assert.ok(s.includes('river-ripple'));assert.ok(s.includes('map-landscape'));assert.ok(!s.includes('territory'));
});
