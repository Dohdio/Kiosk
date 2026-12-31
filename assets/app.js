'use strict'
const groups=tableOrder.categories.map(c=>c.name)
const items=[]
const lists=tableOrder.categories.map(c=>c.items.map(([name,price,photo,steak])=>
 items.push({name,price,photo,steak,category:c})-1))
const names=items.map(i=>i.name)
const prices=items.map(i=>i.price)
const doneness=['레어','미디엄','웰던']
const money=n=>n.toLocaleString('ko-KR')+'원'
const cost=x=>('picks' in x?cafeSelection(x).price:prices[x.id])*x.qty
const main=document.querySelector('main')
const logo='<span class="logo">테이블<b>오더</b></span>'
function photoStyle(i){
 const n=items[i].photo
 const sheet=tableOrder.sheets[Math.floor(n/9)]
 const rows=sheet==='cans.png'?2:3
 // specials 가운데 줄 아래로 비치는 다음 줄의 접시 테두리를 가린다.
 const edge=sheet==='specials.png'&&n%9>=3&&n%9<6?'linear-gradient(transparent 89%,white 96%) 0 0/100% 100% no-repeat,':''
 return '--sheet:'+edge+'url('+sheet+');--size:300% '+rows*100+'%;--p:'+n%3*50+'% '+Math.floor(n%9/3)*100/(rows-1)+'%'
}
const picture=i=>'<span class="photo" style="'+photoStyle(i)+'"></span>'
const btn=(label,action,cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(a,b,c='')=>'<div class="row '+c+'">'+a+b+'</div>'
function options(x){
 return items[x.id].steak?'<small>'+doneness[x.cook]+'</small>':''
}
let s,number=0
function rotationButton(){
 if(!window.KioskDisplay)return ''
 return `<button class="rotate-screen" data-act="rotateScreen" aria-label="${s.portrait?'가로':'세로'} 화면으로 회전">
  <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
   <rect x="11.5" y="8.5" width="9" height="15" rx="1.5" transform="rotate(-40 16 16)"/>
   <path d="M2 16A14 14 0 0 1 18 2.2M14 0.9l4 1.3-2 4M30 16A14 14 0 0 1 14 29.8m4 1.3-4-1.3 2-4"/>
  </svg></button>`
}
function applyDisplay(){
 const wide=s.mode==='table'||s.mode==='train'
 window.KioskDisplay?.tableMode(wide&&!s.portrait,wide&&s.portrait)
}
function reset(page='launcher',mode=''){
 if(s&&missions.beforeReset(page,mode))return
 const portrait=s?.mode===mode?s.portrait:mode!=='table'&&mode!=='train'
 s={page,mode,portrait,cat:0,leaf:0,cart:[],menuY:0,cartY:0}
 main.classList.toggle('table-order',mode==='table')
 applyDisplay()
 render()
}
function launcher(){
 return '<div class="launcher"><h1>실습할 <strong>키오스크</strong>를 선택해 주세요</h1><div class="tiles">'+
 btn('식당','restaurant','tile')+btn('테이블오더','table','tile')+btn('카페','cafe','tile')+
 btn('롯데리아','fast','tile')+btn('병원','hospital','tile')+btn('생활용품','daiso','tile')+
 btn('주유소','gas','tile')+btn('고속버스','bus','tile')+
 btn('기차','train','tile')+'</div><div class="launcher-brand"><img src="gas-wing.svg" alt="">주식회사 국제</div>'+btn('패스트푸드','burger','burger-dev')+'</div>'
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
 '<div class="col"><small>'+items[i].category.name+'</small>'+btn(names[i],open,'name')+row(money(prices[i]),btn('담기',open,'orange round'))+'</div></article>'
}
function cartItem(x,i){
 const name='<strong>'+names[x.id]+'</strong>'
 const remove=`<button class="cart-remove" data-act="delete ${i}" aria-label="${names[x.id]} 삭제">×</button>`
 const cook=items[x.id].steak?row(options(x),btn('변경','edit '+i,'modify'),'cart-cook'):''
 const table=s.mode==='table'
 return '<div class="item">'+(table?row(name,remove,'cart-name'):name)+cook+
 row(btn('−','minus '+i,'',x.qty===1)+'<b data-quantity>'+x.qty+'</b>'+btn('+','plus '+i,'',x.qty>=99),'','qty')+
 '<div class="subtotal" data-price>'+money(cost(x))+'</div>'+(table?'':remove)+'</div>'
}
// 모든 키오스크 상단 바에서 같은 초기화 버튼을 사용한다.
function homeButton(action='restart',label='처음부터'){
 return `<button class="home-button" data-act="${action}" aria-label="${label}" title="${label}">`+
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+
  '<path d="M2 11 12 2.5 22 11M5 9v12h5v-7h4v7h5V9"/></svg></button>'
}
function restaurantLayout(){
 const cols=innerWidth<=600?2:3
 const rows=innerHeight<670||innerWidth>innerHeight?1:2
 const size=cols*rows
 const pages=Math.ceil(lists[s.cat].length/size)
 if(s.menuSize!==size){
  s.leaf=Math.floor(s.leaf*(s.menuSize||size)/size)
  s.menuSize=size
 }
 s.leaf=Math.max(0,Math.min(s.leaf,pages-1))
 return {cols,rows,size,pages}
}
window.addEventListener('resize',()=>{
 if(s?.mode==='restaurant'&&s.page==='menu'){
  s.cartY=main.querySelector('.cart').scrollTop
  render()
 }
})
function restaurantGrid({cols,rows,size,pages}){
 const start=s.leaf*size
 const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12L15 20"/></svg>'
 const pager='<div class="dish-pages">'+btn(arrow+'이전','dishPage -1','',!s.leaf)+
  '<span aria-live="polite"><b>'+(s.leaf+1)+'</b> / '+pages+'</span>'+
  btn('다음'+arrow,'dishPage 1','',s.leaf===pages-1)+'</div>'
 const categories=groups.map((name,i)=>btn(name,'cat '+i,i===s.cat?'selected':'')).join('')
 return '<div class="grid restaurant">'+
 row('<strong>식당키오스크</strong>',homeButton(),'counter')+
 '<nav>'+categories+'</nav><div class="menu" style="--cols:'+cols+';--rows:'+rows+'">'+
 lists[s.cat].slice(start,start+size).map(product).join('')+'</div>'+pager+
 '<aside></aside></div>'
}
function restaurantPayment(){
 const card='<svg aria-hidden="true" viewBox="0 0 72 44" fill="none" stroke="#24518a" stroke-width="3" stroke-linecap="round"><rect x="4" y="2" width="64" height="40" rx="6" fill="#edf5ff"/><rect x="12" y="11" width="14" height="11" rx="2" fill="#ffd675" stroke-width="2"/><path d="M13 31h8m6 0h8m6 0h8m6 0h4M48 14q2 3 0 6m5-9q4 6 0 12m5-15q6 9 0 18"/></svg>'
 const payMark='<span class="pay-mark"><img src="gas-wing.svg" alt="">pay</span>'
 const ticket='<svg viewBox="0 0 80 44" stroke="#aa373a" stroke-width="3" fill="none"><path d="M5 4H75V15a7 7 0 0 0 0 14V40H5V29a7 7 0 0 0 0-14Z"/><path d="M55 6V38" stroke-dasharray="4 3"/><path d="M21 14V30M26 14V30M33 14V30M38 14V30M44 14V30"/></svg>'
 const later='<svg viewBox="0 0 72 44" stroke="#284d68" stroke-width="3" fill="none"><path d="M14 41V3H50V15M14 41l7-5 7 5 7-5M21 12H40M21 20H34"/><circle cx="50" cy="28" r="13"/><path d="M50 20V28L57 32"/></svg>'
 return dialog('결제 수단 선택','<div class="body"><div class="methods">'+
 btn('카드결제'+card,'credit')+btn('국제페이'+payMark,'kukjePay','kukjePay')+
 btn('모바일쿠폰'+ticket,'coupon')+btn('후불결제'+later,'defer')+
 '</div>'+row('총 결제금액','<b>'+money(total())+'</b>','due')+'</div>',btn('× 닫기','back','gray'),'methods-panel')
}
function giftPhone(){
 return `<span class="phone smartphone gift-phone">
  <span class="gift-app">소담톡 · 받은 선물</span>
  <span class="gift-from"><b>민</b>민지의 선물</span>
  <span class="gift-message">맛있게 먹어! <b>♥</b></span>
  <span class="gift-ticket">
   <svg viewBox="0 0 64 60" aria-hidden="true">
    <path d="M32 20C6 24 8-4 23 7Q30 12 32 20C58 24 56-4 41 7Q34 12 32 20Z" stroke="#ed425e" stroke-width="5" fill="none"/>
    <rect x="8" y="22" width="48" height="35" rx="5" fill="#ff795e"/>
    <rect x="8" y="25" width="48" height="8" fill="#df3a53"/>
    <rect x="4" y="17" width="56" height="12" rx="3" fill="#ff5263"/>
    <path fill="#ffdd74" d="M27 17h10v40H27z"/>
   </svg>
   <b>국제식당 식사권</b>
   <span class="gift-value">${money(total())}</span>
   <i></i><small>연습용 쿠폰</small>
  </span>
 </span>`
}
function scanPayment(){
 const waiting=s.page==='scanning'
 const barcode=s.method==='간편결제'?'결제 QR코드 또는 바코드':s.method==='국제페이'?'국제페이 결제 바코드':'모바일쿠폰 바코드'
 const phone=s.method==='국제페이'?
  '<span class="phone smartphone kukjePay"><span class="pay-brand"><img src="gas-wing.svg" alt="">국제페이</span><span class="pay-code"><i></i>결제 바코드</span><small>연습용</small></span>':
  s.method==='모바일쿠폰'?giftPhone():
  '<span class="phone">'+s.method+'<i></i>연습용</span>'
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
function trackTableMenu(menu){
 const sections=[...menu.children]
 const buttons=main.querySelectorAll('nav > button')
 function sync(){
  if(!menu.isConnected)return
  s.menuY=menu.scrollTop
  const marker=s.menuY+menu.clientHeight*.25
  let current=0
  while(current+1<sections.length&&sections[current+1].offsetTop<=marker)current++
  if(current===s.cat)return
  buttons[s.cat].classList.remove('selected')
  buttons[current].classList.add('selected')
  s.cat=current
 }
 menu.onscroll=sync
 sync()
}
function grid(layout){
 if(s.mode==='restaurant')return restaurantGrid(layout)
 const sections=groups.map((name,i)=>'<div class="menu-group"><h2>'+name+'</h2><div class="dishes">'+lists[i].map(product).join('')+'</div></div>').join('')
 return '<div class="grid"><nav>'+logo+groups.map((g,i)=>btn(g,'cat '+i,i===s.cat?'selected':'')).join('')+
 row(btn('♟<br>직원호출','staff','orange'),btn('☷<br>주문내역','list','green'))+'</nav>'+
 '<div class="menu scroll">'+sections+'</div><aside></aside></div>'
}
function cartPanel(){
 const table=s.mode==='table'
 const empty=table?'담은 메뉴가 없습니다.<br>메뉴에서 <b>담기</b>를<br>눌러 주세요.':'원하는 메뉴의 <b>담기</b>를 눌러 주세요.'
 const order=btn(table?'✓ 주문하기':'주문하기','review','gold order',!s.cart.length)
 return (table?row('▰ 1-1','<span class="table-home">'+homeButton()+'</span>','table'):'')+
 row('<b>장바구니</b>',btn('비우기','clear','discard',!s.cart.length),'basket')+
 '<div class="cart scroll">'+(s.cart.map(cartItem).join('')||'<div class="empty">'+empty+'</div>')+'</div>'+
 (table?sum()+order:row(sum(),order,'checkout'))
}
const backBtn=()=>btn('이전','back','gray')
const dialog=(title,body,foot='',cls='')=>'<div class="overlay"><section role="dialog" aria-label="'+title+'" class="'+cls+'"><header>'+title+btn('×','back')+'</header>'+body+(foot?'<footer>'+foot+'</footer>':'')+'</section></div>'
const box=(title,body,foot)=>dialog(title,'<div class="body">'+body+'</div>',foot)
function detail(){
 const x=s.draft,i=x.id
 const table=s.mode==='table'
 const cook=items[i].steak?'<p><b>굽기 선택</b></p>'+doneness.map((d,j)=>btn(d,'cook '+j,'choice '+(j===x.cook?'selected':''))).join(''):''
 const simple=items[i].category.name==='음료'
 const content=simple
  ? '<div class="options simple-product">'+picture(i)+'<div><h2>'+names[i]+'</h2>'+money(prices[i])+cook+'</div></div>'
  : '<div class="split"><div class="summary">'+picture(i)+'<p><b>'+names[i]+'</b><br>'+money(prices[i])+'</p></div><div class="options scroll">'+cook+'</div></div>'
 const layout='detail'+(simple?' compact':'')+(table?' table-detail':'')
 return dialog('상품정보',content,row(btn('−','less','',x.qty===1)+'<b data-quantity>'+x.qty+'</b>'+btn('+','more','',x.qty>=99),'','qty')+'<b data-price>'+money(cost(x))+'</b>'+btn('× 닫기','back','gray')+btn(s.edit<0?'장바구니 담기':'변경하기','save','gold'),layout)
}
const paths=['M24 34V9a4 4 0 0 1 8 0v16q20 -1 20 10l-5 20H25L10 34q-1 -9 14 0M13 16a15 15 0 0 1 30 0','M3 10H61V53H3ZM3 20H61V26H3Z M10 43H25','M5 5H59V59H5ZM12 19H26M19 12V26M38 19H52M12 38L25 51M12 51L25 38M38 44H52M45 37H46M45 51H46']
const icon=i=>'<svg viewBox="0 0 64 64" fill="none" stroke="white" stroke-width="3"><path d="'+paths[i]+'"/></svg>'
const bill=()=>s.cart.map(x=>row('<div>'+names[x.id]+options(x)+'</div>',x.qty+'개 · '+money(cost(x)),'bill')).join('')+sum()
function startSplit(){
 s.portions=[]
 for(const x of s.cart){
  for(let n=0;n<x.qty;n++){
   s.portions.push({id:x.id,price:prices[x.id],detail:options(x)})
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
const tableSpecials=[
 ['등심스테이크','steak','불향 가득, 육즙 듬뿍','겉은 노릇하게, 속은 취향대로.<br>좋아하는 굽기로 즐겨 보세요.'],
 ['연어덮밥','salmon','밥 한 숟갈에 연어 한 점','두툼하게 썬 연어 위에<br>아삭한 양파를 살포시 얹었어요.'],
 ['칠리새우','shrimp','첫맛은 달콤, 끝맛은 매콤!','탱글탱글한 새우에 매콤달콤한<br>칠리소스를 듬뿍 입혔어요.']
].map(([name,photo,headline,copy])=>({item:items.find(i=>i.name===name),photo,headline,copy}))
let specialTimer
function renderWelcome(){
 const exit=btn('‹ 키오스크 선택','reset','exit')
 if(s.mode==='restaurant'){
  main.innerHTML=btn(`<span class="order-invite">주문하시려면<br><b>화면을 터치해 주세요</b>
   <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
   <path d="M16 26a14 14 0 1 1 18 0M20 21a8 8 0 1 1 10 0"/>
   <path d="M21 39V16a4 4 0 0 1 8 0v15-5a4 4 0 0 1 8 0v7-4a4 4 0 0 1 8 0v6-3a4 4 0 0 1 8 0v10q0 9-6 17H26L10 40q-2-4 2-6 3-2 9 5Z"/></svg></span>`,'start','home restaurant-welcome')+exit
  return
 }
 const slides=tableSpecials.map(({item,photo,headline,copy},i)=>`
  <span class="special special-${photo}${i?'':' showing'}" aria-hidden="${i!==0}">
   <span class="special-copy">
    <span class="special-new">NEW MENU</span>
    <span class="special-head">${headline}</span>
    <strong>${item.name}</strong>
    <span class="special-text">${copy}</span>
    <b>${money(item.price)}</b>
   </span>
  </span>`).join('')
 main.innerHTML=btn(slides+'<span class="special-dots" aria-hidden="true">'+tableSpecials.map((_,i)=>i?'<i></i>':'<i class="showing"></i>').join('')+'</span>','start','home table-welcome')+exit
 main.insertAdjacentHTML('beforeend',rotationButton())
 rotateSpecials()
}
function rotateSpecials(){
 const panels=main.querySelectorAll('.special'),dots=main.querySelectorAll('.special-dots i')
 let current=0
 specialTimer=setInterval(()=>{
  current=(current+1)%panels.length
  panels.forEach((panel,i)=>{
   panel.classList.toggle('showing',i===current)
   panel.setAttribute('aria-hidden',i!==current)
   dots[i].classList.toggle('showing',i===current)
  })
 },6000)
}
// 메뉴와 스크롤 위치를 유지하고, 그 위에 열린 창만 교체한다.
function updateOverlay(shell,html){
 while(shell.nextElementSibling)shell.nextElementSibling.remove()
 shell.toggleAttribute('inert',s.page!=='menu')
 if(html)main.insertAdjacentHTML('beforeend',html)
}
function render(){
 renderScreen()
 missions.sync()
}
function renderScreen(){
 clearInterval(specialTimer)
 clearTimeout(approvalTimer)
 if(s.mode==='burger')return burger.render()
 if(s.mode==='daiso')return daiso.draw()
 if(s.mode==='gas')return gas.draw()
 if(s.mode==='train')return train.draw()
 if(s.mode==='bus')return bus.draw()
 if(s.mode==='hospital')return hospital.renderScreen()
 if(s.mode==='fast')return fastFood.render()
 if(s.page==='scanning')approvalTimer=setTimeout(()=>{finish();render()},2200)
 if(s.page==='processing')approvalTimer=setTimeout(()=>{s.page='remove';render()},2200)
 if(s.mode==='cafe')return renderCafe()
 if(s.page==='launcher'){main.innerHTML=launcher();return}
 if(s.page==='home')return renderWelcome()
 let shell=main.firstElementChild
 const layout=s.mode==='restaurant'?restaurantLayout():null
 const key=layout?`restaurant-${s.cat}-${s.leaf}-${layout.cols}-${layout.rows}`:'table'
 const rebuild=shell?.dataset.menuKey!==key
 if(rebuild){
  main.innerHTML=grid(layout)
  shell=main.firstElementChild
  shell.dataset.menuKey=key
 }
 if(rebuild||s.page==='menu')shell.querySelector('aside').innerHTML=cartPanel()
 updateOverlay(shell,modal())
 if(rebuild&&s.mode==='table'){
  const menu=shell.querySelector('.menu')
  if(s.menuY)menu.scrollTop=s.menuY
  trackTableMenu(menu)
 }
 if((rebuild||s.page==='menu')&&s.cartY)shell.querySelector('.cart').scrollTop=s.cartY
 if(s.page==='split'&&s.splitY)main.querySelector('.portions').scrollTop=s.splitY
}
function finish(){number++;s.page='done'}
function back(){
 if(homePrompt.open){homePrompt.close();return}
 if(missions.back())return
 if(s.mode==='burger')return burger.back()
 if(s.mode==='daiso')return daiso.back()
 if(s.mode==='gas')return gas.back()
 if(s.mode==='train')return train.back()
 if(s.mode==='bus')return bus.back()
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
// 카드 삽입·드래그의 transform을 건드리지 않고 눌린 버튼 하나만 움직인다.
function installButtonFeedback(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active,release,pending
 function rest(button,pressed){
  release?.cancel()
  if(!button?.isConnected||button.disabled||reduced.matches)return
  const animation=button.animate([pressed,{scale:'1',opacity:1}],{
   duration:210,easing:'cubic-bezier(.2,.85,.25,1.18)'
  })
  release=animation
  animation.onfinish=animation.oncancel=()=>{if(release===animation)release=null}
 }
 function end(e){
  if(!active||e.pointerId!==undefined&&e.pointerId!==active.id)return
  const {button,animation,pressed}=active
  active=null
  animation.cancel()
  if(e.type==='pointerup'){
   pending={button,pressed,mode:s.mode,page:s.page}
   // 클릭 없이 손을 뗀 경우에도 다음 프레임에 복귀한다.
   pending.frame=requestAnimationFrame(()=>{
    pending=null
    rest(button,pressed)
   })
  }
 }
 main.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  end({type:'cancel'})
  const button=e.target.closest('button:enabled')
  if(!button||button.closest('[inert]'))return
  if(pending){cancelAnimationFrame(pending.frame);pending=null}
  release?.cancel()
  const fixed=reduced.matches||button.matches('.home,.f-posters,.g-swipe,.d-item')
  const pressed={opacity:.8,scale:fixed?'1':'.958'}
  const animation=button.animate([{opacity:.94,scale:'1'},pressed],{
   duration:reduced.matches?0:55,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'
  })
  active={button,animation,pressed,id:e.pointerId}
 },{passive:true})
 window.addEventListener('pointerup',end,{passive:true,capture:true})
 window.addEventListener('pointercancel',end,{passive:true,capture:true})
 window.addEventListener('blur',end)
 // 수량·옵션처럼 클릭 즉시 같은 화면을 다시 그리면 새 버튼에서 복귀 모션을 이어간다.
 main.addEventListener('click',e=>{
  if(!pending||e.target.closest('button')!==pending.button)return
  const {button,pressed,mode,page,frame}=pending
  cancelAnimationFrame(frame)
  pending=null
  if(mode!==s.mode||page!==s.page)return
  if(button.isConnected)return rest(button,pressed)
  const action=button.dataset.act
  if(!action)return
  const replacement=main.querySelector('button[data-act="'+CSS.escape(action)+'"]')
  if(replacement&&!replacement.closest('[inert]')){
   rest(replacement,pressed)
  }
 })
}
// Reuse the controls and keep focus, scroll position and decoded menu photos intact.
function adjustQuantity(button,action,index){
 const detail=s.page==='detail',cafe=s.mode==='cafe'
 const item=detail?s.draft:s.cart[index]
 const container=button.closest(detail?'[role="dialog"]':'.item,.c-line')
 const inc=action==='more'||action==='plus'
 const limit=cafe?Infinity:99
 item.qty=Math.max(1,Math.min(limit,item.qty+(inc?1:-1)))
 const display=container.querySelector('[data-quantity]')
 display.textContent=item.qty
 display.previousElementSibling.disabled=item.qty===1
 display.nextElementSibling.disabled=item.qty===limit
 const format=cafe?cafeMoney:money
 container.querySelector('[data-price]').textContent=format(cost(item))
 if(detail)return
 const summary=main.querySelector(cafe?'.c-total':'aside .total')
 const count=s.cart.reduce((n,x)=>n+x.qty,0)
 if(cafe)summary.querySelector('span b').textContent=count
 else summary.firstChild.textContent=count+'개'
 summary.lastElementChild.textContent=format(total())
}
// Keep the current screen mounted so cancellation preserves input, scroll and pending timers.
const homePrompt=document.createElement('dialog')
homePrompt.className='home-prompt'
homePrompt.setAttribute('aria-labelledby','home-title')
homePrompt.setAttribute('aria-describedby','home-message')
document.body.append(homePrompt)
function askHome(action){
 const mode=s.mode
 const local={first:'기차',bStart:'고속버스',again:'생활용품'}[action]
 const destination=local?local+' 첫 화면으로':'메인메뉴로'
 const practice={
  restaurant:'식당 주문',table:'테이블 주문',cafe:'카페 주문',daiso:'셀프 계산',
  gas:'셀프 주유',train:'기차 승차권 발권',bus:'고속버스 승차권 발권',
  hospital:s.page==='lobby'?'병원 이용':s.billing?'진료비 수납':'진료 접수'
 }[mode]
 homePrompt.dataset.mode=mode
 homePrompt.innerHTML=`<div class="home-title"><strong id="home-title">${destination} 이동</strong>
  <button aria-label="닫기" data-act="homeCancel">×</button></div>
  <p id="home-message">${practice} 연습을 종료하고<br>${destination} 돌아갈까요?</p>
  <div class="home-actions"><button autofocus data-act="homeCancel">취소</button>
  <button data-act="homeConfirm">${local?'첫 화면으로':'메인메뉴로'}</button></div>`
 homePrompt.onclick=e=>{
  const choice=e.target.closest('button')?.dataset.act
  if(!homePrompt.open||!choice)return
  homePrompt.close()
  if(choice!=='homeConfirm'||s.mode!==mode)return
  if(mode==='train')return train.click(action)
  if(mode==='bus')return bus.click(action)
  if(mode==='daiso'&&local)return reset('start','daiso')
  reset()
 }
 homePrompt.showModal()
 missions.showOnPrompt(homePrompt)
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(homePrompt.open||!b?.dataset.act||b.disabled||b.closest('[inert]')||!b.isConnected)return
 const [a,arg]=b.dataset.act.split(' '),i=Number(arg)
 if(b.matches('.home-button,.exit,.h-top [data-act="home"]')&&a!=='restart'&&a!=='leave'){
  return askHome(a)
 }
 if(['restaurant','table','cafe'].includes(s.mode)&&
    (s.page==='detail'&&(a==='more'||a==='less')||s.page==='menu'&&(a==='plus'||a==='minus'))){
  return adjustQuantity(b,a,i)
 }
 if(a==='burger')return reset('advert','burger')
 if(s.mode==='burger')return burger.click(a,arg,i)
 if(a==='rotateScreen'){
  s.portrait=!s.portrait
  applyDisplay()
  b.outerHTML=rotationButton()
  return
 }
 if(a==='daiso')return reset('start','daiso')
 if(a==='gas')return reset('start','gas')
 if(a==='train')return reset('start','train')
 if(s.mode==='train')return train.click(a,arg)
 if(a==='bus')return reset('start','bus')
 if(s.mode==='bus')return bus.click(a,arg)
 if(s.mode==='gas')return gas.click(a,arg)
 if(s.mode==='daiso')return daiso.click(a,arg)
 if(a==='hospital')return reset('lobby','hospital')
 if(s.mode==='hospital')return hospital.click(a,arg)

 if(a==='cafe')return reset('welcome','cafe')
 if(a==='fast')return reset('advert','fast')
 if(s.mode==='fast')return fastFood.click(a,arg,i)
 if(s.mode==='cafe')return cafeClick(a,arg,i)
 const y=document.querySelector('.options')?.scrollTop||0
 if(s.page==='menu'){
 if(s.mode==='table')s.menuY=document.querySelector('.menu').scrollTop
 s.cartY=document.querySelector('.cart').scrollTop
 }
 switch(a){
 case 'reset':return reset()
 case 'back':return back()
 case 'restaurant':case 'table':return reset('home',a)
 case 'kukjePay':case 'coupon':s.method=a==='kukjePay'?'국제페이':'모바일쿠폰';s.page='mobile';break
 case 'scan':s.page='scanning';break
 case 'confirmLater':s.method='후불결제';finish();break
 case 'request':s.request=i;s.page='requested';break
 case 'start':s.page='menu';break
 case 'cat':
  if(s.mode==='table'){
   const menu=main.querySelector('.menu')
   menu.scrollTop=menu.children[i].offsetTop
   return menu.onscroll()
  }
  s.cat=i;s.leaf=0;break
 case 'dishPage':s.leaf+=i;break
 case 'open':case 'edit':
 s.edit=a==='edit'?i:-1
 s.draft=a==='edit'?{...s.cart[i]}:{id:i,qty:1,cook:1}
 s.page='detail';break
 case 'cook':s.draft.cook=i;break
 case 'save':
 if(s.edit<0){s.cart.push(s.draft);s.cartY=1e7}
 else s.cart[s.edit]=s.draft
 s.page='menu';break
 case 'delete':s.pending=i;s.page='delete';break
 case 'confirmDelete':s.cart.splice(s.pending,1);s.page='menu';break
 case 'confirmClear':s.cart=[];s.page='menu';break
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
 if(s.page==='detail'&&y){
  const panel=document.querySelector('.options')
  panel.scrollTop=y
 }
}
installButtonFeedback()
reset()
