const parentUI={tab:'settings',range:7,open:false,returnTo:'home',importText:null,message:'',draft:null}
const parentTabs={settings:'학습 설정',report:'학습 현황',data:'데이터 관리'}
const guideName=['자동','LEVEL 1','LEVEL 2','LEVEL 3']
const parentButton=(id,text,active=false)=>`<button type="button" data-parent="${id}" class="${active?'green':''}">${text}</button>`
function pinEntry(){
 return journalHeader('부모님 모드','',parentUI.returnTo)+`<article class="pin-card">${art('read')}<h2>부모님 PIN을 입력해 주세요</h2>
 <input id="gate" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" maxlength="4" placeholder="4자리">
 ${parentButton('unlock','확인',true)}<output role="status"></output><small>PIN은 실수로 설정을 바꾸는 일을 줄이는 용도입니다.</small></article>`
}
function openParent(tab='settings',from='home'){
 Object.assign(parentUI,{tab,returnTo:from,message:'',draft:null,importText:null,open:!records.settings.pin})
 render(parentUI.open?'parentPage':'pinEntry')
}
function parentPage(){
 if(!parentUI.open)return pinEntry()
 const {tab}=parentUI
 const content=tab==='settings'?settingsPanel():tab==='report'?reportPanel():dataPanel()
 return journalHeader('부모님 모드',art('read'),parentUI.returnTo)+
 `<section class="parent-shell"><nav>${Object.entries(parentTabs).map(([key,title])=>parentButton(key,title,key===tab)).join('')}</nav>
 <article class="parent-body"><div class="parent-scroll inner-scroll">${content}</div>
 <footer><output role="status">${esc(parentUI.message)}</output>${tab==='settings'?parentButton('save','설정 저장',true):''}</footer></article></section>`
}
function options(choices,value){
 return Object.entries(choices).map(([k,v])=>`<option value="${k}" ${String(value)===k?'selected':''}>${v}</option>`).join('')
}
const toggle=(name,value,title,yes)=>`<label class="toggle"><input type="checkbox" name="${name}" value="${value}" ${yes?'checked':''}>${title}</label>`
function settingsPanel(){
 const p=parentUI.draft||parentSettings(),guidance=guideMap(p)
 const days=['월','화','수','목','금','토','일']
 return `<h2>하루 학습량</h2><p>저장한 설정은 새로 시작하는 학습부터 적용됩니다.</p>
 <div class="parent-row">${[10,15,20,30].map(n=>parentButton('count'+n,n+'문제',n===p.total)).join('')}
 <label>직접 5~50 <input id="quantity" type="number" min="5" max="50" inputmode="numeric" value="${p.total}"></label></div>
 <div id="allocation"></div>
 <h3>오늘의 학습 영역</h3>
 <div class="parent-row"><select id="area" aria-label="학습 영역">${options({auto:'자동 맞춤',ratio:'비중 직접 설정',multiply:'곱셈만',divide:'나눗셈만'},p.area)}</select>
 <label id="mixPercent">곱셈 <input id="percent" type="number" min="0" max="100" inputmode="numeric" value="${p.percent}">% <span></span></label></div>
 <div class="checks">${Object.entries({stories:'문장제',recall:'오답 복습',verify:'검산 연습',positions:'자릿수 집중 연습'}).map(([k,v])=>toggle(k,k,v,p[k])).join('')}</div>
 <p>연산 범위와 제외 항목을 먼저 적용하고 전체 비중을 맞춥니다. 집중 학습에서는 연산별로 선택한 유형을 순환하고, 선택하지 않은 연산은 자동 출제합니다.</p>
 <label>기본 권장 영역<select id="recommended">${options(Object.fromEntries(focusable.map(k=>[k,labels[k]])),p.recommended)}</select></label>
 <details><summary>집중 유형 직접 선택 <span id="focus-count"></span></summary><div class="checks">${focusable.map(k=>toggle('focus',k,labels[k],p.focus.includes(k))).join('')}</div></details>
 <h3>학습 요일</h3><div class="parent-row weekdays">${days.map((v,i)=>toggle('day',(i+1)%7,v,p.days.includes((i+1)%7))).join('')}</div>
 <p>체크하지 않은 요일은 휴식일입니다. 자율 학습이 가능하며 밀린 문제가 쌓이지 않습니다.</p>
 <h3>자릿수 안내</h3>
 <p>자동은 최근 10문제 중 9개와 관련 자릿수 5문제 중 4개를 첫 시도에 맞히면 도움을 한 단계 줄입니다. 안내를 줄인 후에는 새 기록으로 다시 판단합니다.</p>
 <p>LEVEL 1은 위치와 세로선, LEVEL 2는 세로선, LEVEL 3은 표시 없이 연습합니다. 학습 중에도 직접 바꿀 수 있습니다.</p>
 ${[true,false].map(m=>`<details><summary>${m?'곱셈':'나눗셈'} 유형별 안내</summary>${guideTypes.filter(k=>isTimes(k)===m).map(k=>`<label class="guide-select">${labels[k]}<select data-guide="${k}">${options(guideName,p.guides[k]||0)}</select></label>${guidance[k].suggest?'<small>최근 오답이 2개 이상입니다. 도움을 한 단계 늘려 보세요.</small>':''}`).join('')}</details>`).join('')}
 <h3>부모님 PIN</h3><p>${records.settings.pin?'사용 중입니다. 변경하려면 새 번호를 입력하세요.':'기본값은 사용 안 함입니다.'} 기기 내 간단한 잠금이며 사용자 인증 기능은 없습니다.</p>
 <div class="parent-row"><input type="password" id="new-pin" aria-label="새 PIN" placeholder="새 PIN" inputmode="numeric" maxlength="4" autocomplete="new-password"><input type="password" id="repeat-pin" aria-label="PIN 확인" placeholder="한 번 더" inputmode="numeric" maxlength="4" autocomplete="new-password">${records.settings.pin?toggle('removePin','yes','PIN 해제',false):''}</div>
 <p>분수와 영어는 준비 중입니다.</p>`
}
function collectLearning(){
 const selected=name=>Array.from(app.querySelectorAll('input[name='+name+']:checked'),e=>e.value)
 const p={total:+app.querySelector('#quantity').value,area:app.querySelector('#area').value,
  percent:+app.querySelector('#percent').value,days:selected('day').map(Number),
  focus:selected('focus'),recommended:app.querySelector('#recommended').value,guides:{}}
 for(const key of ['stories','verify','positions','recall'])p[key]=!!selected(key).length
 for(const select of app.querySelectorAll('[data-guide]'))if(+select.value)p.guides[select.dataset.guide]=+select.value
 return p
}
function allocation(){
 const p=collectLearning()
 app.querySelector('#mixPercent').hidden=p.area!=='ratio'
 app.querySelector('#mixPercent span').textContent='나눗셈 '+(100-p.percent)+'%'
 for(const cb of app.querySelectorAll('[name=focus]'))cb.disabled=!allowed(cb.value,p)
 app.querySelector('#focus-count').textContent=p.focus.filter(k=>allowed(k,p)).length+'개 적용'
 const num=operationCount(p,mastery(readHistory()))
 app.querySelector('#allocation').textContent=validLearning(p)?
  Object.entries(sections(p)).map(([k,v])=>stages[k]+' '+v).join(' · ')+'\n곱셈 '+num+' / 나눗셈 '+(p.total-num):'5~50 사이의 정수와 0~100% 비중을 입력하세요.'
 for(const b of app.querySelectorAll('[data-parent^=count]'))b.classList.toggle('green',b.dataset.parent==='count'+p.total)
}
function reportPanel(){
 const r=parentReport(parentUI.range)
 const describe=keys=>keys.length?keys.map(k=>labels[k]).join(' · '):'해당 유형이 없습니다.'
 const known=skillKeys.filter(k=>r.stats[k].n>=5)
 const recommended=known.length?describe(r.recommendations):'분석할 기록이 부족합니다.'
 const suggestions=Object.entries(guideMap(parentSettings(),2)).filter(([,g])=>g.suggest).map(([k])=>k)
 return `<div class="parent-row">${[7,30,0].map(n=>parentButton('range'+n,n?'최근 '+n+'일':'전체',n===parentUI.range)).join('')}</div>
 <div class="report-counts"><b>학습 ${r.days}일</b><b>기본 ${r.total}문제</b><b>첫 정답 ${r.percent==null?'—':r.percent+'%'}</b></div>
 <p>재시도 ${r.retries}회 · 도움말 ${r.helps}회 · 세로선 ${r.lines}문제 · 위치 안내 ${r.direct}문제</p>
 <p>기본 문제의 첫 답으로 정답률을 계산합니다. 도움 사용과 풀이 목록은 복습도 포함합니다.</p>
 <h3>집중 연습 추천</h3><p>${recommended}</p>
 <strong>오답이 잦은 유형</strong><p>${known.length?describe(r.errors):'유형별 5문제 이상 필요합니다.'}</p>
 <strong>마스터한 유형</strong><p>${describe(known.filter(k=>r.stats[k].state==='마스터'))}</p>
 ${suggestions.length?'<strong>안내를 한 단계 늘려 보세요</strong><p>전체 기록 중 최근 5문제 기준 · '+describe(suggestions)+'</p>':''}
 <details><summary>유형별 숙달도</summary><p>선택 기간 안에서 최근 20문제까지 살펴봅니다. 정답과 위치 정보로 풀이 과정의 오류 원인을 판단하지 않습니다.</p>
 ${skillKeys.map(k=>`<div class="guide-select">${labels[k]}<small>${r.stats[k].count}문제 · ${r.stats[k].state}</small></div>`).join('')}</details>
 <h3>문제별 풀이</h3>${r.rows.map(row=>`<button class="work-link" data-detail="${esc(row.p.id)}"><small>${row.day} · ${esc(row.title)} · ${row.p.firstCorrect?'첫 정답':'첫 오답'}</small>${esc(expression(row.p))} ›</button>`).join('')||empty('선택한 기간에 제출한 문제가 없습니다.')}`
}
function dataPanel(){
 const last=records.settings.lastExport
 return `<h2>기기 저장 공간</h2><p id="capacity">저장 용량을 확인하고 있습니다.</p>
 <p>저장된 연산 학습 ${records.cache.size}회 · 제출한 문제 ${journalRows().length}개 · 이어 풀기 ${pendingSessions().length}회<br>교과서 기록 ${Object.keys(records.settings.book||{}).length}개 · 한자 기록 ${Object.keys(records.settings.hanja?.stats||{}).length}자</p>
 <p>브라우저 데이터를 삭제하면 기록이 사라질 수 있습니다. 파일에는 필기와 답안이 포함됩니다. 외부 서버로 전송하지 않습니다.</p>
 <h3>백업과 복원</h3>
 <p id="last-export">JSON 버전 1 · ${last?'마지막 생성 '+new Date(last).toLocaleString('ko-KR'):'이 기기에서 만든 백업 기록이 없습니다.'}</p>
 <div class="parent-row">${parentButton('download','전체 백업 내보내기',true)}<label class="file-choice">백업 파일 선택<input type="file" id="restore-file" accept=".json,application/json"></label></div>
 <p>복원 전에 현재 기록을 백업하세요. 같은 세션 ID는 건너뛰며 기존 설정을 우선합니다. PIN은 파일에 포함되지 않습니다.</p>
 <div id="restore-check"></div>
 <h3>초기화</h3><p>설정 초기화는 PIN과 학습 설정만 기본값으로 바꿉니다. 교과서·한자 기록은 유지됩니다. 연산 기록 삭제는 필기, 오답노트, 진행 중인 연산 학습을 포함하며 되돌릴 수 없습니다.</p>
 <div class="parent-row">${parentButton('reset','설정 초기화')}${parentButton('erase','연산 학습 기록 삭제')}</div><div id="confirm-action"></div>`
}
function parentMessage(text){
 parentUI.message=text
 const out=app.querySelector('output')
 if(out)out.textContent=text
}
function showParent(tab,message=''){
 parentUI.tab=tab
 parentUI.message=message
 parentUI.importText=null
 render('parentPage')
}
async function parentReady(){
 if(parentUI.tab==='settings')allocation()
 if(parentUI.tab!=='data')return
 const capacity=app.querySelector('#capacity')
 let text='이 브라우저는 용량 추정치를 제공하지 않습니다.'
 try{
  const {usage,quota}=await navigator.storage.estimate()
  if(Number.isFinite(usage)&&quota)text='현재 사이트 약 '+(usage/1048576).toFixed(1)+' MB 사용 · 할당량 약 '+Math.round(quota/1048576)+' MB'
 }catch{}
 capacity.textContent=text+(!records.db||records.failed.size?' · 저장 오류가 있습니다. 종료 전에 백업하세요.':'')
}
async function saveLearning(){
 const learning=collectLearning()
 if(learning.area!=='ratio'&&(!Number.isInteger(learning.percent)||learning.percent<0||learning.percent>100||!app.querySelector('#percent').value))learning.percent=50
 if(!validLearning(learning)||learning.area==='ratio'&&!app.querySelector('#percent').value)return parentMessage('문제 수와 곱셈 비중을 확인해 주세요.')
 const pin=app.querySelector('#new-pin').value,repeat=app.querySelector('#repeat-pin').value
 const prefs={...records.settings,learning,daily:sections(learning)}
 if(app.querySelector('[name=removePin]')?.checked)delete prefs.pin
 else if(pin||repeat){
  if(!/^\d{4}$/.test(pin)||repeat!==pin)return parentMessage('같은 숫자 4자리를 두 번 입력하세요.')
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(16))).join('-')
  prefs.pin={salt,hash:await backup.digest([salt,pin])}
 }
 await savePreferences(prefs)
 parentUI.draft=null
 showParent('settings','저장했습니다. 다음 신규 학습부터 적용됩니다.')
}
async function parentAction(action){
 if(action==='open')return openParent()
 if(action==='unlock'){
  const {salt,hash}=records.settings.pin
  const value=app.querySelector('#gate').value
  if(!/^\d{4}$/.test(value)||await backup.digest([salt,value])!==hash)return parentMessage('PIN을 다시 확인하세요.')
  parentUI.open=true
  return showParent(parentUI.tab)
 }
 if(!parentUI.open)return
 if(parentUI.tab==='settings'&&app.querySelector('#quantity'))parentUI.draft=collectLearning()
 if(Object.hasOwn(parentTabs,action))return showParent(action)
 if(action.startsWith('range')){parentUI.range=Number(action.slice(5));return showParent('report')}
 if(action.startsWith('count')){app.querySelector('#quantity').value=action.slice(5);return allocation()}
 if(action==='save')return saveLearning()
 if(action==='download'){
  const time=await backup.download()
  await savePreferences({...records.settings,lastExport:time})
  return showParent('data','백업 파일을 만들었습니다. 다운로드를 확인하세요.')
 }
 if(action==='restore'&&parentUI.importText){
  const {added,skipped}=await backup.restore(parentUI.importText)
  parentUI.draft=null
  return showParent('data','복원 '+added+'건 · 중복 제외 '+skipped+'건')
 }
 const box=app.querySelector('#confirm-action')
 if(!box)return
 if(action==='cancel'){box.replaceChildren();return}
 if(action==='erase'||action==='reset'){
  box.innerHTML=action==='erase'?
   `<p>연산 학습 기록과 필기가 영구 삭제됩니다. 먼저 백업한 뒤 ‘기록 삭제’를 입력하세요.</p><input id="erase-text" placeholder="기록 삭제">${parentButton('confirmErase','영구 삭제')}${parentButton('cancel','취소')}`:
   `<p>설정과 PIN만 초기화할까요? 학습 기록은 유지됩니다.</p>${parentButton('confirmReset','설정만 초기화')}${parentButton('cancel','취소')}`
  box.scrollIntoView({block:'nearest'})
 }else if(action==='confirmReset'&&box.querySelector('[data-parent=confirmReset]')){
  const {lastExport,book,hanja}=records.settings
  await savePreferences({lastExport,book,hanja,daily:sections(parentDefaults())})
  parentUI.draft=null
  showParent('data','설정만 초기화했습니다. 학습 기록은 유지됩니다.')
 }else if(action==='confirmErase'&&box.querySelector('#erase-text')?.value==='기록 삭제'){
  await records.flush()
  await records.transaction('sessions',o=>o.clear(),true)
  // Explicit, confirmed deletion also removes recovery copies, but not other app data.
  try{for(const key of Object.keys(localStorage))if(key.startsWith(recoveryPrefix)||key.startsWith('levelup.session.'))localStorage.removeItem(key)}catch{}
  records.cache.clear();records.failed.clear()
  session=null;index=0;resizeInk=null
  journal.selected=null;journal.filters={}
  showParent('data','이 브라우저의 연산 학습 기록을 삭제했습니다. 설정과 교과서·한자 기록은 유지됩니다.')
 }else if(action==='confirmErase')parentMessage('확인 문구를 정확히 입력하세요.')
}
document.addEventListener('input',e=>{
 if(app.className==='parentPage'&&parentUI.tab==='settings'&&app.querySelector('#quantity'))allocation()
})
document.addEventListener('keydown',e=>{
 if(e.target.id==='gate'&&e.key==='Enter')app.querySelector('[data-parent=unlock]').click()
})
document.addEventListener('change',async e=>{
 if(e.target.id!=='restore-file'||!parentUI.open)return
 const file=e.target.files[0],box=app.querySelector('#restore-check')
 parentUI.importText=null;box.replaceChildren()
 if(!file)return
 try{
  const text=await file.text(),data=await backup.inspect(text)
  if(!box.isConnected)return
  const duplicate=data.sessions.filter(s=>records.cache.has(s.id)).length
  parentUI.importText=text
  box.innerHTML=`<p>생성 ${new Date(data.exported).toLocaleString('ko-KR')} · 버전 ${data.version}<br>추가할 세션 ${data.sessions.length-duplicate}개 · 중복 ${duplicate}개</p>${parentButton('restore','검사한 백업 복원',true)}`
  parentMessage('파일 검사 완료 · 복원을 눌러야 기록이 추가됩니다.')
 }catch{parentMessage('유효한 백업이 아닙니다. 기존 기록은 그대로입니다.')}
 e.target.value=''
})
