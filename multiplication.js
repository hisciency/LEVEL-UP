const multiplyBank=(()=>{
 const menus={
  basics:['곱셈 기초 다지기',{
   tables:['구구단 복습','2단부터 9단까지'],
   smallPlain:['올림 없음','두 자리 × 한 자리'],
   smallCarry:['올림 있음','두 자리 × 한 자리'],
   smallMix:['종합 연습','두 자리 × 한 자리']
  }],
  master:['곱셈 마스터',{
   plain:['올림 없음','세 자리 × 한 자리'],
   ones:['일의 자리에서 올림','세 자리 × 한 자리'],
   tens:['십의 자리에서 올림','세 자리 × 한 자리'],
   chain:['연속 올림','세 자리 × 한 자리'],
   four:['네 자리 곱','세 자리 × 한 자리'],
   round:['몇십 × 몇십','두 수 모두 일의 자리가 0'],
   byTen:['몇십몇 × 몇십','두 번째 수의 일의 자리가 0'],
   oneTwo:['한 자리 × 두 자리','두 자리 수를 나누어 곱하기'],
   twoTwo:['두 자리 × 두 자리','부분곱 두 줄과 덧셈'],
   allMul:['곱셈 혼합 연습','기초와 마스터를 함께']
  }],
  mulFocus:['곱셈 자릿수 집중 연습',{
   carrySpot:['올림 위치 찾기','올림을 쓸 칸에 표시해요'],
   rowSpot:['두 번째 부분곱','시작할 칸에 표시해요'],
   valueSpot:['십의 자리의 값','숫자가 나타내는 값을 써요'],
   errorSpot:['잘못된 위치 찾기','잘못 놓인 칸에 표시해요']
  }]
 }
 const types={},pages={},pool={}
 for(const [page,[,list]] of Object.entries(menus))for(const [key,[title,note]] of Object.entries(list)){
  types[key]=page==='master'&&Object.keys(list).indexOf(key)<5?note+' · '+title:title
  pages[key]=page
  pool[key]=[]
 }
 // 각 열에서 이전 열의 올림을 더한 뒤 다음 열로 이동한다.
 function carries(a,b){
  const result=[]
  let carry=0
  for(let col=0;a;col++,a=Math.floor(a/10)){
   carry=Math.floor((a%10*b+carry)/10)
   if(carry)result.push(col+1)
  }
  return result
 }
 for(let a=2;a<=9;a++)pool.tables.push([a,1])
 for(let b=2;b<=9;b++)for(let a=2;a<=999;a++){
  const c=carries(a,b)
  const key=a<10?'tables':a<100?(c.length?'smallCarry':'smallPlain'):
    a*b>=1000?'four':c.length===2?'chain':!c.length?'plain':c[0]===1?'ones':'tens'
  pool[key].push([a,b])
  if(key==='ones'||key==='tens')pool.carrySpot.push([a,b])
 }
 for(let a=2;a<100;a++)for(let b=10;b<100;b++){
  const key=a<10?'oneTwo':b%10===0?(a%10===0?'round':'byTen'):'twoTwo'
  pool[key].push([a,b])
  if(key==='twoTwo'){
   pool.rowSpot.push([a,b])
   pool.valueSpot.push([a,b])
   pool.errorSpot.push([a,b])
  }
 }
 const shuffle=list=>{
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 const id=(a,b)=>Math.min(a,b)*1000+Math.max(a,b)
 function draw(type,used){
  const options=pool[type].filter(([a,b])=>!used.has(id(a,b)))
  const [a,b]=options[Math.floor(Math.random()*options.length)]
  used.add(id(a,b))
  const partial=b>=10&&b%10!==0
  const rows=partial?[b%10,Math.floor(b/10)]:[b<10?b:b/10]
  // 올림은 윗수의 다음 숫자 위에 쓴다. 마지막 곱의 맨 앞 숫자는 결과 줄에 쓴다.
  const carryRows=rows.map(digit=>carries(a,digit).filter(col=>col<String(a).length))
  const p={a,b,type,product:a*b,partial,carryRows}
  if(type==='carrySpot')p.target=carryRows[0][0]
  if(type==='rowSpot')p.target=1
  if(type==='valueSpot')p.target=b-b%10
  if(type==='errorSpot'){
   // 두 줄 중 하나의 시작 칸만 한 자리 어긋난다.
   p.badRow=Math.floor(Math.random()*2)
   p.target=p.badRow?0:1
  }
  return p
 }
 function create(mode){
  const used=new Set()
  let plan=Array(pages[mode]==='mulFocus'?5:10).fill(mode)
  if(mode==='smallMix')plan=shuffle(plan.map((_,i)=>i%2?'smallCarry':'smallPlain'))
  if(mode==='allMul')plan=shuffle([...Object.keys(menus.master[1]).slice(0,9),shuffle(['tables','smallPlain','smallCarry'])[0]])
  return plan.map(type=>draw(type,used))
 }
 function review(items){
  const used=new Set(items.map(p=>id(p.a,p.b)))
  return items.filter(p=>p.firstCorrect===false).map(p=>({...draw(p.type,used),review:true}))
 }
 return {menus,types,pages,create,review,carries}
})()
