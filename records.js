// Keep the original database name, version, stores and record IDs across releases.
const cloneData=value=>JSON.parse(JSON.stringify(value))
const recoveryPrefix='levelup.recovery.session.'
const sessionTime=s=>s.updated||s.finished||s.started||0
// Recover a newer snapshot only when it includes all previously submitted attempts.
function continuesSession(previous,next){
 if(previous.id!==next.id||previous.started!==next.started)return false
 return previous.items.every(old=>{
  if(!old.attempts?.length)return true
  const item=next.items.find(p=>p.id===old.id)
  return item&&old.attempts.every((a,i)=>JSON.stringify(a)===JSON.stringify(item.attempts?.[i]))
 })
}
function storageNotice(message){
 let box=document.querySelector('#storage-notice')
 if(!box){
  box=document.createElement('div')
  box.id='storage-notice'
  box.setAttribute('role','alert')
  document.body.append(box)
 }
 box.textContent=message
}
function normalizeSession(raw){
 const s=cloneData(raw)
 if(s.version!==1||!s.id||!Array.isArray(s.items)||!s.items.length)throw Error('세션 형식 오류')
 s.schema=2
 s.items.forEach((p,i)=>{p.id??=s.id+':'+i})
 if(!s.finished&&s.cursor==null){
  const pos=s.items.findIndex(p=>!p.solved)
  s.cursor=pos<0?s.items.length-1:pos
 }
 return s
}
const records={
 db:null,cache:new Map(),pending:new Set(),settings:{},failed:new Set(),writing:new Map(),
 start(mode,items,topic='division'){
  const started=Date.now()
  return normalizeSession({version:1,id:started+'-'+Math.random().toString(36).slice(2),started,
   subject:'math',topic,mode,baseCount:items.length,items:items.map(records.init)})
 },
 init(p){
  return {...p,review:!!p.review,attempts:[],firstCorrect:null,solved:false,retries:0,
   hintUsed:false,positionShown:false,linesUsed:false,helpUsed:false,helpCount:0,levels:[]}
 },
 transaction(store,action,write=false){
  return new Promise((resolve,reject)=>{
   const tx=this.db.transaction(store,write?'readwrite':'readonly')
   tx.onabort=()=>reject(tx.error||Error('저장 취소'))
   try{
    const request=action(tx.objectStore(store))
    tx.oncomplete=()=>resolve(request?.result)
   }catch(e){tx.abort();reject(e)}
  })
 },
 async open(){
  try{
   this.db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('levelup-learning',2)
    req.onupgradeneeded=()=>{
     for(const name of ['sessions','preferences'])if(!req.result.objectStoreNames.contains(name))req.result.createObjectStore(name,{keyPath:'id'})
    }
    req.onblocked=()=>storageNotice('다른 LEVEL UP! 창을 닫아 저장소 업데이트를 완료해 주세요.')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
   })
   this.db.onversionchange=()=>{this.db.close();storageNotice('저장소가 변경됐어요. 새로고침해 주세요.')}
   for(const s of await this.transaction('sessions',o=>o.getAll()))this.cache.set(s.id,s)
   this.settings=(await this.transaction('preferences',o=>o.get('settings')))?.data||{}
   if(this.settings.daily)Object.assign(dailySettings,this.settings.daily)
  }catch{this.db=null;storageNotice('저장소를 열 수 없어요. 기록을 백업하고 브라우저 저장 권한을 확인해 주세요.')}
  await this.migrate()
  await this.recover()
 },
 async migrate(){
  let keys
  try{keys=Object.keys(localStorage).filter(k=>k.startsWith('levelup.session.'))}
  catch{storageNotice('기존 기록을 읽을 수 없어요. 브라우저의 저장 권한을 확인해 주세요.');return}
  for(const key of keys){
   try{
    const original=localStorage.getItem(key),s=normalizeSession(JSON.parse(original))
    if(!validSession(s)||key!=='levelup.session.'+s.id)throw Error('세션 ID 불일치')
    if(!this.db){if(!this.cache.has(s.id))this.cache.set(s.id,s);continue}
    const old=await this.transaction('sessions',o=>o.get(s.id))
    if(!old)await this.transaction('sessions',o=>o.add(s),true)
    const verified=await this.transaction('sessions',o=>o.get(s.id))
    if(JSON.stringify(verified)!==JSON.stringify(s))throw Error('이전 검증 실패')
    this.cache.set(s.id,verified)
    if(localStorage.getItem(key)===original)localStorage.removeItem(key)
   }catch{storageNotice('이전하지 못한 기록이 있어요. 기존 원본은 남겨 두었습니다. 저장 공간과 파일을 확인해 주세요.')}
  }
 },
 // A recovery copy is used only when a write fails or the app is closing with writes in flight.
 writeRecovery(s){
  try{
   localStorage.setItem(recoveryPrefix+s.id,JSON.stringify(s))
   return true
  }catch{return false}
 },
 clearRecovery(s){
  try{
   const key=recoveryPrefix+s.id,raw=localStorage.getItem(key)
   if(!raw)return
   const old=JSON.parse(raw)
   if(sessionTime(old)<=sessionTime(s)&&continuesSession(old,s))localStorage.removeItem(key)
  }catch{}
 },
 async recover(){
  let keys
  try{keys=Object.keys(localStorage).filter(k=>k.startsWith(recoveryPrefix))}
  catch{return}
  for(const key of keys){
   try{
    const s=normalizeSession(JSON.parse(localStorage.getItem(key)))
    if(!validSession(s)||key!==recoveryPrefix+s.id)throw Error('Invalid recovery')
    const old=this.cache.get(s.id)
    if(old&&sessionTime(old)>=sessionTime(s)&&continuesSession(s,old)){
     if(this.db)this.clearRecovery(old)
     continue
    }
    if(old&&(!continuesSession(old,s)||sessionTime(old)>sessionTime(s)))throw Error('Recovery conflict')
    this.cache.set(s.id,s)
    if(!this.db)continue
    await this.transaction('sessions',o=>o.put(s),true)
    const verified=await this.transaction('sessions',o=>o.get(s.id))
    if(JSON.stringify(verified)!==JSON.stringify(s))throw Error('Recovery verification failed')
    this.clearRecovery(verified)
   }catch{storageNotice('확인하지 못한 복구 기록이 있어요. 원본은 남겨 두었습니다. 데이터 관리에서 백업해 주세요.')}
  }
 },
 protectPending(){
  if(!this.pending.size&&!this.failed.size)return
  for(const id of new Set([...this.writing.keys(),...this.failed])){
   const s=this.cache.get(id)
   if(s)this.writeRecovery(s)
  }
 },
 save(s){
  s.updated=Math.max(Date.now(),(s.updated||0)+1)
  s.items.forEach((p,i)=>{p.id??=s.id+':'+i})
  this.cache.set(s.id,s)
  const snapshot=cloneData(s)
  this.writing.set(s.id,snapshot.updated)
  const job=this.transaction('sessions',o=>o.put(snapshot),true)
   .then(()=>{
    this.clearRecovery(snapshot)
    if(this.writing.get(s.id)===snapshot.updated)this.failed.delete(s.id)
   })
   .catch(e=>{
    if(this.writing.get(s.id)!==snapshot.updated)return
    this.failed.add(s.id)
    const recovered=this.writeRecovery(snapshot)
    storageNotice(recovered?'임시 복구본에 기록을 보관했어요. 데이터 관리에서 백업해 주세요.':e?.name==='QuotaExceededError'?'저장 공간이 부족해요. 종료 전에 학습 기록을 내보내세요.':'저장하지 못했어요. 종료 전에 학습 기록을 내보내세요.')
   }).finally(()=>{
    this.pending.delete(job)
    if(this.writing.get(s.id)===snapshot.updated)this.writing.delete(s.id)
   })
  this.pending.add(job)
  return job
 },
 async flush(){await Promise.all([...this.pending])}
}
