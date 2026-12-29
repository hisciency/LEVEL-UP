const combinedBank=(()=>{
 const templates={
  wordM:[
   ['자루',(a,b)=>`한 상자에 연필이 ${a}자루씩 들어 있어요. ${b}상자에는 연필이 모두 몇 자루 있을까요?`],
   ['권',(a,b)=>`책장 한 칸에 책을 ${a}권씩 꽂았어요. ${b}칸에 꽂은 책은 모두 몇 권일까요?`],
   ['마리',(a,b)=>`연못이 ${b}개 있어요. 연못마다 오리가 ${a}마리씩 있다면 모두 몇 마리일까요?`]
  ],
  wordD:[
   ['개',(n,d)=>`쿠키 ${n}개를 친구 ${d}명에게 똑같이 나누어 줘요. 한 명이 받는 쿠키는 몇 개일까요?`],
   ['장',(n,d)=>`색종이 ${n}장을 ${d}명이 똑같이 나누어 가져요. 한 명이 몇 장씩 가질까요?`]
  ],
  wordR:[
   ['봉지',(n,d)=>`사탕 ${n}개를 한 봉지에 ${d}개씩 담아요. 몇 봉지를 가득 채우고 사탕은 몇 개 남을까요?`],
   ['상자',(n,d)=>`귤 ${n}개를 한 상자에 ${d}개씩 담아요. 몇 상자를 가득 채우고 귤은 몇 개 남을까요?`]
  ]
 }
 function story(type){
  const [unit,make]=pick(templates[type])
  const b=2+Math.floor(Math.random()*8)
  const a=2+Math.floor(Math.random()*(type==='wordM'?18:9))
  const r=type==='wordR'?1+Math.floor(Math.random()*(b-1)):0,n=a*b+r
  const mul=type==='wordM'
  return {type,story:make(mul?a:n,b),unit,...(mul?{a,b,product:n}:{n,d:b,q:a,r})}
 }
 function make(specs,existing=[],past=[]){
  const used=new Set(existing.map(exerciseId)),seen=new Set(past.slice(0,200).map(r=>r.id))
  return specs.map(({type,stage,variant})=>{
   let selected
   for(let i=0;i<16;i++){
    const candidates=templates[type]?[story(type)]:type==='divSpot'?divisionBank.create('write').map(p=>({...p,divSpot:true})):
     (Object.hasOwn(multiplyBank.types,type)?multiplyBank:divisionBank).create(type)
    for(const p of candidates){
     if(used.has(exerciseId(p))||variant!=null&&p.variant!==variant)continue
     selected=p
     if(!seen.has(exerciseId(p)))break
    }
    if(selected&&!seen.has(exerciseId(selected)))break
   }
   if(!selected)throw Error('출제 후보 부족 '+type)
   used.add(exerciseId(selected))
   return {...selected,stage}
  })
 }
 function create(mode){
  const past=readHistory()
  if(mode==='today')return make(typeof configuredPlan==='function'?configuredPlan(mastery(past),parentSettings()):dailyPlan(mastery(past)),[],past)
  const lists={
   mixM:multiplyBank.create('allMul').map(p=>p.type),mixD:Object.keys(divisionBank.types).slice(0,-1),
   both:[...shuffled(topics.곱셈).slice(0,5),...shuffled(topics.나눗셈).slice(0,5)],
   positions:topics.자릿수,checking:Array(10).fill('verify'),
   words:Array.from({length:10},(_,i)=>i%2?'wordM':i%4?'wordD':'wordR')
  }
  return make(shuffled(lists[mode]).map((type,i)=>({type,variant:mode==='checking'?i%4:undefined})),[],past)
 }
 function review(items){
  return make(items.filter(p=>p.firstCorrect===false).map(p=>({type:p.divSpot?'divSpot':p.type,variant:p.variant})),items,readHistory()).map(p=>({...p,review:true}))
 }
 return {create,review,make}
})()
