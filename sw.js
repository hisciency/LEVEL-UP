const prefix='levelup-shell-'+self.registration.scope+'-'
const version='1.0.0'
const cacheName=prefix+version
const files=[
 'index.html','wide.html','style.css','wide.css','manifest.webmanifest','install.js',
 'assets.js','generator.js','grading.js','records.js','math.js','ink.js','lessons.js',
 'multiplication.js','multiply-ui.js','adaptive.js','combined.js','daily-ui.js',
 'backup.js','journal.js','journal-ui.js','policy.js','parents.js','textbook.js','hanja.js','app.js',
 'assets/logo.svg','assets/wave.svg','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png',
 'hamsters/hamster-reading.png','hamsters/hamster-pencil.png','hamsters/hamster-happy.png',
 'hamsters/hamster-thinking.png','hamsters/hamster-teacher.png','hamsters/hamster-cheering.png'
]
const scope=self.registration.scope
const urls=new Set(files.map(f=>new URL(f,scope).href))
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  // 버전이 표시된 주소로 받아 기존 캐시와 구분하고, 원래 경로로 저장한다.
  const pending=[...urls]
  await Promise.all(Array.from({length:4},async()=>{
   while(pending.length){
   const key=pending.pop()
   const fresh=new URL(key)
   fresh.searchParams.set('build',version)
   const res=await fetch(fresh,{cache:'reload'})
   if(!res.ok)throw Error('Update failed: '+key)
   if(key.endsWith('/wide.css')&&!(await res.clone().text()).includes('.practice .paper footer'))throw Error('Old layout')
   if(key.endsWith('/app.js')&&!(await res.clone().text()).includes('v'+version+'</a>'))throw Error('Old app')
   if(key.endsWith('/index.html')&&!(await res.clone().text()).includes('wide.css'))throw Error('Old entry')
   if(key.endsWith('/records.js')&&!(await res.clone().text()).includes('protectPending()'))throw Error('Old records module')
   if(key.endsWith('/install.js')&&!(await res.clone().text()).includes(version))throw Error('Old install module')
   await cache.put(key,res)
   }
  }))
  await self.skipWaiting()
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='levelup-version')event.ports[0]?.postMessage(version)
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 const key=url.href===scope?scope+'index.html':url.href
 if(!urls.has(key))return
 event.respondWith(caches.open(cacheName).then(async cache=>
  (await cache.match(key))||fetch(event.request)))
})
