'use strict'
// 사진은 왼쪽 위부터 가로 순서다. 기존 시트에서 사용하지 않는 32번 칸은 건너뛴다.
const cafeProducts=[
 ['다크아메리카노','Dark Americano',2000],['미디엄아메리카노','Medium Americano',2000],
 ['카페라떼','Caffè Latte',3500],['바닐라빈라떼','Vanilla Bean Latte',4000],
 ['돌체라떼','Dolce Latte',4300],['밀크카라멜라떼','Milk Caramel Latte',4500],
 ['플랫화이트','Flat White',3400],['카페모카','Caffè Mocha',4800],
 ['고구마우베카페라떼','Ube Coffee Latte',4500],['콜드브루','Cold Brew',3800],
 ['콜드브루라떼','Cold Brew Latte',4300],['돌체콜드브루라떼','Dolce Cold Brew Latte',4500],
 ['카푸치노','Cappuccino',3500],['카라멜마키아토','Caramel Macchiato',4300],
 ['헤이즐넛라떼','Hazelnut Latte',4000],['에스프레소','Espresso',2000],
 ['레몬티','Lemon Tea',3500],['자몽티','Grapefruit Tea',3500],['녹차','Green Tea',3000],['홍차','Black Tea',3000],
 ['말차라떼','Matcha Latte',4300],['딸기말차라떼','Berry Matcha',4800],['크림말차라떼','Cream Matcha',4900],['말차프라페','Matcha Frappe',4900],
 ['핫초코','Hot Chocolate',3800],['딸기라떼','Strawberry Milk',4400],['고구마라떼','Sweet Potato Latte',4300],['스노우초코','Snow Cocoa',4500],
 ['크루아상','Croissant',3000],['치즈케이크','Cheesecake',4800],['초코칩쿠키','Choc Chip Cookie',2200],['초코머핀','Choc Muffin',3300],
 ['너티크림라떼','Nut Cream Latte',4800],['솔티카라멜라떼','Salted Caramel',4700],['아인슈페너','Einspänner',4500],
 ['레몬에이드','Lemon Ade',3900],['자몽에이드','Grapefruit Ade',3900],['청포도에이드','Grape Ade',3900],['블루레몬에이드','Blue Lemonade',4100],
 ['망고스무디','Mango Smoothie',4800],['딸기스무디','Berry Smoothie',4800],['블루베리스무디','Blueberry Smoothie',4800],['요거트스무디','Yogurt Smoothie',4500],
 ['복숭아아이스티','Peach Iced Tea',3000],['얼그레이밀크티','Earl Grey Milk Tea',4300],['초코프라페','Choc Frappe',4900],['쿠키크림프라페','Cookie Frappe',4900],
 ['딸기생크림케이크','Strawberry Cake',5500],['초코케이크','Chocolate Cake',5200],
 ['티라미수','Tiramisu',5000],['에그타르트','Egg Tart',2800],
 ['딸기마카롱','Strawberry Macaron',2500],['초코브라우니','Brownie',3500],
 ['마들렌','Madeleine',2300],['버터와플','Butter Waffle',3900]
].map(([ko,en,price],id)=>({ko,en,price,photo:id<32?id:id+1}))
for(const i of [0,2,3,4]){
 const p=cafeProducts[i]
 cafeProducts.push({...p,ko:'디카페인 '+p.ko,en:'Decaf '+p.en,price:p.price+500,decaf:true})
}
const cafeGroups=[
 ['커피','Coffee',Array.from({length:16},(_,i)=>i)],
 ['시그니처','Signature',[32,33,34,8,5,24,25,26,27]],
 ['디카페인','Decaf',[55,56,57,58]],['티','Tea',[16,17,18,19,43,44]],
 ['말차','Matcha',[20,21,22,23]],['에이드','Ade',[35,36,37,38]],
 ['스무디','Smoothie',[39,40,41,42]],['프라페','Frappe',[45,46,23]],
 ['디저트','Dessert',[28,29,30,31,47,48,49,50,51,52,53,54]]
]
const cafeText=(ko,en)=>s.english?en:ko
const cafeName=id=>cafeProducts[id][s.english?'en':'ko']
const cafeMoney=n=>s.english?'₩'+n.toLocaleString('en-US'):money(n)
function cafeImage(id){
 const n=cafeProducts[id].photo
 return '<span class="cup sheet'+Math.floor(n/16)+'" style="background-position:'+n%4*100/3+'% '+Math.floor(n%16/4)*100/(n>=48?1:3)+'%"></span>'
}
function cafeType(id){
 const n=cafeProducts[id].photo
 if((n>=28&&n<=31)||n>=48)return 'food'
 if([15,24,27].includes(n))return 'hot'
 if([6,21,22,23,25,32,33,34,35,44].includes(n)||n>=36&&n!==45)return 'ice'
 return 'both'
}
function cafeFields(id){
 const p=cafeProducts[id],n=p.photo,type=cafeType(id)
 if(type==='food')return [
  {key:'wrap',title:['포장 선택','Packaging'],one:true,values:[['기본','Standard'],['개별 포장','Wrap separately']]},
  {key:'fork',title:['요청사항','Requests'],values:[['포크','Fork'],['냅킨','Napkin']]}]
 const coffee=n<16||n>=32&&n<=35
 const milk=coffee?![0,1,9,15,35].includes(n):[20,21,22,23,24,25,26,27,45,46,47].includes(n)
 const types=[]
 if(type!=='ice')types.push(['핫 (HOT)','Hot'])
 if(type!=='hot')types.push(['아이스 (ICED)','Iced'])
 if(type!=='hot'&&n!==6&&!([23,40,41,42,43,46,47].includes(n))){
  types.push(['라지 사이즈 · 아이스','Large Iced',n===5?3100:1000],['1L 보틀 · 아이스','1L Iced',4300])
 }
 const requests=[['캐리어','Carrier'],['개인컵','My cup']]
 if(coffee&&n!==15)requests.push(['1/2샷 연하게','Half strength'])
 else requests.push(['냅킨','Napkin'])
 requests.push(['빨대 제외','No straw'])
 const fields=[{key:'type',title:['종류 선택','Drink type'],one:true,values:types},
  {key:'request',title:['일회용품 / 요청사항','Requests'],values:requests}]
 if(coffee){
  fields.push({key:'shot',title:['샷 추가 / 시럽 추가','Shots & syrup'],repeat:true,values:[
   [p.decaf?'디카페인 1샷 추가':'다크 1샷 추가',p.decaf?'Decaf shot':'Espresso shot',500],['설탕시럽 추가','Sugar syrup'],['바닐라빈시럽 추가','Vanilla syrup',500],['헤이즐넛시럽 추가','Hazelnut syrup',500]]})
 }else if(![18,19].includes(n)){
  fields.push({key:'sweet',title:['당도 선택','Sweetness'],one:true,values:[['기본','Regular'],['덜 달게','Less sweet'],['더 달게','Sweeter']]})
 }
 if(milk)fields.push({key:'milk',title:['우유 변경','Milk'],one:true,values:[['일반 우유','Dairy'],['오트밀크','Oat milk',500],['두유','Soy milk',500]]})
 if(milk||coffee&&n!==15)fields.push({key:'cream',title:['크림 추가','Toppings'],values:[['기본크림','Whipped cream',500],['크림치즈폼','Cheese foam',500],['너티크림','Nut cream',500]]})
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
   if(!field.one||i||field.key==='type')labels.push(cafeText(...v)+(count>1?' ×'+count:''))
  })
 }
 return {price,labels:labels.join(' · ')}
}
function cafeProduct(id){
 const p=cafeProducts[id],type=cafeType(id)
 const tags=(type==='ice'||type==='both'?'<i>ICED</i>':'')+(type==='hot'||type==='both'?'<i class="hot">HOT</i>':'')
 const desc=id===0?cafeText('다크 초콜릿의 쌉싸름함','Dark chocolate'):id===1?cafeText('오렌지 산미와 단맛','Citrus & caramel'):p.decaf?'DECAF':''
 return btn('<span class="badges">'+tags+'</span>'+cafeImage(id)+'<span class="roast">'+desc+'</span><b>'+cafeName(id)+'</b><strong>'+cafeMoney(p.price)+'</strong>','open '+id,'drink-tile')
}

function cafeIcon(path){
 return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
}
function cafeCart(x,i){
 return `<div class="c-line">
 ${btn(cafeName(x.id)+' · '+cafeText('변경','Edit')+'<small>'+cafeSelection(x).labels+'</small>','edit '+i)}
 ${btn('−','minus '+i,'',x.qty===1)}${x.qty}${btn('+','plus '+i)}
 <b>${cafeMoney(cost(x))}</b>${btn(cafeText('삭제','Delete'),'delete '+i)}</div>`
}
function renderCafe(){
 const t=cafeText, list=cafeGroups[s.cat][2]
 const tabs=cafeGroups.map(([k,e],i)=>btn(t(k,e),'cat '+i,i===s.cat?'chosen':''))
 const empty=!s.cart.length
 main.innerHTML=`<div class="cafe-shell" ${s.page==='menu'?'':'inert'}>
 <div class="c-top"><b>Ai Digital CAFE</b><div>${btn('한국어','ko',s.english?'':'chosen')}${btn('English','en',s.english?'chosen':'')}</div>${homeButton()}</div>
 <div class="c-tabs"><div>${tabs.slice(0,5).join("")}</div><div>${tabs.slice(5).join("")}</div></div>
 <div class="c-products">${list.slice(s.leaf*12,s.leaf*12+12).map(cafeProduct).join('')}</div>
 <div class="c-pages">
  <button aria-label="${t('이전 메뉴 페이지','Previous page')}" data-act="leaf 0" ${!s.leaf?'disabled':''}>${cafeIcon('M32 8L16 24L32 40')}</button>
  <span>${list.length>12&&s.leaf?'<i></i>':''}<b></b>${list.length>12&&!s.leaf?'<i></i>':''}</span>
  <button aria-label="${t('다음 메뉴 페이지','Next page')}" data-act="leaf 1" ${list.length<=12||s.leaf?'disabled':''}>${cafeIcon('M16 8L32 24L16 40')}</button>
 </div>
 <div class="c-cart">${s.cart.map(cafeCart).join('')||cafeIcon('M15 7H8V44H40V7H33M16 4H32V11H16ZM15 20H33M15 27H33M15 34H29')}</div>
 <div class="c-total"><span>${t('주문수량','Items')}　<b>${s.cart.reduce((n,x)=>n+x.qty,0)}</b></span>${t('총 주문금액','Total')}　<b>${cafeMoney(total())}</b></div>
 <div class="c-footer">${btn('<b>×</b> '+t('전체취소','Clear all'),'clear','',empty)}${btn(t('결제하기','Checkout'),'where','',empty)}</div></div>`+cafeModal()
 main.querySelector('.c-cart').scrollTop=s.cartY
 main.querySelector('.c-products').scrollTop=s.menuY
}
function cafeField(field){
 const t=cafeText
 const choices=field.values.map(([ko,en,price,sold],i)=>{
  const key=field.key+'-'+i,n=s.draft.picks[key]||0
  const count=n&&field.repeat?`<div>${btn('−','sub '+key)}${n}${btn('+','add '+key,'',n>=5)}</div>`:''
  return `<div class="${n?'picked':''}">${btn((n?'✓ ':'')+t(ko,en)+(sold?'<b>품절</b>':'')+'<small>'+(price?'+'+cafeMoney(price):'0')+'</small>','pick '+key,'',sold)}${count}</div>`
 })
 return `<div class="c-field"><b>${field.one?'<em>'+t('[필수]','Required')+'</em> ':''}${t(...field.title)}</b>　${field.one?t('하나 선택','Choose one'):t('여러 개 선택 가능','Choose any')}
 <div class="c-choices">${choices.join('')}</div></div>`
}
function cafeModal(){
 const t=cafeText,backButton=btn(t('이전으로','Back'),'back'),cancel=btn(t('취소','Cancel'),'back')
 const pane=(heading,body,actions=cancel)=>`<div class="c-mask"><div class="c-sheet" role="dialog" aria-modal="true">
 ${heading?'<div class="c-heading">'+heading+'</div>':''}${body}<div class="c-actions">${actions}</div></div></div>`
 const center=body=>`<div class="c-center">${body}</div>`
 const red=(label,a)=>btn(label,a,'c-red')
 const place=s.takeout?t('포장하기','Take out'):t('먹고가기','Dine in')
 switch(s.page){
 case 'menu':return ''
 case 'detail':{
  const x=s.draft
  return pane('',`<div class="c-head">${cafeImage(x.id)}<div>${cafeName(x.id)}<strong>${cafeMoney(cost(x))}</strong><small>${cafeSelection(x).labels}</small></div>
  <b>${x.qty}</b>${btn('−','less','',x.qty===1)}${red('+','more')}</div>
  <div class="c-fields">${cafeFields(x.id).map(cafeField).join('')}</div>`,
  cancel+red(s.edit<0?t('메뉴담기','Add to cart'):t('변경하기','Save changes'),'save'))
 }
 case 'where':return pane(t('주문 방법 선택','Choose order type'),center(`<div class="c-place">
 ${btn(cafeIcon('M5 17L8 6H40L43 17Q39 26 34 17Q29 26 24 17Q19 26 14 17Q9 26 5 17ZM7 20V42H41V20M18 42V29H30V42M5 16H43')+t('먹고가기','Dine in'),'in')}
 ${btn(cafeIcon('M8 12H40V44H8ZM16 16V11A8 8 0 0 1 32 11V16M8 19H40')+t('포장하기','Take out'),'out')}</div>`))
 case 'pay':return pane(t('결제 방법 선택','Payment method')+`<small>${place} · ${cafeMoney(total())}</small>`,center(
  btn(cafeIcon('M3 9H45V39H3ZM3 16H45M3 22H45M30 32H39')+t('신용카드','Card')+t('<small>(신용, 체크, 삼성페이)</small>',''),'credit','c-method')+
  btn(cafeIcon('M10 2H38V46H10ZM10 8H38M10 39H38M16 14H22V20H16ZM26 14H32V20H26ZM16 25H22V31H16ZM26 25H32V31H29')+t('간편결제','Mobile pay')+'<small>(QR / BARCODE)</small>','simple','c-method')+
  btn(cafeIcon('M3 11H45V19A5 5 0 0 0 45 29V37H3V29A5 5 0 0 0 3 19ZM10 18H38M10 24H38M10 30H28')+t('모바일쿠폰','Coupon')+'<small>(BARCODE)</small>','coupon','c-method')),backButton)
 case 'stamp':{
  const pad=['1','2','3','4','5','6','7','8','9',t('전체삭제','Clear'),'0','⌫']
  const digits=s.digits.padEnd(8,'_')
  return pane(t('스탬프 적립','Collect stamps'),center(`<p>${t('010 뒤에 <em>숫자 8자리</em>를 입력해 주세요.<small>실제 전화번호 대신 연습용 번호를 사용해 주세요.</small>','Enter 8 digits after 010.<small>Use a practice number only.</small>')}</p>
  <div class="c-phone"><output>010-${digits.slice(0,4)}-${digits.slice(4)}</output>
  <div class="c-pad">${pad.map((v,i)=>btn(v,'digit '+i)).join('')}${btn(t('입력하기','Enter'),'stampOK','c-red',s.digits.length!==8)}</div></div>`),backButton+btn(t('건너뛰기','Skip'),'skip'))
 }
 case 'insert':case 'processing':case 'remove':return cardPayment()
 case 'mobile':case 'scanning':return scanPayment()
 case 'done':case 'receipt':return pane(t('주문 완료','Order complete'),center(`<p>${place} · ${s.method} · ${cafeMoney(total())}</p>
 <strong>${t('주문번호','Order no.')} ${number}</strong>${s.stamped?t('스탬프 적립 완료','Stamp collected'):''}
 <p>${s.page==='receipt'?t('영수증이 출력되었습니다.','Receipt printed.'):t('영수증을 출력하시겠습니까?','Print receipt?')}</p>`),
 s.page==='receipt'?red(t('처음으로','Home'),'reset'):btn(t('아니오','No'),'reset')+red(t('예','Yes'),'receipt'))
 case 'restart':return box('연습 초기화','주문을 취소하고 처음으로 돌아갈까요?',cancel+red(t('처음으로','Home'),'reset'))
 case 'clear':return box(t('전체취소','Clear cart'),t('담은 메뉴를 모두 삭제할까요?','Remove all items?'),cancel+red(t('모두 삭제','Clear'),'confirmClear'))
 case 'delete':return box(t('메뉴 삭제','Delete'),cafeName(s.cart[s.pending].id)+t(' 메뉴를 삭제할까요?',' — remove?'),cancel+red(t('삭제','Delete'),'confirmDelete'))
 }
}

function cafeBack(){
 if(s.page==='stamp')s.digits=''
 if(s.page==='done'||s.page==='receipt')return reset()
 const previous={menu:'restart',pay:'where',stamp:'pay',insert:'stamp',mobile:'stamp',processing:'insert',remove:'insert',scanning:'mobile'}
 s.page=previous[s.page]||'menu'
 render()
}
function changeCafeOption(action,key){
 const picks=s.draft.picks
 const [group,index]=key.split('-')
 const field=cafeFields(s.draft.id).find(f=>f.key===group)
 const count=picks[key]||0
 if(field.one){
  field.values.forEach((_,i)=>delete picks[group+'-'+i])
  picks[key]=1
 }else{
  picks[key]=action==='add'?count+1:action==='sub'?count-1:count?0:1
  if(key==='shot-0'&&picks[key]){
   const requests=cafeFields(s.draft.id).find(f=>f.key==='request')
   const half=requests.values.findIndex(v=>v[0]==='1/2샷 연하게')
   if(half>=0)delete picks['request-'+half]
  }
  if(field.values[index][0]==='1/2샷 연하게'&&picks[key])delete picks['shot-0']
 }
}
function cafeClick(a,arg,i){
 const y=main.querySelector('.c-fields')?.scrollTop||0
 s.cartY=main.querySelector('.c-cart').scrollTop
 s.menuY=main.querySelector('.c-products').scrollTop
 switch(a){
 case 'back':return cafeBack()
 case 'reset':return reset()
 case 'ko':case 'en':s.english=a==='en';break
 case 'cat':s.cat=i;s.leaf=0;s.menuY=0;break
 case 'leaf':s.leaf=i;s.menuY=0;break
 case 'open':case 'edit':{
  s.edit=a==='edit'?i:-1
  if(a==='edit')s.draft={...s.cart[i],picks:{...s.cart[i].picks}}
  else{
   s.draft={id:i,qty:1,picks:{}}
   for(const f of cafeFields(i)){
    if(f.one)s.draft.picks[f.key+'-'+(f.key==='type'&&cafeType(i)==='both'?1:0)]=1
   }
  }
  s.page='detail';break
 }
 case 'pick':case 'sub':case 'add':changeCafeOption(a,arg);break
 case 'less':s.draft.qty--;break
 case 'more':s.draft.qty++;break
 case 'save':
  if(s.edit<0){s.cart.push(s.draft);s.cartY=1e7}
  else s.cart[s.edit]=s.draft
  s.page='menu';break
 case 'plus':s.cart[i].qty++;break
 case 'minus':s.cart[i].qty--;break
 case 'delete':s.pending=i;s.page='delete';break
 case 'confirmDelete':s.cart.splice(s.pending,1);s.page='menu';break
 case 'confirmClear':s.cart=[];s.page='menu';break
 case 'in':case 'out':s.takeout=a==='out';s.page='pay';break
 case 'credit':case 'simple':case 'coupon':
  s.method={credit:'신용카드',simple:'간편결제',coupon:'모바일쿠폰'}[a]
  s.digits='';s.page='stamp';break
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
 if(s.page==='detail')main.querySelector('.c-fields').scrollTop=y
 if(a==='save')notifyCart(cafeName(s.draft.id)+cafeText(' '+s.draft.qty+'개를 '+(s.edit<0?'담았습니다.':'변경했습니다.'),' · Saved'))
}

