'use strict'
const hospital=(()=>{
 const hospitalName='국제종합병원'
 const documents=['진료비 영수증','진료비 세부내역서','환자보관용 처방전']
 const svg=(view,body)=>`<svg aria-hidden="true" viewBox="0 0 ${view}" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
 const home=svg('40 38','<path d="M2 14 20 3l18 11M7 12v20q0 3 3 3h20q3 0 3-3V12" stroke="#00cdb2" stroke-width="2"/><circle cx="20" cy="24" r="6" stroke="#65b3e1" stroke-width="3"/>')
 const exit=svg('40 38','<path d="M16 6h20v26H16" stroke="#00cdb2" stroke-width="3"/><path d="M25 19H4l7-7M4 19l7 7" stroke="#65b3e1" stroke-width="3"/>')
 const clipboard=svg('160 140',`<g transform="matrix(.8 -.47 0 1 45 41)">
  <rect width="82" height="100" rx="7" fill="#8aa9d1" x="5" y="3"/><rect width="82" height="100" rx="6" fill="#354b73"/>
  <rect x="6" y="7" width="70" height="86" rx="2" fill="white"/><rect x="23" y="3" width="37" height="10" rx="3" fill="#d5dce8"/>
  ${[29,52,75].map(y=>`<g transform="translate(23 ${y})"><circle r="8" stroke="#ff3061" stroke-width="2"/><path d="m-4 0 3 4 6-9" stroke="#ff3061" stroke-width="2.5"/><path d="M14-4h31M14 0h25M14 4h17" stroke="#c6d2e1" stroke-width="2"/></g>`).join('')}</g>`)
 const cards=svg('160 140',`<g transform="matrix(1 -.56 0 1 8 53)">
  <rect x="-3" y="3" width="83" height="53" rx="4" fill="#a0c7df"/><rect width="82" height="54" rx="4" fill="#53bdff"/><path d="M0 14h82" stroke="#355078" stroke-width="10"/>
  <rect x="20" y="29" width="81" height="52" rx="4" fill="#c0e0f1"/><rect x="24" y="27" width="81" height="52" rx="4" fill="#29a7fb" stroke="white"/>
  <rect x="32" y="39" width="13" height="10" rx="2" fill="#f5e3bd"/><path d="M61 39h33M32 58h12m5 0h12m5 0h12M32 68h26" stroke="white" stroke-width="2"/></g>
  <path d="M72 94q-9 7 2 15l28 18q-5-7 4-13l38-31-29-20z" fill="#d2e2f1"/><path d="M72 94l42-34 36 22-43 34z" fill="white"/><path d="m112 70 22 13m-29-7 14 9m-25-1 22 13m-26-8 22 13" stroke="#9eb5d3" stroke-width="3"/>`)
 const tick=svg('100 100','<circle cx="50" cy="50" r="49" fill="#119e28"/><path d="m21 49 22 22 37-46" stroke="white" stroke-width="10"/>')
 const calendar=svg('200 162',`<rect x="9" y="18" width="182" height="137" rx="19" fill="#fff" stroke="#0649dc" stroke-width="9"/>
  <path d="M8 50V36Q8 16 29 16H171Q192 16 192 36V50" fill="#0649dc"/>
  ${[59,141].map(x=>`<rect x="${x-10}" y="1" width="20" height="34" rx="10" fill="#0649dc" stroke="white" stroke-width="4"/>`).join('')}
  ${Array.from({length:13},(_,i)=>`<rect x="${32+(i+2)%5*29}" y="${64+Math.floor((i+2)/5)*28}" width="19" height="19" rx="3" fill="${i===11?'#0878ff':'#bdcce5'}"/>`).join('')}`)
 const cardReader=svg('260 200',`<defs>
  <linearGradient id="h-case" x2="0" y2="1"><stop stop-color="#656d80"/><stop offset="1" stop-color="#1d273b"/></linearGradient>
  <linearGradient id="h-chip"><stop stop-color="#ffd364"/><stop offset=".5" stop-color="#ffe592"/><stop offset="1" stop-color="#dfa640"/></linearGradient>
  <linearGradient id="h-bank" x2=".7" y2="1"><stop stop-color="#083278"/><stop offset=".55" stop-color="#1576e5"/><stop offset="1" stop-color="#0344bf"/></linearGradient></defs>
  <rect x="4" y="7" width="252" height="126" rx="28" fill="url(#h-case)" stroke="#7c869a" stroke-width="3"/>
  <rect x="33" y="40" width="194" height="36" rx="10" fill="#09162c" stroke="#515e70" stroke-width="3"/>
  <path d="M53 57H207" stroke="#004edf" stroke-width="14"/><path d="M53 57H207" stroke="#5ceaff" stroke-width="7"/>
  <g class="h-bank"><path d="M71 62H189L235 176Q239 193 221 193H39Q20 193 25 176Z" fill="url(#h-bank)" stroke="#03388d" stroke-width="3"/>
  <rect x="163" y="82" width="34" height="25" rx="5" fill="url(#h-chip)"/><path d="M174 82v25m11-25v25m-22-16h34m-34 8h34" stroke="#b48b41"/>
  <path d="M130 108l-24 28h16v29h16v-29h16Z" fill="white"/><path d="M177 143q6 6 0 12m6-17q11 11 0 22m7-27q16 16 0 32" stroke="#a5e5ff" stroke-width="3"/></g>`)
 const previous=()=>btn('〈 이전 화면으로','back','h-prev')
 const primary=(label,action,disabled=false)=>btn(label,action,'h-primary',disabled)
 const bar=content=>`<div class="h-bottom">${content}</div>`
 const title=text=>`<h2>${text}</h2>`
 function heading(){
  const stages=s.billing?['환자 확인','진료비 확인','카드 결제','수납 완료']:['환자 확인','환자 선택','접수 확인','접수 완료']
  const step=({entry:1,scanner:1,reading:1,patient:s.billing?1:2,bill:2,docs:2,confirm:3,card:3,paying:3,paid:4,papers:4,registered:4,ticket:4})[s.page]
  const caption=step?`<strong>${s.billing?'수납':'접수'} ${'①②③④'[step-1]} ${stages[step-1]}</strong>`:''
  const progress=step?`<div class="h-progress" aria-hidden="true">${[1,2,3,4].map(n=>`<i class="${n===step?'active':''}"></i>`).join('')}</div>`:''
  return `<div class="h-top">${btn(home+'처음으로','home')}<div><b>${hospitalName}</b>${caption}</div>${btn(exit+'나가기','exit')}</div>${progress}`
 }
 const symbols={
  '이름/성별':'M12 3a4 4 0 1 0 .01 0M4 21v-2a8 6 0 0 1 16 0v2Z',
  '생년월일':'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M9 15h6',
  '전화번호':'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q-1 3-8 0Q4 16 3 6Z',
  '진료실':'M3 21V6h18v15H3ZM9 6V3h6v3M12 10v7M8.5 13.5h7'
 }
 const facts=rows=>`<dl>${rows.map(([key,val])=>{
  const icon=s.page==='confirm'?svg('24 24',`<path d="${symbols[key]}" stroke="currentColor" stroke-width="2"/>`):''
  return `<dt>${icon}${key}</dt><dd>${val}</dd>`
 }).join('')}</dl>`
 const patientName='홍길동'
 const patient=['이름/성별',patientName+'/남성']
 const office=['진료실','2진료실 (이*현 원장)']
 const barcode='<span class="h-code"></span>'
 const slip=`<span class="h-slip"><small>${hospitalName}</small><b>접수증</b>환자명 ${patientName}<small>202*.11.01 11:33</small>${barcode}<small>대기실에서 진료실 모니터를<br>확인해주세요.</small></span>`
 function entry(){
  const id=s.byId
  const field=id?s.digits+(s.digits.length===6?'-'+'*'.repeat(s.hidden):''):
   '010-'+s.digits.slice(0,4)+(s.digits.length>=4?'-'+s.digits.slice(4):'')
  const ready=s.consent&&(id?s.hidden===7:s.digits.length===8)
  const radio=(label,act,on)=>`<button class="h-check${on?' checked':''}" aria-pressed="${!!on}" data-act="${act}">${label}</button>`
  const erase=svg('48 40','<path fill="currentColor" d="M3 20 23 1v9h21v20H23v9z"/>')
  return `<div class="h-entry">${title(id?'주민등록번호를 입력해 주세요':'휴대폰번호를 입력해 주세요')}
   <div class="h-types">${radio('휴대폰번호','phone',!id)}${radio('주민등록번호','id',id)}</div>
   <output>${field}</output><small>연습용 번호만 입력해 주세요. 실제 개인정보는 입력하지 마세요.</small>
   <div class="h-keys">${'1234567890'.split('').map(n=>btn(n,'num '+n)).join('')}
   <button data-act="erase" aria-label="한 자리 지우기">${erase}</button></div>
   ${radio('개인정보 수집 동의 (필수)','consent',s.consent)}
   ${bar(previous()+primary('입력완료','lookup',!ready))}</div>`
 }
 function bill(){
  const select=btn(s.docs.length?s.docs.length+'종 선택 · 변경':'선택하기','docs','h-select-docs')
  return title('결제 정보를 확인해주세요.')+facts([patient,['진료일','202*.11.01'],['결제금액','35,000원'],['보험제출서류',select]])+
   btn(cards+'카드 결제','card','h-pay')+bar(previous())
 }
 const scanSlip=`<span class="h-flip">${slip}<span class="h-slip-back" aria-hidden="true"><span class="h-scan-ok">인식완료</span></span></span>`
 function alignSlip(){
  const paper=main.querySelector('.h-machine .h-flip')
  const code=paper.querySelector('.h-code').getBoundingClientRect()
  const lens=main.querySelector('.h-machine .h-reader').getBoundingClientRect()
  // Keep the barcode on the horizontal beam throughout the flip.
  paper.style.setProperty('--scan-x',lens.left+lens.width/2-code.left-code.width/2+'px')
  paper.parentElement.style.setProperty('--scan-y',lens.top+lens.height/2-code.top-code.height/2+'px')
 }
 function scanTicket(){
  clearEntry()
  s.manual=false
  s.page='reading'
  const screen=main.querySelector('.hospital')
  screen.classList.replace('h-scanner-page','h-reading-page')
  const status=screen.querySelector('[data-act="manual"]')
  status.disabled=true
  status.textContent='바코드 인식 중…'
  const paper=screen.querySelector('.h-machine .h-flip')
  function recognized(){
   if(!screen.isConnected||screen.classList.contains('h-recognized'))return
   clearTimeout(approvalTimer)
   screen.classList.add('h-recognized')
   status.textContent='결제 정보를 불러오고 있습니다.'
   approvalTimer=setTimeout(()=>{s.page='bill';render()},1000)
  }
  paper.addEventListener('animationend',recognized,{once:true})
  paper.classList.add('h-turn')
  // Fallback for WebViews that suppress animation events.
  approvalTimer=setTimeout(recognized,1600)
 }
 function scan(){
  return `<div class="h-panel">${title('접수증을 가지고 계신 분은<br>바코드를 스캔해주세요.')}
   기기 하단에 있는 바코드 스캐너에<br>접수증 바코드를 스캔해주세요.
   ${btn('<span class="h-reader"></span><span class="h-arrow">⬅</span>'+slip,'scan','h-demo')}
   <small>접수증을 누르면 스캔합니다.<br>접수증이 없으면 확인을 눌러 번호로 조회하세요.</small>
   ${primary('확인','manual')}</div>`
 }
 function paperwork(){
  return `<div class="h-panel h-docs" role="dialog" aria-modal="true">필요하신 보험사 제출용 서류를 선택해주세요.<small>(복수선택가능)</small>
   ${documents.map((d,i)=>`<button data-act="doc ${i}" aria-pressed="${s.pendingDocs.includes(i)}">${d}</button>`).join('')}
   ${primary('선택완료','saveDocs')}</div>`
 }
 function payment(){
  return `<div class="h-panel h-card">${title('카드 결제')}
   <strong>${s.page==='paying'?'결제 중입니다.':'카드를 넣어주세요.'}<br>결제가 완료될 때까지 카드를 빼지 마세요.</strong>
   <p>결제금액 <b>35,000</b>원</p>
   <button class="h-slot" data-act="insert" aria-label="카드 넣기" ${s.page==='paying'?'disabled':''}>${cardReader}</button>
   <small>연습용 카드로 실제 결제되지 않습니다.</small></div>`
 }
 function machine(){
  if(s.page==='registered')return `<div class="h-machine h-printer" aria-hidden="true">
   <div class="h-out">출력물 나오는 곳 ▼</div>
   <div class="h-feed">${slip}</div></div>`
  const scanMode=s.page==='scanner'||s.page==='reading'
  const bankCard=['card','paying'].includes(s.page)?`<div class="h-card-track">
   <button class="h-plastic" data-act="insert" aria-label="카드 넣기" ${s.page==='paying'?'disabled':''}></button>
   </div>`:''
  return `<div class="h-machine">
   <div class="h-sensor"><b>바코드 인식부</b>${scanMode?'<button class="h-reader" data-act="scan" aria-label="바코드 스캔"></button>':'<span class="h-reader"></span>'}</div>
   <div class="h-insert"><b>카드 투입구</b><div class="h-slot">${bankCard}</div></div>
   <div class="h-out">출력물 나오는 곳 ▼</div>
   ${scanMode?btn(scanSlip,'scan','h-moving',s.page==='reading'):''}
   ${s.page==='papers'?btn('출력물','collect','h-print'):''}
   </div>`
 }
 function papers(){
  const pages=s.docs.map(i=>documents[i])
  if(s.receipt)pages.unshift('영수증')
  const name=pages[s.sheet]
  const lines=name===documents[2]?[patient,office,['구분','환자보관용']]:
   [patient,['진료비','30,000원'],['검사비','5,000원'],['합계','35,000원']]
  return `<div class="h-paper"><small>${hospitalName} · 연습용</small>${title(name)}
   ${facts(lines)}${name==='영수증'?'신용카드 전표 (고객용)<br>3***-4***-5***-6***':office[1]}
   ${barcode}<small>실제 제출용으로 사용할 수 없습니다.</small></div>
   ${bar(primary(s.sheet+1<pages.length?'다음 서류 ('+(s.sheet+1)+'/'+pages.length+')':'확인','collect'))}`
 }

 function page(){
  switch(s.page){
   case 'lobby':return title('이용하실 업무를 선택해 주세요')+'<div class="h-start">'+btn(clipboard+'<span>접수하기</span>','register')+btn(cards+'<span>수납하기</span>','billing')+'</div>'
   case 'entry':return entry()
   case 'patient':return title((s.billing?'수납':'접수')+'할 환자를 선택해주세요.')+calendar+
    btn(`<span><b>${patientName}</b> (**년생) · 남자</span><span>최근 진료일</span><span>202*. 10. 03</span>`,'select','h-person')+bar(previous())
   case 'confirm':return title('아래 접수 정보를 확인해주세요.')+
    facts([patient,['생년월일',(s.byId?s.digits:'111111')+'-*******'],['전화번호','010-****-'+(s.byId?'5678':s.digits.slice(-4))],office])+
    bar(previous()+primary('입력 완료','submit'))
   case 'registered':return title('진료접수 완료')+tick+'<strong>접수증을 출력하고 있습니다.</strong>진료 순서가 되면 안내해드립니다.<br>대기실에서 기다려주세요.'
   case 'ticket':return slip+bar(btn('확인','home','h-prev'))
   case 'scanner':case 'reading':return scan()
   case 'bill':return bill()
   case 'docs':case 'card':case 'paying':return '<div inert class="h-under">'+bill()+'</div><div class="h-shade">'+(s.page==='docs'?paperwork():payment())+'</div>'
   case 'paid':return title('결제 완료')+tick+'이제 카드를 꺼내셔도 됩니다.<div class="h-receipt-art" aria-hidden="true"><span>영수증</span></div><strong>영수증을 출력할까요?</strong>'+bar(btn('아니요','print no','h-prev')+primary('예','print yes'))
   case 'papers':return papers()
  }
 }
 function renderScreen(){
  const device=['scanner','reading','registered','card','paying','paid','papers'].includes(s.page)
  main.innerHTML=`<div class="hospital h-${s.page}-page ${device?'h-device':''}">
   <div class="h-screen">${heading()}<div class="h-body">${page()}</div></div>
   ${device?machine():''}</div>`
  if(s.page==='scanner')alignSlip()
  if(s.page==='registered')approvalTimer=setTimeout(()=>{
   s.page='ticket'
   render()
  },2900)
  if(s.page==='paying')approvalTimer=setTimeout(()=>{
   s.page='paid'
   render()
  },1800)
 }
 function lobby(){reset('lobby','hospital')}
 function back(){
  if(s.page==='lobby')return reset()
  const prev={entry:s.billing?'scanner':'lobby',patient:'entry',confirm:'patient',bill:s.manual?'patient':'scanner',docs:'bill',card:'bill',reading:'scanner',paying:'card',registered:'ticket'}
  if(!prev[s.page]||prev[s.page]==='lobby')return lobby()
  s.page=prev[s.page]
  render()
 }
 function clearEntry(){
  s.digits=''
  s.hidden=0
  s.consent=false
 }
 function click(a,arg){
  switch(a){
   case 'home':return lobby()
   case 'exit':return reset()
   case 'back':return back()
   case 'billing':s.billing=true;s.docs=[];s.page='scanner';break
   case 'manual':s.manual=true;clearEntry();s.page='entry';break
   case 'register':clearEntry();s.page='entry';break
   case 'id':case 'phone':
    if(!!s.byId===(a==='id'))return
    s.byId=a==='id';clearEntry();break
   case 'num':
    if(s.digits.length<(s.byId?6:8))s.digits+=arg
    else if(s.byId&&s.hidden<7)s.hidden++
    break
   case 'erase':if(s.hidden)s.hidden--;else s.digits=s.digits.slice(0,-1);break
   case 'consent':s.consent=!s.consent;break
   case 'lookup':s.page='patient';break
   case 'select':s.page=s.billing?'bill':'confirm';break
   case 'submit':clearEntry();s.page='registered';break
   case 'scan':if(s.page!=='scanner')return
    return scanTicket()
   case 'docs':s.pendingDocs=[...s.docs];s.page='docs';break
   case 'doc':{
    const i=Number(arg)
    s.pendingDocs=s.pendingDocs.includes(i)?s.pendingDocs.filter(n=>n!==i):[...s.pendingDocs,i]
    break
   }
   case 'saveDocs':s.docs=s.pendingDocs;s.page='bill';break
   case 'card':s.page='card';break
   case 'insert':if(s.page!=='card')return
    clearEntry();s.page='paying';break
   case 'print':
    s.receipt=arg==='yes'
    if(!s.receipt&&!s.docs.length)return lobby()
    s.sheet=0;s.page='papers';break
   case 'collect':
    if(++s.sheet>=s.docs.length+Number(s.receipt))return lobby()
    break
  }
  render()
 }
 return {renderScreen,click,back}
})()
