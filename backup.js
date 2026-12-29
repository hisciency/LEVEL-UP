const backup={
 async digest(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
 },
 async create(){
  await records.flush()
  const {pin,...safeSettings}=records.settings
  const data=cloneData({format:'levelup',version:1,schema:2,exported:Date.now(),
   sessions:[...records.cache.values()],settings:{...safeSettings,daily:dailySettings},
   notebook:noteRows().map(r=>({id:r.p.id,status:r.status})),mastery:mastery(readHistory())})
  return JSON.stringify({data,checksum:await this.digest(data)})
 },
 async download(){
  const text=await this.create()
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download='LEVEL-UP-'+localDay(Date.now())+'.json';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  return JSON.parse(text).data.exported
 },
 async inspect(text){
  const {data,checksum}=JSON.parse(text)
  if(!Number.isFinite(data?.exported)||data?.format!=='levelup'||data.version!==1||data.schema!==2||!Array.isArray(data.sessions)||checksum!==await this.digest(data))throw Error('백업 형식 또는 내용 오류')
  const ids=new Set(),questions=new Set()
  for(const s of data.sessions){
   if(ids.has(s.id)||!validSession(s))throw Error('잘못된 기록 또는 중복 ID')
   ids.add(s.id)
   for(const p of s.items){
    if(questions.has(p.id))throw Error('문제 ID 중복')
    questions.add(p.id)
   }
  }
  const daily=data.settings?.daily
  if(!daily||Object.keys(daily).length!==4||!Object.keys(stages).every(k=>Number.isInteger(daily[k])&&daily[k]>=0&&daily[k]<=50))throw Error('설정 오류')
  const sum=Object.values(daily).reduce((a,b)=>a+b,0)
  if(sum<5||sum>50||data.settings.pin||data.settings.learning&&(!validLearning(data.settings.learning)||sum!==data.settings.learning.total))throw Error('학습 설정 오류')
  return data
 },
 async restore(text){
  const data=await this.inspect(text)
  await records.flush()
  const fresh=data.sessions.filter(s=>!records.cache.has(s.id))
  const existing=new Set([...records.cache.values()].flatMap(s=>s.items.map(p=>p.id)))
  if(fresh.some(s=>s.items.some(p=>existing.has(p.id))))throw Error('문제 ID 충돌')
  const prefs={...data.settings,...records.settings}
  if(prefs.learning)prefs.daily=sections(prefs.learning)
  await new Promise((resolve,reject)=>{
   const tx=records.db.transaction(['sessions','preferences'],'readwrite')
   tx.onabort=()=>reject(tx.error)
   tx.oncomplete=resolve
   try{
    for(const s of fresh)tx.objectStore('sessions').add(s)
    tx.objectStore('preferences').put({id:'settings',data:prefs})
   }catch(e){tx.abort();reject(e)}
  })
  for(const s of fresh)records.cache.set(s.id,s)
  records.settings=prefs
  Object.assign(dailySettings,prefs.daily)
  return {added:fresh.length,skipped:data.sessions.length-fresh.length}
 }
}
function validSession(s){
 const safe=v=>typeof v==='string'&&/^[a-zA-Z0-9._:-]+$/.test(v)
 if(!safe(s.id)||!safe(s.mode)||s.version!==1||s.schema!==2||!Number.isFinite(s.started)||!Array.isArray(s.items)||!s.items.length)return false
 if(!Number.isInteger(s.baseCount)||s.baseCount<1||s.baseCount>s.items.length)return false
 if(s.reviewOf&&(!safe(s.reviewOf)||!['same','similar'].includes(s.reviewKind)))return false
 if(!s.finished&&(!Number.isInteger(s.cursor)||!s.items[s.cursor]))return false
 if(!['division','multiplication','combined'].includes(s.topic))return false
 if(!['place','write','exact2'].includes(s.mode)&&![courses,multiplyBank.types,divisionBank.types].some(t=>Object.hasOwn(t,s.mode)))return false
 // 복원된 문자열은 화면에서도 사용되므로 마크업과 특수 속성 키를 허용하지 않는다.
 const clean=v=>typeof v==='string'?!/[<>"&]/.test(v):v&&typeof v==='object'?Object.entries(v).every(([k,x])=>!['__proto__','constructor','prototype'].includes(k)&&clean(x)):true
 if(!clean(s))return false
 for(const p of s.items){
  if(!safe(p.id)||!safe(p.type)||(!skillKeys.includes(p.type)&&p.type!=='exact2')||!Array.isArray(p.attempts)||!Array.isArray(p.levels))return false
  if(p.levels.some(n=>![1,2,3].includes(n)))return false
  if(p.a&&!p.story&&!Array.isArray(p.carryRows))return false
  if(![null,true,false].includes(p.firstCorrect)||p.attempts.some(a=>typeof a.correct!=='boolean'||!Number.isFinite(a.time)))return false
  if(p.attempts.length&&p.attempts[0].correct!==p.firstCorrect)return false
  if(p.a!=null){
   if(!Number.isInteger(p.a)||!Number.isInteger(p.b)||p.a*p.b!==p.product||p.a<1||p.a>999||p.b<1||p.b>99)return false
  }else if(![p.n,p.d,p.r,p.q].every(Number.isInteger)||p.n<1||p.n>999||p.q<1||p.d<2||p.d>9||p.q*p.d+p.r!==p.n||p.r<0||p.r>=p.d)return false
  for(const snap of [p.firstInk,p.finalInk,p.draft?.ink]){
   if(!snap)continue
   if(![snap.w,snap.h,snap.level].every(Number.isFinite)||!(snap.w>0&&snap.w<=1200&&snap.h>0&&snap.h<=1200)||!Array.isArray(snap.strokes))return false
   if(!snap.strokes.every(t=>['pen','eraser'].includes(t.tool)&&Array.isArray(t.points)&&t.points.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite))))return false
  }
 }
 return true
}
