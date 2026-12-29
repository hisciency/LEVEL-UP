function hintSteps(p){
 const steps=math.steps(p)
 const tens=Math.floor(p.n/10)%p.d
 const ones=p.n%10
 const extra=[['자릿값을 알아봐요','백의 자리 1은 100이에요.','십의 자리 1은 10이에요.','일의 자리 1은 낱개 하나예요.']]
 if(p.type==='meaning')extra.unshift(['남는 것은 무엇일까요?',`한 봉지에 ${p.d}개씩 담아요.`,'꽉 채운 봉지 수가 몫이에요.','한 봉지를 못 채우고 남은 개수가 나머지예요.'])
 if(p.type==='verify')extra.unshift(['검산은 어떻게 할까요?','나누는 수와 몫을 곱해요.','그 곱에 나머지를 더해요.',`결과는 ${p.n}, 나머지는 ${p.d}보다 작아야 해요.`])
 if(tens)steps.push(['십을 일로 바꿔요',`남은 십 ${tens}개는 일 ${10*tens}개예요.`,`일의 자리 ${ones}개를 더해요.`,`이제 일 ${10*tens+ones}개를 ${p.d}로 나눠요.`])
 if(p.q>=100&&Math.floor(p.q/10)%10===0)steps.push(['십의 자리를 비우지 않아요',`십 ${Math.floor(p.n/10)%10}개로는 ${p.d}묶음을 만들 때`,'한 묶음에 십을 하나씩 못 줘요.','몫의 십의 자리에 0을 써야 자리가 맞아요.'])
 if(p.q%10===0)steps.push(['일의 자리도 써요',`남은 낱개가 ${p.d}개보다 적어요.`,'한 묶음에 하나씩 못 줘요.','몫의 끝에 0을 써야 앞 숫자의 자릿값이 그대로예요.'])
 return [...extra,...steps]
}
function lessonSheet(p,mode=session.mode,guideLevel=level){
 if((mode==='write'||p.divSpot))return division(2,p,'write')
 if(p.type==='meaning')return `<div class="story">구슬 ${p.n}개를 한 봉지에 ${p.d}개씩 담아요.<br>몇 봉지를 채우고 몇 개가 남을까요?
 <div aria-hidden="true">${'<i></i>'.repeat(p.n)}</div></div>`
 if(p.type==='verify')return `<div class="story">${p.sample?`틀린 답을 찾아 고쳐요.　몫 ${p.sample.q}, 나머지 ${p.sample.r}`:'몫과 나머지를 구하고 검산해 보세요.'}
 <p>${p.d} × 몫 + 나머지 = ${p.n}</p><small>나머지는 ${p.d}보다 작아야 해요. 아래에 검산식을 써 보세요.</small></div>`
 return division(guideLevel,p)
}
function lessonFields(p){
 if((session.mode==='write'||p.divSpot))return '<strong>몫의 첫 숫자만 써요</strong><p>세로셈 선 위에 써 보세요. 위치만 확인해요.</p>'
 const labels=p.type==='verify'?['몫','나머지',p.d+' × 몫']:p.type==='meaning'?['봉지 수','남은 수']:['몫','나머지']
 return `<strong>${p.type==='verify'?'검산 결과':'정답 입력'}</strong>${labels.map((s,i)=>`<label>${s}<input inputmode="numeric" autocomplete="off" name="n${i}" maxlength="4"></label>`).join('')}`
}
function evaluateLesson(p,form){
 if((session.mode==='write'||p.divSpot)){
  const col=writtenPlace(app.querySelector('canvas'),app.querySelectorAll('.col'))
  if(col===null)return {correct:null,message:'첫 숫자를 크게 써 주세요.'}
  const why=p.start?`첫 숫자가 ${p.d}보다 작아요. 앞 두 자리를 묶어 십의 자리 위에 써요.`:`첫 숫자가 ${p.d}보다 크거나 같아요. 백의 자리 위에 써요.`
  return {correct:col===p.start,answer:col,message:col===p.start?'위치가 맞아요!':(col<0?'지우고 한 칸에 써요. ':'')+why}
 }
 const values=Array.from(form.querySelectorAll('input'),el=>el.value)
 const result=p.type==='verify'?grading.verify(p,...values):grading.answer(p,...values)
 return {answer:values.map(Number),correct:result===null?null:result===true,
  message:result===null?'모든 칸에 숫자를 써 주세요.':result===true?'정답이에요!':result||'다시 계산해 보세요.'}
}
