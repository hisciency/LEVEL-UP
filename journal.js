const categories=['곱셈','나눗셈','자릿수 집중 연습','검산','문장제']
const statuses=['복습 필요','복습 중','복습 완료']
function journalRows(){
 const rows=[]
 for(const s of records.cache.values())for(const p of s.items){
  if(typeof p.firstCorrect!=='boolean')continue
  const time=p.attempts?.[0]?.time??s.finished??s.started
  const spot=p.divSpot||['write','place'].includes(s.mode)
  const category=p.story?4:p.type==='verify'?3:spot||mulFocus(p)?2:p.a?0:1
  const title=spot?'몫의 시작 자리':p.type==='exact2'?'두 자리 수 · 나머지 없음':nameOf(p.type)
  rows.push({s,p,time,day:localDay(time),category,title,spot,
   extra:!!(s.reviewOf||p.review||p.stage==='recall')})
 }
 return rows.sort((a,b)=>b.time-a.time)
}
function noteRows(){
 const rows=journalRows()
 const notes=new Map(rows.filter(r=>!r.s.reviewOf&&r.p.firstCorrect===false)
  .map(r=>[r.p.id,{...r,same:false,similar:false,status:statuses[0]}]))
 for(const {p,s} of rows.reverse()){
  const note=notes.get(s.reviewOf)
  if(!note)continue
  if(!p.firstCorrect){
   note.same=note.similar=false
   note.status=statuses[0]
  }else{
   if(!p.positionShown&&!p.hintUsed&&!p.helpUsed)note[s.reviewKind]=true
   note.status=note.same&&note.similar?statuses[2]:statuses[1]
  }
 }
 return [...notes.values()]
}
function rowStats(rows){
 const base=rows.filter(r=>!r.extra)
 const first=base.filter(r=>r.p.firstCorrect).length
 return {total:base.length,first,percent:base.length?Math.round(first*100/base.length):null,
  retried:base.filter(r=>!r.p.firstCorrect&&r.p.solved).length,
  helps:rows.reduce((n,r)=>n+(r.p.helpCount??Number(!!r.p.helpUsed)),0)}
}
function answerText(r,original=false){
 const {p,spot}=r
 const a=original?p.attempts?.[0]?.answer:null
 if(original&&a==null)return '기록 없음'
 if(spot)return ['백의 자리','십의 자리','일의 자리'][original?a:p.start]||'칸 밖'
 if(p.story){
  const op=original?a.op:p.a?'multiply':'divide'
  const main=original?a.main:p.product??p.q
  return (op==='multiply'?'곱셈':'나눗셈')+' · '+main+p.unit+(p.type==='wordR'?' / 남은 '+(original?a.left:p.r)+'개':'')
 }
 if(p.a){
  const v=original?a:p.target??p.product
  if(p.type==='errorSpot')return ['첫째 줄','둘째 줄'][original?a:p.badRow]||'칸 밖'
  if(inkFocus(p))return ['일의 자리','십의 자리','백의 자리','천의 자리'][v]||'칸 밖'
  return String(v)
 }
 const [q,rem,product]=original?a:[p.q,p.r,p.q*p.d]
 return '몫 '+q+' · 나머지 '+rem+(p.type==='verify'?' · 곱 '+product:'')
}
function pendingSessions(){
 return [...records.cache.values()].filter(s=>!s.finished&&s.items[s.cursor]).sort((a,b)=>(b.updated||b.started)-(a.updated||a.started))
}
function beginReview(row,kind){
 const {s,p}=row
 let next=cloneData(p)
 if(kind==='similar'){
  const type=p.type==='exact2'?(p.q<10?'single':Math.floor(p.n/10)%p.d?'exchange':'split'):p.type==='rem2'&&p.q<10?'single':p.type
  const previous=[p,...journalRows().filter(r=>r.s.reviewOf===p.id).map(r=>r.p)]
  try{next=combinedBank.make([{type,variant:p.variant}],previous,readHistory())[0]}
  catch{next=combinedBank.make([{type,variant:p.variant}],[p],readHistory())[0]}
 }
 if(p.divSpot)next.divSpot=true
 for(const k of ['id','firstInk','finalInk','draft','stage','review'])delete next[k]
 session=records.start(s.mode,[next],s.topic)
 session.reviewOf=p.id
 session.reviewKind=kind
 index=0
 level=2
 present()
}
function resumeSession(id){
 const saved=records.cache.get(id)
 if(!saved||saved.finished)return
 session=saved
 index=saved.cursor
 level=saved.level??current().levels?.at(-1)??2
 present()
}
function saveDraft(){
 if(!session||session.finished||!current()||current().solved)return
 const form=app.querySelector('form')
 if(!form)return
 current().draft={ink:app.querySelector('canvas').snapshot(),inputs:[...form.querySelectorAll('input')].map(el=>el.type==='radio'?el.checked:el.value)}
 persist()
}
function restoreForm(p,form){
 const fields=[...form.querySelectorAll('input')]
 fields.forEach((el,i)=>{
  const value=p.draft?.inputs?.[i]
  if(value==null)return
  if(el.type==='radio')el.checked=value
  else el.value=value
 })
 if(p.solved){
  fields.forEach(el=>el.disabled=true)
  form.querySelector('button').textContent=nextText()
  form.querySelector('output').value='정답이에요!'
  app.querySelector('.mascot img').src=pictures.happy
  app.querySelector('.help').disabled=true
  app.querySelector('[data-go=cycle]')?.setAttribute('disabled','')
 }
}
