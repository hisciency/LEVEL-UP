const book=(()=>{
 const terms=['3학년 1학기','3학년 2학기','4학년 1학기']
 const names=['덧셈과 뺄셈','평면도형','나눗셈','곱셈','길이와 시간','분수와 소수','곱셈','나눗셈','원','분수','들이와 무게','그림그래프','큰 수','각도','곱셈과 나눗셈','평면도형의 이동','막대그래프','규칙과 관계']
 const labels=['몇십 ÷ 몇','몇십몇 ÷ 몇','몇십 ÷ 몇','몇십몇 ÷ 몇','나머지 구하기','나머지 구하기','계산 확인','세 자리 수 ÷ 몇','세 자리 수 ÷ 몇']
 const sub=['내림 없음','내림 없음','내림 있음','내림 있음','내림 없음','내림 있음','곱셈과 덧셈','나머지 없음','나머지 있음']
 const random=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
 const svg=s=>' <svg width="330" height="124" viewBox="0 0 330 124" aria-hidden="true">'+s+'</svg>'
 const line=(x,y,X,Y)=>`<path d="M${x} ${y} L${X} ${Y}" stroke="#267453" stroke-width="4" fill="none"/>`
 const task=(text,answer,hint,unit='',fig='')=>({text,answers:[answer],hint,units:[unit],fig})
 function divide(n,d,story=false){
  const q=Math.floor(n/d),r=n%d
  let carry=0,started=false,steps=[]
  for(const [i,digit] of [...String(n)].entries()){
   const group=carry*10+Number(digit),v=Math.floor(group/d)
   carry=group%d
   if(!started&&!v)continue
   started=true
   const place=['일','십','백'][String(n).length-i-1]
   steps.push(`${place}의 자리　${group} ÷ ${d} → ${v}${v===0?' (0을 꼭 써요)':''} · 남은 수 ${carry}`)
  }
  return {text:story?`구슬 ${n}개를 한 봉지에 ${d}개씩 담아요.<br>가득 찬 봉지 수와 남은 구슬 수는?`:`${n} ÷ ${d}`,answers:[q,r],units:story?['봉지','개 남음']:['몫','나머지'],hint:steps.join('<br>'),check:`${d} × ${q} + ${r} = ${n}　·　${r} < ${d}`}
 }
 function lesson(k,i){
  let d=random(2,9),n
  if(k===6){
   const q=random(11,99),r=random(1,d-1)
   return i%2?task(`${d*q+r} ÷ ${d}의 몫은 ${q}예요.<br>나머지는 얼마일까요?`,r,`${d*q+r}에서 ${d} × ${q}의 값을 빼요.`):task(`□ ÷ ${d}의 몫은 ${q}, 나머지는 ${r}예요.`,d*q+r,`나누는 수 × 몫 + 나머지로 확인해요.`)
  }
  do{
   d=random(2,9);n=k<4&&k%2===0?random(1,9)*10:k<7?random(11,99):random(100,999)
  }while(k<6?(n<d*10 || (k%2===1&&k<4&&n%10===0) || Boolean(n%d)!==(k>=4) || Boolean(Math.floor(n/10)%d)!==[2,3,5].includes(k)):
   Boolean(n%d)!==(k===8) || (i===0&&Math.floor(n/d)<100) || (i===1&&Math.floor(n/d)>=100) || (i===2&&(Math.floor(n/d)<100||Math.floor(n/d/10)%10!==0||Math.floor(n/d)%10===0)) || (i===3&&Math.floor(n/d)%10!==0))
  return divide(n,d,i===4)
 }
 function make(id,i,k){
  const a=random(2,9),b=random(2,9),x=random(101,499),y=random(101,499),m=random(12,89)
  switch(id){
   case 0:return i%2?task(`${x+y} − ${x}`,y,'일의 자리부터 빼요. 부족하면 윗자리에서 1을 받아내려요.'):task(`${x} + ${y}`,x+y,'같은 자리끼리 더하고 10이 되면 받아올려요.')
   case 1:{
    if(i===2)return task('정사각형 2개에 있는 직각은 모두 몇 개일까요?',8,'정사각형 하나에는 직각이 4개 있어요.','개')
    if(i===3)return task('선분의 양 끝점은 모두 몇 개일까요?',2,'선분은 두 점을 곧게 이은 선이에요.','개',svg(line(65,65,265,65)+'<circle cx="65" cy="65" r="7"/><circle cx="265" cy="65" r="7"/>'))
    if(i===4)return task('정사각형의 한 변은 '+a+' cm예요.<br>다른 한 변은 몇 cm일까요?',a,'정사각형은 네 변의 길이가 모두 같아요.','cm')
    const sides=i%2?3:4;return task(i%2?'직각삼각형의 직각은 몇 개일까요?':'정사각형의 직각은 몇 개일까요?',i%2?1:4,'종이 모서리와 꼭 맞는 각을 찾아요.','개',svg(`<path d="M110 112V12${sides===4?'H210':''}L210 112Z" stroke="#398662" stroke-width="4" fill="#e6f7ed"/>`))}
   case 2:return task(`사탕 ${a*b}개를 ${a}명이 똑같이 나눠요.<br>한 명이 받는 사탕은 몇 개일까요?`,b,`${a} × □ = ${a*b}인 수를 찾아요.`,'개')
   case 3:return task(`${m} × ${a}`,m*a,'일의 자리부터 곱하고 받아올린 수를 더해요.')
   case 4:return i%2?task(`${a}분 ${b}초는 모두 몇 초일까요?`,60*a+b,'1분은 60초예요.','초'):task(`${a} cm ${b} mm는 몇 mm일까요?`,10*a+b,'1 cm는 10 mm예요.','mm')
   case 5:return i%2?task(`0.1이 ${a}개인 수는 0.□예요. <br>□에 알맞은 숫자는?`,a,'0.1이 몇 개인지 세어 봐요.'):task(`색칠한 부분은 전체의 □/${a+b}이에요.`,a,'색칠한 칸 수가 분자예요.','',svg(Array.from({length:a+b},(_,j)=>`<rect x="${10+j*310/(a+b)}" y="36" width="${310/(a+b)}" height="50" stroke="#386750" fill="${j<a?'#66bf94':'white'}"/>`).join('')))
   case 6:{const u=i%2?m:x,v=i%2?random(11,45):a;return task(`${u} × ${v}`,u*v,'곱하는 수를 자릿값에 따라 나누어 곱한 뒤 더해요.')}
   case 7:return lesson(k,i)
   case 8:return task(i%2?`지름이 ${2*a} cm인 원의 반지름은?`:`반지름이 ${a} cm인 원의 지름은?`,i%2?a:2*a,'지름은 반지름의 2배예요.','cm',svg(`<circle cx="165" cy="62" r="54" stroke="#398662" stroke-width="3" fill="#e5f6ec"/>`+line(i%2?111:165,62,219,62)+'<circle cx="165" cy="62" r="5" fill="#234333"/>'))
   case 9:return task(`딸기 ${a*b}개의 1/${a}은 몇 개일까요?`,b,`전체를 ${a}묶음으로 똑같이 나누어요.`,'개')
   case 10:return task(i%2?`${a} kg ${x} g은 몇 g일까요?`:`${a} L ${x} mL는 몇 mL일까요?`,a*1000+x,'1 kg은 1000 g, 1 L는 1000 mL예요.',i%2?'g':'mL')
   case 11:return task('큰 별은 10표, 작은 별은 1표예요.<br>모두 몇 표일까요?',10*a+b,'큰 별과 작은 별을 따로 세어서 더해요.','표',svg([a,b].map((v,j)=>`<text x="10" y="${46+48*j}" font-size="${j?20:33}" fill="#327653">${'★'.repeat(v)}</text>`).join('')))
   case 12:{const u=['만','십만','백만','억','조'][i];return task(`${u}이 ${a}개인 수를 숫자로 써 보세요.`,a*10**[4,5,6,8,12][i],'만은 0이 4개, 억은 8개, 조는 12개예요.')}
   case 13:return i%2?task(`직각에서 ${a*5}°를 빼면 몇 도일까요?`,90-a*5,'직각은 90°예요.','°'):task(`삼각형의 두 각이 ${a*5}°, ${b*10}°예요.<br>나머지 한 각은 몇 도일까요?`,180-a*5-b*10,'삼각형의 세 각의 크기를 더하면 180°예요.','°')
   case 14:{const d=random(11,49);return i<2?task(`${x} × ${i?d:a*10}`,x*(i?d:a*10),'몇십을 곱할 때는 몇을 곱한 값의 끝에 0을 붙여요.'):i===2?divide(a*100,a*10):divide(d*m+(i===4?a:0),d)}
   case 15:{const h=random(1,11),turn=i%2?180:90;return task(`${h}시 방향을 가리키는 화살표를 시계 방향으로<br>${turn}° 돌리면 몇 시 방향일까요?`,(h+turn/30-1)%12+1,'시계에서 90°는 세 칸, 180°는 여섯 칸이에요.','시',svg(`<circle cx="165" cy="62" r="56" stroke="#93bcab" fill="#eff9f3"/><path transform="rotate(${h*30} 165 62)" d="M165 62V20M154 31L165 19L176 31" stroke="#297554" stroke-width="5" fill="none"/>`))}
   case 16:return task('두 모둠이 읽은 책은 모두 몇 권일까요?',''+(a+b)*2,'한 칸은 2권이에요. 두 막대의 칸 수를 더해요.','권',svg([a,b].map((v,j)=>`<text x="0" y="${40+j*52}" font-size="15">${j+1}모둠</text><rect x="54" y="${20+j*52}" width="${v*26}" height="26" fill="#60b88a"/>`).join('')+Array.from({length:11},(_,j)=>`<path d="M${54+j*26} 10v90" stroke="#aac9bb"/><text x="${54+j*26}" y="119" text-anchor="middle" font-size="13">${2*j}</text>`).join('')))
   case 17:return task(`같은 수만큼 커져요. □에 들어갈 수는?<br>${a}　${a+b}　${a+b*2}　□　${a+b*4}`,a+b*3,'바로 이웃한 두 수의 차를 찾아요.')
  }
 }
 let term=1,id=7,k=8,pos,items,slot,wrong,solved,first,missed
 const key=()=>id===7?'div'+k:'unit'+id
 const status=s=>{const n=records.settings.book?.[s];return Number.isInteger(n)?'최고 '+n+'/5':'5문제'}
 const head=(title,action)=>`<header><button class="back" data-book="${action}" aria-label="뒤로">${art('back')}</button><h1>${title}</h1></header>`
 function menu(){
  return head('교과서 학습','exit')+`<div class="btabs">${terms.map((t,j)=>`<button class="${j===term?'on':''}" data-book="t${j}">${t}</button>`).join('')}</div><div class="bgrid">${names.slice(term*6,term*6+6).map((v,j)=>{
   const u=term*6+j
   return `<button data-book="u${u}"><small>${j+1}단원</small>${v}<small>${u===7?'9가지 연습 · 익힘 26~43쪽':status('unit'+u)}</small></button>`
  }).join('')}</div><p class="bnote">아이스크림미디어 수학 · 단원별 대표 문제　|　점수는 이 화면에 따로 저장돼요.</p>`
 }
 function list(){
  app.innerHTML=head('3-2　나눗셈','menu')+`<div class="bgrid nine">${labels.map((v,j)=>`<button data-book="d${j}"><small>익힘 ${26+j*2}~${27+j*2}쪽　·　${status('div'+j)}</small>${v}<small>${sub[j]}</small></button>`).join('')}</div><button class="blink" data-go="types">세로셈을 직접 써 볼래요　›</button>`
 }
 function begin(){
  items=[]
  for(let i=0;i<5;i++){
   let p=make(id,i,k)
   for(let tries=0;tries<25&&items.some(x=>x.text===p.text&&x.fig===p.fig);tries++)p=make(id,i,k)
   items.push(p)
  }
  pos=0;first=0;missed=[];question()
 }
 function question(){
  const p=items[pos]
  slot=0;solved=false;wrong=false
  app.innerHTML=head(`${names[id]}　·　${pos+1} / 5`,id===7?'list':'menu')+`<section class="bwork"><article><small>${id===7?`수학 ${38+k*2}~${39+k*2}쪽　·　익힘 ${26+k*2}~${27+k*2}쪽`:terms[term]+'　'+(id%6+1)+'단원'}</small><div class="btext ${p.check&&pos<4?'bcalc':''}">${p.text}</div>${p.fig||''}<div class="bans">${p.units.map((u,j)=>`<button data-book="a${j}" class="${j?'':'active'}">${u} <b></b></button>`).join('')}</div><div class="bmsg" role="status">${p.check?'나누어떨어지면 나머지에 0을 써요.':'오른쪽 숫자판으로 답을 써 보세요.'}</div></article><div class="bpad">${[1,2,3,4,5,6,7,8,9,'힌트',0,'지우기','확인'].map((v,j)=>`<button data-book="p${j}">${v}</button>`).join('')}</div></section>`
 }
 function pad(j){
  const p=items[pos],fields=[...app.querySelectorAll('.bans b')],f=fields[slot],msg=app.querySelector('.bmsg')
  if(solved){
   if(j!==12)return
   if(++pos<5)return question()
   const s=key(),best=Math.max(Number(records.settings.book?.[s])||0,first)
   const prefs={...records.settings,book:{...records.settings.book,[s]:best}}
   savePreferences(prefs).catch(()=>storageNotice('교과서 점수를 저장하지 못했어요.'))
   app.innerHTML=head('오늘의 도전 완료',id===7?'list':'menu')+`<article class="bend">${art('cheering')}<h2>처음에 맞힌 문제　${first} / 5</h2><p>${first===5?'모두 한 번에 풀었어요!':missed.join(', ')+'번은 다시 생각해서 해결했어요.'}</p><button data-book="again">새 문제 풀기</button><button class="on" data-book="${id===7?'list':'menu'}">목록으로</button></article>`
   return
  }
  const choose=n=>{slot=n;fields.forEach((b,t)=>b.parentNode.classList.toggle('active',t===n))}
  if(j===9){msg.innerHTML=p.hint;return}
  if(j===11){f.textContent=f.textContent.slice(0,-1);return}
  if(j!==12){if(f.textContent.length<14)f.textContent+=j===10?'0':String(j+1);return}
  const blank=fields.findIndex(b=>!b.textContent)
  if(blank>=0){choose(blank);msg.textContent='빈칸도 채워 주세요.';return}
  const bad=fields.findIndex((b,t)=>Number(b.textContent)!==Number(p.answers[t]))
  if(bad>=0){
   wrong=true;choose(bad);fields[bad].textContent=''
   msg.textContent=p.check&&bad===1?'나머지는 나누는 수보다 작아요. 몫과 나누는 수를 곱한 뒤 처음 수에서 빼 보세요.':'한 번 더 생각해 봐요. 힌트를 눌러도 좋아요.'
   return
  }
  solved=true;if(!wrong)first++;else missed.push(pos+1)
  msg.textContent='정답이에요!　'+(p.check||'')
  app.querySelectorAll('.bpad button:not(:last-child)').forEach(b=>b.disabled=true)
  app.querySelector('.bpad button:last-child').textContent=pos===4?'결과 보기':'다음 문제'
 }
 document.addEventListener('click',e=>{
  const cmd=e.target.closest('button')?.dataset.book
  if(!cmd)return
  const n=Number(cmd.slice(1))
  if(cmd==='exit')return render('units')
  if(cmd==='menu')return render('book')
  if(cmd==='list')return list()
  if(cmd==='again')return begin()
  if(cmd[0]==='t'){term=n;return render('book')}
  if(cmd[0]==='u'){id=n;return id===7?list():begin()}
  if(cmd[0]==='d'){k=n;return begin()}
  if(cmd[0]==='a'&&!solved){slot=n;app.querySelectorAll('.bans button').forEach((b,t)=>b.classList.toggle('active',t===slot))}
  if(cmd[0]==='p')pad(n)
 })
 return {menu,make}
})()
