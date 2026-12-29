const journal={day:localDay(Date.now()),range:7,filters:{},from:'notes',selected:null,view:'firstInk'}
const empty=text=>`<p class="no-data">${text}</p>`
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const expression=p=>p.story|| (p.a?p.a+' × '+p.b:p.n+' ÷ '+p.d)
function journalHeader(title,extra='',dest='home'){
 return `<header>${back(dest)}<h1>${title}</h1>${extra}</header>`
}
function notes(){
 const rows=noteRows(),f=journal.filters
 function filter(key,title,options){
  return `<select aria-label="${title}" data-filter="${key}"><option value="">${title} 전체</option>${options.map(x=>`<option ${f[key]===x?'selected':''}>${esc(x)}</option>`).join('')}</select>`
 }
 const list=rows.filter(r=>(!f.day||r.day===f.day)&&(!f.category||categories[r.category]===f.category)&&(!f.title||r.title===f.title)&&(!f.status||r.status===f.status))
 return journalHeader('오답노트',`<span class="badge">${list.length}문제</span>`)+
 `<section class="filters">${filter('day','날짜',[...new Set(rows.map(r=>r.day))])}${filter('category','분류',categories)}${filter('title','유형',[...new Set(rows.map(r=>r.title))])}${filter('status','상태',statuses)}</section>
 <article class="history-list inner-scroll">${list.map(r=>`<button data-detail="${esc(r.p.id)}"><small>${r.day}<br>${categories[r.category]}</small><span>${esc(expression(r.p))}<small>${esc(r.title)}</small></span><strong>${r.status}</strong>${art('next')}</button>`).join('')||empty(rows.length?'조건에 맞는 문제가 없어요.':'첫 시도에 틀린 문제가 여기에 모여요.')}</article>`
}
function notebookEntry(){
 const id=journal.selected
 const note=noteRows().find(r=>r.p.id===id)
 const r=note||journalRows().find(r=>r.p.id===id)
 const {p,s}=r
 const snap=p[journal.view]
 const sheet=!snap?'':p.story?`<div class="story">${esc(p.story)}</div>`:p.a?mulSheet(p,snap.level):lessonSheet(p,s.mode,snap.level)
 return journalHeader('풀이 기록',`<span class="badge">${r.day}</span><small>읽기 전용</small>`,journal.from)+
 `<section class="entry"><article class="view-paper">
 <div class="view-tabs">${[['firstInk','첫 오답 풀이'],['finalInk','최종 정답 풀이']].map(([key,t])=>`<button data-view="${key}" class="${journal.view===key?'green':''}">${t}</button>`).join('')}</div>
 <div class="sheet-preview">${snap?`<div class="sheet" style="width:${snap.w}px;height:${snap.h}px">${sheet}<canvas></canvas></div>`:empty('저장된 풀이 없음')}</div></article>
 <article class="info inner-scroll"><small>${esc(r.title)}</small><h2>${esc(expression(p))}</h2>
 <small>처음 입력한 답</small><p>${esc(answerText(r,true))}</p><small>올바른 답</small><p>${esc(answerText(r))}</p>
 ${note?`<strong>${note.status}</strong><small>두 문제 모두 도움 없이 한 번에 맞혀요.</small>
 <button data-review="same">${note.same?'✓ ':''}동일 문제 다시 풀기</button>
 <button data-review="similar">${note.similar?'✓ ':''}새로운 유사 문제 풀기</button>`:''}</article></section>`
}
function previewInk(){
 const canvas=app.querySelector('.sheet-preview canvas')
 if(!canvas)return
 const p=journalRows().find(r=>r.p.id===journal.selected).p
 const snap=p[journal.view],frame=canvas.closest('.sheet-preview')
 canvas.parentElement.style.transform='scale('+Math.min(frame.clientWidth/snap.w,frame.clientHeight/snap.h)+')'
 setupInk(canvas,snap,null,true)
}
function calendarPage(){
 const rows=journalRows(),day=journal.day
 const [y,m]=day.split('-').map(Number)
 const first=new Date(y,m-1,1),count=new Date(y,m,0).getDate()
 const selected=rows.filter(r=>r.day===day)
 const stats=rowStats(selected)
 const completed=[...records.cache.values()].filter(s=>s.mode==='today'&&!s.reviewOf&&s.finished)
 const done=completed.some(s=>localDay(s.finished)===day)
 const dates=new Set([...rows.map(r=>r.day),...completed.map(s=>localDay(s.finished))])
 const days=Array.from({length:count},(_,i)=>{
  const d=localDay(new Date(y,m-1,i+1))
  return `<button data-day="${d}" class="${dates.has(d)?'studied':''} ${d===day?'green':''}">${i+1}</button>`
 }).join('')
 return journalHeader('학습 기록','<button class="link" data-go="pending">이어하기</button><button class="link" data-go="files">백업과 복원</button>')+
 `<section class="calendar-body"><article class="month"><div><button data-month="-1" aria-label="이전 달">‹</button>${y}년 ${m}월<button data-month="1" aria-label="다음 달">›</button></div>
 <section>${[...'일월화수목금토'].map(d=>'<small>'+d+'</small>').join('')}${'<i></i>'.repeat(first.getDay())}${days}</section>
 <small>● 학습한 날　<button data-day="${localDay(Date.now())}">오늘로 이동</button></small></article>
 <article class="day-panel"><h2>${day}</h2><strong>오늘의 학습 · ${done?'완료':selected.some(r=>r.s.mode==='today'&&!r.s.reviewOf)?'진행 중':'완료 기록 없음'}</strong>
 <p>기본 ${stats.total}문제　첫 정답 ${stats.first}개　${stats.percent==null?'—':stats.percent+'%'}</p>
 <small>재시도 후 정답 ${stats.retried}개　도움말 ${stats.helps}회</small>
 <small>전체 ${selected.length}문제 중 복습 ${selected.length-stats.total}개는 정답률에서 제외해요.</small>
 <section class="inner-scroll">${selected.map(r=>`<button data-detail="${esc(r.p.id)}"><small>수학 · ${r.s.reviewOf?'오답 복습':(r.s.mode==='today'?'오늘의 학습':'자율 학습')+(r.extra?' · 복습':'')} · ${esc(r.title)}</small>
 ${esc(expression(r.p))}　<strong>${r.p.firstCorrect?'첫 정답':r.p.solved?'오답 → 정답':'오답'}</strong></button>`).join('')||empty('이날은 제출한 문제가 없어요.')}</section></article></section>`
}
function trend(rows){
 const map=new Map()
 for(const r of rows)if(!r.extra){
  if(!map.has(r.day))map.set(r.day,{n:0,first:0})
  const v=map.get(r.day);v.n++;if(r.p.firstCorrect)v.first++
 }
 const days=[...map].reverse()
 if(!days.length)return empty('정답률을 표시할 기록이 없어요.')
 const points=days.map(([date,v],i)=>({date,x:days.length===1?200:42+i*332/(days.length-1),y:128-100*v.first/v.n,rate:Math.round(100*v.first/v.n)}))
 return `<svg viewBox="0 0 410 164" role="img" aria-label="학습일별 첫 시도 정답률">${[0,50,100].map(v=>`<text x="2" y="${132-v}">${v}%</text><path d="M39 ${128-v}H392" stroke="#dae7df"/>`).join('')}
 <polyline fill="none" stroke="#358761" stroke-width="3" points="${points.map(p=>p.x+','+p.y).join(' ')}"/>
 ${points.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#358761"><title>${p.date} · ${p.rate}%</title></circle>${i===0||i===points.length-1?`<text text-anchor="middle" x="${p.x}" y="${p.y-9}">${p.rate}%</text><text text-anchor="middle" y="152" x="${p.x}">${p.date.slice(5)}</text>`:''}`).join('')}</svg>`
}
function growth(){
 const rows=journalRows(),stats=mastery(readHistory()),range=journal.range
 const cutoff=new Date();cutoff.setDate(cutoff.getDate()-range+1)
 const recent=rows.filter(r=>!range||r.day>=localDay(cutoff))
 const keys=skillKeys.filter(k=>stats[k].state==='마스터')
 const tags=states=>skillKeys.filter(k=>states.includes(stats[k].state)).map(k=>labels[k]).join(' · ')||'아직 판단할 기록이 없어요.'
 return journalHeader('나의 성장','<button class="link" data-go="skills">유형별 숙달도</button>')+
 `<section class="totals"><span>누적 학습 <b>${new Set(rows.map(r=>r.day)).size}일</b></span><span>누적 기본 문제 <b>${rowStats(rows).total}개</b></span><span>마스터 <b>${keys.length}유형</b></span></section>
 <section class="growth-body"><article><h2>첫 시도 정답률</h2><nav>${[7,30,0].map(n=>`<button data-range="${n}" class="${range===n?'green':''}">${n?'최근 '+n+'일':'전체'}</button>`).join('')}</nav>
 ${trend(recent)}<small>학습한 날의 첫 답만 집계해요. 재시도와 복습은 제외해요.</small></article>
 <article class="inner-scroll"><strong>잘하는 유형</strong><p>${tags(['마스터','거의 완성'])}</p><strong>더 연습하면 좋은 유형</strong><p>${tags(['집중 연습'])}</p>
 <small>숙달도는 최근 20문제의 정답률과 도움 사용, 학습 날짜를 함께 살펴봐요. 필기 과정은 평가하지 않아요.</small></article></section>`
}
function pending(){
 return journalHeader('이어하기')+`<article class="history-list inner-scroll">${pendingSessions().map(s=>`<button data-resume="${esc(s.id)}"><small>${localDay(s.updated||s.started)}</small><span>${s.reviewOf?'오답 복습':esc(nameOf(s.mode))}<small>${esc(expression(s.items[s.cursor]))}</small></span><strong>${s.cursor+1} / ${s.items.length}</strong>${art('next')}</button>`).join('')||empty('이어 풀 문제가 없어요.')}</article>`
}
let skillsReturn='today'
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.dataset.filter){journal.filters[el.dataset.filter]=el.value;render('notes')}

})
function journalClick(btn){
 const d=btn.dataset
 if(d.go==='skills'&&app.className!=='criteria')skillsReturn=app.className
 if(d.detail){
  journal.selected=d.detail;journal.from=app.className
  journal.view=journalRows().find(r=>r.p.id===d.detail).p.firstCorrect?'finalInk':'firstInk'
  render('notebookEntry')
 }else if(d.view){journal.view=d.view;render('notebookEntry')}
 else if(d.review)beginReview(noteRows().find(r=>r.p.id===journal.selected),d.review)
 else if(d.resume)resumeSession(d.resume)
 else if(d.month){
  const [y,m]=journal.day.split('-').map(Number)
  journal.day=localDay(new Date(y,m-1+Number(d.month),1));render('calendar')
 }else if(d.day){journal.day=d.day;render('calendar')}
 else if(d.range!==undefined){journal.range=Number(d.range);render('growth')}

 else return false
 return true
}
