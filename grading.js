const grading={
 answer(p,q,r){
  if(![q,r].every(v=>/^\d+$/.test(v.trim())))return null
  return Number(q)===p.q&&Number(r)===p.r
 },
 attempt(p,correct,answer){
  if(p.solved||correct===null)return
  if(!p.attempts.length)p.firstCorrect=correct
  p.attempts.push({answer,correct,time:Date.now()})
  p.retries=p.attempts.length-1
  p.solved=correct
 },
 summary(items){
  const count=items.length,first=items.filter(p=>p.firstCorrect).length
  return {count,first,percent:count?Math.round(100*first/count):null,
   weak:[...new Set(items.filter(p=>p.firstCorrect===false).map(p=>p.type))]}
 }
}

Object.assign(grading,{
 verify(p,q,r,product){
  if(![q,r,product].every(v=>/^\d+$/.test(v.trim())))return null
  if(+r>=p.d)return '나머지는 '+p.d+'보다 작아야 해요.'
  if(+product!==p.d*Number(q))return '나누는 수와 몫을 곱해 보세요.'
  if(+product+Number(r)!==p.n)return '곱에 나머지를 더하면 '+p.n+'인가요?'
  return true
 }
})
