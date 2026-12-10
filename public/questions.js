import {importedBanks,edexcelTopics} from './imported-questions.js';
import {originalQuestions} from './original-questions.js';
export const COURSES=['OCR Computer Science','Eduqas GCSE Business','Edexcel GCSE Business','WJEC AS Business','KS3 Computing (R13)'];
const [cs,edu,ed,as,ks]=COURSES;
const fresh={
 [cs]:originalQuestions.cs,
 [edu]:originalQuestions.business.map(([topic,code,...row])=>[topic,...row]),
 [ed]:originalQuestions.business.map(([topic,code,...row])=>[edexcelTopics[code],...row]),
 [as]:originalQuestions.as,
 [ks]:originalQuestions.r13
};
const norm=s=>String(s).normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
export const BANKS={};const freshIndices={};export const BANK_COUNTS={};
for(const course of COURSES){
 const bank=[],seen=new Set(),newSet=new Set();
 // Keep original rows at the front, and remove duplicate prompt text per course.
 for(const [rows,isNew] of [[fresh[course],true],[importedBanks[course],false]])for(const row of rows){
  const key=norm(row[1]);if(seen.has(key))continue;
  if(row.length!==6||row.some(x=>typeof x!=='string'||!x.trim())||new Set(row.slice(2)).size!==4)throw Error('Invalid bank row: '+row[1]);
  seen.add(key);if(isNew)newSet.add(bank.length);bank.push(row);
 }
 BANKS[course]=bank;freshIndices[course]=newSet;
 BANK_COUNTS[course]={total:bank.length,new:newSet.size};
}
BANKS.Business=BANKS[edu];
export function bankFor(course){return BANKS[course]||BANKS.Business;}
export function topicsFor(course){return [...new Set(bankFor(course).map(q=>q[0]))];}
export function isFreshQuestion(course,index){return (freshIndices[course]||freshIndices[edu]).has(index);}
const filtered=new Map();
export function questionPool(course,topics){
 const key=JSON.stringify([course,[...topics].sort()]);
 if(filtered.has(key))return filtered.get(key);
 const topicSet=new Set(topics);
 const rows=bankFor(course).map((q,i)=>({q,i})).filter(x=>topicSet.has(x.q[0]));
 if(filtered.size>=100)filtered.clear();filtered.set(key,rows);return rows;
}
