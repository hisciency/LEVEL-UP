// 파일 직접 실행은 기존 동작을 유지한다.
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{
  console.warn('오프라인 준비 실패. 연결 상태를 확인한 뒤 다시 열어 주세요.')
 })
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&app.querySelector('form canvas,canvas')?.snapshot&&app.querySelector('form'))saveDraft()
})
