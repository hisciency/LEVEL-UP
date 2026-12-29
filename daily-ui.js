function today(){
 const stats=mastery(readHistory())
 const hasData=skillKeys.some(k=>stats[k].count)
 const prefs=parentSettings(),rest=!studyDay(prefs)
 const total=Object.values(dailySettings).reduce((a,b)=>a+b,0)
 return `<header>${back('home')}<h1>오늘의 학습</h1><span class="badge">${total}문제</span>${art('read')}</header>
 <article class="daily"><section><h2>${rest?'오늘은 쉬는 날이에요':hasData?'내 기록에 맞춰 연습해요':'오늘의 첫 학습을 시작해요'}</h2>
 <p>${rest?'원하면 자유롭게 풀어요. 내일로 넘어가는 문제는 없어요.':'학습 설정에 맞춰 오늘 풀 문제를 준비했어요.'}</p>
 ${Object.entries(stages).map(([k,title],i)=>`<div><b>0${i+1}</b>${title}<span>${dailySettings[k]}문제</span></div>`).join('')}</section>
 <aside>${art('pencil')}<button class="green" data-mode="today">${rest?"자율 학습":"학습 시작"} ${art('next')}</button>
 <button data-go="skills">유형별 숙달도</button></aside></article>`
}
function combined(){
 const notes=['기초와 마스터 · 10문제','유형별 한 문제씩 · 11문제','두 연산을 골고루 · 10문제','올림, 부분곱, 몫의 위치 · 5문제','틀린 계산 고치기 · 10문제','알맞은 연산 고르기 · 10문제']
 return `<header>${back('units')}<h1>곱셈·나눗셈 종합</h1>${art('read')}</header>
 <article class="choices combined-list">${Object.entries(courses).slice(1).map(([mode,name],i)=>`<button data-mode="${mode}"><b>0${i+1}</b><span>${name}<small>${notes[i]}</small></span>${art('next')}</button>`).join('')}</article>
 <button class="focus-link" data-go="today">오늘의 학습 ${art('next')}</button>`
}
let skillGroup=0,skillPage=0
function skills(){
 const stats=mastery(readHistory()),groups=Object.keys(topics)
 const keys=topics[groups[skillGroup]],size=6
 return `<header>${back(skillsReturn)}<h1>유형별 숙달도</h1><small>최근 20문제의 첫 답과 도움 사용 기준이에요. 풀이 과정 전체는 평가하지 않아요.</small></header>
 <nav>${groups.map((g,i)=>`<button data-group="${i}" class="${i===skillGroup?'green':''}">${g}</button>`).join('')}</nav>
 <article><div class="stat"><b>유형</b><b>상태</b><b>전체</b><b>첫 정답</b><b>재시도</b><b>힌트</b><b>위치 안내</b><b>마지막 학습</b></div>
 ${keys.slice(skillPage*size,(skillPage+1)*size).map(k=>{
  const s=stats[k]
  return `<div class="stat"><span>${labels[k]}</span><strong>${s.state}</strong><span>${s.count}</span><span>${s.n?Math.round(100*s.rate)+'%':'—'}</span><span>${s.retries}</span><span>${s.hints}</span><span>${s.direct}</span><span>${s.last?localDay(s.last):'—'}</span></div>`
 }).join('')}</article>
 <footer><button data-go="criteria">판정 기준</button><button data-page="-1" ${!skillPage?'disabled':''}>이전</button> ${skillPage+1} / ${Math.ceil(keys.length/size)} <button data-page="1" ${(skillPage+1)*size>=keys.length?'disabled':''}>다음</button></footer>`
}
function criteria(){
 return `<header>${back('skills')}<h1>숙달도 판정 기준</h1></header>
 <article class="criteria-list">
 <p>유형마다 최근 20문제를 살펴봐요. 처음에 맞힌 답만 정답률에 들어가요.</p>
 <div><b>학습 전</b>아직 풀어 본 문제가 없어요.</div>
 <div><b>연습 중</b>5문제 미만이거나 더 연습할 기록이 필요해요.</div>
 <div><b>집중 연습</b>5문제 이상 풀고 정답률이 70% 미만이거나 힌트를 40% 이상 썼어요.</div>
 <div><b>거의 완성</b>집중 연습 대상이 아니고 10문제 이상 풀어 85% 이상 맞혔어요.</div>
 <div><b>마스터</b>최근 20문제를 3일 이상에 걸쳐 풀고, 19문제 이상을 위치 안내와 풀이 힌트 없이 첫 시도에 맞혔어요.</div>
 <small>세로 안내선만 써도 괜찮아요. 위쪽 LEVEL 버튼으로 힌트를 열지 않고 안내 수준을 바꿀 수 있어요.</small>
 </article>`
}
function wordFields(p){
 return `<strong>알맞은 연산을 골라요</strong><div class="operators">
 ${['곱셈','나눗셈'].map((name,i)=>`<label><input type="radio" name="op" value="${i?'divide':'multiply'}"><span>${name}</span></label>`).join('')}</div>
 <label>답 <input name="n0" inputmode="numeric" maxlength="4" autocomplete="off"> ${p.unit}</label>
 ${p.type==='wordR'?'<label>남은 수 <input name="n1" inputmode="numeric" maxlength="2" autocomplete="off"> 개</label>':''}`
}
function markWord(p,op,main,left){
 const needsR=p.type==='wordR'
 if(!op||!/^\d+$/.test(main)||(needsR&&!/^\d+$/.test(left)))return {correct:null,message:'연산과 답을 확인해 주세요.'}
 const answer={op,main:+main,left:needsR?+left:null}
 const rightOp=op===(p.type==='wordM'?'multiply':'divide')
 const correct=rightOp&&answer.main===(p.product??p.q)&&(!needsR||answer.left===p.r)
 return {answer,correct,message:correct?'정답이에요!':rightOp?'다시 계산해 보세요.':'묶는지 나누는지 생각해요.'}
}
function showSupport(p){
 if(!p.levels.length)return
 if(level===2)p.linesUsed=true
 if(level===1&&app.querySelector('.sheet .start,.sheet .hint'))p.positionShown=true
}
