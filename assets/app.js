'use strict'
const groups=tableOrder.categories.map(c=>c.name)
const items=[]
const lists=tableOrder.categories.map(c=>c.items.map(([name,price,photo,steak])=>
 items.push({name,price,photo,steak,category:c})-1))
const names=items.map(i=>i.name)
const prices=items.map(i=>i.price)
const doneness=['레어','미디엄','웰던']
const money=n=>n.toLocaleString('ko-KR')+'원'
const unit=x=>x.extra.reduce((sum,id)=>sum+prices[id],prices[x.id])
const cost=x=>('picks' in x?cafeSelection(x).price:unit(x))*x.qty
const main=document.querySelector('main')
const logo='<span class="logo">테이블<b>오더</b></span>'
function photoStyle(i){
 const n=items[i].photo
 const sheet=tableOrder.sheets[Math.floor(n/9)]
 const rows=sheet==='cans.png'?2:3
 return '--sheet:url('+sheet+');--size:300% '+rows*100+'%;--p:'+n%3*50+'% '+Math.floor(n%9/3)*100/(rows-1)+'%'
}
const picture=i=>'<span class="photo" style="'+photoStyle(i)+'"></span>'
const btn=(label,action,cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(a,b,c='')=>'<div class="row '+c+'">'+a+b+'</div>'
function options(x){
 const parts=[x.id,...x.extra].map((i,j)=>{
  const labels=[]
  if(items[i].steak)labels.push(doneness[x.cook])
  if(j)labels.unshift('+ '+names[i]+' '+money(prices[i]))
  return labels.join(' · ')
 })
 return '<small>'+parts.filter(Boolean).join('<br>')+'</small>'
}
let s,number=0
function reset(page='launcher',mode=''){
 s={page,mode,cat:0,leaf:0,cart:[],menuY:0,cartY:0}
 if(window.KioskDisplay)window.KioskDisplay.tableMode(mode==='table')
 render()
}
function launcher(){
 return '<div class="launcher"><h1><img src="kiosk-wordmark.svg" alt="키오스크"></h1><div class="tiles">'+
 btn('<svg viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><rect x="21" y="3" width="38" height="51" rx="4"/><path d="M29 12H51V33H29ZM32 43H48M28 61H52"/></svg>식당','restaurant','tile dining')+
 btn('<svg viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><rect x="6" y="5" width="68" height="43" rx="5"/><path d="M30 58h20M40 48v10M20 36h40M24 32a16 16 0 0 1 32 0M40 16v-3"/></svg>테이블오더','table','tile')+
 btn('<svg viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M14 21h44v12q0 19-22 19T14 33ZM58 24h5a9 9 0 0 1 0 18h-7M10 59h54M26 13q-5-4 0-10M37 13q-5-4 0-10M48 13q-5-4 0-10"/></svg>카페','cafe','tile coffee')+
 btn('<svg viewBox="0 0 80 64" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 26C9-2 71-2 71 26ZM9 45H71Q71 59 59 59H21Q9 59 9 45ZM9 35H31L43 41L53 35H71M27 16H28M39 12H40M52 17H53"/></svg>패스트푸드','fast','tile fr')+
 btn('<svg viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" aria-hidden="true"><path d="M31 6h18v17h17v18H49v17H31V41H14V23h17Z"/></svg>병원','hospital','tile h-tile')+
 '<div class="tile pending">준비중</div>'.repeat(3)+'</div></div>'
}
const requests=['냅킨','물티슈','앞접시','물','젓가락/숟가락','직원 호출']
function notifyCart(message){
 const notice=document.createElement('div')
 notice.className='notice'
 notice.setAttribute('role','status')
 notice.textContent=message
 main.append(notice)
 setTimeout(()=>notice.remove(),1700)
}
const total=()=>s.cart.reduce((n,x)=>n+cost(x),0)
const sum=()=>row(s.cart.reduce((n,x)=>n+x.qty,0)+'개','<b>'+money(total())+'</b>','total')
function product(i){
 const open='open '+i
 return '<article>'+btn('',open,'photo').replace('<button','<button aria-label="'+names[i]+'" style="'+photoStyle(i)+'"')+
 '<div class="col"><small>'+groups[s.cat]+'</small>'+btn(names[i],open,'name')+row(money(prices[i]),btn('담기',open,'orange round'))+'</div></article>'
}
function cartItem(x,i){
 return '<div class="item"><strong>'+names[x.id]+'</strong>'+options(x)+
 row(btn('변경','edit '+i,'modify'),btn('삭제','delete '+i,'discard'))+
 row(btn('−','minus '+i,'',x.qty===1)+'<b>'+x.qty+'</b>'+btn('+','plus '+i,'',x.qty>=99),'','qty')+
 '<div class="subtotal">'+money(cost(x))+'</div></div>'
}
// 모든 키오스크 상단 바에서 같은 초기화 버튼을 사용한다.
function homeButton(action='restart',label='처음부터'){
 return `<button class="home-button" data-act="${action}" aria-label="${label}" title="${label}">`+
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
  '<path d="M2 11 12 2.5 22 11M5 9v12h5v-7h4v7h5V9"/></svg></button>'
}
function restaurantGrid(){
 const categories=groups.map((name,i)=>btn(name,'cat '+i,i===s.cat?'selected':'')).join('')
 return '<div class="grid restaurant">'+
 row('<strong>식당키오스크</strong>',homeButton(),'counter')+
 '<nav>'+categories+'</nav><div class="menu scroll">'+lists[s.cat].map(product).join('')+'</div>'+
 '<aside>'+row('<b>장바구니</b>',btn('비우기','clear','discard',!s.cart.length),'basket')+
 '<div class="cart scroll">'+(s.cart.map(cartItem).join('')||'<div class="empty">원하는 메뉴의 <b>담기</b>를 눌러 주세요.</div>')+'</div>'+
 row(sum(),btn('주문하기','review','gold order',!s.cart.length),'checkout')+'</aside></div>'
}
function restaurantPayment(){
 const card='<svg viewBox="0 0 128 40"><text x="0" y="29" font-size="26" font-weight="900" font-style="italic" fill="#183c92">VISA</text><circle cx="88" cy="20" r="16" fill="#e22"/><circle cx="107" cy="20" r="16" fill="#f99a12" opacity=".9"/></svg>'
 const talk='<svg viewBox="0 0 90 38" fill="#321e16"><path d="M20 3C-2 3 -4 23 10 28L7 36L19 30C44 31 44 3 20 3Z"/><text x="40" y="27" font-size="27" font-weight="bold">pay</text></svg>'
 const ticket='<svg viewBox="0 0 80 44" stroke="#aa373a" stroke-width="3" fill="none"><path d="M5 4H75V15a7 7 0 0 0 0 14V40H5V29a7 7 0 0 0 0-14Z"/><path d="M55 6V38" stroke-dasharray="4 3"/><path d="M21 14V30M26 14V30M33 14V30M38 14V30M44 14V30"/></svg>'
 const later='<svg viewBox="0 0 72 44" stroke="#284d68" stroke-width="3" fill="none"><path d="M14 41V3H50V15M14 41l7-5 7 5 7-5M21 12H40M21 20H34"/><circle cx="50" cy="28" r="13"/><path d="M50 20V28L57 32"/></svg>'
 return dialog('결제 수단 선택','<div class="body"><div class="methods">'+
 btn('카드결제'+card,'credit')+btn('카카오페이'+talk,'kakao','kakao')+
 btn('모바일쿠폰'+ticket,'coupon')+btn('후불결제'+later,'defer')+
 '</div>'+row('총 결제금액','<b>'+money(total())+'</b>','due')+'</div>',btn('× 닫기','back','gray'),'methods-panel')
}
function scanPayment(){
 const waiting=s.page==='scanning'
 const barcode=s.method==='간편결제'?'결제 QR코드 또는 바코드':s.method==='카카오페이'?'카카오페이 결제 바코드':'모바일쿠폰 바코드'
 const phone='<span class="phone '+(s.method==='카카오페이'?'kakao':'')+'">'+s.method+'<i></i>연습용</span>'
 return box(s.method+' · 모의 결제','<strong class="amount">'+money(total())+'</strong><h2 role="status">'+
 (waiting?'바코드를 확인하고 있습니다.':barcode+'를<br>스캐너에 비춰 주세요.')+'</h2>'+
 (waiting?phone+'<div class="meter"><div></div></div>':btn(phone,'scan','scan'))+
 (waiting?'':'<p>연습할 때는 화면 속 <b>바코드</b>를 터치해 주세요.</p>'),backBtn())
}
function receiptChoice(){
 return box(s.method==='후불결제'?'주문 접수 완료':'결제 완료','<h2>주문번호 '+number+'</h2><p>'+s.method+' · '+money(total())+'</p>'+
 (s.method==='후불결제'?'<p>식사 후 계산대에서 결제해 주세요.</p>':'')+
 '<h2>영수증을 발급하시겠습니까?</h2><div class="answers">'+btn('예','receipt','gold')+btn('아니오','reset','gray')+'</div>')
}
function grid(){
 if(s.mode==='restaurant')return restaurantGrid()
 return '<div class="grid"><nav>'+logo+groups.map((g,i)=>btn(g,'cat '+i,i===s.cat?'selected':'')).join('')+
 row(btn('♟<br>직원호출','staff','orange'),btn('☷<br>주문내역','list','green'))+'</nav>'+
 '<div class="menu scroll">'+lists[s.cat].map(product).join('')+'</div><aside>'+
 row('▰ 1-1',homeButton(),'table')+row('<b>장바구니</b>',btn('비우기','clear','discard',!s.cart.length),'basket')+
 '<div class="cart scroll">'+(s.cart.map(cartItem).join('')||'<div class="empty">담은 메뉴가 없습니다.<br>메뉴에서 <b>담기</b>를<br>눌러 주세요.</div>')+'</div>'+
 sum()+btn('✓ 주문하기','review','gold order',!s.cart.length)+'</aside></div>'
}
const backBtn=()=>btn('이전','back','gray')
const dialog=(title,body,foot='',cls='')=>'<div class="overlay"><section role="dialog" aria-label="'+title+'" class="'+cls+'"><header>'+title+btn('×','back')+'</header>'+body+(foot?'<footer>'+foot+'</footer>':'')+'</section></div>'
const box=(title,body,foot)=>dialog(title,'<div class="body">'+body+'</div>',foot)
function detail(){
 const x=s.draft,i=x.id
 const choices=items[i].category.pair.map(name=>names.indexOf(name)).filter(j=>j>=0&&j!==i)
 let content='<div class="split"><div class="summary">'+picture(i)+'<p><b>'+names[i]+'</b><br>'+money(prices[i])+'</p></div><div class="options scroll">'
 if(items[i].steak)content+='<b>굽기 선택</b><p>'+doneness.map((d,j)=>btn(d,'cook '+j,'choice '+(j===x.cook?'selected':''))).join('')+'</p>'
 if(choices.length)content+='<p>함께 먹을 메뉴를 선택할 수 있습니다.</p>'+choices.map(j=>btn(picture(j)+names[j]+'<br>+ '+money(prices[j]),'extra '+j,'choice '+(x.extra.includes(j)?'selected':''))).join('')
 content+='</div></div>'
 const simple=!choices.length&&!items[i].steak
 if(simple)content='<div class="options simple-product">'+picture(i)+'<div><h2>'+names[i]+'</h2>'+money(prices[i])+'</div></div>'
 return dialog('상품정보',content,row(btn('−','less','',x.qty===1)+'<b>'+x.qty+'</b>'+btn('+','more','',x.qty>=99),'','qty')+'<b>'+money(cost(x))+'</b>'+btn('× 닫기','back','gray')+btn(s.edit<0?'장바구니 담기':'변경하기','save','gold'),simple?'detail compact':'detail')
}
const paths=['M24 34V9a4 4 0 0 1 8 0v16q20 -1 20 10l-5 20H25L10 34q-1 -9 14 0M13 16a15 15 0 0 1 30 0','M3 10H61V53H3ZM3 20H61V26H3Z M10 43H25','M5 5H59V59H5ZM12 19H26M19 12V26M38 19H52M12 38L25 51M12 51L25 38M38 44H52M45 37H46M45 51H46']
const icon=i=>'<svg viewBox="0 0 64 64" fill="none" stroke="white" stroke-width="3"><path d="'+paths[i]+'"/></svg>'
const bill=()=>s.cart.map(x=>row('<div>'+names[x.id]+options(x)+'</div>',x.qty+'개 · '+money(cost(x)),'bill')).join('')+sum()
function startSplit(){
 s.portions=[]
 for(const x of s.cart){
  for(let n=0;n<x.qty;n++){
   for(const id of [x.id,...x.extra]){
    s.portions.push({id,price:prices[id],detail:options({...x,id,extra:[]})})
   }
  }
 }
 s.payments=[]
 s.selected=[]
 s.splitY=0
 s.page='split'
}
const subtotal=ids=>ids.reduce((v,k)=>v+s.portions[k].price,0)
const paidTotal=()=>s.payments.reduce((v,ids)=>v+subtotal(ids),0)
function splitScreen(){
 const tiles=s.portions.map(({id,price,detail},k)=>{
  const paid=s.payments.some(ids=>ids.includes(k))
  const selected=s.selected.includes(k)
  return btn(picture(id)+'<b>'+names[id]+'</b>'+detail+money(price)+
   '<strong>'+(paid?'결제 완료':selected?'✓ 선택됨':'선택')+'</strong>','pick '+k,
   'portion '+(paid?'paid':selected?'picked':''),paid)
 }).join('')
 return dialog('더치페이 · 지금 결제할 음식을 선택해 주세요',
  '<div class="portions scroll">'+tiles+'</div>',
  btn('이전','back','gray')+'<span>남은 금액 '+money(total()-paidTotal())+'</span>'+
  btn('선택 결제 '+money(subtotal(s.selected)),'begin','gold',!s.selected.length),'divide')
}
function payment(){
 if(s.mode==='restaurant')return restaurantPayment()
 const methods=btn(icon(1)+'카드결제','credit','gold')+
  btn(icon(2)+'더치페이','split','gold')+btn(icon(0)+'후불 주문하기','later','gold')
 return box('주문&결제','<b>주문 금액 '+money(total())+'</b><h2>주문&결제 방법을 선택해주세요.</h2><div class="pay">'+methods+'</div>')
}
let approvalTimer
// 리더기 앞판이 카드의 아래쪽을 가리도록 겹쳐 그린다.
function readerGuide(phase){
 const arrow=phase===2?'M0 0V-60m-16 16 16-16 16 16':'M0 0V60m-16-16 16 16 16-16'
 return `<svg class="reader" viewBox="0 0 420 400" aria-hidden="true">
 <defs>
  <linearGradient id="plastic" x2="0" y2="1">
   <stop stop-color="#55595e"/><stop offset=".08" stop-color="#34363a"/><stop offset="1" stop-color="#17191c"/>
  </linearGradient>
  <linearGradient id="bevel" x2="0" y2="1">
   <stop stop-color="#252629"/><stop offset=".25" stop-color="#6b6d71"/><stop offset="1" stop-color="#45484b"/>
  </linearGradient>
  <linearGradient id="blue" x2="1" y2="1">
   <stop stop-color="#2383e1"/><stop offset=".7" stop-color="#104b9e"/><stop offset="1" stop-color="#062c69"/>
  </linearGradient>
  <linearGradient id="chip" x2="1" y2="1">
   <stop stop-color="#ffda78"/><stop offset=".45" stop-color="#fff4bc"/><stop offset="1" stop-color="#db9729"/>
  </linearGradient>
  <clipPath id="opening"><rect width="420" height="273"/></clipPath>
 </defs>
 <ellipse cx="210" cy="385" rx="181" ry="10" fill="#20394c" opacity=".12"/>
 <path d="M20 293L37 254Q39 247 50 247H370Q381 247 383 254L400 293Z" fill="url(#bevel)" stroke="#232529" stroke-width="3"/>
 <rect x="122" y="261" width="176" height="19" rx="6" fill="#08090b" stroke="#ffb500" stroke-width="5"/>
 <circle cx="63" cy="270" r="6" fill="#38ef80" stroke="#253d2b" stroke-width="2"/>
 <circle cx="83" cy="270" r="6" fill="#a6332e" stroke="#492625" stroke-width="2"/>
 <g clip-path="url(#opening)">
  <g class="practice-card">
   <rect x="140" y="8" width="140" height="222" rx="13" fill="url(#blue)"/>
   <path d="M140 120Q236 109 280 18V72Q219 136 140 152Z" fill="#fff" opacity=".12"/>
   <path d="M140 164Q226 148 280 92" fill="none" stroke="#fff" opacity=".28" stroke-width="2"/>
   <text x="157" y="40" font-size="18" font-weight="bold" fill="white">연습용 카드</text>
   <path d="M202 211h16l-8 9Z" fill="white"/>
   <g transform="translate(224 165)" stroke="#936216" stroke-width="1.2">
    <rect width="32" height="39" rx="6" fill="url(#chip)"/>
    <path d="M0 12H10V0M0 26H10V12M10 26V39M22 0V39M22 12H32M22 26H32M10 8H22M10 31H22" fill="none"/>
   </g>
  </g>
 </g>
 <rect x="20" y="287" width="380" height="98" rx="13" fill="url(#plastic)" stroke="#1a1b1e" stroke-width="3"/>
 <rect x="30" y="296" width="360" height="80" rx="8" fill="none" stroke="#55585b"/>
 <path d="M85 376V311Q85 305 91 305H329Q335 305 335 311V376" fill="none" stroke="#16171a" stroke-width="2"/>
 <text x="210" y="349" text-anchor="middle" fill="#f0f2f5" font-size="23" font-weight="bold">IC 카드 리더기</text>
 ${phase===1?'':`<g class="direction" fill="none" stroke="#df5209" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
 <path transform="translate(98 ${phase?178:158})" d="${arrow}"/><path transform="translate(322 ${phase?178:158})" d="${arrow}"/></g>`}
 </svg>`
}
function cardPayment(){
 const divided=s.method==='더치페이'
 const amount=divided?subtotal(s.selected):total()
 const phase=['insert','processing','remove'].indexOf(s.page)
 const paid=(divided?paidTotal():0)+(phase===2?amount:0)
 const steps=['카드 삽입','승인 요청','카드 제거'].map((label,k)=>
  '<span class="'+(phase===k?'current':phase>k?'completed':'')+'">'+(phase>k?'✓':k+1)+' '+label+'</span>').join('')
 const messages=['카드를 넣어 주세요.','승인 중입니다.','카드를 빼 주세요.']
 const hints=['금색 칩이 있는 쪽부터<br>리더기 위쪽 홈에 넣습니다.','승인이 끝날 때까지<br>카드를 빼지 마세요.','승인되었습니다.<br>카드를 위로 뽑아 주세요.']
 const split=divided?'<p>더치페이 '+(s.payments.length+1)+'차 · '+s.selected.length+'개<br>남은 금액 '+money(total()-paid)+'</p>':''
 const action=phase===2?'next':'approve'
 const label=phase===2?'카드 빼기':'카드 넣기'
 const control=phase===1?'<div class="meter"><div></div></div>':btn(label,action,'reader-action')
 const guide=phase===1?'<div class="diagram">'+readerGuide(phase)+'</div>':
  '<button class="diagram" aria-label="'+label+'" data-act="'+action+'">'+readerGuide(phase)+'</button>'
 return dialog('가상 카드결제 · 실제 청구 없음','<div class="body"><div class="steps">'+steps+'</div>'+
  '<div class="reader-layout '+s.page+'">'+guide+'<div class="instructions"><strong class="amount">'+money(amount)+
  '</strong>'+split+'<h2 role="status">'+messages[phase]+'</h2><p>'+hints[phase]+'</p>'+control+'</div></div></div>',
  phase===1?btn('승인 요청 취소','back','gray'):backBtn(),'payment-guide')
}
function modal(){
 switch(s.page){
 case 'detail':return detail()
 case 'restart':return box('연습 초기화','선택한 메뉴를 지우고 처음부터 시작할까요?',backBtn()+btn('처음으로','reset','gold'))
 case 'staff':return box('직원호출','<h2>필요한 항목을 선택해 주세요.</h2><div class="requests">'+requests.map((t,i)=>btn(t,'request '+i,'choice')).join('')+'</div>',btn('× 닫기','back','gray'))
 case 'requested':return box('요청 완료','<h2>'+requests[s.request]+' 요청을 접수했습니다.</h2>연습용으로 실제 전송되지 않습니다.',btn('확인','back','gold'))
 case 'delete':return box('메뉴 삭제','<h2>'+names[s.cart[s.pending].id]+' '+s.cart[s.pending].qty+'개를 삭제할까요?</h2>'+options(s.cart[s.pending]),backBtn()+btn('삭제하기','confirmDelete','orange round'))
 case 'clear':return box('장바구니 비우기','<h2>담은 메뉴를 모두 삭제할까요?</h2>'+sum(),backBtn()+btn('모두 삭제','confirmClear','orange round'))
 case 'review':return box('주문 확인','메뉴와 수량을 확인해 주세요.'+bill(),btn('× 닫기','back','gray')+btn('결제 방법 선택','pay','gold'))
 case 'list':return box('주문내역',s.cart.length?bill():'담은 메뉴가 없습니다.',backBtn())
 case 'pay':return payment()
 case 'split':return splitScreen()
 case 'undo':return box('더치페이 취소','<h2>진행한 가상 결제를 모두 취소할까요?</h2>취소하면 결제 방법 선택으로 돌아갑니다.',btn('계속 결제','back','gray')+btn('전체 취소','undoAll','orange round'))
 case 'insert':case 'processing':case 'remove':return cardPayment()
 case 'mobile':case 'scanning':return scanPayment()
 case 'defer':return box('후불결제','<h2>'+money(total())+'</h2>식사 후 계산대에서 결제하시겠습니까?',backBtn()+btn('주문 확정','confirmLater','gold'))
 case 'done':
 if(s.mode==='restaurant')return receiptChoice()
 return dialog('주문내역','<div class="body">감사합니다. 주문 접수가 완료되었습니다.<h2>주문번호 '+number+'</h2>'+bill()+'</div>',
  btn('영수증 요청','receipt','gray')+btn('다시하기','table','gold')+homeButton('reset','메인메뉴'),'table-done')
 case 'receipt':
 if(s.mode==='restaurant')return box('영수증 출력 완료','<h2 role="status">영수증이 출력되었습니다.</h2><p>아래 출력구에서 영수증을 받아 주세요.</p>'+btn('처음으로','reset','gold'))
 return box('영수증 요청 완료','<h2 role="status">영수증 요청이 완료되었습니다.</h2>'+btn('처음으로','reset','gold'))
 default:return ''
 }
}
function render(){
 clearTimeout(approvalTimer)
 if(s.mode==='hospital')return hospital.renderScreen()
 if(s.mode==='fast')return fastFood.render()
 if(s.page==='scanning')approvalTimer=setTimeout(()=>{finish();render()},2200)
 if(s.page==='processing')approvalTimer=setTimeout(()=>{s.page='remove';render()},2200)
 if(s.mode==='cafe')return renderCafe()
 if(s.page==='launcher'){main.innerHTML=launcher();return}
 main.innerHTML=s.page==='home'?btn('<b>주문</b>하시려면 <b>화면</b>을 <b>터치</b>해 주세요.'+(s.mode==='restaurant'?'<span class="logo">식당<b>키오스크</b></span>':logo),'start','home')+btn('‹ 키오스크 선택','reset','exit'):grid()+modal()
 if(s.page!=='home'){
 if(s.page==='split')document.querySelector('.portions').scrollTop=s.splitY
 document.querySelector('.menu').scrollTop=s.menuY
 document.querySelector('.cart').scrollTop=s.cartY
 if(s.page!=='menu')document.querySelector('.grid').inert=true

 }
}
function finish(){number++;s.page='done'}
function back(){
 if(s.mode==='hospital')return hospital.back()
 if(s.mode==='fast')return fastFood.back()
 if(s.mode==='cafe')return cafeBack()
 switch(s.page){
 case 'launcher':return
 case 'home':return reset()
 case 'menu':s.page='restart';break
 case 'receipt':s.page='done';break
 case 'done':reset();return
 case 'processing':case 'remove':s.page='insert';break
 case 'insert':
 s.page=s.method==='더치페이'?'split':'pay'
 break
 case 'mobile':case 'defer':s.page='pay';break
 case 'scanning':s.page='mobile';break
 case 'pay':s.page='review';break
 case 'split':s.page=s.payments.length?'undo':'pay';break
 case 'undo':s.page='split';break
 default:s.page='menu'
 }
 render()
}
main.addEventListener('pointerdown',e=>{
 const button=e.target.closest('button')
 if(!button||button.disabled||button.matches('.f-ticket-read')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const tap=document.createElement('span')
 tap.className='tap'
 tap.style.cssText='width:46px;height:46px;left:'+(e.clientX-23)+'px;top:'+(e.clientY-23)+'px'
 document.body.append(tap)
 setTimeout(()=>tap.remove(),180)
})
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const [a,arg]=b.dataset.act.split(' '),i=Number(arg)
 if(a==='hospital')return reset('lobby','hospital')
 if(s.mode==='hospital')return hospital.click(a,arg)

 if(a==='cafe')return reset('menu','cafe')
 if(a==='fast')return reset('advert','fast')
 if(s.mode==='fast')return fastFood.click(a,arg,i)
 if(s.mode==='cafe')return cafeClick(a,arg,i)
 const y=document.querySelector('.options')?.scrollTop||0
 if(s.page==='menu'){
 s.menuY=document.querySelector('.menu').scrollTop
 s.cartY=document.querySelector('.cart').scrollTop
 }
 switch(a){
 case 'reset':return reset()
 case 'back':return back()
 case 'restaurant':case 'table':return reset('home',a)
 case 'kakao':case 'coupon':s.method=a==='kakao'?'카카오페이':'모바일쿠폰';s.page='mobile';break
 case 'scan':s.page='scanning';break
 case 'confirmLater':s.method='후불결제';finish();break
 case 'request':s.request=i;s.page='requested';break
 case 'start':s.page='menu';break
 case 'cat':s.cat=i;s.menuY=0;break
 case 'open':case 'edit':
 s.edit=a==='edit'?i:-1
 s.draft=a==='edit'?JSON.parse(JSON.stringify(s.cart[i])):{id:i,qty:1,cook:1,extra:[]}
 s.page='detail';break
 case 'more':s.draft.qty++;break
 case 'less':s.draft.qty--;break
 case 'cook':s.draft.cook=i;break
 case 'extra':{
 const list=s.draft.extra
 if(list.includes(i))list.splice(list.indexOf(i),1)
 else list.push(i)
 break
 }
 case 'save':
 if(s.edit<0){s.cart.push(s.draft);s.cartY=1e7}
 else s.cart[s.edit]=s.draft
 s.page='menu';break
 case 'delete':s.pending=i;s.page='delete';break
 case 'confirmDelete':s.cart.splice(s.pending,1);s.page='menu';break
 case 'confirmClear':s.cart=[];s.page='menu';break
 case 'plus':s.cart[i].qty++;break
 case 'minus':s.cart[i].qty--;break
 case 'later':s.method='후불';finish();break
 case 'split':startSplit();break
 case 'undoAll':s.payments=[];s.selected=[];s.page='pay';break
 case 'pick':
 s.splitY=document.querySelector('.portions').scrollTop
 if(s.selected.includes(i))s.selected=s.selected.filter(k=>k!==i)
 else s.selected.push(i)
 break
 case 'begin':case 'credit':s.method=a==='begin'?'더치페이':'카드결제';s.page='insert';break
 case 'approve':s.page='processing';break
 case 'next':
 if(s.method==='더치페이'){
  s.payments.push(s.selected)
  s.selected=[]
  s.splitY=0
  if(paidTotal()<total()){s.page='split';break}
 }
 finish()
 break
 default:s.page=a
 }
 render()
 if(a==='save')notifyCart(names[s.draft.id]+' '+s.draft.qty+'개를 '+(s.edit<0?'담았습니다.':'변경했습니다.'))
 if(a==='confirmClear'||a==='confirmDelete')notifyCart('삭제했습니다.')
 if(s.page==='detail'){
  const panel=document.querySelector('.options')
  panel.scrollTop=y
 }
}
reset()
