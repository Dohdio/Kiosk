'use strict'
const missions=(()=>{
 const modes={
  restaurant:'식당',table:'테이블오더',cafe:'카페',burger:'패스트푸드',
  daiso:'생활용품',gas:'주유소',bus:'고속버스',train:'기차'
 }
 const pick=values=>values[Math.floor(Math.random()*values.length)]
 const pickPayment=([card,...others])=>Math.random()<.7?card:pick(others)
 function sample(values,n){
  const pool=[...values]
  const chosen=Array.from({length:n},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  return values.filter(value=>chosen.includes(value))
 }
 function productMission(mode){
  let products,label,methods,method=()=>s.method
  let cartId=x=>x.id
  if(mode==='burger'){
   const groups=burgerMenu.lists
   products=[pick(groups[2]),pick(groups[3]),pick(groups[4])]
   label=id=>burgerMenu.names[id]+(groups[2].includes(id)?' (버거만)':'')
   cartId=x=>x.ticket?47:x.set?burgerMenu.setId(x.id):x.id
   methods=['신용카드','현금']
  }else if(mode==='daiso'){
   products=sample(daiso.goods.map((_,i)=>i),3)
   label=id=>daiso.goods[id][3]
   methods=Object.values(daiso.methods)
   method=()=>daiso.methods[s.method]
  }else if(mode==='cafe'){
   products=sample(cafeGroups.slice(0,8),3).map(group=>pick(group[2]))
   label=cafeName
   methods=['신용카드','간편결제','모바일쿠폰']
  }else{
   products=sample(lists,3).map(pick)
   label=id=>names[id]
   methods=mode==='table'?['카드결제','후불 주문하기']:['카드결제','국제페이','모바일쿠폰','후불결제']
   if(mode==='table')method=()=>s.method==='후불'?'후불 주문하기':s.method
  }
  const quantities=products.map(()=>pick([1,1,1,1,1,1,2,2,2,3]))
  const pay=pickPayment(methods)
  if(mode==='daiso'&&pay===daiso.methods.gift){
   let sum=products.reduce((n,id,i)=>n+daiso.goods[id][2]*quantities[i],0)
   while(sum>daiso.giftBalance){
    const i=quantities.indexOf(Math.max(...quantities))
    if(quantities[i]<=1)break
    quantities[i]--
    sum-=daiso.goods[products[i]][2]
   }
  }
  const rows=products.map((id,i)=>{
   const target=quantities[i]
   return [label(id)+' '+target+'개',()=>{
    const qty=s.cart.reduce((sum,x)=>sum+(cartId(x)===id?x.qty:0),0)
    return qty===target?'':qty?'담은 수량 '+qty+'개':'담지 않았어요'
   }]
  })
  const payment=paymentRow(pay,method)
  if(mode==='daiso')rows.unshift(payment)
  else rows.push(payment)
  return {rows,products,extra:()=>s.cart.filter(x=>!products.includes(cartId(x))).map(x=>label(cartId(x))+' '+x.qty+'개'),
   hint:'세 가지를 적힌 개수만큼 담아 주세요.<br>'+(mode==='daiso'?'봉투는 필요하면 선택하세요.':'추가 사항은 자유롭게 선택하세요.')}
 }
 function paymentRow(want,read){
  return match('결제',want,read)
 }
 function match(title,want,read){
  return [title+' · '+want,()=>{
   const actual=read()
   return actual===want?'':'실제 선택 · '+(actual||'선택 없음')
  }]
 }
 function party(qty,labels){
  return qty.map((n,i)=>n?labels[i]+' '+n+'명':'').filter(Boolean).join(' · ')
 }
 function passengers(labels,read){
  const total=pick([1,1,1,1,1,2,2,3,3,4])
  const youth=Math.floor(Math.random()*total)
  return match('승객',party([total-youth,youth],labels),()=>party(read(),labels))
 }
 function create(mode){
  if(mode==='gas')return {hint:'알맞은 손잡이로 주유하고 반납해 주세요.',rows:[
   match('기름 종류',pick(gas.fuels),()=>gas.fuels[s.fuel]),
   paymentRow(pickPayment(gas.methods),()=>gas.methods[s.method]),
   match('주유 금액',money(pick([20000,30000,40000,50000,60000])),()=>money(s.amount))
  ]}
  if(mode==='bus'){
   const days=['오늘','내일','모레']
   return {hint:'광주에서 출발합니다.<br>‘승차권 현장 발권’을 눌러 표를 구입하세요.',rows:[
    match('도착지',pick(bus.routes.slice(0,18))[0],()=>bus.routes[s.dest][0]),
    match('출발일',pick(days),()=>days[s.day]||s.day+'일 뒤'),
    passengers(['일반','학생'],()=>s.qty),
    paymentRow(pickPayment(['신용카드',...bus.mobileMethods]),()=>s.wallet||'예매 승차권')
   ]}
  }
  if(mode==='train'){
   const trip=(a,b)=>train.stations[a]+' 출발 → '+train.stations[b]+' 도착'
   return {hint:'‘승차권 구매’를 누르고 원하는 날짜와 시간을 골라 표를 받으세요.',rows:[
    match('기차',trip(21,pick([1,3,16,19,20,22,23])),()=>trip(s.from,s.to)),
    passengers(['어른','어린이','경로','할인/무임'],()=>s.people),
    match('좌석','일반실',()=>train.rooms[s.room]),
    paymentRow(pickPayment(['신용카드','현금']),()=>train.payment(s))
   ]}
  }
  return productMission(mode)
 }

 let task,expanded=false,result,host,after
 const previous=new Map()
 function start(){
  const key=s.mode
  let next,signature
  for(let i=0;i<8;i++){
   next=create(key)
   signature=(next.products?.slice()||next.rows.map(row=>row[0]).filter(title=>!title.startsWith('결제 · '))).sort().join('|')
   if(signature!==previous.get(key))break
  }
  previous.set(key,signature)
  task=next
  expanded=true
  sync()
 }
 function finish(){
  if(result)return
  const rows=task.rows.map(([title,read])=>({title,error:read()}))
  const matched=rows.filter(row=>!row.error).length
  result={rows,score:Math.round(100*matched/rows.length)}
  const extra=task.extra?.()
  if(extra?.length)rows.push({title:'목록에 없는 상품 (채점 제외)',error:extra.join(', ')})
  expanded=true
 }
 function clear(){
  task=result=after=null
  expanded=false
 }
 function completed(){
  if(s.mode==='train')return s.page==='full'&&s.pos>=s.passengers.length-1
  return s.page==='done'||s.page==='printed'||s.page==='receipt'&&s.mode!=='gas'
 }
 function beforeReset(page,mode){
  if(!task){expanded=false;return false}
  if(completed()){
   finish()
   after=[page,mode]
   sync()
   return true
  }
  if(mode!==s.mode)clear()
  return false
 }
 function confirm(){
  const destination=after
  clear()
  if(destination)reset(...destination)
  else sync()
 }
 function back(){
  if(!expanded)return false
  if(result)confirm()
  else{expanded=false;sync()}
  return true
 }
 function handle(e){
  const action=e.target.closest('[data-mission]')?.dataset.mission
  if(!action)return
  if(action==='start')return start()
  if(action==='results'){finish();sync()}
  if(action==='open'){expanded=true;sync()}
  if(action==='continue')back()
  if(action==='quit'){clear();sync()}
  if(action==='confirm')confirm()
 }
 function headerControl(){
  return main.querySelector('.d-head .d-call,.rt-brand .rotate-screen,.rt-brand .home-button,.rt-bar .home-button,.counter .home-button,.table .home-button,.c-top .home-button,.f-splash .home-button,.gb-head .home-button,.gb-head .mission-space')
 }
 function alignButton(){
  const button=host?.querySelector('.mission-pill')||main.querySelector('.mission-inline')
  if(!button)return
  const anchor=headerControl()
  if(!anchor){
   button.removeAttribute('style')
   return
  }
  const box=anchor.getBoundingClientRect(),style=getComputedStyle(anchor)
  const h=anchor.closest('.rt-bar')?Math.min(box.height*.8,innerWidth*.09):box.height
  const gap=Math.max(4,Math.min(12,h*.17))
  const width=anchor.matches('.d-call,.mission-space')?box.width:s.mode==='table'?h:h*1.32
  const right=anchor.matches('.mission-space')?box.right:box.left-gap
  Object.assign(button.style,{
   top:(box.top+(box.height-h)/2)+'px',right:(innerWidth-right)+'px',height:h+'px',width:width+'px',
   fontSize:anchor.matches('.d-call')?style.fontSize:Math.min(h*.41,width*.39,26)+'px',color:style.color,
   backgroundColor:task?'var(--mission-tint,#064986c9)':style.backgroundColor,border:style.border,borderRadius:style.borderRadius,
   boxShadow:style.boxShadow,letterSpacing:style.letterSpacing
  })
 }
 window.addEventListener('resize',alignButton)
 // A modal dialog makes everything outside it inert, including the active mission.
 function showOnPrompt(dialog){
  if(!task||expanded)return
  const source=()=>document.querySelector('#missions .mission-pill,main .mission-pill')
  const control=source().cloneNode(true)
  control.classList.add('mission-on-prompt')
  dialog.append(control)
  function place(){
   const button=source()
   if(!button)return
   const box=button.getBoundingClientRect(),style=getComputedStyle(button)
   Object.assign(control.style,{left:box.left+'px',right:'auto',top:box.top+'px',
    width:box.width+'px',height:box.height+'px',fontSize:Math.min(26,box.height*.41)+'px',
    borderRadius:style.borderRadius,backgroundColor:style.backgroundColor,color:style.color})
  }
  place()
  window.addEventListener('resize',place)
  main.addEventListener('transitionend',place)
  dialog.addEventListener('close',()=>{
   control.remove()
   window.removeEventListener('resize',place)
   main.removeEventListener('transitionend',place)
  },{once:true})
  control.onclick=()=>{
   dialog.close()
   source()?.click()
  }
 }
 function pencilMark(error,index){
  const grain='pencil-grain-'+index
  const stroke=error
   ?'M8 7Q15 18 32 33M34 5Q21 14 6 35'
   :'M26 6C17 2 4 15 5 26C6 38 20 37 29 28C39 17 35 3 24 5Q19 6 15 10'
  const trace=error
   ?'M7 9Q20 23 34 34M32 5Q16 19 8 35'
   :'M24 4C13 5 2 19 6 29C10 40 27 33 33 21C38 10 31 1 21 7'
  return `<svg class="pencil-mark ${error?'fail':'pass'}" role="img" aria-label="${error?'틀림':'맞음'}" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round">
   <defs>
    <filter id="${grain}" filterUnits="userSpaceOnUse" x="0" y="0" width="40" height="40" color-interpolation-filters="sRGB">
     <feTurbulence type="fractalNoise" baseFrequency=".68 .96" numOctaves="3" seed="${index+7}" result="paper"/>
     <feDisplacementMap in="SourceGraphic" in2="paper" scale="3.3" xChannelSelector="R" yChannelSelector="G" result="rough"/>
     <feColorMatrix in="paper" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 3.8 0 -1" result="tooth"/>
     <feComposite in="rough" in2="tooth" operator="in"/>
    </filter>
   </defs>
   <path d="${stroke}" stroke-width="4.6" opacity=".34"/>
   <g filter="url(#${grain})">
    <path d="${stroke}" stroke-width="6.7" opacity=".36"/>
    <path d="${stroke}" stroke-width="5.4"/>
    <path d="${trace}" stroke-width="1.6" stroke="#b80619" opacity=".64"/>
    <path d="${trace}" transform="translate(-1.2 .7)" stroke-width=".65" stroke="#ff8560" opacity=".8"/>
   </g>
  </svg>`
 }
 function scoreHeading(score){
  const points=`<b>${score}</b><span>점</span>`
  if(score!==100)return points
  return points+['left','right'].map(side=>`<svg class="score-spark ${side}" viewBox="0 0 60 70" aria-hidden="true">
   <path fill="#ffb514" d="M35 6Q37 21 50 23Q37 25 35 40Q33 25 20 23Q33 21 35 6"/>
   <path fill="#ffd04b" d="M12 36Q13 44 21 45Q13 46 12 54Q11 46 3 45Q11 44 12 36"/>
   <path stroke="#ff6264" stroke-width="4" stroke-linecap="round" d="M7 14l6 6"/>
   <path stroke="#398bee" stroke-width="4" stroke-linecap="round" d="M28 59l8-5"/>
   <circle fill="#24bda3" cx="49" cy="43" r="3"/>
  </svg>`).join('').replace(/>\s+</g,'><')
 }
 function panel(){
  if(!task)return `<div class="mission-shade"></div>
   <div role="dialog" aria-modal="true" aria-label="미션" class="mission-panel mission-ready">
    <div class="mission-actions"><button data-mission="start">미션 시작</button><button data-mission="continue">돌아가기</button></div>
   </div>`
  const rows=result?result.rows:task.rows.map(([title])=>({title}))
  const heading=result?scoreHeading(result.score):modes[s.mode]+' 미션'
  return `<div class="mission-shade"></div>
   <div role="dialog" aria-modal="true" aria-labelledby="mission-title" class="mission-panel">
    <div class="mission-intro"><h2 id="mission-title" class="${result?'mission-score':''}">${heading}</h2>${result?'':'<p>'+task.hint+'</p>'}</div>
    <ol>${rows.map(({title,error},i)=>`<li class="${result?error?'incorrect':'correct':''}">${result?pencilMark(error,i):'<span>'+(i+1)+'</span>'}<div>${title}${error?'<small>'+error+'</small>':''}</div></li>`).join('')}</ol>
    <div class="mission-actions">${result?'<button data-mission="confirm">확인</button>':'<button data-mission="continue">계속하기</button><button data-mission="quit">미션 포기</button>'}</div>
   </div>`
 }
 let displayed
 function sync(){
  if(!host){
   host=document.createElement('div')
   host.id='missions'
   host.onclick=handle
   document.body.append(host)
  }
  const mode=s.mode
  const waiting=(mode==='cafe'&&s.page==='welcome')||(['restaurant','table'].includes(mode)&&s.page==='home')
  if(task&&!result&&s.page==='done'&&['gas','bus'].includes(mode))finish()
  document.body.classList.toggle('mission-active',!!task)
  if(main.inert!==expanded)main.inert=expanded
  const classes='mission-'+mode+(expanded?' expanded':'')
  if(host.className!==classes)host.className=classes
  if(!modes[mode]||waiting&&!expanded){displayed=null;host.replaceChildren();return}
  const action=task&&completed()?'results':'open'
  // Scale with the terminal itself throughout card reader transitions.
  const header=mode==='gas'?main.querySelector('.g-top'):mode==='bus'?main.querySelector('.b-head'):null
  // Before starting, the button belongs to the same layer and inert scope as Home.
  const inline=!task&&!header
  const parent=header||(inline?headerControl()?.parentElement:host)
  if(!parent){host.replaceChildren();displayed=null;return}
  let button=parent.querySelector('.mission-pill')
  if(!button){
   main.querySelector('.mission-inline')?.remove()
   host.querySelector('.mission-pill')?.remove()
   button=document.createElement('button')
   button.className=inline?'mission-pill mission-inline':'mission-pill'
   if(parent!==host)button.onclick=handle
   if(header)header.querySelector('.home-button').before(button)
   else parent.append(button)
  }
  if(button.dataset.mission!==action){
   button.dataset.mission=action
   button.textContent='미션'
   button.setAttribute('aria-label',action==='results'?'미션 결과':'미션')
  }
  button.disabled=expanded
  button.setAttribute('aria-expanded',String(expanded))
  if(!header)alignButton()
  // Background events such as the train clock must not reset an open dialog.
  const next=expanded?(result||task||'ready'):null
  if(displayed===next)return
  displayed=next
  host.querySelector('.mission-shade')?.remove()
  host.querySelector('.mission-panel')?.remove()
  if(expanded){
   host.insertAdjacentHTML('beforeend',panel())
   if(!result)host.querySelector('.mission-shade').dataset.mission='continue'
   const dialog=host.querySelector('.mission-panel')
   dialog.tabIndex=-1
   dialog.focus({preventScroll:true})
  }
 }
 document.addEventListener('keydown',e=>{if(expanded&&e.key==='Escape'){e.preventDefault();back()}})
 return {sync,beforeReset,back,showOnPrompt}
})()
