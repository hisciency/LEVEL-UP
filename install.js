if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 let refreshPending=false
 const safeRefresh=()=>{
  if(refreshPending&&app.classList.contains('home')&&!document.hidden){
   refreshPending=false
   location.reload()
  }
 }
 sw.addEventListener('controllerchange',()=>{
  const channel=new MessageChannel()
  channel.port1.onmessage=e=>{
   if(e.data!=='1.0.0'){refreshPending=true;safeRefresh()}
   channel.port1.close()
  }
  sw.controller?.postMessage('levelup-version',[channel.port2])
 })
 new MutationObserver(safeRefresh).observe(app,{attributes:true,attributeFilter:['class']})
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden){safeRefresh();reg.update().catch(()=>{})}
  })
 }).catch(()=>console.warn('오프라인 준비 실패'))
}
function protectLearning(){
 if(app.className==='practice'&&app.querySelector('canvas')?.snapshot&&app.querySelector('form'))saveDraft()
 records.protectPending()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)protectLearning()
})
window.addEventListener('pagehide',protectLearning)
