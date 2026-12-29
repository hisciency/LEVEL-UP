// 부모 설정은 새 세션을 만들 때만 읽는다.
const guideCriteria={count:10,pass:9,positionCount:5,positionPass:4,recent:5,errors:2}
const guideTypes=[...topics.곱셈,...topics.나눗셈.filter(k=>!['meaning','verify'].includes(k))]
const parentDefaults=()=>({
 total:20,area:'auto',percent:50,focus:[],stories:true,recall:true,verify:true,positions:true,
 recommended:'divSpot',days:[0,1,2,3,4,5,6],guides:{}
})
const parentSettings=()=>({...parentDefaults(),...(typeof records==='undefined'?{}:records.settings.learning)})
const isTimes=k=>topics.곱셈.includes(k)||['carrySpot','rowSpot','valueSpot','errorSpot','wordM'].includes(k)
const focusable=skillKeys.filter(k=>!topics.문장제.includes(k))
const studyDay=(prefs,date=new Date())=>prefs.days.includes(date.getDay())
function allowed(k,prefs){
 if(prefs.area==='multiply'&&!isTimes(k)||prefs.area==='divide'&&isTimes(k))return false
 if(prefs.area==='ratio'&&((prefs.percent===0&&isTimes(k))||(prefs.percent===100&&!isTimes(k))))return false
 return (prefs.positions||!topics.자릿수.includes(k))&&(prefs.verify||k!=='verify')&&(prefs.stories||!topics.문장제.includes(k))
}
function validLearning(p){
 return !!p&&Number.isInteger(p.total)&&p.total>=5&&p.total<=50&&['auto','ratio','multiply','divide'].includes(p.area)&&
 Number.isInteger(p.percent)&&p.percent>=0&&p.percent<=100&&
 ['stories','recall','verify','positions'].every(k=>typeof p[k]==='boolean')&&
 Array.isArray(p.days)&&p.days.every(v=>Number.isInteger(v)&&v>=0&&v<=6)&&
 Array.isArray(p.focus)&&p.focus.every(k=>focusable.includes(k))&&focusable.includes(p.recommended)&&
 !!p.guides&&typeof p.guides==='object'&&!Array.isArray(p.guides)&&Object.entries(p.guides).every(([k,v])=>guideTypes.includes(k)&&[0,1,2,3].includes(v))
}
function sections(p){
 const warm=Math.round(p.total*.25)
 const stories=p.stories?Math.max(1,Math.round(p.total*.1)):0
 const recall=p.recall?Math.max(1,Math.round(p.total*.15)):0
 return {warm,focus:p.total-warm-recall-stories,recall,stories}
}
function operationCount(p,stats){
 if(p.area==='multiply')return p.total
 if(p.area==='divide')return 0
 let ratio=p.percent/100
 if(p.area==='auto'){
  const score=mul=>Math.max(1,...focusable.filter(k=>allowed(k,p)&&isTimes(k)===mul&&stats[k].n>=5).map(k=>stats[k].need))
  const m=score(true),d=score(false)
  ratio=Math.min(.7,Math.max(.3,m/(m+d)))
 }
 return Math.round(p.total*ratio)
}
function configuredPlan(stats,p){
 const sizes=sections(p),numM=operationCount(p,stats)
 const adaptive=dailyPlan(stats,sizes)
 const plan=[],counts={}
 const eligible=focusable.filter(k=>allowed(k,p))
 const first=!skillKeys.some(k=>stats[k].count)
 // 연산별 누적 목표의 차로 각 칸을 배정해 반올림 오차를 마지막까지 남기지 않는다.
 let previous=0
 for(const [stage,n] of Object.entries(sizes)){
  for(let i=0;i<n;i++){
   const target=Math.ceil((plan.length+1)*numM/p.total)
   const mul=target>previous
   previous=target
   const options=eligible.filter(k=>isTimes(k)===mul)
   const selected=options.filter(k=>p.focus.includes(k))
   const suggested=adaptive[plan.length].type
   const warm=mul?['tables','smallPlain','smallCarry']:['split','single','exchange']
   let type
   if(stage==='stories')type=mul?'wordM':pick(['wordD','wordR'])
   else if(stage==='warm')type=warm[plan.filter(q=>q.stage==='warm'&&isTimes(q.type)===mul).length%warm.length]
   else if(stage==='focus'&&selected.length){
    type=selected[plan.filter(q=>q.stage==='focus'&&isTimes(q.type)===mul).length%selected.length]
   }else if(stage==='focus'&&options.includes(p.recommended)&&!counts[p.recommended]){
    type=p.recommended
   }else{
    const weak=options.filter(k=>stats[k].state==='집중 연습')
    const strong=options.filter(k=>['마스터','거의 완성'].includes(stats[k].state))
    const fresh=options.filter(k=>!counts[k])
    const prefer=stage==='recall'?weak:i%5===4?strong:i%3===1?weak:[]
    if(prefer.length)type=weighted(prefer,stats)
    else if(options.includes(suggested)&&(!first||!counts[suggested]))type=suggested
    else type=weighted(first&&fresh.length?fresh:options,stats)
   }
   counts[type]=(counts[type]||0)+1
   plan.push({stage,type})
  }
 }
 return plan
}
function relatedSkill(k){
 if(!isTimes(k))return 'divSpot'
 if(['twoTwo','oneTwo'].includes(k))return 'rowSpot'
 if(['tables','smallPlain','plain','round','byTen'].includes(k))return 'valueSpot'
 return 'carrySpot'
}
function guideDecision(k,history,prior,defaultLevel=1){
 const c=guideCriteria,base=prior||{level:defaultLevel,since:0}
 const rows=history.filter(r=>r.time>base.since).sort((a,b)=>b.time-a.time)
 const recent=rows.filter(r=>r.skill===k).slice(0,c.count)
 const focus=rows.filter(r=>r.skill===relatedSkill(k)).slice(0,c.positionCount)
 const suggest=base.level>1&&recent.length>=c.recent&&recent.slice(0,c.recent).filter(r=>!r.correct).length>=c.errors
 if(base.level<3&&recent.length===c.count&&recent.filter(r=>r.correct).length>=c.pass&&
    focus.length===c.positionCount&&focus.filter(r=>r.correct).length>=c.positionPass){
  return {level:base.level+1,since:Math.max(recent[0].time,focus[0].time),suggest:false}
 }
 return {...base,suggest}
}
function guideMap(prefs,base=1){
 const rows=readHistory(),previous={},baseline={}
 for(const s of records.cache.values()){
  if(!s.guidance||s.reviewOf)continue
  for(const p of s.items){
   const g=s.guidance[p.type]
   if(!p.levels?.length||!g||g.manual||!guideTypes.includes(p.type))continue
   if(!g.since){
    if(!baseline[p.type]||baseline[p.type].time<s.started)baseline[p.type]={time:s.started,level:g.level}
    continue
   }
   if(!previous[p.type]||g.since>previous[p.type].since)previous[p.type]=g
  }
 }
 return Object.fromEntries(guideTypes.map(k=>{
  if(prefs.guides[k])return [k,{level:prefs.guides[k],manual:true}]
  const g=guideDecision(k,rows,previous[k],baseline[k]?.level??base)
  if(!g.since)g.level=base
  return [k,g]
 }))
}
function sessionPolicy(s,base){
 const prefs=parentSettings()
 s.guidance=guideMap(prefs,base)
 s.overrides={}
 if(s.mode==='today')s.dailyPolicy=prefs
}
function applyGuide(){
 if(!session.guidance||session.reviewOf||current().levels.length||isPlace()||current().divSpot)return
 const k=current().type
 const g=session.guidance[k]
 if(g?.since&&g.since!==g.appliedAt){
  g.since=Date.now()
  g.appliedAt=g.since
 }
 level=session.overrides?.[k]??g?.level??level
}
async function savePreferences(prefs){
 await records.transaction('preferences',o=>o.put({id:'settings',data:prefs}),true)
 records.settings=prefs
 Object.assign(dailySettings,prefs.daily||sections(parentSettings()))
}
function parentReport(days,now=new Date()){
 const from=new Date(now)
 from.setDate(from.getDate()-days+1)
 const include=time=>!days||localDay(time)>=localDay(from)
 const rows=journalRows().filter(r=>include(r.time))
 const activity=readHistory().filter(r=>include(r.time))
 const stats=mastery(activity)
 const errors=skillKeys.filter(k=>stats[k].n>=5&&stats[k].n-stats[k].first>=2)
  .sort((a,b)=>stats[b].n-stats[b].first-(stats[a].n-stats[a].first))
 const recommendations=skillKeys.filter(k=>stats[k].n>=5&&stats[k].state==='집중 연습').sort((a,b)=>stats[b].need-stats[a].need)
 return {rows,stats,errors,recommendations,...rowStats(rows),days:new Set(rows.map(r=>r.day)).size,
  retries:rows.filter(r=>!r.extra).reduce((n,r)=>n+r.p.retries,0),
  lines:rows.filter(({p})=>p.linesUsed??p.levels.includes(2)).length,
  direct:rows.filter(({p})=>p.positionShown??p.levels.includes(1)).length}
}
