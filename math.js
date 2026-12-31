// 숫자를 한자어로 읽을 때 마지막 음절의 받침에 맞춘다.
function particle(number,withFinal,withoutFinal){
 return '013678'.includes(String(number).slice(-1))?withFinal:withoutFinal
}
const math={
 units:[
 ['곱셈 기초 다지기','구구단, 두 자리 × 한 자리','basics'],
 ['곱셈 마스터','세 자리 × 한 자리, 두 자리 곱셈','master'],
 ['나눗셈 기초 다지기','몫의 시작 위치 · 선택과 필기','focus'],
 ['나눗셈 마스터','유형별 연습 · 종합 연습','types'],
 ['곱셈·나눗셈 종합','혼합 연산, 문장제','combined'],
 ['교과서 학습','3-1 ~ 4-1 · 단원별 연습','book']
 ],
 levels:['시작 위치와 안내선','세로 안내선','실전 연습'],
 steps(p){
  const digits=String(p.n),first=digits[0],place=places[3-digits.length+p.start]
  const group=digits.slice(0,p.start+1),next=digits[p.start+1]
  return [
   ['왼쪽부터 살펴봐요',`${p.n}의 첫 숫자는 ${first}${particle(first,'이에요','예요')}.`,`나누는 수는 ${p.d}${particle(p.d,'이에요','예요')}.`,'두 수의 크기를 비교해요.'],
   ['어디까지 묶어 볼까요?',p.start?`${first}${particle(first,'은','는')} ${p.d}보다 작아요.`:`${first}${particle(first,'은','는')} ${p.d}보다 크거나 같아요.`,p.start?'다음 자리까지 묶어요.':'첫 자리부터 나눌 수 있어요.',`처음 나눌 수는 ${group}${particle(group,'이에요','예요')}.`],
   ['몫은 어디서 시작할까요?',`먼저 ${group} ÷ ${p.d}${particle(p.d,'을','를')} 계산해요.`,`마지막 숫자 ${digits[p.start]}의 자리를 봐요.`,`${place}의 자리 위에 첫 숫자를 써요.`],
   next?['한 자리씩 내려 써요',`${group}${particle(group,'을','를')} 나누고 남은 수 옆에`,`다음 숫자 ${next}${particle(next,'을','를')} 내려 써요.`,'내려 쓴 뒤에도 수가 작다면 몫에 0을 써요.']:['계산을 확인해요','일의 자리까지 나눴어요.','남은 수를 확인해요.',`나머지는 ${p.d}보다 작아야 해요.`]
  ]
 }
}
const places=['백','십','일']
function division(level,p,choose=false){
 const digits=String(p.n),width=digits.length*82+8
 return `<div class="division l${level} ${digits.length===2?'short':''}">
 ${Array.from(digits,(digit,i)=>{
 const label=places[3-digits.length+i]+'의 자리'
 return `<div class="col ${!choose&&i===p.start?'start':''}">${choose==="write"?'<span class="slot"></span>':choose?`<button data-place="${i}">${label}</button>`:`<small>${label}</small>`}<b>${digit}</b></div>`
 }).join('')}
 <b class="divisor">${p.d}</b><svg width="${width}" height="70" viewBox="0 0 ${width} 70"><path d="M2 62Q22 39 12 4H${width-5}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`
}
