'use strict'
// 국제버거 메뉴 번호는 공통 주문 과정의 버거, 사이드, 음료, 세트 구간에 맞춘다.
const burgerMenu=(()=>{
 const names=[],prices=[],photos=[]
 function add(id,name,price,photo){
  names[id]=name
  prices[id]=price
  photos[id]=photo
 }
 const burgers=[5,1,2,3,4,6]
 const sets=burgers.map((id,i)=>{
  const label=['비프버거','치즈버거','치킨버거','더블버거','새우버거','더블치즈버거'][i]
  const n=[4800,5300,5100,6900,5500,7400][i]
  add(id,label,n,i)
  add(40+i,label+' 세트',n+2400,i)
  return 40+i
 })
 add(47,names[40],prices[40],0)
 add(16,'감자튀김',2000,6)
 add(17,'어니언링',2500,7)
 add(18,'치킨너겟',2900,8)
 add(19,'치즈스틱',2800,28)
 add(20,'코울슬로',2000,29)
 add(21,'치킨윙',3900,30)
 add(22,'아이스크림',1500,12)
 add(23,'초코아이스',2500,13)
 add(24,'초코쿠키',1500,14)
 add(25,'애플파이',2200,15)
 add(50,'제로콜라',1700,32)
 add(51,'제로콜라 (대)',2000,32)
 add(32,'콜라',1700,9)
 add(33,'사이다',1700,10)
 add(34,'오렌지주스',2200,11)
 add(35,'아이스티',2000,26)
 add(36,'레몬에이드',2600,27)
 add(37,'콜라 (대)',2000,9)
 add(38,'사이다 (대)',2000,10)
 add(39,'밀크셰이크',3200,31)
 add(48,'아메리카노',2200,24)
 add(49,'카페라떼',3000,25)
 const categories=['세트','추천메뉴','버거','사이드','음료·커피','디저트','즐겨찾기']
 const drinks=[32,33,50,37,38,51,34,35,36,39]
 const lists=[sets,[40,41,2,4,16,25],burgers,[16,17,18,19,20,21],[...drinks,48,49],[22,23,24,25]]
 const buns=[['통밀빵',500],['버터빵',400],['변경안함',0]]
 const fees=(start,end)=>prices.slice(start,end).map(n=>Math.max(0,n-prices[start]))
 const ticketBurgers=burgers.map(id=>[names[id],prices[id]-prices[5],id])
 function photo(n){
  if(n===6||n===32)return '<span class="gb-photo '+(n===6?'gb-fries':'gb-zero')+'"></span>'
  return `<span class="gb-photo gb-sheet${n>>4}" style="background-position:${n%4*100/3}% ${Math.floor(n%16/4)*100/3}%"></span>`
 }
 function pic(id){
  const food=photo(photos[id])
  return '<span class="f-pic">'+(id>=40&&id<48?'<span class="gb-meal">'+photo(6)+photo(9)+food+'</span>':food)+'</span>'
 }
 function banner(i){
  const id=[2,41,25][i]
  return `<span class="f-banner slide${i}"><span class="gb-copy"><small><img src="gas-wing.svg" alt=""> 국제버거</small><strong>${names[id]}</strong><b>${prices[id].toLocaleString('ko-KR')}원</b></span>${pic(id)}<span class="gb-start">화면을 눌러 주문하기　→</span></span>`
 }
 return {names,prices,categories,lists,buns,sideFees:fees(16,26),drinks,drinkFees:drinks.map(id=>prices[id]-prices[32]),ticketBurgers,pic,banner,
  setId:id=>sets[burgers.indexOf(id)]??id,
  bread:i=>'<span class="f-pic">'+photo([23,22,21][i])+'</span>'}
})()

// 국제버거 전용 화면. 주문 상태와 필수 선택 검사는 fast.js에서 두 매장이 공유한다.
function createBurgerView({name,choices,cost,due,gross,credit,options,modal,setId}){
 const {names,prices,categories,lists,pic,banner,ticketBurgers}=burgerMenu
 const mark='<img src="gas-wing.svg" alt="">'
 const brand='<span class="gb-brand">'+mark+'국제버거</span>'
 const primary=(label,key,disabled=false)=>btn(label,key,'gb-primary',disabled)
 const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
 const coupon=icon('M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 8v1m0 3v1m0 3v1')
 const tick=icon('M4 12l5 5L20 6')
 const card=icon('M2 5h20v14H2zM2 10h20M6 15h3')
 const cash=icon('M2 5h20v14H2zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 12h.2M19 12h.2')
 const point=icon('M9 17V7h4a3 3 0 0 1 0 6H9M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0')
 const place=()=>s.toGo?'포장주문':'매장식사'
 const count=()=>s.cart.reduce((n,x)=>n+x.qty,0)
 function header(){
  const home=['place','menu','done'].includes(s.page)
  const locked=s.page==='processing'||s.cardInserted
  return '<div class="gb-head">'+(locked||home?'':btn('‹ 이전','back'))+brand+
   (s.page==='menu'?btn('다시하기','restart'):s.page==='place'||locked?'':place())+
   (home?homeButton('leave','메인메뉴'):'<span class="mission-space"></span>')+'</div>'
 }
 function start(){
  return '<div class="gb-place">'+banner(s.slide||0)+'<div class="gb-rotate">'+btn('‹','prev')+btn(s.paused?'재생':'일시정지','pause')+btn('›','nextAd')+'</div><h2>어디에서 드시나요?</h2><div class="gb-pair">'+
   btn(icon('M3 11h18M6 11v9m12-9v9M4 8h16M8 8V6a4 4 0 0 1 8 0v2')+'매장식사','eat')+
   btn(icon('M5 7h14l2 14H3ZM9 10V5a3 3 0 0 1 6 0v5')+'포장주문','pack')+'</div><div class="gb-lessons">'+btn('세트 주문 순서','lesson 0')+btn('교환권 사용 순서','lesson 1')+'</div></div>'
 }
 const itemOptions=x=>choices(x).filter(v=>!['ticketBurger','set'].includes(v[2])).map(v=>v[0]).join(' · ')
 function line(x,i){
  const id=x.ticket?ticketBurgers[x.ticketBurger][2]:x.id
  const sub=itemOptions(x)
  return '<div class="gb-item">'+pic(x.set?setId(id):id)+'<div><b>'+name(x)+'</b><small>'+sub+'</small>'+btn('옵션 변경','edit '+i)+'</div><div class="gb-qty">'+btn('−','minus '+i,'',x.qty===1)+'<b>'+x.qty+'</b>'+btn('+','plus '+i)+'</div><strong>'+money(cost(x))+'</strong>'+btn('×','removeItem '+i)+'</div>'
 }
 function menu(){
  const ids=lists[s.cat]||s.favs||[]
  const tiles=ids.map(id=>btn(pic(id)+'<span>'+names[id]+'</span><b>'+money(prices[id])+'</b>','product '+id)).join('')
  return '<div class="f-menu"><div class="f-cats">'+categories.map((t,i)=>btn(t,'cat '+i,i===s.cat?'fr':'')).join('')+'</div><div class="f-list">'+(tiles||'<p>메뉴에서 ☆를 눌러 즐겨찾기에 담아 주세요.</p>')+'</div></div>'+
   '<div class="gb-basket"><div class="gb-flex"><b>장바구니 <em>'+count()+'</em></b><span>'+place()+'</span></div>'+
   '<div class="f-cart">'+(s.cart.map(line).join('')||'<p>메뉴를 선택하면 이곳에 담깁니다.</p>')+'</div>'+
   '<div class="gb-actions">'+btn(coupon+'쿠폰 · 교환권','ticket')+primary(money(due())+'　결제 ›','review',!s.cart.length)+'</div></div>'
 }
 function detail(groups){
  const x=s.draft
  const favorite=x.ticket?'':btn((s.favs||[]).includes(x.id)?'★':'☆','fav','gb-fav')
  const selected=choices(x).map(([label,fee,key,id])=>{
   const fixed=key==='set'&&x.id>=40
   const image=key==='bun'?burgerMenu.bread(x.bun):pic(id)
   return btn(image+label+(fee?' +'+money(fee):'')+(fixed?'':' ×'),'undo '+key,'',fixed)
  }).join('')
  return '<div class="f-detail">'+header()+'<div class="f-list"><div class="gb-product">'+pic(x.id)+'<div><b>'+(x.ticket?'버거 세트 교환권':names[x.id])+'</b><br>'+money(prices[x.id])+'</div>'+favorite+'</div>'+groups+'</div>'+
   '<div class="gb-checkout">'+(selected?'<div class="gb-picks">'+selected+'</div>':'')+
   '<div class="gb-flex">총 금액<strong>'+money(cost(x))+'</strong></div><div class="gb-pair">'+btn('취소','back')+primary(s.edit>=0?'변경하기':'주문담기','save')+'</div></div></div>'
 }
 function review(){
  return '<div class="gb-heading"><h2>주문 내역 확인</h2>'+count()+'개</div><div class="f-review">'+s.cart.map(line).join('')+'</div>'+
   '<div class="gb-checkout">'+(credit()?'<div class="gb-flex">주문 금액 <b>'+money(gross())+'</b></div><div class="gb-flex">교환권 사용 <b>−'+money(credit())+'</b></div>':'')+
   '<div class="gb-flex">결제 금액 <strong>'+money(due())+'</strong></div>'+
   (due()?btn(point+(s.points?'포인트 적립 신청 완료':'포인트 적립')+'　›','points','gb-points')+
   '<div class="gb-pair">'+btn(cash+'현금','cash')+primary(card+'신용카드','card')+'</div>':primary('결제','complete'))+'</div>'
 }
 function scanner(){
  return '<div class="gb-center"><h2>쿠폰 · 교환권 사용</h2><p>아래 교환권을 눌러 바코드를 읽혀 주세요.</p>'+
   btn('<span class="f-ticket"><span class="gb-voucher">'+brand+'<b>버거 세트 교환권</b><span>연습용 · 1매</span><i></i></span><span class="f-ticket-status" role="status"></span></span><span class="gb-sensor"></span>교환권 바코드 읽히기','read','f-ticket-read')+btn('번호 직접 입력','manual')+'</div>'
 }
 function pay(){
  const processing=s.page==='processing'
  const meter='<div class="meter"><div></div></div>'
  if(processing&&!s.cardInserted)return '<div class="gb-center">'+meter+'<h2>결제 승인 중입니다</h2></div>'
  const titles={card:'카드를 넣어 주세요',inserting:'카드를 넣고 있습니다',processing:'결제 승인 중입니다',collect:'카드를 빼 주세요',withdrawing:'카드를 꺼내고 있습니다'}
  const take=s.page==='collect'
  const reader=take?btn(readerGuide(2)+'카드 빼기','takeCard','gb-insert remove'):
   s.cardInserted?'<div class="gb-insert gb-held '+s.page+'">'+readerGuide(1)+'</div>':
   btn(readerGuide(0)+'카드 넣기','insertCard','gb-insert')
  return '<div class="gb-center"><h2 role="status">'+titles[s.page]+'</h2><strong>'+money(due())+'</strong>'+reader+
   (processing?meter+'<b>카드를 빼지 말고 기다려 주세요.</b>':take?'<b>결제가 완료되었습니다. 카드를 눌러 주세요.</b>':'<small>연습용으로 실제 결제되지 않습니다.</small>')+'</div>'
 }
 function done(){
  return '<div class="gb-center gb-finish"><div class="gb-seal">'+tick+'</div><h2>주문이 완료되었습니다</h2><div class="gb-stub">주문번호<strong>'+s.orderNo+'</strong><div>'+place()+'　·　'+money(due())+(s.points?'　·　적립 완료':'')+'</div></div><b>영수증을 출력할까요?</b><div class="gb-pair">'+btn('출력 안 함','again')+primary('영수증 출력','print')+'</div></div>'
 }
 function receipt(){
  const rows=s.cart.map(x=>{
   const options=itemOptions(x.bun===2?{...x,bun:null}:x)
   return `<div class="gb-paper-row"><b>${name(x)}</b><span>${x.qty}</span><span>${money(cost(x))}</span>
    ${options?'<small>'+options+'</small>':''}</div>`
  }).join('')
  return `<div class="f-mask gb-print" role="dialog" aria-modal="true" aria-label="국제버거 영수증">
   <div class="gb-print-scroll"><div class="gb-receipt">
    <div class="gb-paper-number">주문번호<strong>${s.orderNo}</strong></div>
    <div class="gb-paper-name">국제버거</div>
    <div class="gb-paper-meta">${place()} · 영수증</div>
    <div class="gb-paper-row gb-paper-label"><span>메뉴</span><span>수량</span><span>금액</span></div>
    ${rows}
    ${credit()?'<div class="gb-paper-sum">교환권<span>−'+money(credit())+'</span></div>':''}
    <div class="gb-paper-sum gb-paper-total">결제 금액<b>${money(due())}</b></div>
    ${s.points?'<div>포인트 적립 완료</div>':''}
    <div class="gb-paper-end">이용해 주셔서 감사합니다.<small>연습용 영수증</small></div>
   </div></div>
   ${primary('처음으로','again')}
  </div>`
 }
 function popup(){
  const dialog=(title,body,buttons)=>'<div class="f-mask"><div class="f-pop gb-dialog" role="dialog"><h3>'+title+'</h3>'+body+'<div class="gb-pair">'+buttons+'</div></div></div>'
  const cancel=btn('취소','back')
  switch(s.popup){
   case 'choose':return dialog('교환권을 선택해 주세요',btn(pic(47)+'버거 세트 교환권'+(s.choice===0?tick:''),'redeem 0','gb-redeem'+(s.choice===0?' chosen':'')),cancel+primary('확인','redeemOK',s.choice==null))
   case 'more':return dialog('교환권을 더 사용하시겠어요?',s.cart.filter(x=>x.ticket).map(x=>'<div class="gb-flex">'+coupon+name(x)+'<b>'+money(prices[x.id])+'</b></div>').join(''),btn('아니오','menu')+primary('예','ticket'))
   case 'print':return receipt()
   default:return modal()
  }
 }
 const pages={place:start,menu,detail:options,review,scanTicket:scanner,card:pay,inserting:pay,processing:pay,collect:pay,withdrawing:pay,done}
 function render(){
  return '<div class="fast gb-store"><div class="f-screen" '+(s.popup?'inert':'')+'>'+(s.page==='detail'?'':header())+pages[s.page]()+'</div>'+popup()+'</div>'
 }
 return {render,detail}
}
