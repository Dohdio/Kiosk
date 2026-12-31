'use strict'
const gas=(()=>{
 const fuels=['경유','보통휘발유'], prices=[1540,1680]
 const methods=['신용카드','간편결제','현금','모바일 쿠폰']
 const usesScanner=()=>s.method===1||s.method===3
 const previous={pad:'start',point:'pad',swipe:'point',fuel:'point',pay:'fuel',amount:'pay',custom:'amount'}
 const title=(name,sub='')=>`<div class="g-title">${name}</div><div class="g-sub">${sub}</div>`
 const primary=(label,act,disabled=false)=>btn(label,act,'g-primary',disabled)
 const grid=(content,cls='')=>`<div class="g-grid ${cls}">${content}</div>`
 const row=(label,value)=>`<div class="g-row">${label}<b>${value}</b></div>`
 const priceList=()=>grid(fuels.map((fuel,i)=>`<div class="g-price g-f${i}">${fuel}<strong>${money(prices[i])}<span> / L</span></strong></div>`).join(''))
 const total=()=>row('유종',fuels[s.fuel])+row('주유량',s.liters.toFixed(2)+' L')+row('결제 금액',money(s.amount))
 const payment=()=>methods[s.method]+(s.method===0?' · '+(s.months?s.months+'개월':'일시불'):'')
 const summary=()=>`<div class="g-paper">${total()}${row('결제 수단',payment())}</div>`
 const nozzle=i=>`<svg viewBox="0 0 140 117" aria-hidden="true">
 <path d="M112 85q6 23 31 25" fill="none" stroke="#152238" stroke-width="13"/>
 <path d="M7 14h27l29 14" fill="none" stroke="#a3b6cd" stroke-width="12"/>
 <path d="M7 12h27l29 14" fill="none" stroke="white" stroke-width="3"/>
 <path d="M53 50l18 37q6 9 27-7M67 50l12 18" fill="none" stroke="#2e435c" stroke-width="7"/>
 <path d="M48 13l29 9 44 60-17 12-35-42-19 7-11-26z" fill="${i?'#ffc328':'#2780ef'}"/>
 <path d="M52 20l21 7 37 50" fill="none" stroke="#ffffff73" stroke-width="5"/><circle cx="62" cy="37" r="8" fill="#23354c"/></svg>`
 function panel(){
  const fuel=fuels[s.fuel],unit=prices[s.fuel]
  switch(s.page){
   case 'start':return title('셀프 주유기','원하시는 유종의 가격을 확인해 주세요')+priceList()+primary('주유 시작하기　→','pad')
   case 'pad':return title('정전기 방지 패드를<br>터치해 주세요','아래 손바닥을 눌러 주세요')+
    btn(`<svg viewBox="0 0 120 130"><path fill="white" d="M30 78V31a7 7 0 0 1 14 0v29h3V15a7 7 0 0 1 14 0v45h3V22a7 7 0 0 1 14 0v40h3V39a7 7 0 0 1 14 0v47q0 38-33 38-20 0-33-19L8 76q-4-14 9-10z"/><circle cx="60" cy="86" r="19" fill="#28405a"/></svg>정전기 방지 패드`,'point','g-pad')
   case 'swipe':return title('포인트 카드를<br>아래로 긁어 주세요','아래 흰색 카드를 누르거나<br>화살표 방향으로 내려 주세요')+'<div class="g-direction">↓</div>'
   case 'point':return title('포인트를 적립할까요?','포인트 카드가 없으면 ‘없음’을 눌러 주세요')+
    btn('<b>국제주유소</b><strong>POINT</strong>포인트 카드 읽기','points','g-point')+btn('없음','fuel')
   case 'fuel':return title('유종을 선택해 주세요','차량에 맞는 유종을 확인해 주세요')+
    grid(fuels.map((f,i)=>btn(nozzle(i)+f+'<small>'+money(prices[i])+' / L</small>','choose '+i,'g-f'+i)).join(''))
   case 'pay':return title('어떻게 결제하시겠어요?',fuel+' · '+money(unit)+' / L')+
    grid(methods.map((m,i)=>btn('<span class="g-symbol">'+['▤','◉','₩','%'][i]+'</span>'+m,'method '+i)).join(''))
   case 'amount':return title('주유 금액을 선택해 주세요',fuel+' · '+payment())+
    grid(Array.from({length:10},(_,i)=>btn((i+1)+'만원','won '+(i+1)*10000)).join('')+btn('직접 입력','custom')+btn('가득','full','g-blue'),'g-three')+
    (s.method===0?grid([0,2,3,6].map(n=>btn(n?n+'개월':'일시불','months '+n,s.months===n?'g-blue':'')).join(''),'g-four'):'')
   case 'custom':return title('주유할 양을 입력해 주세요',s.byLiter?'1~100 L':'1,000~150,000원')+
    grid(['금액','리터'].map((t,i)=>btn(t,'unit '+i,s.byLiter===i?'g-blue':'')).join(''),'g-small')+
    '<div class="g-value">'+(s.byLiter?Number(s.input)+' L':money(Number(s.input)))+'</div>'+
    grid([1,2,3,4,5,6,7,8,9,'전체 삭제',0,'지우기'].map(k=>btn(k,'digit '+(k==='전체 삭제'?'clear':k))).join(''),'g-three g-small')+
    primary('확인','set',!(+s.input>=(s.byLiter?1:1000)&&+s.input<=(s.byLiter?100:150000)))
   case 'insert':case 'approve':
    if(usesScanner()){
     const coupon=s.method===3
     return title(s.page==='insert'?(coupon?'쿠폰을 스캔해 주세요':'바코드를 스캔해 주세요'):(coupon?'쿠폰 확인 중입니다':'결제 확인 중입니다'),
      s.page==='insert'?'아래 스캐너의 휴대폰을 눌러 주세요':'잠시만 기다려 주세요')+summary()
    }
    return title(s.page==='approve'?'결제 확인 중입니다':s.method===0?'카드를 넣어 주세요':'현금을 넣어 주세요',s.full?'가득 주유 연습 · 40 L 기준':'아래 결제 단말기를 확인해 주세요')+summary()
   case 'pump':case 'fill':case 'return':return title(({pump:'주유 손잡이를 들어 주세요',fill:'주유 중입니다',return:'손잡이를 반납해 주세요'})[s.page],
    `<span id="g-guide">${fuel} · ${money(unit)} / L · ${s.fuel?'노란색':'파란색'} 손잡이</span>`)+
    `<div class="g-meter"><div>주유량<b id="g-liters">0.00</b>L</div><div>금액<b id="g-won">0</b>원</div><progress max="1" value="0"></progress></div>`+
    '<div class="g-sub">선택 금액　'+money(s.amount)+'</div>'
   case 'receipt':return title('영수증이 필요하신가요?')+summary()+grid(btn('영수증 생략','skip')+primary('영수증 출력','print'))
   case 'paper':return title('영수증을 받아 주세요','아래 출력구에서 나온 영수증을 눌러 주세요')+summary()
   case 'pulling':return title('카드를 꺼내고 있습니다','잠시만 기다려 주세요')+summary()
   case 'take':return title('카드를 받아 주세요','아래 카드를 눌러 꺼내 주세요')+summary()
   case 'done':return title('주유가 완료되었습니다',s.print?'영수증을 확인해 주세요':'국제주유소를 이용해 주셔서 감사합니다')+
    (s.print?`<div class="g-paper"><strong>국제주유소 · 영수증</strong>${total()}${row('공급가액',money(s.amount-Math.round(s.amount/11)))}${row('부가세',money(Math.round(s.amount/11)))}${row('결제 수단',payment())}${s.method===0?row('카드번호','1234-5678-****-****'):''}${s.points?row('포인트','적립 완료'):''}</div>`:summary())+primary('확인','cancel')
  }
 }

 function hardware(){
  const page=s.page,swipe=page==='swipe',print=page==='paper'
  const insert=page==='insert',busy=page==='approve',take=page==='take',pulling=page==='pulling'
  const mobile=(insert||busy)&&usesScanner()
  const cash=(insert||busy)&&s.method===2
  const retained=s.method===0&&['pump','fill','return','receipt','paper'].includes(page)
  const card=!mobile&&(insert||busy||take||pulling||retained)?
   `<div class="g-slot"><div class="g-card ${cash?'g-m2':'g-m0'}">${cash?'₩':''}</div></div>`:''
  const reader=btn('<div class="g-reader">'+(cash?'IC 카드 · 현금':'IC 카드')+'<div></div></div>'+card,
   take?'pulling':'approve','g-device'+(busy&&!mobile?' g-in':pulling?' g-out':retained||take?' g-held':''),mobile||(!insert&&!take))
  const scanner=mobile?btn('스캐너<span class="g-coupon-phone"><span class="g-bars"></span></span>',
   'scanMobile','g-device g-scanner',busy):''
  const point='<div class="g-point-unit"><b>포인트 카드</b><div class="g-track"><div class="g-rail">↓</div>'+
   (swipe?btn('<b>국제주유소</b>POINT','readPoint','g-swipe'):'')+'</div></div>'
  const slip=print?`<div class="g-output"><div class="g-slip"><strong>국제주유소</strong>
   <div>${fuels[s.fuel]} · ${s.liters.toFixed(2)} L</div>
   <b>${money(s.amount)}</b><div class="g-bars"></div></div></div>`:''
  const printer=btn('<div class="g-printer">영수증 출력구<div></div></div>'+slip,'collect','g-print',!print)
  const handles=fuels.map((fuel,i)=>{
   const selected=i===s.fuel,active=selected&&page==='fill',replace=selected&&page==='return'
   const label=replace?'손잡이 반납':active?'주유 중':page==='pump'?'손잡이 들기':'대기'
   return btn(nozzle(i)+fuel+'<small>'+label+'</small>','lift '+i,'g-handle g-f'+i+(active?' g-active':''),page!=='pump'&&!replace)
  }).join('')
  return '<div class="g-devices'+(mobile?' g-coupon-mode':'')+'">'+reader+scanner+point+printer+'</div><div class="g-handles">'+handles+'</div>'
 }
 function bindSwipe(){
  const card=main.querySelector('.g-swipe')
  let start,offset=0,travel
  card.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   if(e.isTrusted)card.setPointerCapture(e.pointerId)
   start=e.clientY
   offset=0
   travel=card.parentElement.clientHeight-card.offsetHeight
   card.classList.add('g-turn','g-drag')
  }
  card.onpointermove=e=>{
   if(start===undefined||!e.isPrimary)return
   offset=e.clientY-start
   card.style.top=(36+28*Math.max(0,Math.min(offset/travel,1)))+'%'
  }
  card.onpointerup=card.onpointercancel=e=>{
   if(start===undefined||!e.isPrimary)return
   start=undefined
   card.classList.remove('g-drag')
   if(e.type==='pointerup'&&(offset>travel*.6||Math.abs(offset)<=5))click('readPoint')
   else {card.classList.remove('g-turn');card.style.top=''}
  }
  card.onclick=e=>{if(e.detail&&Math.abs(offset)>5)e.stopPropagation()}
 }
 function meter(fraction){
  const amount=Math.round(s.amount*fraction)
  main.querySelector('#g-liters').textContent=(amount/prices[s.fuel]).toFixed(2)
  main.querySelector('#g-won').textContent=amount.toLocaleString('ko-KR')
  main.querySelector('progress').value=fraction
 }
 function draw(){
  const machine=['swipe','insert','approve','pump','fill','return','receipt','paper','take','pulling'].includes(s.page)
  if(!main.querySelector('.g-shell'))main.innerHTML='<div class="g-shell"><div class="g-screen"></div><div class="g-tray"></div></div>'
  main.firstChild.classList.toggle('g-zoom',machine)
  main.querySelector('.g-screen').innerHTML=`<div class="g-top"><img src="gas-wing.svg">국제주유소${homeButton('home','메인 메뉴')}</div>
   <div class="g-body">${panel()}</div>
   ${['start','pad','point','fuel','pay'].includes(s.page)?'<img class="g-scene" src="gas-station.svg" alt="">':''}
   <div class="g-foot">${(previous[s.page]||s.page==='insert')?btn('‹ 이전 단계','prev')+btn('취소','cancel'):'국제주유소　|　셀프 주유 연습'}</div>`
  main.querySelector('.g-tray').innerHTML=machine?hardware():''
  if(s.page==='swipe')bindSwipe()
  if(s.page==='pulling')approvalTimer=setTimeout(()=>go('done'),850)
  if(s.page==='approve')approvalTimer=setTimeout(()=>go('pump'),1600)
  if(s.page==='return')meter(1)
  if(s.page==='fill'){
   const start=performance.now(),duration=4000+Math.min(8000,s.liters*160)
   function tick(){
    const t=Math.min(1,(performance.now()-start)/duration)
    // Slow the counter as the preset amount approaches.
    meter(t<.8?t*1.1:.88+.12*(1-Math.pow((1-t)*5,2)))
    if(t<1)approvalTimer=setTimeout(tick,32)
    else go('return')
   }
   tick()
  }
 }
 function go(page){s.page=page;render()}
 function back(){
  if(s.page==='start')return reset()
  if(s.page==='done')return reset('start','gas')
  if(s.page==='insert')return go(s.from)
  if(previous[s.page])go(previous[s.page])
 }
 function order(amount,full=false){
  s.from=s.page;s.amount=amount;s.liters=amount/prices[s.fuel];s.full=full
  go('insert')
 }
 function click(a,arg){
  const i=Number(arg)
  switch(a){
   case 'home':return reset()
   case 'cancel':return reset('start','gas')
   case 'prev':return back()
   case 'points':case 'fuel':s.points=false;return go(a==='points'?'swipe':'fuel')
   case 'readPoint':{
    const card=main.querySelector('.g-swipe')
    card.disabled=true
    card.classList.add('g-turn')
    card.style.top='64%'
    approvalTimer=setTimeout(()=>{
     main.querySelector('.g-body').innerHTML=title('포인트 카드 확인 완료','주유 후 포인트가 적립됩니다')
     approvalTimer=setTimeout(()=>{s.points=true;go('fuel')},750)
    },1050)
    return
   }
   case 'choose':s.fuel=i;return go('pay')
   case 'method':s.method=i;s.months=0;return go('amount')
   case 'months':s.months=i;return render()
   case 'custom':s.byLiter=0;s.input='';return go('custom')
   case 'unit':s.byLiter=i;s.input='';return render()
   case 'digit':
    if(arg==='clear')s.input=''
    else if(arg==='지우기')s.input=s.input.slice(0,-1)
    else if(s.input.length<6)s.input=String(Number(s.input+arg))
    return render()
   case 'set':return order(Number(s.input)*(s.byLiter?prices[s.fuel]:1))
   case 'full':return order(40*prices[s.fuel],true)
   case 'won':return order(i)
   case 'scanMobile':
    if(s.page==='insert'&&usesScanner())go('approve')
    return
   case 'lift':
    if(s.fuel!==i){main.querySelector('#g-guide').textContent=fuels[s.fuel]+' 손잡이를 선택해 주세요';return}
    return go(s.page==='pump'?'fill':'receipt')
   case 'print':s.print=true;return go('paper')
   case 'skip':s.print=false;return go(s.method===0?'take':'done')
   case 'collect':return go(s.method===0?'take':'done')
   default:return go(a)
  }
 }
 return {draw,click,back,fuels,methods}
})()
