const app=document.querySelector('#app'),guide=document.querySelector('#guide')
let level=1,step=0,resizeInk
function fit(){
 const root=document.documentElement,css=getComputedStyle(root)
 const inset=edge=>parseFloat(css.getPropertyValue('--safe-'+edge))||0
 const width=innerWidth-2*Math.max(inset('left'),inset('right'))
 const height=innerHeight-2*Math.max(inset('top'),inset('bottom'))
 const scale=Math.min(width/832,height/466,1.9)
 document.documentElement.style.setProperty('--scale',scale)
 app.style.height=Math.min(630,height/scale)+'px'
 resizeInk?.()
 if(app.className==='notebookEntry')previewInk()
}
window.addEventListener('resize',fit)
fit()
const back=dest=>`<button class="back" data-go="${dest}" aria-label="뒤로">${art('back')}</button>`
function home(){
 return `<section class="hero">
 ${art('logo','LEVEL UP!')}<h1>매일 한 단계 더 성장하는 나의 학습 공간</h1>
 <div class='bubble'>오늘도<br>조금 더<br>레벨업! <em>↑</em></div>${art('read','책을 읽는 햄스터')}
 <aside><button data-go="calendar" aria-label="학습 달력">${art('calendar')}</button><button data-parent="open" aria-label="부모님 모드">${art('settings')}</button><small>부모님 모드</small><a class="release-link" href="./update.html" aria-label="앱 업데이트 확인">v0.9.4</a></aside>
 ${pendingSessions().length?'<button class="resume-link" data-go="pending">이어하기 ›</button>':''}
 </section>
 <div class="subjects">
 <button data-go="units">${art('math')}<strong>수학</strong>교과서 학습과 연산 연습<footer>학습 시작 <span>${art("next")}</span></footer></button>
 <button data-go="hanja"><b class="hseal">漢</b><strong>한자</strong>공부한 글자 확인하기<footer>가볍게 시작 <span>${art("next")}</span></footer></button>
 </div>
 <nav>${['오늘의 학습','오답노트','학습 기록','나의 성장'].map((v,i)=>`<button data-go="${['today','notes','calendar','growth'][i]}">${art(['today','mistakes','record','growth'][i])}${v}<small>${['학습 시작','복습하기','달력 보기','성장 보기'][i]}</small></button>`).join('')}</nav>`
}
function units(){
 return `<header>${back('home')}<h1>수학 · 학습하기</h1>${art('read')}</header>
 <section class="catalog"><nav>${['학습하기','나의 진도','오답노트','종합 평가'].map((s,i)=>i===2?`<button class="side-notes" data-go="notes">${art('mistakes')}오답노트</button>`:`<div>${art(['home','record','mistakes','cup'][i])}<div>${s}${i?'<small>준비 중</small>':''}</div></div>`).join('')}</nav>
 <article>${math.units.map(([name,desc,to],i)=>`<button ${to?'data-go="'+to+'"':'disabled'}><b>0${i+1}</b>${name}<span>${desc}</span><small>${to?'시작'+art('next'):'준비 중'}</small></button>`).join('')}</article></section>`
}
const isMul=()=>session.topic==='multiplication'||current()?.a!=null
const integrated=()=>session.topic==='combined'
const nameOf=k=>labels[k]||courses[k]||k
const bank=()=>integrated()?combinedBank:isMul()?multiplyBank:divisionBank
const stepsForProblem=()=>isMul()?mulHints(current()):hintSteps(current())
function practice(){
 const p=current()
 const mul=isMul()
 const writing=mul?inkFocus(p):session.mode==='write'||p.divSpot
 const special=p.story|| (mul?mulFocus(p):writing||['verify','meaning'].includes(p.type))
 const page=session.reviewOf?'notes':integrated()?(session.mode==='today'?'today':'combined'):mul?multiplyBank.pages[session.mode]:writing?'focus':'types'
 const heading=session.reviewOf?'오답 복습':p.stage?stages[p.stage]:p.story?'생활 속 문장제':mul?(special?multiplyBank.types[p.type]:integrated()?'곱셈 연습':multiplyBank.menus[page][0])
  :writing?'시작 위치 필기':special?divisionBank.types[p.type]:'나눗셈 마스터'
 return `<header>${back(page)}<h1>${heading}</h1>${special?'<span class="badge">'+(p.story?'문장제':'직접 필기')+'</span>':'<button class="badge" data-go="cycle" title="안내 수준 바꾸기">LEVEL '+level+'</button>'}<div class="progress">${progress()}</div></header>
 <section class="workspace ${p.story?"word-task":mul?"multiplying":writing?"writing":p.type}"><article class="paper"><div class="sheet">${p.story?'<div class="story">'+p.story+'</div>':mul?mulSheet(p,level):lessonSheet(p)}<canvas aria-label="세로셈 필기 공간"></canvas></div>
 <footer><button type="button" data-finger aria-label="손가락 필기"></button>${['pen','eraser','undo','clear'].map((t,i)=>`<button data-tool="${t}" title="${['펜','지우개','되돌리기','전체 지우기'][i]}" ${i<2?'aria-pressed="'+(!i)+'"':''}>${art(t)}</button>`).join('')}</footer></article>
 <aside><article>${p.story?"생활 속 문장제":'문제 <b>'+(mul?p.a+' × '+p.b:p.n+' ÷ '+p.d)+'</b>'}</article>
 <form>${p.story?wordFields(p):mul?mulFields(p):lessonFields(p)}
 <button class="green">${art("check")} ${writing?"위치 확인":"정답 확인"}</button><output aria-live="polite"></output></form>
 <button class="help" data-go="guide" ${writing||p.story?"hidden":""}>${special?"도움말":"자릿수 안내"} ${art("next")}</button></aside></section><span class="mascot">${art('pencil')}</span>`
}
function showGuide(){
 const steps=stepsForProblem()
 const special=isMul()?mulFocus(current()):['meaning','verify'].includes(current().type)
 const [title,a,b,c]=steps[step]
 guide.innerHTML=`<header><h2>${special?"도움말":"자릿수 안내"}</h2><button data-go="close" aria-label="닫기">${art("close")}</button></header>
 <nav ${special?'class="concept"':""}>${special?"한 단계씩 생각해 봐요":(isMul()?['올림과 부분곱','세로 안내선','실전 연습']:math.levels).map((name,i)=>`<button data-level="${i+1}" class="${level===i+1?'green':''}">LEVEL ${i+1}<br>${name}</button>`).join('')}</nav>
 <section><article>${isMul()?mulSheet(current(),level):division(special?2:level,current())}</article><div><span class="badge">${step+1}단계</span><h2>${title}</h2><p>${art("check")} ${a}</p><p>${art("check")} ${b}</p><strong>${art("check")} ${c}</strong></div>${art('teach')}</section>
 <footer><button data-go="prev" ${step?'':'disabled'}>${art("next")} 이전</button>${steps.map((_,i)=>i===step?'●':'○').join(' ')}<button class="green" data-go="next">${step===steps.length-1?'완료':'다음 '+art('next')}</button></footer>`
 if(!guide.open)guide.showModal()
}

let session,index=0
const current=()=>session.items[index]
const isPlace=()=>["place","write"].includes(session.mode)
function progress(){
 const n=session.baseCount
 return index<n?`●　${index+1} / ${n}`:`마무리 학습　${index+1-n} / ${session.items.length-n}`
}
function focusMenu(){
 return `<header>${back('units')}<h1>자릿수 집중 연습</h1><span class="badge">5문제</span></header>
 <article class="focus-options"><button data-mode="place">${art('read')}자리 선택하기<small>몫이 시작되는 자리를 눌러요.</small></button>
 <button data-mode="write">${art('pencil')}직접 쓰기<small>몫의 첫 숫자를 펜으로 써요.</small></button></article>`
}
function types(){
 const notes=['묶음과 남은 수','두 자리 수 · 딱 나누어떨어짐','두 자리 수 ÷ 한 자리 수','두 자리 수 ÷ 한 자리 수','두 자리 수 ÷ 한 자리 수','세 자리 수 ÷ 한 자리 수','세 자리 수 ÷ 한 자리 수','세 자리 수 ÷ 한 자리 수','세 자리 몫','두 자리 또는 세 자리 몫','검산식과 틀린 답 고치기','11가지 유형을 한 번씩']
 return `<header>${back('units')}<h1>나눗셈 마스터</h1><span class="badge">기본 10문제 · 종합 11문제</span>${art('read')}</header>
 <article class="choices">${Object.entries(divisionBank.types).map(([key,name],i)=>
 `<button data-mode="${key}"><b>${String(i+1).padStart(2,'0')}</b><span>${name}<small>${notes[i]}</small></span>${art('next')}</button>`).join('')}</article>
 <button class="focus-link" data-go="focus">자릿수 집중 연습 · 5문제 ${art('next')}</button>`
}
function positionQuiz(){
 return `<header>${back(session.reviewOf?'notes':'focus')}<h1>자릿수 집중 연습</h1><div class="progress">${progress()}</div></header>
 <article class="quiz"><section>${division(2,current(),true)}</section>
 <aside><h2>몫의 첫 숫자는 어디에 쓸까요?</h2>
 <p aria-live="polite">숫자 위의 자리를 선택해 보세요.</p>
 <div>${art('pencil')}<button class="green" data-go="advance" hidden>다음 문제</button></div></aside></article>`
}
function persist(){
 session.cursor=index
 session.level=level
 records.save(session)
}
function present(){
 applyGuide()
 const p=current()
 if(!p.story&&!p.divSpot&&!mulFocus(p)&&!isPlace()&&!['meaning','verify'].includes(p.type))p.levels.push(level)
 render(session.mode==="place"?'positionQuiz':'practice')
 if(session.mode==='place'&&p.solved){
  const next=app.querySelector('[data-go=advance]')
  next.hidden=false;next.textContent=nextText()
  app.querySelector('.quiz p').textContent='정답이에요!'
 }
 showSupport(p)
 persist()
}
function start(mode){
 const mul=Object.hasOwn(multiplyBank.types,mode),mix=Object.hasOwn(courses,mode)
 session=mix?records.start(mode,combinedBank.create(mode),'combined'):records.start(mode,(mul?multiplyBank:divisionBank).create(mode),mul?'multiplication':'division')
 if(mode==="today")session.diagnostic=readHistory().length===0
 index=0
 level=mix?2:1
 sessionPolicy(session,level)
 present()
}
function nextText(){
 if(session.reviewOf)return '복습 결과'
 if(index+1<session.items.length)return '다음 문제'
 return session.mode!=='today'&&!current().review&&session.items.some(p=>p.firstCorrect===false)?'마무리 학습':'결과 보기'
}
function advance(){
 if(!current().solved)return
 index++
 if(session.mode==='today'&&current()?.stage==='recall'&&session.items[index-1].stage!=='recall'){
  const missed=session.items.slice(0,index).filter(p=>!p.firstCorrect)
  const slots=session.items.filter(p=>p.stage==='recall')
  if(missed.length){
   const specs=slots.map(p=>{
    // 첫 진단에서는 같은 연산의 복습 칸을 먼저 사용한다.
    const match=missed.findIndex(m=>(m.a!=null)===(p.a!=null))
    const src=match>=0?missed.splice(match,1)[0]:session.dailyPolicy||session.diagnostic?p:missed.shift()||p
    return {stage:'recall',type:src.divSpot?'divSpot':src.type,variant:src.variant}
   })
   const fresh=combinedBank.make(specs,session.items,readHistory())
   session.items.splice(index,slots.length,...fresh.map(records.init))
  }
 }
 if(!session.reviewOf&&index===session.baseCount&&session.mode!=='today'){
  session.items.push(...bank().review(session.items).map(records.init))
 }
 if(index<session.items.length)return present()
 session.finished=Date.now()
 session.overall=grading.summary(session.items)
 session.result=grading.summary(session.items.slice(0,session.baseCount))
 session.reviewResult=grading.summary(session.items.slice(session.baseCount))
 persist()
 if(session.reviewOf){
  journal.selected=session.reviewOf
  journal.from='notes'
  journal.view='firstInk'
  render('notebookEntry')
 }else render('complete')
}
function choosePlace(btn){
 const p=current()
 if(p.solved)return
 const choice=Number(btn.dataset.place),correct=choice===p.start
 grading.attempt(p,correct,choice)
 const why=p.start
  ? `첫 숫자가 ${p.d}보다 작아요. 앞 두 자리를 묶어 십의 자리부터 나눠요.`
  : `첫 숫자가 ${p.d}보다 크거나 같아요. 백의 자리부터 나눠요.`
 app.querySelector('.quiz p').textContent=(correct?'정답이에요! ':'다시 선택해 보세요. ')+why
 app.querySelector('.quiz img').src=pictures[correct?'happy':'thinking']
 app.querySelectorAll('[data-place]').forEach(b=>{
  b.disabled=correct
  b.className=b===btn?(correct?'green':'retry'):''
 })
 if(correct){
  const next=app.querySelector('[data-go=advance]')
  next.hidden=false
  next.textContent=nextText()
 }
 persist()
}
function bindPractice(){
 app.classList.toggle('wide-work',!!app.querySelector('.paper .division,.paper .mul-grid'))
 resizeInk=setupInk(app.querySelector('canvas'),current().draft?.ink||current().finalInk,saveDraft)
 const form=app.querySelector('form'),out=form.querySelector('output')
 const mascot=app.querySelector('.mascot img')
 const p=current()
 restoreForm(p,form)
 form.oninput=()=>{
  saveDraft()
  out.value=''
  mascot.src=pictures.pencil
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(p.solved)return advance()
  const {correct,message,answer}=p.story
   ?markWord(p,form.elements.op.value,form.elements.n0.value,form.elements.n1?.value)
   :(isMul()?checkMultiply:evaluateLesson)(p,form)
  out.value=message
  if(correct===null){
   mascot.src=pictures.pencil
   return
  }
  saveDraft()
  if(!correct&&!p.attempts.length)p.firstInk=p.draft.ink
  if(correct){
   p.finalInk=p.draft.ink
   delete p.draft.ink
  }
  grading.attempt(p,correct,answer)
  mascot.src=pictures[correct?'happy':'thinking']

  if(correct){
   app.querySelector('[data-go=cycle]')?.setAttribute('disabled','')
   form.querySelectorAll('input').forEach(el=>{el.readOnly=true;if(el.type==='radio')el.disabled=true})
   form.querySelector('button').textContent=nextText()
   app.querySelector('.help').disabled=true
  }
  persist()
 }
}
function complete(){
 const {result,reviewResult,items,mode,overall}=session
 const weak=items.slice(0,session.baseCount).filter(p=>p.firstCorrect===false).map(p=>p.divSpot?'몫의 시작 자리':p.type).map(k=>isPlace()?(k==='short'?'십의 자리 시작':'백의 자리 시작'):nameOf(k))
 return `<header>${back('units')}<h1>학습 완료</h1><span class="badge">${isPlace()?'자릿수 집중 연습':nameOf(mode)}</span></header>
 <article class="summary"><div>${art('cheering')}<h2>끝까지 잘했어요!</h2></div>
 <section><h2>전체 ${items.length}문제 · 첫 시도 ${overall.first}개 정답</h2>
 <p>전체 정답률　<b>${overall.percent}%</b></p>
 <p>기본 첫 시도 정답　<b>${result.first} / ${result.count}　${result.percent}%</b></p>
 ${reviewResult.count?`<p>마무리 첫 시도 정답　${reviewResult.first} / ${reviewResult.count}</p>`:''}
 <strong>다시 연습할 유형</strong><p class="weak">${[...new Set(weak)].join(' · ')||'모든 문제를 한 번에 맞혔어요!'}</p><small>입력한 답과 표시 위치만 채점했어요. 필기 과정은 직접 확인해요.</small></section></article>
 <footer><button data-go="units">단원 선택</button><button class="green" data-mode="${mode}">다시 연습하기</button></footer>`
}
function render(page){
 if(page==='files')return openParent('data','calendar')
 if(page==='parentPage'&&!parentUI.open)return openParent()
 if(!['notebookEntry','parentPage','pinEntry'].includes(page)){
  parentUI.open=false;parentUI.draft=null;parentUI.importText=null
 }
 resizeInk=null
 app.className=page
 app.innerHTML=multiplyBank.menus[page]?multiplicationMenu(page):({hanja:hanja.menu,book:book.menu,home,parentPage,pinEntry,notes,pending,notebookEntry,calendar:calendarPage,growth,units,today,combined,skills,criteria,types,focusMenu,practice,positionQuiz,complete})[page]()
 if(page==='practice')bindPractice()
 if(page==='notebookEntry')previewInk()
 if(page==='parentPage')parentReady()
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||btn.disabled)return
 if(btn.dataset.parent)return parentAction(btn.dataset.parent).catch(()=>parentMessage('저장 또는 파일 처리에 실패했습니다. 권한과 저장 공간을 확인하세요.'))
 if(journalClick(btn))return
 if(btn.dataset.group!==undefined){skillGroup=+btn.dataset.group;skillPage=0;return render('skills')}
 if(btn.dataset.page){skillPage+=Number(btn.dataset.page);return render('skills')}
 if(btn.dataset.mode)return start(btn.dataset.mode)
 if(btn.dataset.place!==undefined)return choosePlace(btn)
 if(btn.dataset.level||btn.dataset.go==='cycle'){
  level=btn.dataset.level?Number(btn.dataset.level):level%3+1
  if(session.overrides)session.overrides[current().type]=level
  current().levels.push(level)
  app.querySelector('.division,.mul-grid').classList.remove('l1','l2','l3')
  app.querySelector('.division,.mul-grid').classList.add('l'+level)
  app.querySelector('.badge').textContent='LEVEL '+level
  showSupport(current())
  persist()
  if(guide.open)showGuide()
  return
 }
 switch(btn.dataset.go){
 case 'focus':return render('focusMenu')
 case 'advance':return advance()
 case 'guide':current().helpCount=(current().helpCount??Number(!!current().helpUsed))+1;current().hintUsed=true;current().helpUsed=true;persist();step=0;return showGuide()
 case 'prev':step--;return showGuide()
 case 'next':if(step<stepsForProblem().length-1){step++;return showGuide()}return guide.close()
 case 'close':return guide.close()
 default:if(btn.dataset.go)render(btn.dataset.go)
 }
})
const bootTimer=setTimeout(()=>{if(!app.className){render('home');storageNotice('기록을 불러오는 중이에요. 저장이 안 되면 Safari에서 다시 열어 주세요.')}},4500)
records.open().catch(()=>storageNotice('기록을 열 수 없어요. Safari에서 다시 열어 주세요.')).finally(()=>{clearTimeout(bootTimer);if(!app.className)render('home')})

