const dailySettings={warm:5,focus:10,recall:3,stories:2}
const stages={warm:'준비 운동',focus:'집중 연습',recall:'다시 풀어 보기',stories:'생각하는 수학'}
const courses={today:'오늘의 학습',mixM:'곱셈 종합',mixD:'나눗셈 종합',both:'곱셈·나눗셈 혼합',positions:'자릿수 집중 연습',checking:'검산 연습',words:'생활 속 문장제'}
const labels={...multiplyBank.types,...divisionBank.types,divSpot:'몫의 시작 자리',wordM:'문장제 · 곱셈',wordD:'문장제 · 나누기',wordR:'문장제 · 나머지'}
const topics={
 곱셈:['tables','smallPlain','smallCarry','plain','ones','tens','chain','four','round','byTen','oneTwo','twoTwo'],
 나눗셈:['meaning','split','exchange','rem2','single','exact3','rem3','short','middle','end','verify'],
 자릿수:['carrySpot','rowSpot','valueSpot','errorSpot','divSpot'],
 문장제:['wordM','wordD','wordR']
}
const skillKeys=Object.values(topics).flat()
const exerciseId=p=>p.a!=null?'m'+Math.min(p.a,p.b)+':'+Math.max(p.a,p.b):'d'+p.n+':'+p.d
function localDay(ms){
 const date=new Date(ms)
 return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function readHistory(){
 const rows=[]
 const sessions=typeof records==='undefined'?legacyRows():records.cache.values()
 for(const s of sessions){
   try{
    if(s.reviewOf||s?.version!==1||!Array.isArray(s.items))continue
    for(const p of s.items){
     if(p.review||p.stage==='recall'||typeof p?.firstCorrect!=='boolean')continue
     let skill=p.type
     if(['write','place'].includes(s.mode)||p.divSpot)skill='divSpot'
     else if(p.type==='exact2')skill=p.q<10?'single':Math.floor(p.n/10)%p.d?'exchange':'split'
     else if(p.type==='rem2'&&p.q<10)skill='single'
     const time=p.attempts?.[0]?.time??s.finished??s.started
     if(!skillKeys.includes(skill)||!Number.isFinite(time))continue
     const hint=p.hintUsed??!!p.helpUsed
     const direct=p.positionShown??!!p.levels?.includes(1)
     rows.push({skill,time,correct:p.firstCorrect,retries:p.retries||0,hint,direct,id:exerciseId(p)})
    }
   }catch{ /* 손상된 세션 하나가 다른 기록을 가리지 않도록 한다. */ }
  }

 return rows.sort((a,b)=>b.time-a.time)
}
function mastery(rows){
 return Object.fromEntries(skillKeys.map(skill=>{
  const all=rows.filter(r=>r.skill===skill).sort((a,b)=>b.time-a.time),recent=all.slice(0,20),n=recent.length
  const days=new Set(recent.map(r=>localDay(r.time))).size
  const first=recent.filter(r=>r.correct).length
  const independent=recent.filter(r=>r.correct&&!r.direct&&!r.hint).length
  const hints=recent.filter(r=>r.hint).length,direct=recent.filter(r=>r.direct).length
  const retries=recent.reduce((sum,r)=>sum+r.retries,0)
  const rate=n?first/n:0,last=recent[0]?.time||0
  let state=n?'연습 중':'학습 전'
  if(n>=5){
   if(n===20&&rate>=.95&&days>=3&&independent>=19)state='마스터'
   else if(rate<.7||hints/n>=.4)state='집중 연습'
   else if(n>=10&&rate>=.85)state='거의 완성'
  }
  const age=Math.min(1,(Date.now()-last)/86400000/14)
  const need=n<5?1.5:1+5*(1-rate)+4*hints/n+direct/n+Math.min(2,retries/n)+age
  return [skill,{count:all.length,n,days,first,rate,retries,hints,direct,independent,last,state,need}]
 }))
}
const pick=list=>list[Math.floor(Math.random()*list.length)]
function shuffled(list){
 const copy=[...list]
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}
function weighted(keys,stats){
 let roll=Math.random()*keys.reduce((s,k)=>s+stats[k].need,0)
 return keys.find(k=>(roll-=stats[k].need)<0)||keys[0]
}
function dailyPlan(stats,settings=dailySettings){
 const plan=[]
 const weak=skillKeys.filter(k=>stats[k].state==='집중 연습').sort((a,b)=>stats[b].need-stats[a].need)
 const strong=skillKeys.filter(k=>['마스터','거의 완성'].includes(stats[k].state))
 const first=!skillKeys.some(k=>stats[k].count)
 const warm=['tables','split','smallPlain','single','smallCarry']
 const diagnostic=['plain','exchange','ones','rem2','tens','exact3','twoTwo','short','round','rem3']
 const used=new Map()
 function add(stage,type){
  plan.push({type,stage})
  used.set(type,(used.get(type)||0)+1)
 }
 for(let i=0;i<settings.warm;i++)add('warm',warm[i%warm.length])
 for(let i=0;i<settings.focus;i++){
  if(first){add('focus',diagnostic[i%diagnostic.length]);continue}
  const available=skillKeys.filter(k=>!topics.문장제.includes(k)&&(used.get(k)||0)<3)
  const preferred=i%5===4?strong:i%2===0?weak:[]
  const set=preferred.filter(k=>available.includes(k))
  const balanced=available.filter(k=>(i%2?topics.나눗셈:topics.곱셈).includes(k))
  add('focus',weighted(set.length?set:balanced.length?balanced:available.length?available:topics.곱셈,stats))
 }
 for(let i=0;i<settings.recall;i++)add('recall',weak.length?weak[i%weak.length]:['end','chain','middle'][i%3])
 for(let i=0;i<settings.stories;i++)add('stories',i%2?pick(['wordD','wordR']):'wordM')
 return plan
}

function legacyRows(){
 const rows=[]
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(key?.startsWith('levelup.session.'))try{rows.push(JSON.parse(localStorage.getItem(key)))}catch{}
 }
 return rows
}
