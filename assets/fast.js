'use strict'
const fastSequence=(start,n)=>Array.from({length:n},(_,i)=>start+i)
function lotteriaMenu(){

 const names='전주비빔라이스버거 핫크리스피치킨버거 리아불고기베이컨 리아새우베이컨 리아사각새우더블 리아불고기 리아새우 더블치킨버거 치킨버거 더블데리버거 데리버거 더블클래식치즈버거 트리플치즈버거 미라클버거 모짜렐라인더버거 클래식치즈버거 포테이토 디지게매운돈까스(디진다) 디지게매운돈까스(양념맛) 양념감자 치즈스틱 말차빙수 팥빙수 토네이도말차쿠키 코울슬로 치킨너겟 반숙계란토핑 치즈토핑 토마토토핑 베이컨토핑 비프패티토핑 소프트콘 펩시콜라(R) 칠성사이다(R) 펩시제로(R) 펩시콜라(L) 말차라떼 아이스티(R) 레몬에이드(R) 펩시제로(L) 런치번트비프버거세트 런치핫크리스피치킨버거세트 런치리아사각새우더블세트 런치치킨버거세트(N) 런치데리세트 런치모짜렐라인더버거베이컨세트 [런치]미라클버거세트 리아불고기세트 아메리카노 카페라떼'.split(' ')
 const prices=[7500,6400,6200,6200,6200,5100,5100,6000,4500,5200,4800,7400,8300,5800,7200,5600,
  2300,3700,3700,2900,3100,6300,6300,3700,2300,3500,1100,800,400,700,2200,1200,
  2000,2000,2000,2200,3500,2400,2800,2200,9600,7700,7600,6200,5600,9300,7100,7500,2500,3200]
 const seq=fastSequence
 const categories=['리아런치','추천메뉴','버거','디저트/치킨','음료/커피','행사메뉴','나만의메뉴']
 const lists=[seq(40,7),[47,1,6,11,36,21],seq(0,16),[...seq(16,10),31],[...seq(32,8),48,49],[47,42,45,23,36,19]]
 const buns=[['모짜번',1000],['버터번',500],['변경안함',0]]
 const sideFees=[0,1400,1400,600,800,4000,4000,1400,0,1200]
 const drinkFees=[0,0,0,200,1500,400,800,200]
 // 제품교환권 전용 메뉴명, 추가금, 이미지 번호
 const ticketBurgers=[
  ['리아불고기',0,5],['리아새우',0,6],['클래식치즈버거 (버터번)',500,15],
  ['미라클버거',700,13],['더블치킨버거',800,7],['통다리크리스피 (파이어핫)',1400,8],
  ['리아불고기베이컨 (일반)',1000,2],['리아새우베이컨 (일반)',1000,3],
  ['리아사각새우더블',1000,4],['핫크리스피치킨버거',1100,1],
  ['통다리크리스피 (크런치)',1400,1],['리아불고기 더블',2300,9]
 ]
 return {names,prices,categories,lists,buns,sideFees,drinkFees,ticketBurgers,soldOut:4}
}

// 두 매장에서 주문 단계와 연습 안내는 같은 코드로 진행한다.
function createFastFood(mode,menuData){
 const local=mode==='burger'
 const seq=fastSequence
 const {names,prices,categories,lists,buns,sideFees,drinkFees,ticketBurgers}=menuData
 const ticketLabel=local?'버거 세트 교환권':'무상) 버거세트교환권'
 const theme=local?' gb-store':''
 const setId=menuData.setId||(()=>47)
 const meal=x=>x.id>=40&&x.id<48
 const burger=x=>x.id<16||meal(x)
 const drinks=menuData.drinks||seq(32,8)
 const hotDrink=x=>x.id===48||x.id===49
 const drink=x=>drinks.includes(x.id)||hotDrink(x)
 const name=x=>x.ticket?(local?'[교환권] ':'교환권) ')+ticketBurgers[x.ticketBurger][0]+' 세트':names[x.id]+(x.set&&!meal(x)?' 세트':'')
 function ticketRow(x){
  const [burgerName,variant]=ticketBurgers[x.ticketBurger][0].split(' (')
  const setName=burgerName.replace(/버거$/,'')+'버거세트'+(variant?' ('+variant:'')
  return `<p><span>${setName}</span><b>${price(prices[x.id])}</b></p>`
 }
 const price=n=>n.toLocaleString('ko-KR')
 const amount=(label,n)=>`<div class="f-sum">${label}<b>${price(n)} 원</b></div>`
 const choices=x=>{
  const result=[]
  if(x.ticket){
   if(x.ticketBurger!=null){
    const [label,fee,image]=ticketBurgers[x.ticketBurger]
    result.push([label,fee,'ticketBurger',image])
   }
  }else{
   if(x.bun!=null)result.push([...buns[x.bun],'bun',5])
   if(x.set!=null)result.push([x.set?'세트':'버거만',x.set&&!meal(x)?2400:0,'set',x.set?setId(x.id):x.id])
  }
  if(x.side!=null)result.push([names[x.side],sideFees[x.side-16],'side',x.side])
  if(x.drink!=null)result.push([names[x.drink],drinkFees[drinks.indexOf(x.drink)],'drink',x.drink])
  for(const id of x.tops)result.push([names[id],prices[id],'top',id])
  if(x.temp!=null)result.push([[hotDrink(x)?'아이스':'얼음 보통',hotDrink(x)?'핫':'얼음 적게','얼음 없이'][x.temp],0,'temp',x.id])
  return result
 }
 const extra=x=>choices(x).reduce((t,v)=>t+v[1],0)
 const cost=x=>(prices[x.id]+extra(x))*x.qty
 const gross=()=>s.cart.reduce((t,x)=>t+cost(x),0)
 const credit=()=>s.cart.filter(x=>x.ticket).length*prices[47]
 const due=()=>Math.max(0,gross()-credit()-(s.discount||0))
 const pic=menuData.pic||(id=>id>=48?cafeImage(id===48?0:2):`<span class="f-pic fp${Math.floor(id/16)}" style="background-position:${id%4*100/3}% ${Math.floor(id%16/4)*100/3}%"></span>`)
 const red=(label,a,disabled=false)=>btn(label,a,'fr',disabled)
 const bar=(content,cls='')=>`<div class="f-bar ${cls}">${content}</div>`
 const cancel=()=>btn('취소','back','fb')
 const option=(image,label,n,a,on)=>btn(`${image}<span>${label}</span><b>+${price(n)}</b>`,a,on?'f-picked':'')
 const range=(ids,action,selected,fees)=>ids.map((id,i)=>option(pic(id),names[id],fees?fees[i]:prices[id],action+' '+id,selected===id||Array.isArray(selected)&&selected.includes(id))).join('')
 const icon=path=>`<svg viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${path}</svg>`
 const bun=i=>icon(`<path fill="#ffb600" d="M9 30Q9 10 40 10T71 30Z M9 41H71Q71 55 57 55H23Q9 55 9 41Z"/>${i===1?'':'<path d="M27 20l3 2m9-5 3 2m10 1 2 2"/>'}${i===0?'<path stroke="#f2aa00" d="M14 35H65"/>':''}`)
 const placeIcons=[
 icon('<path fill="#eee" stroke="#ccc" d="M16 27H64V32H16ZM40 32V55M31 55H49"/><path stroke="#ec1923" stroke-width="5" d="M5 18V40H23M75 18V40H57"/><path d="M5 43V56M23 43V56M75 43V56M57 43V56"/>'),
 icon('<path fill="#ffd2ae" stroke="none" d="M21 9H53L60 54H13Z"/><path stroke="#e71922" stroke-width="6" d="M35 10V17M48 43H70"/><path d="M9 56H72M21 9H53"/>')]
 const banners=[['MATCHA','말차 아이스샷',36,23],['BULGOGI','리아불고기 세트',5,47],['DESSERT','달콤한 한 입',21,22]]
 function banner(i){
  if(local)return menuData.banner(i)
  const [title,sub,l,r]=banners[i]
  return `<span class="f-banner slide${i}">${pic(l)}<span><small>LOTTERIA</small><strong>${title}</strong><b>${sub}</b></span>${pic(r)}</span>`
 }
 function adverts(){
  if(s.slide==null)s.slide=1
  main.innerHTML=`<div class="fast f-splash${theme}">
   <button class="f-posters" data-act="beginOrder" aria-label="주문 시작">${banners.map((_,i)=>banner(i)).join('')}</button>
   ${homeButton('leave','메인메뉴')}</div>`
  const posters=main.querySelectorAll('.f-posters .f-banner')
  function show(){
   posters.forEach((poster,i)=>poster.classList.toggle('f-visible',i===s.slide))
   if(s.popup)return
   approvalTimer=setTimeout(()=>{
    s.slide=(s.slide+1)%banners.length
    show()
   },5000)
  }
  show()
 }
 function start(){
  return `<div class="f-start">
  ${banner(s.slide||0)}
  ${bar(btn('◀','prev')+btn(s.paused?'▶ 재생':'Ⅱ 일시정지','pause')+btn('▶','nextAd'),'f-ad')}
  <h2>식사 장소를 선택해 주세요</h2>
  <div class="f-places">${btn(placeIcons[0]+'매장식사','eat')}${btn(placeIcons[1]+'포장주문','pack')}</div>
  <div class="f-learn">${red('한국어','lang')}${btn('세트 주문 순서','lesson 0')}${btn('교환권 사용 순서','lesson 1')}</div></div>`
 }
 function head(){
  const step=({review:2,card:3,other:3,processing:3,done:4})[s.page]??1
  const steps=['포장/매장선택','메뉴선택','주문확인','결제하기','결제완료']
  const restart='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 3 8l5 5M3 8h12a6 6 0 0 1 0 12H5"/></svg>다시하기'
  return bar(homeButton('leave','메인메뉴')+`<b>${s.toGo?'포장주문':'매장식사'} · 연습용</b>`+btn(restart,'restart','f-restart'),'f-head')+
  `<div class="f-steps" style="--progress:${(step+1)*20}%">${steps.map((t,i)=>`<span class="${i<=step?'f-on':''}"><b>${i<=step?'✓':i+1}</b>${t}</span>`).join('')}</div>`
 }
 function line(x,i,review){
  return `<div class="f-line">${btn('×','removeItem '+i,'f-x')}
  <div class="f-label">${pic(x.ticket?ticketBurgers[x.ticketBurger][2]:x.id)}<div>${name(x)}<b>${money(cost(x))}</b></div></div>
  ${review?`<div class="f-items">${choices(x).map(([k,n])=>`<div>${k}<span>+${price(n)}</span></div>`).join('')}${x.ticket?`<div>교환권 사용<span>−${price(prices[47])}</span></div>`:''}</div>`:''}
  ${bar(btn('옵션','edit '+i,'fb')+btn('−','minus '+i,'',x.qty===1)+`<b>${x.qty}</b>`+btn('+','plus '+i),'f-qty')}</div>`
 }
 function menu(){
  const ids=lists[s.cat]||s.favs||[]
  return `<div class="f-menu"><div class="f-cats">${categories.map((t,i)=>btn(t,'cat '+i,i===s.cat?'fr':'')).join('')}</div>
  <div class="f-list">${ids.map(id=>btn(pic(id)+`<span>${names[id]}</span><b>${price(prices[id])}${id>=40&&id<47?' ~':''}</b>`+(id===menuData.soldOut?'<strong>SOLD<br>OUT</strong>':''),'product '+id,'',id===menuData.soldOut)).join('')||'<p>메뉴를 누르고 ☆를 선택해 즐겨찾기에 추가하세요.</p>'}</div></div>
  <div class="f-tray">
  ${bar(`<span>주문수　${s.cart.reduce((t,x)=>t+x.qty,0)}</span>`+(s.cart.length?btn(s.fold?'장바구니 열기':'장바구니 내리기','fold'):'')+`<span>총 주문금액　${money(gross())}</span>`,'f-summary')}
  ${s.fold?'':`<div class="f-cart">${s.cart.map((x,i)=>line(x,i,false)).join('')||'<div class="f-empty">아직 주문 내역을 담지 않았습니다.</div>'}</div>`}
  ${bar(btn('Ⓛ 원바코드','one','f-teal')+btn('쿠폰·교환권','ticket')+red('결제','review',!s.cart.length),'f-controls')}</div>`
 }

 function group(key,title,filled,html,optional=false){
  return `<div class="f-group" id="ff-${key}"><b>${filled?'●':'○'}　${title}</b> <small class="${optional?'fb':'fr'}">${optional?'추가 선택':'필수 선택'}</small><div>${html}</div></div>`
 }
 function options(){
  const x=s.draft
  let html=''
  if(burger(x)){
   if(!x.ticket)html+=group('bun','빵 업그레이드',x.bun!=null,buns.map(([t,n],i)=>option(local?menuData.bread(i):bun(i),t,n,'bun '+i,x.bun===i)).join(''))
   if(x.ticket){
    html+=group('ticketBurger',local?'교환권 버거 선택':'세트-버거류 (제품교환권)　선택 가능 수량 1',x.ticketBurger!=null,
     ticketBurgers.map(([label,fee,image],i)=>option(pic(image),label,fee,'ticketBurger '+i,x.ticketBurger===i)).join(''))
   }
   if(x.ticket||x.bun!=null){
    if(!meal(x))html+=group('set','세트 선택',x.set!=null,option(local?pic(x.id):bun(2),'버거만',0,'set 0',x.set===0)+option(pic(setId(x.id)),'세트',2400,'set 1',x.set===1))
    if(x.set){
     html+=group('side','세트 디저트',x.side!=null,range(seq(16,10),'side',x.side,sideFees))
     html+=group('drink','세트 드링크',x.drink!=null,range(drinks,'drink',x.drink,drinkFees))
    }
    if(!local&&x.set!=null)html+=group('top','토핑 선택',x.tops.length,range(seq(26,5),'top',x.tops),true)
   }
  }else if(drink(x)){
   html=group('temp',hotDrink(x)?'온도 선택':'얼음 선택',x.temp!=null,(hotDrink(x)?['아이스','핫']:['얼음 보통','얼음 적게','얼음 없이']).map((t,i)=>option(pic(x.id),t,0,'temp '+i,x.temp===i)).join(''))
  }else html='<p>선택한 메뉴를 확인하고 주문담기를 눌러 주세요.</p>'
  if(local)return store.detail(html)
  return `<div class="f-detail"><div class="f-title">옵션을 선택해주세요${btn('× 나가기','back','fb')}</div>
  <div class="f-list"><div class="f-info">${pic(x.id)}<div>${x.ticket?ticketLabel:names[x.id]}<b>${money(prices[x.id])} ~</b>${x.id===5?'<small>달콤한 불고기 소스와 패티의 클래식 불고기 버거</small>':''}</div>
  ${!x.ticket?btn((s.favs||[]).includes(x.id)?'★':'☆','fav','f-star'):''}</div>${html}</div>
  <div class="f-tray"><div class="f-summary">선택수　${choices(x).length}　　총 선택금액　${money(extra(x))}</div>
  <div class="f-cart">${choices(x).map(([label,n,key,id])=>btn(pic(id)+`<span>${label}<b>+${price(n)}</b></span>`,'undo '+(key==='top'?id:key),'',meal(x)&&key==='set')).join('')}</div>
  ${amount('총 금액'+(x.qty>1?' · '+x.qty+'개':''),cost(x))}
  ${bar(cancel()+red(s.edit>=0?'변경하기':'주문담기','save'),'f-controls')}</div></div>`
 }
 function review(){
  return `<div class="f-review"><h2>주문 내역을 확인해 주세요</h2>${s.cart.map((x,i)=>line(x,i,true)).join('')}
  ${gross()!==due()?`<p>주문금액 ${money(gross())}　할인·교환권 −${money(gross()-due())}</p>`:''}</div>
  <div class="f-tray">${amount('총 결제금액',due())}
  ${bar(due()?btn('기타결제','other')+btn(s.discount?'할인취소':'할인','discount')+btn(s.points?'✓ 적립신청':'Ⓛ 포인트 적립','points')+btn('현금','cash')+red('신용카드','card'):red('결제','complete'),'f-controls')}</div>`
 }
 const lesson=[
  ['매장식사','버거',names[5],buns[2][0],'세트',names[16],names[32],'주문담기','결제','신용카드','카드 넣기','아니오','영수증출력'],
  ['포장주문','쿠폰·교환권','교환권 바코드 읽히기',ticketLabel,'확인',names[5],names[16],names[32],'주문담기','아니오','결제','결제','영수증출력']]

 // 화면 상태에서 다음 버튼을 찾아 이전 단계로 돌아가도 안내가 따라간다.
 const actions=[
  ['eat','cat 2','product 5','bun 2','set 1','side 16','drink 32','save','review','card','insertCard','complete','print'],
  ['pack','ticket','read','redeem 0','redeemOK','ticketBurger 0','side 16','drink 32','save','menu','review','complete','print']]
 if(local){
  lesson[0][11]='카드 빼기'
  actions[0][11]='takeCard'
 }
 function coach(){
  const g=s.guide
  if(g==null)return
  const x=s.draft
  let step
  if(s.popup){
   if(s.popup==='choose'&&g)step=s.choice===0?4:3
   if(s.popup==='more'&&g)step=9
   if(s.popup==='pointAsk'&&!g)step=11
  }else if(s.page==='place')step=0
  else if(s.page==='menu')step=s.cart.length?(g?10:8):g||s.cat!==2?1:2
  else if(s.page==='detail'&&(g?x.ticket:x.id===5)){
   step=g?(x.ticketBurger!==0?5:x.side!==16?6:x.drink!==32?7:8):
    x.bun!==2?3:x.set!==1?4:x.side!==16?5:x.drink!==32?6:7
  }else if(s.page==='scanTicket'&&g)step=2
  else if(s.page==='review')step=g?11:9
  else if(s.page==='card'&&!g)step=10
  else if(s.page==='collect')step=11
  else if(s.page==='done')step=actions[g].length-1
  if(step==null){
   if(s.page==='processing')for(const button of main.querySelectorAll('.fast button'))button.inert=true
   return
  }
  const control=main.querySelector(`[data-act="${actions[g][step]}"]`)
  if(!control||control.disabled)return
  for(const button of main.querySelectorAll('.fast button')){
   if(button!==control)button.inert=true
  }
  control.classList.add('f-target')
  control.scrollIntoView({block:'nearest'})
  const rect=control.getBoundingClientRect()
  const cue=document.createElement('div')
  cue.className='f-cue'
  cue.innerHTML=`<small>${step+1} / ${actions[g].length}</small><b>[${lesson[g][step]}]</b> 선택${btn('×','stopGuide')}`
  cue.style[rect.top+rect.height/2>innerHeight/2?'top':'bottom']='12vh'
  main.querySelector('.fast').append(cue)
 }
 function scanTicket(){
  const button=main.querySelector('.f-ticket-read')
  if(button.disabled)return
  button.disabled=true
  button.classList.remove('f-target')
  main.querySelector('.f-cue')?.remove()
  const ticket=button.querySelector('.f-ticket')
  function recognize(){
   if(!button.isConnected||!button.classList.contains('f-scanning'))return
   clearTimeout(approvalTimer)
   button.classList.replace('f-scanning','f-recognized')
   ticket.querySelector('.f-ticket-status').textContent='인식 완료'
   approvalTimer=setTimeout(()=>{
    s.choice=null
    s.popup='choose'
    render()
   },1000)
  }
  ticket.addEventListener('animationend',recognize,{once:true})
  button.classList.add('f-scanning')
  // Keep the flow moving if the WebView suppresses animation events.
  approvalTimer=setTimeout(recognize,1600)
 }
 function payScreen(){
  const card=s.page==='card',ticket=s.page==='scanTicket',waiting=s.page==='processing'
  const title=waiting?'결제 승인 중입니다':card?'카드 삽입 대기':ticket?'교환권 바코드를 스캔해 주세요':'결제 바코드를 스캔해 주세요'
  return `<div class="f-pay"><h2>${title}</h2>${amount('결제할금액',due())}
  ${waiting?'<div class="meter"><div></div></div><p>잠시만 기다려 주세요.</p>':card?
  btn('현금IC 우선 결제　'+(s.ic===false?'OFF':'ON'),'ic','f-switch')+
  btn(readerGuide(0)+'<span class="f-proceed">카드 넣기</span>','insertCard','f-reader'):
  ticket?btn(`<span class="f-scanner">바코드</span>
   제품교환권 뒷면의 바코드를<br>키오스크 하단의 스캐너에 읽혀 주세요.
   <span class="f-ticket"><img src="fast-voucher.png" alt="제품교환권 뒷면 오른쪽 아래 바코드" width="424" height="204"><span class="f-ticket-status" role="status"></span></span>
   <span class="f-proceed">교환권 바코드 읽히기</span>`,'read','f-read f-ticket-read'):
  btn('<div class="f-scanner">바코드</div><div class="f-voucher">간편결제<i></i></div><span class="f-proceed">결제 바코드 읽히기</span>','read','f-read')}
  <p>${waiting?'':card?'‘카드 넣기’ 버튼을 눌러 주세요.':ticket?'‘교환권 바코드 읽히기’ 버튼을 눌러 주세요.':'‘결제 바코드 읽히기’ 버튼을 눌러 주세요.'}<small>연습용으로 실제 결제되지 않습니다.</small></p></div>
  ${bar(cancel()+(ticket?btn('키패드','manual'):''),
  'f-controls')}`
 }
 function done(){
  const receipt=print=>`<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#181818" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
   <path d="M19 3H61V66L55 61L49 66L43 61L37 66L31 61L25 66L19 61ZM28 42H52M28 49H52"/>
   <path stroke-width="1.8" d="M35 15L38 27L40 15L42 27L45 15M34 21H46"/>
   <circle cx="61" cy="66" r="13.5" fill="${print?'#09a5dc':'#ed151c'}" stroke="white" stroke-width="1.5"/>
   ${print?'<circle cx="61" cy="66" r="5" stroke="white"/>':'<path d="M57.5 62.5L64.5 69.5M64.5 62.5L57.5 69.5" stroke="white"/>'}
  </svg>`
  return `<div class="f-done"><h2>결제가 완료되었습니다.</h2><b>주문번호</b><strong>${s.orderNo}</strong>
  <p>출력한 주문번호표를 받아가세요.</p><small>${s.toGo?'포장주문':'매장식사'} · ${money(due())}${s.points?' · 포인트 적립 완료':''}</small>
  ${bar(btn(receipt(true)+'영수증출력','print')+btn(receipt(false)+'영수증미출력','again'))}</div>`
 }
 const pop=(title,body,actions=red('확인','back'))=>`<div class="f-mask"><div class="f-pop" role="dialog" aria-modal="true"><h3>${title}</h3>${body}${bar(actions,'f-controls')}</div></div>`
 function modal(){
  switch(s.popup){
  case 'lesson':{
   const steps=lesson[s.lesson].slice()
   if(s.page!=='place')steps[0]=s.toGo?'포장주문':'매장식사'
   return pop('주문 순서',`<ol>${steps.map(k=>`<li>${k}</li>`).join('')}</ol>`,s.page==='place'?cancel()+red('따라하기','guide'):red('확인','back'))
  }
  case 'msg':return pop(s.msg,'')
  case 'restart':return pop('주문을 다시 시작할까요?','선택한 주문이 모두 지워집니다.',cancel()+red('다시하기','again'))
  case 'remove':return pop('주문에서 삭제할까요?',name(s.cart[s.pending]),cancel()+red('삭제','delete'))
  case 'choose':return pop('제품을 선택해주세요',bar(btn(pic(47)+ticketLabel,'redeem 0',s.choice===0?'f-picked':''),'f-pair'),cancel()+red('확인','redeemOK',s.choice==null))
  case 'more':return pop('추가로 입력하실 교환권이 남아있습니까?',`<div class="f-tickets"><b>교환권 종류</b>${s.cart.filter(x=>x.ticket).map(ticketRow).join('')}</div>`,btn('아니오','menu','fb')+red('예','ticket'))
  case 'pointAsk':return pop('포인트 적립',`<div class="f-point">L.POINT</div><p>적립을 하시겠습니까?</p>`,btn('아니오','complete','fb')+red('예','points'))
  case 'points':case 'manual':{
   const points=s.popup==='points'
   const pad=['1','2','3','4','5','6','7','8','9','전체지움','0','지움']
   return pop(points?'핸드폰 번호를 입력해 주세요.':'교환권 번호 입력',`<small>${points?'실제 번호 대신 연습용 숫자 8자리를 입력하세요.':'연습용 번호 16자리를 입력하세요.'}</small>
   <output>${points?'010 '+s.digits.padEnd(8,'_').match(/.{4}/g).join(' '):s.digits.padEnd(16,'_')}</output>
   <div class="f-pad">${pad.map((k,i)=>btn(k,'digit '+i)).join('')}</div>`,cancel()+red('확인','digitsOK',s.digits.length!==(points?8:16)))
  }
  case 'cash':return pop('현금 결제','카운터에서 현금을 지불하는 연습입니다.',cancel()+red('현금 전달','complete'))
  case 'discount':return pop('할인 선택','연습용 할인쿠폰 500원을 적용할까요?',cancel()+red('적용','apply'))
  case 'print':return pop('영수증이 출력되었습니다.',`<p>주문번호 ${s.orderNo}</p>${s.cart.map(x=>`<p>${name(x)} × ${x.qty}　${money(cost(x))}</p>`).join('')}<b>결제금액 ${money(due())}</b>`,red('처음으로','again'))
  default:return ''
  }
 }

 const store=local?createBurgerView({name,choices,cost,due,gross,credit,options,modal,setId}):null
 function renderFast(){
  renderPage()
  if(s.popup==='leave'){
   main.firstElementChild.setAttribute('inert','')
   main.insertAdjacentHTML('beforeend',box('연습 초기화','주문을 취소하고 처음으로 돌아갈까요?',
    btn('취소','back')+red('처음으로','confirmLeave')))
  }
 }
 function renderPage(){
  if(s.page==='advert')return adverts()
  const first=s.page==='place'
  if(local)main.innerHTML=store.render()
  else{
   const pages={place:start,menu,detail:options,review,done}
   const ticketOrder=s.page==='scanTicket'||s.cart.some(x=>x.ticket)||s.guide===1
   const foot=bar(btn('이전','back')+btn('직원호출','staff')+btn(s.large?'기본크기':'화면확대','zoom')+btn('주문안내','lesson '+(ticketOrder?1:0))+btn('고대비','contrast')+btn('음성안내','voice'),'f-foot')
   main.innerHTML=`<div class="fast${theme} ${s.large?'f-large':''} ${s.dark?'f-dark':''}">
   <div class="f-screen" ${s.popup?'inert':''}>${first?homeButton('leave','메인메뉴'):s.page==='detail'?'':head()}
   ${(pages[s.page]||payScreen)()}${s.page==='detail'?'':foot}</div>${modal()}</div>`
  }
  const list=main.querySelector('.f-list,.f-review')
  if(list&&s[s.page+'Y'])list.scrollTop=s[s.page+'Y']
  const cart=main.querySelector('.f-cart')
  const picks=main.querySelector('.gb-picks')
  if(picks)picks.scrollLeft=picks.scrollWidth
  if(local&&s.page==='menu')cart.scrollTop=s.cartY
  else if(cart)cart.scrollLeft=s.page==='detail'?1e6:s.cartY
  coach()
  if(first&&s.guide==null&&!s.paused&&!s.popup)approvalTimer=setTimeout(()=>click('nextAd'),5500)
  if(s.page==='inserting')approvalTimer=setTimeout(()=>{
   s.page='processing'
   render()
  },650)
  if(s.page==='withdrawing')approvalTimer=setTimeout(()=>{
   s.cardInserted=false;s.page='done';render()
  },520)
  if(s.page==='processing'&&!s.popup)approvalTimer=setTimeout(()=>{
   s.orderNo=770+number++%230
   s.page=s.cardInserted?'collect':'done';render()
  },1600)
 }
 function backFast(){
  if(s.guide!=null)return
  s.digits=''
  if(s.popup==='print')return reset('place',mode)
  if(local&&(s.page==='processing'||s.cardInserted))return
  if(s.page==='card'&&s.popup==='points')s.popup='pointAsk'
  else if(s.popup)s.popup=''
  else if(s.page==='place'||s.page==='advert')return reset()
  else if(s.page==='done')return reset('place',mode)
  else if(s.page==='menu')s.popup='restart'
  else if(s.page==='detail')s.page=s.from
  else s.page=({review:'menu',scanTicket:'menu',card:'review',other:'review',processing:'review'})[s.page]||'menu'
  render()
 }
 function open(id,edit=-1,ticket=false){
  s.from=s.page
  s.edit=edit
  s.draft=edit>=0?{...s.cart[edit],tops:[...s.cart[edit].tops]}:{id,qty:1,tops:[],ticket}
  if(meal(s.draft))s.draft.set=1
  s.detailY=0;s.popup='';s.page='detail'
 }
 function toggle(list,i){
  if(list.includes(i))list.splice(list.indexOf(i),1)
  else list.push(i)
 }
 function missing(x){
  if(drink(x)&&x.temp==null)return 'temp'
  if(!burger(x))return ''
  if(x.ticket&&x.ticketBurger==null)return 'ticketBurger'
  if(!x.ticket&&x.bun==null)return 'bun'
  if(x.set==null)return 'set'
  if(x.set&&x.side==null)return 'side'
  if(x.set&&x.drink==null)return 'drink'
  return ''
 }
 function scrollToDessert(group){
  const list=group.parentElement
  list.scrollTop=s.detailY
  const from=list.scrollTop
  const to=Math.min(list.scrollHeight-list.clientHeight,from+group.getBoundingClientRect().top-list.getBoundingClientRect().top)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(to-from)<2){
   list.scrollTop=to
   return
  }
  let frame,start
  function stop(){
   cancelAnimationFrame(frame)
   list.removeEventListener('pointerdown',stop)
   list.removeEventListener('wheel',stop)
  }
  function move(now){
   if(!list.isConnected)return
   if(start===undefined)start=now
   const t=Math.min(1,(now-start)/280)
   list.scrollTop=from+(to-from)*t*t*(3-2*t)
   if(t<1)frame=requestAnimationFrame(move)
   else stop()
  }
  list.addEventListener('pointerdown',stop,{passive:true})
  list.addEventListener('wheel',stop,{passive:true})
  frame=requestAnimationFrame(move)
 }
 function click(a,arg,i=Number(arg)){
  if(local&&['one','other','discount','apply','fold','top','zoom','contrast','voice','staff'].includes(a))return
  const list=main.querySelector('.f-list,.f-review')
  if(list)s[s.page+'Y']=list.scrollTop
  if(s.page==='menu'&&!s.fold)s.cartY=main.querySelector('.f-cart')[local?'scrollTop':'scrollLeft']
  const x=s.draft
  let target=''
  const message=t=>{s.popup='msg';s.msg=t}
  switch(a){
  case 'back':return backFast()
  case 'confirmLeave':return reset()
  case 'beginOrder':s.page='place';break
  case 'again':return reset('place',mode)
  case 'nextAd':case 'prev':s.slide=((s.slide||0)+(a==='prev'?2:1))%3;break
  case 'pause':s.paused=!s.paused;break
  case 'eat':case 'pack':s.toGo=a==='pack';if(s.guide!=null&&s.guide!==Number(s.toGo))s.guide=null;s.page='menu';break
  case 'cat':s.cat=i;s.menuY=0;break
  case 'product':if(i!==5||s.guide===1)s.guide=null;open(i);break
  case 'edit':open(s.cart[i].id,i);break
  case 'fav':s.favs=s.favs||[];toggle(s.favs,x.id);break
  case 'ticketBurger':case 'bun':case 'set':case 'drink':case 'side':case 'temp':
   x[a]=i
   if(a==='set'&&!i){delete x.side;delete x.drink}
   if(a!=='temp')target=missing(x)
   break
  case 'top':toggle(x.tops,i);break
  case 'undo':
   if(Number.isInteger(i))toggle(x.tops,i)
   else{
    delete x[arg]
    if(arg==='bun'||arg==='set'){
     if(!meal(x))delete x.set
     delete x.side;delete x.drink;x.tops=[]
    }
    target=arg
   }
   break
  case 'save':
   target=missing(x)
   if(target){message(target==='ticketBurger'?'버거를 선택해 주세요.':'필수 옵션을 선택해 주세요.');break}
   if(s.edit<0){s.cart.push(x);s.cartY=1e6}
   else s.cart[s.edit]=x
   s.fold=false
   s.page=x.ticket&&s.edit<0?'menu':s.from
   if(x.ticket&&s.edit<0)s.popup='more'
   break
  case 'fold':s.fold=!s.fold;break
  case 'plus':s.cart[i].qty++;break
  case 'minus':s.cart[i].qty--;break
  case 'removeItem':s.pending=i;s.popup='remove';break
  case 'delete':
   s.cart.splice(s.pending,1);s.popup=''
   if(!s.cart.length){s.page='menu';s.points=false;s.discount=0}
   break
  case 'review':s.reviewY=0;s.page='review';break
  case 'ticket':if(s.guide===0)s.guide=null;s.popup='';s.page='scanTicket';break
  case 'read':
   if(s.page==='scanTicket')return scanTicket()
   s.page='processing'
   break
  case 'redeem':s.choice=i;break
  case 'redeemOK':
   if(s.choice===0)open(47,-1,true)
   break
  case 'menu':s.page='menu';s.popup='';break
  case 'points':case 'manual':s.guide=null;s.digits='';s.popup=a;break
  case 'digit':
   if(i===9)s.digits=''
   else if(i===11)s.digits=s.digits.slice(0,-1)
   else if(s.digits.length<(s.popup==='points'?8:16))s.digits+=(i+1)%11
   break
  case 'digitsOK':
   s.digits=''
   if(s.popup==='points'){
    s.points=true;s.popup=''
    if(s.page==='card')s.page='processing'
   }
   else{s.choice=null;s.popup='choose'}
   break
  case 'discount':if(s.discount)s.discount=0;else s.popup='discount';break
  case 'apply':s.discount=500;s.popup='';break
  case 'card':case 'other':s.page=a;break
  case 'ic':s.ic=s.ic===false;break
  case 'insertCard':
   if(local){s.method='신용카드';s.cardInserted=true;s.page='inserting'}
   else if(s.points)s.page='processing'
   else s.popup='pointAsk'
   break
  case 'takeCard':s.page='withdrawing';break
  case 'complete':
   if(local)s.method=s.popup==='cash'?'현금':'교환권'
   s.popup='';s.page='processing';break
  case 'zoom':s.large=!s.large;break
  case 'contrast':s.dark=!s.dark;break
  case 'staff':message('직원 호출을 연습했습니다.');break
  case 'lang':message('한국어로 주문을 연습합니다.');break
  case 'one':s.page='scanTicket';message('연습용 교환권 바코드를 읽혀 주세요.');break
  case 'print':s.guide=null;s.popup='print';break
  case 'guide':s.guide=s.lesson;s.popup='';break
  case 'stopGuide':s.guide=null;break
  case 'lesson':s.lesson=i;s.popup='lesson';break
  case 'voice':
   if(window.speechSynthesis&&speechSynthesis.getVoices().some(v=>v.localService&&v.lang.startsWith('ko'))){
    const u=new SpeechSynthesisUtterance(main.querySelector('.f-screen').innerText)
    u.voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('ko'))
    speechSynthesis.cancel();speechSynthesis.speak(u)
   }else message('이 기기에 한국어 오프라인 음성이 없습니다. 주문안내를 이용해 주세요.')
   break
  default:s.popup=a
  }
  render()
  if(target&&s.guide==null){
   const el=document.getElementById('ff-'+target)
   if(el&&a==='ticketBurger'&&target==='side')return scrollToDessert(el)
   if(el&&el.getBoundingClientRect().bottom>el.parentNode.getBoundingClientRect().bottom)el.scrollIntoView({block:'start'})
  }
 }
 return {render:renderFast,click,back:backFast,due,gross}

}
const fastFood=createFastFood('fast',lotteriaMenu())
const burger=createFastFood('burger',burgerMenu)
