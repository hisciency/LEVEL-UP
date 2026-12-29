const cloneData=value=>JSON.parse(JSON.stringify(value))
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
 db:null,cache:new Map(),pending:new Set(),settings:{},failed:new Set(),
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
 save(s){
  s.updated=Date.now()
  s.items.forEach((p,i)=>{p.id??=s.id+':'+i})
  this.cache.set(s.id,s)
  const job=this.transaction('sessions',o=>o.put(s),true)
   .then(()=>this.failed.delete(s.id))
   .catch(e=>{
    this.failed.add(s.id)
    storageNotice(e.name==='QuotaExceededError'?'저장 공간이 부족해요. 종료 전에 학습 기록을 내보내세요.':'저장하지 못했어요. 종료 전에 학습 기록을 내보내세요.')
   }).finally(()=>this.pending.delete(job))
  this.pending.add(job)
  return job
 },
 async flush(){await Promise.all([...this.pending])}
}
