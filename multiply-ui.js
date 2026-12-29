function multiplicationMenu(page){
 const [title,list]=multiplyBank.menus[page]
 const focus=page==='mulFocus'
 return `<header>${back(focus?'master':'units')}<h1>${title}</h1><span class="badge">${focus?5:10}문제</span>${art('read')}</header>
 <article class="choices mul-options ${page==='master'?'long':''}">${Object.entries(list).map(([mode,[name,note]],i)=>
 `<button data-mode="${mode}"><b>${String(i+1).padStart(2,'0')}</b><span>${name}<small>${note}</small></span>${art('next')}</button>`).join('')}</article>
 ${focus?'':'<button class="focus-link" data-go="mulFocus">자릿수 집중 연습 · 5문제 '+art('next')+'</button>'}`
}
const mulFocus=p=>multiplyBank.pages[p.type]==='mulFocus'
const inkFocus=p=>mulFocus(p)&&p.type!=='valueSpot'
function mulSheet(p,level){
 const focus=mulFocus(p)
 const cell=(kind,col,row,text='')=>`<span class="${kind}" style="grid-column:${4-col};grid-row:${row}" data-column="${col}">${text}</span>`
 const digits=(n,row)=>Array.from(String(n)).reverse().map((v,col)=>cell('digit',col,row,v)).join('')
 let marks=''
 if(p.type==='errorSpot'){
  marks=[0,1].map(i=>cell('mistake target',i===p.badRow?p.target:i,i+4,i?'②':'①')).join('')
 }else if(inkFocus(p)){
  marks=[0,1,2,3].map(col=>cell('target',col,p.type==='rowSpot'?5:1)).join('')
 }else if(!focus){
  marks=[...new Set(p.carryRows.flat())].map(col=>cell('hint carry',col,1)).join('')
  if(p.partial)marks+=cell('hint origin',0,4)+cell('hint origin',1,5)
  else if(p.b>=10)marks+=cell('hint origin',1,4)
 }
 return `<div class="mul-grid l${focus?2:level} ${p.partial?'partial':''}">
 ${[0,1,2,3].map(col=>cell('rail',col,'1 / -1')).join('')}
 ${digits(p.a,2)}${digits(p.b,3)}<span class="times">×</span><span class="rule"></span>
 ${p.partial?'<span class="sumline"></span><span class="plus">+</span>':''}${marks}</div>`
}
const focusPrompts={
 carrySpot:'올림 숫자를 쓸 칸에 동그라미를 그려요.',
 rowSpot:'두 번째 부분곱의 첫 숫자를 쓸 칸에 표시해요.',
 errorSpot:'①과 ②는 두 부분곱의 시작 칸이에요. 잘못 놓인 표시를 동그라미로 찾아요.'
}
function mulFields(p){
 if(inkFocus(p))return `<strong>한 칸만 표시해요</strong><p>${focusPrompts[p.type]}</p>`
 const value=p.type==='valueSpot'
 return `<strong>${value?'자릿값을 생각해요':'정답 입력'}</strong>
 <p>${value?`아래 수 ${p.b}의 십의 자리 숫자가 나타내는 값은 얼마일까요?`:'계산 과정은 왼쪽에 쓰고 마지막 답만 입력해요.'}</p>
 <label>${value?'값':'곱'}<input name="n0" inputmode="numeric" autocomplete="off" maxlength="4"></label>`
}
function checkMultiply(p,form){
 if(!inkFocus(p)){
  const v=form.elements.n0.value.trim()
  if(!/^\d+$/.test(v))return {correct:null,message:'숫자를 입력해 주세요.'}
  const correct=Number(v)===(p.target??p.product)
  return {answer:Number(v),correct,message:correct?'정답이에요!':p.type==='valueSpot'?'십이 몇 개인지 생각해요.':'다시 계산해 보세요.'}
 }
 const cells=app.querySelectorAll('.mul-grid .target')
 const idx=writtenPlace(app.querySelector('canvas'),cells,true)
 if(idx===null)return {correct:null,message:'한 칸에 크게 표시해 주세요.'}
 const answer=idx<0?-1:p.type==='errorSpot'?idx:Number(cells[idx].dataset.column)
 const correct=answer===(p.type==='errorSpot'?p.badRow:p.target)
 const why={carrySpot:'10개가 모이면 바로 왼쪽 자리로 올려요.',rowSpot:'십을 곱하니 십의 자리부터 써요.',errorSpot:'①은 일의 자리, ②는 십의 자리에서 시작해요.'}
 return {correct,answer,message:correct?'위치가 맞아요!':idx<0?'지우고 한 칸에만 표시해요.':why[p.type]}
}
function mulHints(p){
 const steps=[]
 if(p.type==='round')return [
  ['십이 몇 개일까요?',`${p.a}에는 십이 ${p.a/10}개 있어요.`,`${p.b}에는 십이 ${p.b/10}개 있어요.`,'십을 열 묶음 모으면 백이에요.'],
  ['백이 몇 개일까요?',`먼저 ${p.a/10} × ${p.b/10}의 곱을 구해요.`,'그만큼 백이 있어요.','곱한 수 뒤에 0을 두 개 써요.']
 ]
 if(p.b>=10){
  steps.push(['십의 자리를 살펴봐요',`아래 수의 십의 자리를 봐요.`,'십 하나는 낱개 10개예요.','십의 숫자에 10을 곱하면 그 숫자가 나타내는 값이 돼요.'])
  if(p.partial)steps.push(['첫 번째 부분곱',`${p.b}를 십과 일로 나눠 봐요.`,`먼저 ${p.a} × ${p.b%10}의 곱을 구해요.`,'일을 곱하니 일의 자리부터 써요.'])
  steps.push([p.partial?'두 번째 부분곱':'몇십을 곱해요',`${p.a}에 십 ${Math.floor(p.b/10)}개를 곱해요.`,'십이 몇 개인지 구한 거예요.',p.partial?'한 칸 왼쪽인 십의 자리부터 써요.':'일의 자리에 0을 쓰고 십의 자리부터 곱을 써요.'])
 }else steps.push(['오른쪽부터 곱해요',`먼저 ${p.a%10} × ${p.b}의 곱을 구해요.`,'일의 숫자는 같은 줄에 써요.',p.a<10?'구구단을 떠올려 보세요.':'다음은 십의 자리 차례예요.'])
 if(p.carryRows.flat().length){
  steps.push(['올림은 왜 할까요?','낱개 10개는 십 1개예요.','십 10개는 백 1개예요.','10개씩 묶어서 왼쪽 자리 위에 작게 표시해요.'])
  steps.push(['올림을 더해요','다음 자리의 곱을 구해요.','오른쪽에서 올린 수를 더해요.','다시 10 이상이면 또 왼쪽으로 올려요.'])
 }else if(p.a>=10&&p.b<10&&p.product<10**String(p.a).length)steps.push(['올림이 없을 때','일은 일끼리 계산해요.','십을 곱한 결과는 십의 자리예요.','각 자리의 곱을 같은 자리 아래에 써요.'])
 if(!p.partial&&p.b<10&&p.product>=10**String(p.a).length&&p.a>=10)steps.push(['맨 왼쪽 자리까지 곱해요','앞에서 올린 수가 있으면 더해요.','마지막 계산이 두 자리라면','두 숫자 모두 결과 줄에 나란히 써요.'])
 if(p.partial)steps.push(['두 부분곱을 더해요','일을 곱한 값과 십을 곱한 값이에요.','같은 자리끼리 세로로 맞춰요.','오른쪽부터 더하면 전체 곱이 돼요.'])
 return steps
}
