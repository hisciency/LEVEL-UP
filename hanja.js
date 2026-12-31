// 한국어문회 급수별 신출자. 한 글자마다 대표 훈음 한 가지를 사용한다.
const hanja=(()=>{
 const sets=[["歌노래 가","口입 구","旗기 기","同한가지 동","洞골 동","冬겨울 동","登오를 등","來올 래","老늙을 로","里마을 리","林수풀 림","面낯 면","命목숨 명","文글월 문","問물을 문","百일백 백","夫지아비 부","算셈 산","色빛 색","夕저녁 석","少적을 소","所바 소","數셈 수","植심을 식","心마음 심","語말씀 어","然그럴 연","有있을 유","育기를 육","邑고을 읍","入들 입","字글자 자","祖할아버지 조","住살 주","主주인 주","重무거울 중","紙종이 지","地땅 지","千일천 천","天하늘 천","川내 천","草풀 초","村마을 촌","秋가을 추","春봄 춘","出날 출","便편할 편","夏여름 하","花꽃 화","休쉴 휴"],["家집 가","間사이 간","江강 강","車수레 거","工장인 공","空빌 공","氣기운 기","記기록할 기","男사내 남","內안 내","農농사 농","答대답 답","道길 도","動움직일 동","力힘 력","立설 립","每매양 매","名이름 명","物물건 물","方모 방","不아닐 불","事일 사","上윗 상","姓성 성","世인간 세","手손 수","時때 시","市저자 시","食먹을 식","安편안 안","午낮 오","右오른쪽 우","子아들 자","自스스로 자","場마당 장","電번개 전","前앞 전","全온전 전","正바를 정","足발 족","左왼 좌","直곧을 직","平평평할 평","下아래 하","漢한나라 한","海바다 해","話말씀 화","活살 활","孝효도 효","後뒤 후"],["校학교 교","敎가르칠 교","九아홉 구","國나라 국","軍군사 군","金쇠 금","南남녘 남","女여자 녀","年해 년","大큰 대","東동녘 동","六여섯 륙","萬일만 만","母어머니 모","木나무 목","門문 문","民백성 민","白흰 백","父아버지 부","北북녘 북","四넉 사","山메 산","三석 삼","生날 생","西서녘 서","先먼저 선","小작을 소","水물 수","室집 실","十열 십","五다섯 오","王임금 왕","外바깥 외","月달 월","二두 이","人사람 인","一한 일","日날 일","長긴 장","弟아우 제","中가운데 중","靑푸를 청","寸마디 촌","七일곱 칠","土흙 토","八여덟 팔","學배울 학","韓나라 한","兄형 형","火불 화"]]
 const all=sets.flat(), labels=['7급','준7급','8급']
 let tab=0, chosen=[],queue=[],pos,misses,choices,answered
 const shuffle=a=>{
  const b=a.slice()
  for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  return b
 }
 const btn=(action,text,cls='')=>'<button class="'+cls+'" data-han="'+action+'">'+text+'</button>'
 const head=(title,home=false)=>'<header>'+(home?back('home'):btn('back',art('back'),'back'))+'<h1>'+title+'</h1></header>'
 function menu(){
  const s=records.settings.hanja||{}
  chosen=Array.isArray(s.last)?s.last.filter(v=>all.includes(v)).slice(0,5):[]
  tab=sets[s.tab]?Number(s.tab):0
  return pick()
 }
 function pick(){
  return head('오늘 공부한 한자',true)+'<div class="htabs">'+labels.map((v,i)=>btn('t'+i,v,i===tab?'hon':'')).join('')+
  '<small>한 글자만 골라도 돼요.</small>'+btn('clear','선택 지우기')+'</div><div class="hgrid">'+sets[tab].map((v,i)=>'<button data-han="s'+i+'" aria-pressed="'+chosen.includes(v)+'">'+v[0]+'</button>').join('')+
  '</div><div class="hfoot"><strong>'+chosen.map(v=>v[0]).join('　')+'</strong><button class="hon" data-han="play" '+(chosen.length?'':'disabled')+'>'+(chosen.length?chosen.length+'문제 시작':'최대 5자 선택')+'</button></div>'
 }
 function start(arr){
  queue=shuffle(arr);pos=0;misses=[];ask()
 }
 function ask(){
  answered=false
  const v=queue[pos]
  const others=shuffle(all.filter(x=>x.slice(1)!==v.slice(1)))
  choices=shuffle([v,others[0],others.find(x=>x.slice(1)!==others[0].slice(1))])
  app.innerHTML=head('뜻과 음을 골라요　'+(pos+1)+' / '+queue.length)+
  '<section class="hquiz"><article>'+v[0]+'</article><div>'+choices.map((x,j)=>btn('q'+j,x.slice(1))).join('')+'</div></section><div class="hfoot" role="status"></div>'
 }
 function answer(i){
  if(answered)return
  answered=true
  const v=queue[pos],ok=choices[i]===v
  if(!ok)misses.push(v)
  app.querySelectorAll('.hquiz button').forEach((b,j)=>{
   b.disabled=true
   if(choices[j]===v){b.classList.add('hon');b.textContent='✓ '+b.textContent}
   else if(i===j)b.style.background='#ffebcd'
  })
  app.querySelector('.hfoot').innerHTML='<strong>'+(ok?'맞았어요!　':'함께 읽어요.　')+v[0]+'　'+v.slice(1)+'</strong>'+btn('next',pos+1===queue.length?'결과 보기':'다음','hon')
 }
 function finish(){
  const s=records.settings.hanja||{},stats={...s.stats}
  for(const v of queue){
   const old=stats[v[0]]||{tries:0,correct:0}
   stats[v[0]]={tries:old.tries+1,correct:old.correct+Number(!misses.includes(v))}
  }
  savePreferences({...records.settings,hanja:{tab,last:chosen.slice(),stats}}).catch(()=>storageNotice('이번 한자 기록을 저장하지 못했어요.'))
  app.innerHTML=head('오늘의 한자 확인',true)+'<article class="hdone">'+art('cheering')+'<h2>'+queue.length+'문제 중 '+(queue.length-misses.length)+'문제를 맞혔어요!</h2><div>'+misses.map(v=>'<span>'+v[0]+'　'+v.slice(1)+'</span>').join('')+'</div><section>'+(misses.length?btn('redo','헷갈린 글자만 다시'):'')+'<button class="hon" data-go="home">오늘은 여기까지</button></section></article>'
 }
 document.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-han]')?.dataset.han
  if(!cmd||app.className!=='hanja')return
  const i=Number(cmd.slice(1))
  if(cmd==='play')return start(chosen)
  if(cmd==='redo')return start(misses)
  if(cmd==='next')return ++pos===queue.length?finish():ask()
  if(cmd[0]==='q')return answer(i)
  if(cmd[0]==='t')tab=i
  if(cmd==='clear')chosen=[]
  if(cmd[0]==='s'){
   const v=sets[tab][i]
   if(chosen.includes(v))chosen=chosen.filter(x=>x!==v)
   else if(chosen.length<5)chosen.push(v)
   else{app.querySelector('.htabs small').textContent='다섯 글자를 다 골랐어요.';return}
  }
  app.innerHTML=pick()
 })
 return {menu}
})()
