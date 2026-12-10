// Pure UI helpers: all rates are calculated using the shared engine formula.
import {productionRates} from './engine.js';
export const RESOURCES=[['gold','🪙','Gold'],['wood','🪵','Wood'],['stone','🪨','Stone'],['gems','💎','Gems']];
export const resourceBuilding={mine:'gold',mill:'wood',quarry:'stone'};
export const rateText=n=>Number(n.toFixed(2)).toString();
export function missingResources(p,c){return RESOURCES.map(([key,icon,name])=>({key,icon,name,missing:Math.max(0,Math.ceil((c[key]||0)-(p[key]||0)))})).filter(x=>x.missing>0);}
export function upgradeProduction(r,p,key,now){
 const current=productionRates(r,p,now),b={...p.buildings};
 for(const k of key==='tools'?Object.keys(resourceBuilding):[key])if(resourceBuilding[k])b[k]=Math.min(5,(b[k]||0)+1);
 const next=productionRates(r,{...p,buildings:b},now);
 return RESOURCES.filter(([k])=>k!=='gems'&&next[k]>current[k]+.00001).map(([k,icon,name])=>({key:k,icon,name,before:current[k],after:next[k],delta:next[k]-current[k]}));
}
export function answerReward(p){return Number((p.feedback||'').match(/Correct! \+(\d+) gold/)?.[1]||0);}
export function workerArt(key){
 const base='<ellipse cx="20" cy="36" rx="13" ry="3" fill="#395a35" opacity=".24"/><path d="M16 24l-3 12m10-12 4 12" stroke="#4b4436" stroke-width="4" stroke-linecap="round"/><path d="M14 13h12l3 13H12Z" fill="'+({mill:'#a95839',quarry:'#7184a8',mine:'#b18839'}[key]||'#716f56')+'"/><circle cx="20" cy="8" r="6" fill="#eac19a" stroke="#8d684f" stroke-width=".7"/><path d="M12 8q2-10 8-10t8 10Z" fill="#d4b168" stroke="#8a7149" stroke-width=".8"/>';
 const tools=key==='mill'?'<path d="M26 15l9-8 5-10" stroke="#654e35" stroke-width="3" stroke-linecap="round"/><path d="M34-3l12 1-2 9-8-3Z" fill="#aab8af" stroke="#65776d"/>':'<path d="M25 15 38-2" stroke="#755235" stroke-width="3" stroke-linecap="round"/><path d="M29 0q10-8 18 4" stroke="#718780" stroke-width="4" stroke-linecap="round" fill="none"/>';
 const target=key==='mill'?'<path d="M35 30h15v8H35Z" fill="#9c6d43" stroke="#795435"/><ellipse cx="35" cy="34" rx="4" ry="4" fill="#d8b17d"/>':key==='mine'?'<path d="m37 37-4-7 7-5 7 3 4 9Z" fill="#dcb74e" stroke="#a0802e"/>':'<path d="m33 37 4-11 10-2 7 13Z" fill="#abb8b1" stroke="#758b81"/>';
 return '<svg class="worker-art" viewBox="0 -10 55 51" aria-hidden="true">'+base+'<g class="worker-arm">'+tools+'</g>'+target+'<g class="work-sparks" fill="#e3cc91"><circle cx="42" cy="22" r="1.5"/><circle cx="49" cy="19" r="1.2"/><circle cx="39" cy="15" r="1"/></g></svg>';
}
export function smokeArt(){return '<span class="building-smoke" aria-hidden="true"><i></i><i></i><i></i></span>';}
export function scaffoldArt(){return '<svg class="scaffold-art" viewBox="0 0 100 65" aria-hidden="true"><g stroke="#926837" stroke-width="3" fill="none"><path d="M11 62V7M89 62V7M11 15H89M11 38H89M11 61H89M12 60 88 16M12 16 88 60"/><path d="M7 7H93" stroke="#c5a16b" stroke-width="5"/></g><g fill="#f1cc70" class="work-sparks"><circle cx="50" cy="16" r="3"/><circle cx="42" cy="9" r="2"/><circle cx="59" cy="5" r="2"/></g></svg>';}
export function projectileArt(key){
 const art={
 archer:'<path d="M3 21 40 9m-10-4 10 4-6 8M7 17l-3-6m7 4-3-6" stroke="#80512f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 27 31 19M12 32 39 24" stroke="#aa7942" stroke-width="2"/>',
 knight:'<path d="M8 26 18 13 29 14 33 7 42 12 39 25 28 28 23 36 20 28 12 35Z" fill="#7c5c40" stroke="#4e4438" stroke-width="2"/><path d="M16 16l9-10 8 7-9 11Z" fill="#b4c1c0" stroke="#6d817c"/><path d="M28 8 43 1" stroke="#e1e1cf" stroke-width="3"/>',
 catapult:'<circle cx="23" cy="21" r="12" fill="#8a9185" stroke="#515f55" stroke-width="2"/><path d="m16 10-3 14 14 6 7-14" fill="none" stroke="#a9b2a0" stroke-width="2"/><path d="M0 28 9 24M2 17l7 1" stroke="#ad8c5e" stroke-width="2"/>',
 cannon:'<path d="M1 30 12 21 1 17 19 15 11 7 31 14 38 22 27 33Z" fill="#f19e41"/><path d="M6 27 23 18 33 24 21 29Z" fill="#ffe49c"/><circle cx="34" cy="21" r="9" fill="#3d4947" stroke="#c9a56f" stroke-width="2"/>',
 dragon:'<path class="dragon-wing" d="M23 23 6 3 25 7 34 20 48 5 43 26 31 29Z" fill="#a95248" stroke="#663c39" stroke-width="1.5"/><path d="M2 29q15 9 25-3l8-10 9 4-2 8-12 6Q16 41 2 29Z" fill="#628d55" stroke="#365d41" stroke-width="2"/><circle cx="40" cy="22" r="1.6" fill="#ffe57f"/><path d="m46 25 13 3-12 5Z" fill="#f9aa48"/>'
 };
 return '<svg viewBox="0 0 60 42" class="attack-art '+key+'" aria-hidden="true">'+(art[key]||art.archer)+'</svg>';
}
