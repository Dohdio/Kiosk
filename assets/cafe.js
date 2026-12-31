'use strict'
// 기존 상품 번호와 사진 위치를 유지하기 위해 단종된 상품 번호는 비워 둔다.
const cafeProducts=[]
for(const [id,ko,en,price,decaf=false] of [
 [0,'아메리카노','Americano',2000],
 [1,'디카페인 아메리카노','Decaf Americano',2500,true],
 [2,'카페라떼','Caffè Latte',3500],
 [3,'바닐라빈 라떼','Vanilla Bean Latte',4000],
 [4,'돌체 라떼','Dolce Latte',4300],
 [6,'플랫화이트','Flat White',3400],
 [7,'카페모카','Caffè Mocha',4800],
 [8,'타로 밀크티','Taro Milk Tea',4500],
 [9,'콜드브루','Cold Brew',3800],
 [12,'카푸치노','Cappuccino',3500],
 [13,'카라멜 마키아토','Caramel Macchiato',4300],
 [15,'에스프레소','Espresso',2000],
 [16,'꿀레몬차','Honey Lemon Tea',3500],
 [17,'자몽티','Grapefruit Tea',3500],
 [18,'녹차','Green Tea',3000],
 [19,'홍차','Black Tea',3000],
 [20,'말차라떼','Matcha Latte',4300],
 [21,'딸기 말차라떼','Strawberry Matcha',4800],
 [22,'말차프라페','Matcha Frappe',4900],
 [23,'핫초코','Hot Chocolate',3800],
 [24,'딸기라떼','Strawberry Milk',4400],
 [25,'고구마라떼','Sweet Potato Latte',4300],
 [26,'마시멜로 핫초코','Marshmallow Hot Chocolate',4500],
 [27,'크루아상','Croissant',3000],
 [28,'치즈케이크','Cheesecake',4800],
 [29,'초코칩쿠키','Choc Chip Cookie',2200],
 [30,'초코머핀','Choc Muffin',3300],
 [31,'오렌지 커피 토닉','Orange Espresso Tonic',4600],
 [33,'아인슈페너','Einspänner',4500],
 [34,'레몬에이드','Lemon Ade',3900],
 [35,'자몽에이드','Grapefruit Ade',3900],
 [36,'청포도 에이드','Green Grape Ade',3900],
 [37,'블루레몬에이드','Blue Lemonade',4100],
 [38,'망고스무디','Mango Smoothie',4800],
 [39,'딸기스무디','Berry Smoothie',4800],
 [40,'블루베리 요거트 스무디','Blueberry Yogurt Smoothie',4800],
 [41,'요거트스무디','Yogurt Smoothie',4500],
 [42,'복숭아아이스티','Peach Iced Tea',3000],
 [43,'얼그레이밀크티','Earl Grey Milk Tea',4300],
 [44,'초코프라페','Choc Frappe',4900],
 [45,'쿠키크림프라페','Cookie Frappe',4900],
 [46,'딸기생크림케이크','Strawberry Cake',5500],
 [47,'초코케이크','Chocolate Cake',5200],
 [48,'티라미수','Tiramisu',5000],
 [49,'에그타르트','Egg Tart',2800],
 [50,'딸기마카롱','Strawberry Macaron',2500],
 [51,'초코브라우니','Brownie',3500],
 [52,'마들렌','Madeleine',2300],
 [53,'버터와플','Butter Waffle',3900]
]){
 cafeProducts[id]={ko,en,price,decaf,photo:id<22?id:id<31?id+1:id+2}
}
for(const i of [2,3,4]){
 const p=cafeProducts[i]
 cafeProducts.push({...p,ko:'디카페인 '+p.ko,en:'Decaf '+p.en,price:p.price+500,decaf:true})
}
const cafeGoods=[
 ['텀블러','Tumbler',15000],['우산','Umbrella',12000],
 ['머그컵','Mug',9000],['에코백','Canvas Tote',11000]
].map(([ko,en,price],goods)=>cafeProducts.push({ko,en,price,goods})-1)
const cafeTeas=[
 ['쌍화차','Ssanghwa Tea',4500,true],['대추차','Jujube Tea',4000,true],
 ['생강차','Ginger Tea',3500],['유자차','Citron Tea',3500]
].map(([ko,en,price,hotOnly=false],tea)=>cafeProducts.push({ko,en,price,tea,hotOnly})-1)
const hotDefaultTeas=[...cafeTeas,16,17,18,19]
// 새 사진 시트의 순서와 메뉴판의 순서를 독립적으로 관리한다.
const coffeePhotos=[0,2,3,31,7,4,12,9,6,13,15,33,1,54,55,56]
const drinkPhotos=[8,16,17,18,19,20,21,23,24,25,26,43,42,34,35,36]
const cafeGroups=[
 ['커피','Coffee',[0,2,3,31,7,4,12,9,6,13,15,33]],
 ['디카페인','Decaf',[1,54,55,56]],['티','Tea',[...hotDefaultTeas,42,43,8]],
 ['논커피','Non-coffee',[20,21,24,25,23,26]],['에이드','Ade',[34,35,36,37]],
 ['스무디','Smoothie',[38,39,40,41]],['프라페','Frappe',[44,45,22]],
 ['디저트','Dessert',[27,28,29,30,46,47,48,49,50,51,52,53]],
 ['굿즈','Goods',cafeGoods]
]
const cafeText=(ko,en)=>s.english?en:ko
const cafeName=id=>cafeProducts[id][s.english?'en':'ko']
const cafeMoney=n=>s.english?'₩'+n.toLocaleString('en-US'):money(n)
function cafeImage(id){
 const coffee=coffeePhotos.includes(id)
 const photo=(coffee?coffeePhotos:drinkPhotos).indexOf(id)
 if(photo>=0)return '<span class="cup '+(coffee?'coffee-photo':'drink-photo')+'" style="background-position:'+photo%4*100/3+'% '+Math.floor(photo/4)*100/3+'%"></span>'
 const {goods,tea}=cafeProducts[id]
 const g=goods??tea
 if(g!==undefined)return '<span class="cup '+(goods!==undefined?'goods-photo':'tea-photo')+'" style="background-position:'+g%2*100+'% '+Math.floor(g/2)*100+'%"></span>'
 const n=cafeProducts[id].photo
 return '<span class="cup sheet'+Math.floor(n/16)+'" style="background-position:'+n%4*100/3+'% '+Math.floor(n%16/4)*100/(n>=48?1:3)+'%"></span>'
}
function cafeType(id){
 if(cafeProducts[id].tea!==undefined)return cafeProducts[id].hotOnly?'hot':'both'
 if(cafeProducts[id].goods!==undefined)return 'goods'
 const n=cafeProducts[id].photo
 if((n>=28&&n<=31)||n>=48)return 'food'
 if([6,12,15,24,27].includes(n))return 'hot'
 if([9,21,23,25,33,35,44].includes(n)||n>=36&&n!==45)return 'ice'
 return 'both'
}
function cafeFields(id){
 const p=cafeProducts[id],n=p.photo,type=cafeType(id)
 if(type==='goods')return []
 if(type==='food')return [
  {key:'wrap',title:['포장 선택','Packaging'],one:true,values:[['기본','Standard'],['개별 포장','Wrap separately']]},
  {key:'fork',title:['요청사항','Requests'],values:[['포크','Fork'],['냅킨','Napkin']]}]
 const coffee=coffeePhotos.includes(id)
 const milk=coffee?![0,1,9,15,31,33].includes(id):[8,20,21,22,23,24,25,26,43,44,45].includes(id)
 const fields=[]
 const single=(key,title,values)=>fields.push({key,title,one:true,values})
 const temps=[]
 if(type!=='ice')temps.push(['따뜻하게 HOT','Hot'])
 if(type!=='hot')temps.push(['차갑게 ICE','Iced'])
 single('type',['온도','Temperature'],temps)
 if(![6,12,15,31,33].includes(id)&&!cafeProducts[id].hotOnly)
  single('size',['컵 크기','Size'],[['레귤러','Regular'],['라지','Large',1000]])
 if(id===0||id===1)
  single('bean',['원두','Beans'],[['고소한 블렌드','Nutty blend'],['화사한 블렌드','Bright blend']])
 if(coffee&&id!==15){
  single('strength',['커피 농도','Strength'],[['기본','Regular'],['연하게','Light'],['진하게(샷추가)','Extra shot',500]])
 }
 if(milk)single('milk',['우유','Milk'],[['일반 우유','Dairy'],['오트밀크','Oat',500],['두유','Soy',500]])
 if(coffee&&![15,31,33].includes(id)){
  single('syrup',['시럽','Syrup'],[['추가 안 함','None'],['바닐라','Vanilla',500],['헤이즐넛','Hazelnut',500]])
 }else if(!coffee&&![18,19].includes(n)){
  single('sweet',['당도','Sweetness'],[['기본','Regular'],['덜 달게','Less sweet'],['더 달게','Sweeter']])
 }
 const requests=[['개인컵','My cup'],['캐리어','Carrier']]
 if(type!=='hot')requests.push(['빨대 제외','No straw'])
 fields.push({key:'request',title:['요청사항','Requests'],values:requests})
 return fields
}
function cafeSelection(x){
 let price=cafeProducts[x.id].price
 const labels=[]
 for(const field of cafeFields(x.id)){
  field.values.forEach((v,i)=>{
   const count=x.picks[field.key+'-'+i]||0
   if(!count)return
   price+=(v[2]||0)*count
   if(!field.one||i||field.key==='type'||field.key==='bean')labels.push(cafeText(...v)+(count>1?' ×'+count:''))
  })
 }
 return {price,labels:labels.join(' · ')}
}
function cafeProduct(id){
 const p=cafeProducts[id]
 const desc=p.decaf?'DECAF':cafeType(id)==='ice'?'ICE ONLY':cafeType(id)==='hot'?'HOT ONLY':''
 return btn(cafeImage(id)+'<span class="roast">'+desc+'</span><b>'+cafeName(id)+'</b><strong>'+cafeMoney(p.price)+'</strong>','open '+id,'drink-tile')
}

function cafeIcon(path){
 return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
}
function cafeCart(x,i){
 return `<div class="c-line">
 <div class="c-cart-info"><div><b>${cafeName(x.id)}</b>${btn(cafeText('변경','Edit'),'edit '+i,'c-edit')}</div>
 <small>${cafeSelection(x).labels}</small></div>
 ${btn('−','minus '+i,'',x.qty===1)}<span data-quantity>${x.qty}</span>${btn('+','plus '+i)}
 <b data-price>${cafeMoney(cost(x))}</b>${btn(cafeText('삭제','Delete'),'delete '+i)}</div>`
}
function cafeLayout(){
 const cols=innerWidth<580?3:4
 const rows=innerHeight<760?2:3
 return {cols,rows,size:cols*rows}
}
window.addEventListener('resize',()=>{
 if(s?.mode==='cafe'&&s.page==='menu'){
  s.cartY=main.querySelector('.c-cart').scrollTop
  render()
 }
})
function renderCafe(){
 if(s.page==='welcome'){
  const specials=[
   [cafeTeas[0],'ssanghwa','대추와 잣을 띄운 따뜻한 한 잔'],
   [31,'tonic','상큼한 오렌지에 에스프레소 한 잔'],
   [35,'citrus','톡 쏘는 탄산에 자몽의 쌉싸름함까지']
  ]
  const slides=specials.map(([id,theme,copy],i)=>`
   <span class="special ${theme}${i?'':' showing'}" aria-hidden="${i!==0}">
    <small>NEW MENU</small><span>${copy}</span>
    <strong>${cafeName(id)}</strong>
    ${cafeImage(id)}<b>${cafeMoney(cafeProducts[id].price)}</b>
   </span>`).join('')
  main.innerHTML=`<div class="c-welcome">
   <button class="home" data-act="start" aria-label="국제카페 주문 시작">
    ${slides}<span class="c-brand"><img src="gas-wing.svg" alt="">국제카페</span>
    <span class="special-dots" aria-hidden="true">${specials.map((_,i)=>i?'<i></i>':'<i class="showing"></i>').join('')}</span>
    <span class="c-invite">주문하시려면 화면을 터치해 주세요</span>
   </button>${homeButton('reset','메인메뉴')}</div>`
  rotateSpecials()
  return
 }
 const shell=main.firstElementChild
 if(s.page!=='menu'&&shell?.classList.contains('cafe-shell')){
  updateOverlay(shell,cafeModal())
  return
 }
 const t=cafeText, list=cafeGroups[s.cat][2]
 const standard=cafeLayout()
 const {cols,rows,size}=list===cafeGoods?{cols:2,rows:2,size:4}:standard
 const pages=Math.ceil(list.length/size)
 const reservePager=list!==cafeGoods&&cafeGroups[0][2].length>standard.size
 s.leaf=Math.min(s.leaf,pages-1)
 const key=[s.cat,s.leaf,cols,rows,reservePager,s.english].join('-')
 const empty=!s.cart.length
 if(shell?.dataset.cafeMenu!==key){
 const tabs=cafeGroups.map(([k,e],i)=>btn(t(k,e),'cat '+i,i===s.cat?'chosen':''))
 main.innerHTML=`<div class="cafe-shell" data-cafe-menu="${key}">
 <div class="c-top"><b><img src="gas-wing.svg" alt="">국제카페</b>${homeButton()}</div>
 <div class="c-tabs">${tabs.join('')}</div>
 <div class="c-products${list===cafeGoods?' c-goods':''}" style="--cols:${cols};--rows:${rows}">${list.slice(s.leaf*size,(s.leaf+1)*size).map(cafeProduct).join('')}</div>
 <div class="c-pages${pages>1?'':reservePager?' reserved-page':' single-page'}">
  <button aria-label="${t('이전 메뉴 페이지','Previous page')}" data-act="leaf 0" ${!s.leaf?'disabled':''}>${cafeIcon('M32 8L16 24L32 40')}</button>
  <span>${Array.from({length:pages},(_,n)=>n===s.leaf?'<b></b>':'<i></i>').join('')}</span>
  <button aria-label="${t('다음 메뉴 페이지','Next page')}" data-act="leaf 1" ${s.leaf>=pages-1?'disabled':''}>${cafeIcon('M16 8L32 24L16 40')}</button>
 </div>
 <div class="c-cart"></div><div class="c-total"></div><div class="c-footer"></div></div>`
 }
 updateOverlay(main.firstElementChild,cafeModal())
 const cart=main.querySelector('.c-cart')
 cart.innerHTML=s.cart.map(cafeCart).join('')||cafeIcon('M15 7H8V44H40V7H33M16 4H32V11H16ZM15 20H33M15 27H33M15 34H29')
 main.querySelector('.c-total').innerHTML=`<span>${t('주문수량','Items')}　<b>${s.cart.reduce((n,x)=>n+x.qty,0)}</b></span>${t('총 주문금액','Total')}　<b>${cafeMoney(total())}</b>`
 main.querySelector('.c-footer').innerHTML=btn('<b>×</b> '+t('전체취소','Clear all'),'clear','',empty)+btn(t('결제하기','Checkout'),'where','',empty)
 cart.scrollTop=s.cartY
}
function cafeField(field){
 const choices=field.values.map(([ko,en,price],i)=>{
  const key=field.key+'-'+i,selected=!!s.draft.picks[key]
  return `<div class="${selected?'picked':''}"><button data-act="pick ${key}" aria-pressed="${selected}">${cafeText(ko,en)}${price?'<small>+'+cafeMoney(price)+'</small>':''}</button></div>`
 })
 return `<div class="c-field"><b>${cafeText(...field.title)}</b>${field.one?'':'<small>여러 개 선택 가능</small>'}
 <div class="c-choices" style="--count:${choices.length}">${choices.join('')}</div></div>`
}
function cafeReceipt(place){
 const rows=s.cart.map(item=>{
  const {labels}=cafeSelection(item)
  return `<div class="c-receipt-row"><b>${cafeName(item.id)}</b><span>${item.qty}개</span><b>${cafeMoney(cost(item))}</b>
   ${labels?`<small>${labels}</small>`:''}</div>`
 }).join('')
 return `<div class="c-output"><article class="c-receipt" aria-label="국제카페 영수증">
  <div class="c-receipt-brand"><img src="gas-wing.svg" alt="">국제카페</div>
  <div class="c-order-no">주문번호 <b>${number}</b></div>
  <div class="c-receipt-meta"><span>${place}</span><span>${s.method}</span></div>
  <div class="c-receipt-items">${rows}</div>
  <div class="c-receipt-total">결제 금액 <b>${cafeMoney(total())}</b></div>
  ${s.stamped?'<p>스탬프 적립 완료</p>':''}
  <div class="c-receipt-note">감사합니다.<small>실습용 영수증 · 실제 결제되지 않습니다.</small></div>
 </article></div>`
}
function cafeModal(){
 const t=cafeText,backButton=btn(t('이전으로','Back'),'back'),cancel=btn(t('취소','Cancel'),'back')
 const pane=(heading,body,actions=cancel)=>`<div class="c-mask"><div class="c-sheet" role="dialog" aria-modal="true">
 ${heading?'<div class="c-heading">'+heading+'</div>':''}${body}<div class="c-actions">${actions}</div></div></div>`
 const center=body=>`<div class="c-center">${body}</div>`
 const red=(label,a)=>btn(label,a,'c-red')
 const place=s.takeout?t('포장하기','Take out'):t('매장이용','Dine in')
 switch(s.page){
 case 'menu':return ''
 case 'detail':{
  const x=s.draft
  if(cafeType(x.id)==='goods')return pane(t('굿즈','Goods'),center(
   `<div class="c-good">${cafeImage(x.id)}<b>${cafeName(x.id)}</b>
   <div class="c-head">${btn('−','less','',x.qty===1)}<b data-quantity>${x.qty}</b>${red('+','more')}</div>
   <strong data-price>${cafeMoney(cost(x))}</strong></div>`),
   cancel+red(s.edit<0?t('장바구니 담기','Add to cart'):t('변경하기','Save changes'),'save'))
  return pane('',`<div class="c-head">${cafeImage(x.id)}<div>${cafeName(x.id)}<strong data-price>${cafeMoney(cost(x))}</strong><small>${cafeSelection(x).labels}</small></div>
  ${btn('−','less','',x.qty===1)}<b data-quantity>${x.qty}</b>${red('+','more')}</div>
  <div class="c-fields">${cafeFields(x.id).map(cafeField).join('')}</div>`,
  cancel+red(s.edit<0?t('장바구니 담기','Add to cart'):t('변경하기','Save changes'),'save'))
 }
 case 'where':return pane(t('주문 방법 선택','Choose order type'),center(`<div class="c-place">
 ${btn(cafeIcon('M5 17L8 6H40L43 17Q39 26 34 17Q29 26 24 17Q19 26 14 17Q9 26 5 17ZM7 20V42H41V20M18 42V29H30V42M5 16H43')+t('매장이용','Dine in'),'in')}
 ${btn(cafeIcon('M8 12H40V44H8ZM16 16V11A8 8 0 0 1 32 11V16M8 19H40')+t('포장하기','Take out'),'out')}</div>`))
 case 'pay':return pane(t('결제 방법 선택','Payment method')+`<small>${place} · ${cafeMoney(total())}</small>`,center(
  '<div class="c-methods">'+btn(cafeIcon('M3 9H45V39H3ZM3 16H45M3 22H45M30 32H39')+t('신용카드','Card')+t('<small>신용·체크·삼성페이</small>',''),'credit','c-method')+
  btn(cafeIcon('M10 2H38V46H10ZM10 8H38M10 39H38M16 14H22V20H16ZM26 14H32V20H26ZM16 25H22V31H16ZM26 25H32V31H29')+t('간편결제','Mobile pay')+'<small>QR · 바코드</small>','simple','c-method')+
  btn(cafeIcon('M3 11H45V19A5 5 0 0 0 45 29V37H3V29A5 5 0 0 0 3 19ZM10 18H38M10 24H38M10 30H28')+t('모바일쿠폰','Coupon')+'<small>바코드</small>','coupon','c-method')+'</div>'),backButton)
 case 'stampChoice':return pane(t('스탬프 적립','Collect stamps'),center(
  '<b>'+t('스탬프를 적립하시겠습니까?','Would you like to collect stamps?')+'</b>'+
  '<div class="c-place c-stamp-choice">'+red(t('예','Yes'),'stamp')+btn(t('아니오','No'),'skip')+'</div>'),backButton)
 case 'stamp':{
  const pad=['1','2','3','4','5','6','7','8','9',t('전체삭제','Clear'),'0','⌫']
  const digits=s.digits.padEnd(8,'_')
  return pane(t('스탬프 적립','Collect stamps'),center(`<p>${t('010 뒤에 <em>숫자 8자리</em>를 입력해 주세요.<small>실제 전화번호 대신 연습용 번호를 사용해 주세요.</small>','Enter 8 digits after 010.<small>Use a practice number only.</small>')}</p>
  <div class="c-phone"><output>010-${digits.slice(0,4)}-${digits.slice(4)}</output>
  <div class="c-pad">${pad.map((v,i)=>btn(v,'digit '+i)).join('')}${btn(t('입력하기','Enter'),'stampOK','c-red',s.digits.length!==8)}</div></div>`),backButton+btn(t('건너뛰기','Skip'),'skip'))
 }
 case 'insert':case 'processing':case 'remove':return cardPayment()
 case 'mobile':case 'scanning':return scanPayment()
 case 'receipt':return pane('영수증 출력 완료',cafeReceipt(place),red(t('처음으로','Home'),'reset'))
 case 'done':return pane(t('주문 완료','Order complete'),center(`<p>${place} · ${s.method} · ${cafeMoney(total())}</p>
 <strong>${t('주문번호','Order no.')} ${number}</strong>${s.stamped?t('스탬프 적립 완료','Stamp collected'):''}
 <p>${t('영수증을 출력하시겠습니까?','Print receipt?')}</p>`),
 btn(t('아니오','No'),'reset')+red(t('영수증 출력','Print receipt'),'receipt'))
 case 'restart':return box('연습 초기화','주문을 취소하고 처음으로 돌아갈까요?',cancel+red(t('처음으로','Home'),'reset'))
 case 'clear':return box(t('전체취소','Clear cart'),t('담은 메뉴를 모두 삭제할까요?','Remove all items?'),cancel+red(t('모두 삭제','Clear'),'confirmClear'))
 case 'delete':return box(t('메뉴 삭제','Delete'),cafeName(s.cart[s.pending].id)+t(' 메뉴를 삭제할까요?',' — remove?'),cancel+red(t('삭제','Delete'),'confirmDelete'))
 }
}

function cafeBack(){
 if(s.page==='stamp')s.digits=''
 if(s.page==='welcome')return reset()
 if(s.page==='done'||s.page==='receipt')return reset('welcome','cafe')
 const previous={menu:'restart',pay:'where',stampChoice:'pay',stamp:'stampChoice',insert:'stampChoice',mobile:'stampChoice',processing:'insert',remove:'insert',scanning:'mobile'}
 s.page=previous[s.page]||'menu'
 render()
}
function changeCafeOption(key){
 const picks=s.draft.picks
 const group=key.split('-')[0]
 const field=cafeFields(s.draft.id).find(f=>f.key===group)
 if(field.one)field.values.forEach((_,i)=>delete picks[group+'-'+i])
 if(picks[key])delete picks[key]
 else picks[key]=1
}
function cafeClick(a,arg,i){
 if(s.page==='welcome')return a==='start'?reset('menu','cafe'):reset()
 if(a==='reset'&&(s.page==='done'||s.page==='receipt'))return cafeBack()
 const y=main.querySelector('.c-fields')?.scrollTop||0
 s.cartY=main.querySelector('.c-cart').scrollTop
 switch(a){
 case 'back':return cafeBack()
 case 'reset':return reset()
 case 'cat':s.cat=i;s.leaf=0;break
 case 'leaf':s.leaf+=i?1:-1;break
 case 'open':case 'edit':{
  s.edit=a==='edit'?i:-1
  if(a==='edit')s.draft={...s.cart[i],picks:{...s.cart[i].picks}}
  else{
   s.draft={id:i,qty:1,picks:{}}
   const defaultIced=cafeType(i)==='both'&&![...hotDefaultTeas,1,2,7,20,25,43,55,56].includes(i)
   for(const f of cafeFields(i)){
    if(f.one)s.draft.picks[f.key+'-'+(f.key==='type'&&defaultIced?1:0)]=1
   }
  }
  s.page='detail';break
 }
 case 'pick':changeCafeOption(arg);break
 case 'save':
  if(s.edit<0){s.cart.push(s.draft);s.cartY=1e7}
  else s.cart[s.edit]=s.draft
  s.page='menu';break
 case 'delete':s.pending=i;s.page='delete';break
 case 'confirmDelete':s.cart.splice(s.pending,1);s.page='menu';break
 case 'confirmClear':s.cart=[];s.page='menu';break
 case 'in':case 'out':s.takeout=a==='out';s.page='pay';break
 case 'credit':case 'simple':case 'coupon':
  s.method={credit:'신용카드',simple:'간편결제',coupon:'모바일쿠폰'}[a]
  s.digits='';s.page='stampChoice';break
 case 'digit':
  if(i===9)s.digits=''
  else if(i===11)s.digits=s.digits.slice(0,-1)
  else if(s.digits.length<8)s.digits+=(i+1)%11
  break
 case 'skip':case 'stampOK':
  s.stamped=a==='stampOK';s.digits=''
  s.page=s.method==='신용카드'?'insert':'mobile';break
 case 'scan':s.page='scanning';break
 case 'approve':s.page='processing';break
 case 'next':finish();break
 default:s.page=a
 }
 render()
 if(s.page==='detail'&&y)main.querySelector('.c-fields').scrollTop=y
 if(a==='save')notifyCart(cafeName(s.draft.id)+cafeText(' '+s.draft.qty+'개를 '+(s.edit<0?'담았습니다.':'변경했습니다.'),' · Saved'))
}

