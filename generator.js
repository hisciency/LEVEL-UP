const divisionBank=(()=>{
 const types={
  meaning:'나머지의 의미', split:'각 자리 나누기', exchange:'남은 십을 일로 바꾸기',
  rem2:'두 자리 몫 · 나머지 있음', single:'한 자리 몫',
  exact3:'세 자리 몫 · 나머지 없음', rem3:'세 자리 몫 · 나머지 있음',
  short:'세 자리 수 · 두 자리 몫', middle:'몫의 가운데가 0', end:'몫의 끝이 0', verify:'검산 연습', mixed:'전체 유형 종합 연습'
 }
 const keys=Object.keys(types).slice(0,-1)
 const pool=Object.fromEntries(keys.map(k=>[k,[]]))
 for(let d=2;d<=9;d++)for(let n=10;n<=999;n++){
  const q=Math.floor(n/d),r=n%d
  const p={n,d,q,r,start:String(n).length-String(q).length}
  const tens=Math.floor(n/10)
  const base=n>=100?(q<100?'short':r?'rem3':'exact3')
   :q<10?'single':r?'rem2':tens%d?'exchange':'split'
  pool[base].push(p)
  if(n<50&&r&&q>=2)pool.meaning.push(p)
  if(q>=2)pool.verify.push(p)
  if(q>=100&&Math.floor(q/10)%10===0&&q%10!==0)pool.middle.push(p)
  if(q%10===0)pool.end.push(p)
 }
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 function draw(type,used,variant=Math.floor(Math.random()*4)){
  const choices=pool[type].filter(p=>!used.has(p.n*10+p.d)&&(type!=='verify'||Boolean(p.r)===Boolean(variant%2)))
  const p=choices[Math.floor(Math.random()*choices.length)]
  used.add(p.n*10+p.d)
  if(type==='verify'){
   // 2는 곱과 합을 확인하는 문제, 3은 등식은 맞지만 나머지가 너무 큰 문제다.
   const sample=variant===2?{q:p.q+1,r:0}:variant===3?{q:p.q-1,r:p.r+p.d}:null
   return {...p,type,variant,sample}
  }
  return {...p,type}
 }
 function create(mode){
  const used=new Set()
  const plan=['place','write'].includes(mode)
   ? shuffle(['exact3','rem3','short','short',Math.random()<.5?'short':'exact3'])
   : mode==='mixed'?shuffle([...keys]):Array(10).fill(mode)
  const variants=shuffle([0,1,2,3,0,1,2,3,0,3])
  return plan.map((type,i)=>draw(type,used,mode==='verify'?variants[i]:undefined))
 }
 function review(items){
  const used=new Set(items.map(p=>p.n*10+p.d))
  return items.filter(p=>p.firstCorrect===false).map(p=>({...draw(p.type,used,p.variant),review:true}))
 }
 return {types,create,review}
})()
