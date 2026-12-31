// 기기별 입력 환경 설정은 학습 기록과 분리한다.
const fingerKey='levelup.ink.finger.v1'
let fingerInk=!(/iPad/i.test(navigator.userAgent)||
 (/Mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1))
try{
 const saved=localStorage.getItem(fingerKey)
 if(saved==='on'||saved==='off')fingerInk=saved==='on'
}catch{}

function setupInk(canvas,initial=null,onChange=null,readOnly=false){
 const ctx=canvas.getContext('2d'), history=initial?cloneData(initial.strokes):[]
 let active,mode='pen',prevHeight=initial?.h
 const scaled=!!canvas.parentElement.querySelector('.mul-grid')
 canvas.snapshot=()=>history.length?{w:canvas.clientWidth,h:canvas.clientHeight,level,strokes:cloneData(history)}:null
 function segment(a,b,tool){
 ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over'
 ctx.lineWidth=tool==='eraser'?26:3.6
 ctx.strokeStyle='#307fda'
 ctx.lineCap='round'
 ctx.beginPath()
 ctx.moveTo(...a)
 ctx.lineTo(...b)
 ctx.stroke()
 }
 function redraw(){
 ctx.clearRect(0,0,canvas.width,canvas.height)
 for(const s of history) s.points.forEach((p,i)=>segment(s.points[i-1]||p,p,s.tool))
 }
 function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(prevHeight&&prevHeight!==h){
  // 곱셈은 가변 높이의 6행, 나눗셈은 고정된 윗부분과 가변 풀이 공간이다.
  const top=scaled?6:144,bottom=scaled?8:0
  for(const stroke of history)for(const pt of stroke.points){
   if(pt[1]>top)pt[1]=top+(pt[1]-top)*(h-top-bottom)/(prevHeight-top-bottom)
  }
 }
 prevHeight=h
 canvas.width=w*3
 canvas.height=h*3
 ctx.setTransform(3,0,0,3,0,0)
 redraw()
 }
 function draw(e){
 if(active?.id!==e.pointerId)return
 const r=canvas.getBoundingClientRect(),pts=active.points
 const p=[(e.clientX-r.left)*canvas.clientWidth/r.width,(e.clientY-r.top)*canvas.clientHeight/r.height]
 segment(pts[pts.length-1]||p,p,active.tool)
 pts.push(p)
 }
 if(readOnly){resize();return}
 const finger=canvas.closest('.paper').querySelector('[data-finger]')
 function updateFinger(){
  finger.textContent=fingerInk?'손가락 ON':'손가락 OFF'
  finger.setAttribute('aria-pressed',String(fingerInk))
  finger.title=fingerInk?'손가락 필기 끄기':'손가락 필기 켜기'
 }
 updateFinger()
 finger.onclick=()=>{
  fingerInk=!fingerInk
  if(!fingerInk&&active?.pointerType==='touch'){
   history.pop()
   active=null
   redraw()
   onChange?.()
  }
  updateFinger()
  try{localStorage.setItem(fingerKey,fingerInk?'on':'off')}catch{}
 }
 canvas.onpointerdown=e=>{
 if(e.pointerType==='touch'&&!fingerInk){
  e.preventDefault()
  return
 }
 if(e.button!==0)return
 // 손바닥이 먼저 닿은 상태에서도 펜을 우선한다.
 if(active&&active.pointerType==='touch'&&e.pointerType==='pen'){
  history.pop()
  active=null
  redraw()
 }
 if(active)return
 e.preventDefault()
 canvas.setPointerCapture(e.pointerId)
 active={id:e.pointerId,pointerType:e.pointerType,tool:mode,points:[]}
 history.push(active)
 draw(e)
 }
 canvas.onpointermove=e=>{
  if(active?.id!==e.pointerId)return
  const samples=e.getCoalescedEvents?.()
  if(samples?.length)samples.forEach(draw)
  else draw(e)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
 if(e.pointerId===active?.id){active=null;onChange?.()}
 }
 document.querySelectorAll('[data-tool]').forEach(btn=>btn.onclick=()=>{
 const t=btn.dataset.tool
 if(t==='undo'||t==='clear'){
 history.splice(t==='undo'?-1:0)
 onChange?.()
 redraw()
 }else{
 mode=t
 document.querySelectorAll('[data-tool][aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 }
 })
 resize()
 return resize
}

// 획 목록 대신 지우기와 되돌리기까지 반영된 캔버스의 잉크를 검사한다.
// 첫 숫자 한 개만 쓰는 모드이므로 여러 칸에 걸친 답은 다시 쓰게 한다.
function writtenPlace(canvas,columns,wholeCell=false){
 const rect=canvas.getBoundingClientRect()
 const sx=canvas.width/rect.width,sy=canvas.height/rect.height
 const counts=Array(columns.length).fill(0)
 const boxes=Array.from(columns,col=>{
  const b=col.getBoundingClientRect()
  return [(b.left-rect.left)*sx,(b.right-rect.left)*sx,(b.top-rect.top)*sy,
   wholeCell?(b.bottom-rect.top)*sy:(col.querySelector('b').getBoundingClientRect().top-rect.top)*sy-7*canvas.height/canvas.clientHeight]
 })
 const {width,height}=canvas
 const data=canvas.getContext('2d').getImageData(0,0,width,height).data
 let total=0,minY=height,maxY=0
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(data[(y*width+x)*4+3]<96)continue
  total++
  minY=Math.min(minY,y)
  maxY=Math.max(maxY,y)
  for(let i=0;i<boxes.length;i++){
   const [l,r,t,b]=boxes[i]
   if(x>=l&&x<r&&y>=t&&y<b)counts[i]++
  }
 }
 if(!total||maxY-minY<8*height/canvas.clientHeight)return null
 return counts.findIndex(n=>n>=total*.75)
}
