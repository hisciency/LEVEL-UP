const prefix='levelup-shell-'+self.registration.scope+'-'
const version='0.9.1'
const cacheName=prefix+version
const files=[
 'index.html','style.css','manifest.webmanifest','install.js',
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
 // 새 묶음을 모두 받은 뒤 기존 학습 창이 닫힐 때까지 기다린다.
 event.waitUntil(caches.open(cacheName).then(cache=>
  cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))))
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
