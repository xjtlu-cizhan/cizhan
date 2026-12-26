// Reproduce observations on the pinned baseline only. No writes, network or packages.
// node probe-140.mjs /path/to/cizhan   (git checkout containing the release commit)
// Alternatively, node probe-140.mjs --files /path/to/v1.4.0/desktop/frontend
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const rev='04c24c55db7d0c1e8c11b8285c3688e0df01fd66';
const hashes={
 'source120.js':'c268267ef3a5c88a6247ae6489625cb425fa35537957a639d126a306533440a8',
 'sets.js':'4d88bb64cfcebd41c5c969a30e03097b4ec3a92ef80c63cfd929a5695b44ac6d',
 'depth110.js':'a5b0cafcd6a82683c0baf3388cf730c809b74dbebfcf35443dc69fe11ed41970',
 'sprint130.js':'bd31b735797960e998ec9070a255845db3c1d554485afb1be10b283638684c58'};
const files=process.argv[2]==='--files',dir=process.argv[files?3:2]||'.';
function lines(file,a,b){
 const raw=files?readFileSync(join(dir,file),'utf8'):execFileSync('git',['-C',dir,'show',rev+':desktop/frontend/'+file],{encoding:'utf8'});
 const s=raw.replaceAll('\r\n','\n').trimEnd()+'\n';
 assert.equal(createHash('sha256').update(s).digest('hex'),hashes[file],file+' must match v1.4.0');
 return s.split('\n').slice(a-1,b).join('\n')
}
const joinText=(...args)=>args.join(''),noop=()=>{},today=()=>'2026-12-26';
const day=t=>new Date(t).toISOString().slice(0,10),shiftDay=(d,n)=>day(Date.parse(d)+n*86400000);
const state={attempts:[],questions:[],tasks:[]},trD=x=>x;
const base={state,trD,day,shiftDay,today,qD:()=>state.questions,hint:trD};
function extract(deps,body,names){return Function(...Object.keys(deps),'"use strict";\n'+body+'\nreturn {'+names+'}')( ...Object.values(deps) )}
const {reviewPool110,evidence110,metricD}=extract(base,lines('depth110.js',89,116),'reviewPool110,evidence110,metricD');
state.questions=[{id:'Q1'}];
state.attempts=[{questionId:'Q1',at:Date.parse(today()),elapsed:5000,result:'wrong'}];
const first=state.attempts;
const r1={label:metricD(first).split('</b>')[0].split('>')[1],priority:reviewPool110(2).map(r=>r.q.id)};
assert.equal(r1.label,'数据不足');assert.deepEqual(r1.priority,['Q1']);
const perf=elapsed=>evidence110([1,2,3].map(i=>({questionId:i,elapsed,result:'correct'}))).percent;
const r2={at180s:perf(180000),at181s:perf(181000)};
assert.deepEqual(r2,{at180s:100,at181s:90});
state.questions=[];state.attempts=[];
const {propose130}=extract({...base,tokensD:()=>[],topics:()=>[],set:x=>[...new Set(x)],daysRemaining:()=>4,mistakeEntries:()=>[],task100:(title,date,study100)=>({title,date,study100})},lines('sprint130.js',2,36),'propose130');
const exam={name:'Test',id:'E1',minutes:60,mockMinutes:60};
const sample={id:'t1',date:today(),lock130:true,study100:{minutes:45,sprint:'E2'}};
state.tasks=[sample];
const carried={id:'t2',study100:{phase:'chapter',minutes:40,sprint:'E1'}};
const plan=propose130(exam,[carried],true);
const r3={date:plan.staged[0].date,planGap:plan.gap,combinedMinutes:sample.study100.minutes+plan.staged[0].study100.minutes};
assert.equal(r3.date,today());assert.equal(r3.planGap,0);assert.equal(r3.combinedMinutes,85);
// Isolated history renderer. Synthetic DOM, PDF and membership helpers, real sort and sheet code.
const elements={},canvas=()=>({style:{},getContext:()=>({rotate:noop,translate:noop,drawImage:noop}),parentElement:{scrollTo:noop}});
const $=key=>elements[key]??=canvas();
const pdf={numPages:1,getPage:async()=>({getViewport:()=>({width:100,height:100}),getTextContent:async()=>({items:[]}),render:()=>({promise:Promise.resolve()}),cleanup:noop})};
state.questions=['A','B'].map((id,i)=>({id,set52:{id:'paper',name:'Demo'},order60:i,answer:[id],explanation:''}));
const archive={archive:true,submitted:1,id:'old',doc:'pdf',group:'paper',angle:0,page:1,lines:{},anchors:{},answers:{0:['A'],1:['B']},marks:{0:'correct',1:'correct'}};
const deps={...base,$,canvas,pageSeq:0,mode:'',actions:{},acts:{},onClose:null,live50:()=>true,inPaper:q=>({group:q.set52}),listD:()=>[],fetch60:async()=>({}),pdfD:async()=>pdf,structuredClone,tabD:noop,panel:noop,fieldD:noop,pickD:()=>'',row:joinText,boxD:joinText,xn:(k,t,id)=>k==='detail110'?'ID='+id+' ':'',primary:noop,titleD:joinText,tex50:trD,E:trD,now:()=>0,useD:noop};
const {sheet120}=extract(deps,lines('sets.js',17,21)+'\n'+lines('source120.js',107,245),'sheet120');
async function observe(){
 await sheet120('pdf','paper',false,archive);
 return [...$('#responses120').innerHTML.matchAll(/ID=(\w) <textarea[^>]*>(\w)<\/textarea>/g)].map(m=>m[1]+'='+m[2]);
}
const before=await observe();state.questions[0].order60=2;const after=await observe();
assert.deepEqual(before,['A=A','B=B']);assert.deepEqual(after,['B=A','A=B']);
console.log(JSON.stringify({baseline:rev,firstWrong:r1,allCorrect:r2,otherPlanNotIncluded:r3,archivedQuestionAndAnswer:{before,after}},null,2))
