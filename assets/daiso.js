'use strict'
const daiso=(()=>{
 const goods=[
  ['원형찍찍이테이프(암수-각12P)','59749',1000,'찍찍이 테이프'],
  ['스프링 노트 A5','21835',2000,'스프링 노트'],
  ['물티슈 80매','31472',1500,'물티슈'],
  ['버터 쿠키','42160',1000,'버터 쿠키']
 ]
 const giftBalance=10000
 const methods={card:'신용 / 체크카드',pay:'휴대폰 페이 결제',gift:'국제마트 상품권',qr:'간편 QR 결제'}
 const sizes=['소','중','대']
 const logo='<img class="d-logo" src="gas-wing.svg" alt="">'
 const bar='<i class="d-bar"></i>'
 const code='<svg class="d-code" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1v14h14M3 1v4h3v3H3v3h2v2m2-12v2h3v4h3V3m2 5h-4v4H8V9m-1 5v-2m6-2v3h2M5 2h1m5-1h2" stroke="currentColor" stroke-width="1.7" fill="none"/></svg>'
 const count=()=>s.cart.reduce((n,x)=>n+x.qty,0)
 const bags=()=>s.bags.reduce((n,v)=>n+v,0)
 const amount=()=>s.cart.reduce((n,x)=>n+x.qty*goods[x.id][2],bags()*200)
 const line=(a,b)=>`<div class="d-line"><span>${a}</span><b>${b}</b></div>`
 const red=(text,action,disabled)=>btn(text,action,'d-red',disabled)
 const prev=()=>btn('‹ 뒤로 가기','back','d-prev')
 const foot=(right='',left=prev())=>`<div class="d-foot">${left}${right}</div>`
 const title=t=>'<h2>'+t+'</h2>'
 const totalBox=()=>line('상품 수량',count()+'개')+line('결제 금액',money(amount()))
 const bagIcon=i=>`<span class="d-bag" style="--scale:${.72+i*.14}"></span>`
 const card='<span class="d-card"><i></i>앞면</span>'
 const demo=out=>'<div class="d-demo '+(out?'d-out':'')+'"><div></div>'+card+'<i>⌃<br>⌃</i></div>'
 function start(){
  return btn(`<span class="d-banner">${code}<span>상품의 <b>계산 QR코드</b>를<br>스캔해 주세요</span></span>
   <span>쇼핑봉투는 상품 등록 전에 선택해 주세요.</span>
   <span class="d-welcome">셀프 계산 <b>시작하기</b></span>`,'normal','d-begin')+
   '<small>실습용 셀프계산대 · 실제 결제는 이루어지지 않습니다.</small>'
 }
 const phone='<img class="d-pay" src="pay-phone.svg" alt="결제용 스마트폰" draggable="false">'
 function choose(){
  return title('상품 등록 전 결제 방법을 선택해 주세요')+`<div class="d-methods">
   ${btn(card+methods.card,'method card')}
   ${btn(phone+methods.pay,'method pay')}
   ${btn('<span class="d-ticket">'+bar+'</span>'+methods.gift,'method gift')}
   ${btn('<span class="d-qrpay"><i>edu<br>pay</i><i>digital<br>pay</i><i>KUKJE</i></span>'+methods.qr,'method qr')}
   ${red('상품권 잔액조회','balance')}</div>`+foot('현금 결제는 직원에게 문의해 주세요.')
 }
 function register(){
  const bagRows=s.bags.map((qty,i)=>qty?`<div>${line('종이봉투 ('+sizes[i]+')',qty+'장')}${line(btn('1장 취소','bagMinus '+i),money(200*qty))}</div>`:'').join('')
  const rows=s.cart.map(({id,qty})=>{
   const [name,no,price]=goods[id]
   return `<div>${line('<b>'+name+'</b><br>'+no,qty+'개')}${line(money(price)+btn('1개 취소','minus '+id),money(price*qty))}</div>`
  }).join('')
  return `<div class="d-register">
   <div class="d-guide"><b>상품의 <u>QR코드</u>를<br>스캔해 주세요.</b>
    <div class="d-example">${code}<i></i></div>
    <span>상품을 왼쪽 스캐너로<br>가져가거나 눌러 주세요.</span>
    ${btn('상품번호 입력','manual','d-manual')}</div>
   <div class="d-side">
    <div class="d-list" aria-live="polite">${(s.bagFirst?bagRows+rows:rows+bagRows)||'<b>등록된 상품이 없습니다.</b>'}</div>${totalBox()}</div>
   </div>`+foot(red('결제하기','review',!count()))
 }
 function keypad(){
  const member=s.page==='member'
  const text=member?s.digits.padEnd(11,'_').replace(/(.{3})(.{4})/,'$1-$2-'):s.digits.padEnd(5,'_')
  const keys=[1,2,3,4,5,6,7,8,9,'지움',0,member?'010':'전체삭제']
  return title(member?'국제마트 멤버십 포인트':'상품번호 입력')+
   `<div class="d-entry"><div>${member?
    '<b>포인트 적립</b><p>적립하려면 연습용 휴대폰 번호를 입력해 주세요.</p>':
    '<b>상품번호 5자리</b><p>화면 아래 상품에 적힌 번호를 입력해 주세요.</p>'+(s.error||'')}</div>
    <div><output>${text}</output><div class="d-keys">${keys.map((v,i)=>btn(v,'key '+i)).join('')}</div>
    ${red('확인','enter',s.digits.length!==(member?11:5))}</div></div>`+foot(member?red('포인트 적립 안함','skip'):'')
 }
 function approval(out){
  return title(out?'승인이 완료되었습니다':'결제 승인 중입니다')+
   `<div class="d-approval"><div>${s.inserted?demo(out):'<i class="d-spin"></i>'}
   <b>${out?'아래 단말기에서 카드를 빼 주세요.':s.inserted?'카드를 빼지 말고 기다려 주세요.':'잠시만 기다려 주세요.'}</b></div>
   <div>${line('상품 수량',count()+'개')+line('총 결제금액',money(amount()))}
   ${s.inserted?'현금IC 우선결제 '+(s.ic?'ON':'OFF'):methods[s.method]}</div></div>`
 }
 function screen(){
  switch(s.page){
   case 'start':return start()
   case 'choose':return choose()
   case 'insert':case 'feeding':
    return title('상품 등록 전 카드를 넣어 주세요')+demo(false)+'<b>카드의 칩이 위로 향하도록 아래 카드를 눌러 주세요.</b>'+
     foot(btn('현금IC 우선결제 <span>'+(s.ic?'ON':'OFF')+'</span>','ic','d-toggle').replace('<button','<button aria-pressed="'+s.ic+'"'))
   case 'bag':case 'scan':case 'review':return register()
   case 'manual':case 'member':return keypad()
   case 'balance':case 'present':return title(s.page==='balance'?'상품권 잔액조회':methods[s.method])+
    (s.page==='balance'?'':line('결제 금액',money(amount())))+
    '<b>'+({pay:'아래 단말기에 휴대폰을 대 주세요.',qr:'왼쪽 스캐너에 결제 QR을 찍어 주세요.'}[s.method]||'왼쪽 스캐너에 상품권을 찍어 주세요.')+'</b>'+foot()
   case 'funds':return title('상품권 잔액조회')+'<strong>연습용 잔액 10,000원</strong>'+red('확인','choose')
   case 'short':return title('상품권 잔액이 부족합니다')+'연습용 잔액은 10,000원입니다.'+red('결제방법 변경','choose')+foot()
   case 'paying':case 'remove':return approval(s.page==='remove')
   case 'done':case 'printed':return title('결제가 완료되었습니다'+(s.page==='done'?'<br>영수증을 출력하시겠습니까?':''))+
    line(methods[s.method],money(amount()))+(s.earn?'포인트 적립 완료':'')+
    (s.page==='done'?foot(btn('영수증 출력하기','print','d-prev'),homeButton('again','마트 처음으로'))+
    '<div class="d-remind"><b>잊지 마세요!</b> 카드, 지갑, 휴대폰과 구매 상품을 챙겨 주세요.</div>':'<b>아래에서 영수증을 가져가세요.</b>')
  }
 }
 function overlay(){
  const p=s.popup||s.page
  if(p==='staff')return title('직원을 호출했습니다')+'연습용 호출입니다. 잠시만 기다려 주세요.'+red('확인','back')
  if(p==='bag')return title('봉투가 필요하세요?')+'원하는 크기를 누르면 한 장이 추가됩니다.'+
   `<div class="d-bags">${sizes.map((size,i)=>`<div>
    ${btn(bagIcon(i)+'<span>종이쇼핑봉투('+size+')<b>200원</b></span>','bagAdd '+i)}
    ${s.bags[i]?btn(s.bags[i]+'장 · 1장 취소','bagMinus '+i,'d-cancel'):''}</div>`).join('')}</div>`+
   foot(red(bags()?'봉투 전체 취소':'봉투 구매 안함','noBags'))
  if(p==='review')return title('결제 전 등록 상품 확인')+
   `<div class="d-review"><div><strong>${count()}</strong>개<br><b>${money(amount())}</b><br>봉투　${bags()}개　${money(bags()*200)}</div>
   <p>상품 수량과 금액이 맞는지 확인해 주세요.<br><br>봉투 금액은 결제 금액에 포함됩니다.</p></div>`+
   foot(red('결제하기','confirm'),btn('돌아가기','back','d-prev'))
 }
 function machine(){
  const p=s.page,out=p==='remove',insert=p==='insert'
  const present=p==='balance'||p==='present'
  const pay=present&&s.method==='pay'
  const qr=p==='present'&&s.method==='qr'
  const paper=p==='printed'?btn('<b>국제마트 · 연습용 영수증</b>'+s.cart.map(x=>line(goods[x.id][3]+' × '+x.qty,money(goods[x.id][2]*x.qty))).join('')+line('종이봉투 × '+bags(),money(bags()*200))+line(methods[s.method],money(amount()))+bar+'영수증 받기','again','d-paper'):''
  const instruction=qr?'휴대폰을 왼쪽 스캐너로 옮기거나 눌러 주세요.':
   present?(pay?'휴대폰을 오른쪽 단말기로 옮기거나 눌러 주세요.':'상품권을 왼쪽 스캐너로 옮기거나 눌러 주세요.'):
   p==='scan'?'상품을 왼쪽 스캐너로 끌어오거나 눌러 주세요.':insert||out?'파란 카드를 눌러 주세요.':p==='printed'?'출력된 영수증을 눌러 주세요.':'장바구니'
  const products=goods.map(([name,no,price,label],i)=>btn(`<span class="d-pack d-pack${i}"><b>${label}</b><i></i>${code}</span>${no} · ${money(price)}`,'item '+i,'d-item',p!=='scan')).join('')
  return `<div class="d-machine"><div class="d-hardware">
    <div class="d-unit"><div class="d-scanner"><b>셀프계산대 전용</b><div class="d-sensor${(present&&!pay)||p==='scan'?' active':''}"><i></i></div><small>바코드 · QR 스캐너</small><div class="d-printer">${paper}</div></div></div>
    <div class="d-reader"><div>${logo}${insert?'카드 삽입':out?'카드 회수':s.inserted?'카드 인식 완료':pay?'휴대폰 접촉':'NICE'}</div>
    <svg viewBox="0 0 100 22" aria-hidden="true"><circle cx="12" cy="11" r="9" fill="#979ca3" stroke="#656b72"/><circle cx="12" cy="11" r="5" fill="#20222a"/><path d="M39 7q3 4 0 8m4-10q5 6 0 12m4-14q7 8 0 16m4-18q9 10 0 20" stroke="#202735" stroke-width="2" fill="none"/><text x="68" y="16" font-size="14" fill="#195f86">NFC</text></svg>
    <div class="d-slot">${insert||out||s.inserted?btn(card,out?'take':'feed','d-plastic',!insert&&!out):''}</div></div>
   </div><div class="d-shelf"><b>${instruction}</b><div>${present?btn(pay?phone:qr?'<span>결제 QR</span>'+code:'국제마트 상품권'+bar,'presentCode','d-item d-device'+(pay?' d-phone':qr?' d-qr-phone':'')):products}</div></div></div>`
 }
 function draw(){
  const modal=overlay()
  const busy=['feeding','paying'].includes(s.page)
  main.innerHTML=`<div class="daiso d-page-${s.page}"><div class="d-monitor">
   <div class="d-screen" ${modal||busy?'inert':''}>
    <div class="d-head">${homeButton('home','메인 메뉴')}${logo}국제마트 ${btn('직원호출','staff','d-call')}${['bag','scan','review'].includes(s.page)?btn('봉투 구매','bags','d-bag-buy'):''}</div>
    ${screen()}</div>${modal?'<div class="d-shade"><div role="dialog" class="d-box">'+modal+'</div></div>':''}
   </div><div class="d-base" ${modal||busy?'inert':''}>${machine()}</div></div>`
  const plastic=main.querySelector('.d-plastic')
  if(plastic)plastic.setAttribute('aria-label',s.page==='remove'?'카드 빼기':'카드 넣기')
  main.querySelectorAll('.d-item:enabled').forEach(b=>b.onpointerdown=drag)
 }
 function drag(e){
  if(s.busy||!e.isPrimary||e.button!==0)return
  const b=e.currentTarget
  b.setPointerCapture(e.pointerId)
  b.onpointermove=m=>b.style.transform=`translate(${m.clientX-e.clientX}px,${m.clientY-e.clientY}px)`
  b.onpointercancel=b.onpointerup=m=>{
   b.onpointermove=null
   const moved=Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)>=10
   if(!moved||m.type==='pointercancel'){b.style.transform='';return}
   const r=target().getBoundingClientRect()
   // Touch devices may omit click after a drag. Handle the drop once on pointerup.
   const inside=m.clientX>=r.left-12&&m.clientX<=r.right+12&&m.clientY>=r.top-12&&m.clientY<=r.bottom+12
   if(inside)b.click()
   else b.style.transform=''
   b.onclick=ev=>{ev.stopPropagation();b.onclick=null}
   setTimeout(()=>b.onclick=null,300)
  }
 }
 function target(){
  return main.querySelector(s.page==='present'&&s.method==='pay'?'.d-reader':'.d-unit')
 }
 function scan(b,done){
  const from=b.style.transform||'none'
  b.style.transform=''
  const r=b.getBoundingClientRect(),t=(target().querySelector('.d-sensor')||target()).getBoundingClientRect()
  const x=t.left+t.width/2-r.left-r.width/2,y=t.top+t.height/2-r.top-r.height/2
  s.busy=true
  b.style.zIndex=5
  b.animate([{transform:from},{transform:`translate(${x}px,${y}px) scale(.85)`}],{duration:from==='none'?360:140,fill:'forwards'})
  target().classList.add('d-light')
  approvalTimer=setTimeout(()=>{s.busy=false;done()},620)
 }
 function go(page){s.page=page;render()}
 function openBags(){
  s.fromScan=s.page==='scan'
  go('bag')
 }
 function back(){
  if(s.busy||['feeding','paying','remove'].includes(s.page))return
  if(s.popup){s.popup='';return render()}
  switch(s.page){
   case 'start':return reset()
   case 'choose':case 'done':case 'printed':return reset('start','daiso')
   case 'bag':if(s.fromScan)return go('scan')
    s.inserted=false;return go('choose')
   case 'scan':s.inserted=false;return go('choose')
   case 'manual':case 'review':s.digits='';return go('scan')
   case 'member':s.digits='';return go('review')
   case 'short':case 'present':s.earn=false;return go('member')
   default:return go('choose')
  }
 }
 function approve(){
  go('paying')
  approvalTimer=setTimeout(()=>go(s.inserted?'remove':'done'),1800)
 }
 function settle(){
  s.digits=''
  if(s.method==='card')return approve()
  go('present')
 }
 function add(id){
  s.bagFirst=false
  const old=s.cart.find(x=>x.id===id)
  s.cart=s.cart.filter(x=>x!==old)
  s.cart.unshift({id,qty:(old?.qty||0)+1})
  s.digits=''
  go('scan')
 }
 function click(a,arg){
  if(s.busy||['feeding','paying'].includes(s.page))return
  const i=Number(arg)
  switch(a){
   case 'again':return reset('start','daiso')
   case 'staff':s.popup='staff';break
   case 'back':return back()
   case 'normal':
    s.bags=[0,0,0];s.ic=true;s.digits='';return go('choose')
   case 'choose':return go('choose')
   case 'balance':s.method='gift';return go('balance')
   case 'method':s.method=arg
    if(arg==='card')return go('insert')
    return openBags()
   case 'ic':s.ic=!s.ic;break
   case 'feed':s.inserted=true;go('feeding')
    approvalTimer=setTimeout(openBags,700);return
   case 'bags':return openBags()
   case 'bagAdd':s.bagFirst=true;s.bags[i]++;return go('scan')
   case 'bagMinus':s.bags[i]--;return go('scan')
   case 'noBags':s.bags.fill(0);return go('scan')
   case 'item':return scan(main.querySelector('[data-act="item '+i+'"]'),()=>add(i))
   case 'minus':s.cart=s.cart.filter(x=>x.id!==i||--x.qty>0);break
   case 'manual':s.error='';s.digits='';return go('manual')
   case 'key':
    s.error=''
    if(i===9)s.digits=s.digits.slice(0,-1)
    else if(i===11)s.digits=s.page==='member'?'010':''
    else if(s.digits.length<(s.page==='manual'?5:11))s.digits+=(i+1)%11
    break
   case 'review':return go('review')
   case 'confirm':s.earn=false;s.digits=''
    return go('member')
   case 'enter':{
    if(s.page==='member'){s.earn=true;return settle()}
    const id=goods.findIndex(g=>g[1]===s.digits)
    if(id>=0)return add(id)
    s.error='상품번호를 다시 확인해 주세요.';s.digits='';break
   }
   case 'skip':s.earn=false;return settle()
   case 'presentCode':return scan(main.querySelector('.d-device'),()=>{
    if(s.page==='balance')return go('funds')
    if(s.method==='gift'&&amount()>giftBalance)return go('short')
    approve()
   })
   case 'take':s.inserted=false;return go('done')
   case 'print':return go('printed')
  }
  render()
 }
 return {draw,back,click,goods,methods,giftBalance}
})()
