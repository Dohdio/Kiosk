'use strict'
const bus=(()=>{
 // Offline practice routes: destination, region, adult fare, minutes.
 const origin='광주(유·스퀘어)터미널'
 const wallets=['에듀페이']
 const mobileMethods=wallets.map(name=>name+' 간편결제')
 const routes=[
  ['서울남부',0,31500,245],['대전복합',1,19700,155],['대구서부',3,15400,135],['부산서부',3,12200,110],['해운대',3,15400,140],
  ['마산남부',3,6000,55],['진주(직통)',3,5500,45],['진동',3,4400,40],['배둔',3,2100,15],['장승포',3,9600,95],
  ['옥포',3,8800,85],['거제(고현)',3,7400,65],['통영',3,3500,25],['사천',3,3900,35],['김해',3,10900,95],
  ['김해장유',3,9900,85],['김해공항',3,12100,105],['창원',3,8400,80],
  ['서울경부',0,31500,250],
  ['센트럴시티(서울호남)',0,31500,250],
  ['동서울',0,32700,265],
  ['상봉',0,33100,275],
  ['인천',0,34600,285],
  ['인천공항(T1)',0,38900,315],
  ['인천공항(T2)',0,38900,330],
  ['수원',0,29300,235],
  ['성남(분당)',0,30200,240],
  ['용인',0,28700,225],
  ['고양(백석)',0,35200,295],
  ['고양(화정)',0,35200,300],
  ['의정부',0,35800,305],
  ['부천',0,33600,275],
  ['안양',0,31200,255],
  ['안산',0,31900,260],
  ['평택',0,26500,210],
  ['안성',0,26100,205],
  ['이천',0,27800,220],
  ['여주',0,28000,225],
  ['시흥',0,32800,265],
  ['광명',0,31800,260],
  ['구리',0,33700,270],
  ['하남',0,32300,260],
  ['김포',0,34900,290],
  ['유성',1,20500,165],
  ['대전청사(정부대전청사)',1,20100,160],
  ['세종',1,22400,180],
  ['세종청사',1,22700,185],
  ['천안',1,24800,200],
  ['아산(온양)',1,25700,210],
  ['서산',1,29600,245],
  ['당진',1,28700,235],
  ['태안',1,31500,260],
  ['보령(대천)',1,26600,215],
  ['공주',1,22400,180],
  ['논산',1,20200,165],
  ['부여',1,22100,185],
  ['청주',1,22900,185],
  ['청주공항',1,23800,195],
  ['충주',1,26400,220],
  ['제천',1,28500,235],
  ['음성',1,25700,210],
  ['진천',1,24800,200],
  ['괴산',1,24100,195],
  ['보은',1,21400,175],
  ['전주',2,19300,165],
  ['군산',2,23700,195],
  ['익산',2,21500,180],
  ['정읍',2,20400,170],
  ['남원',2,13700,115],
  ['김제',2,21700,180],
  ['고창',2,22600,190],
  ['순천',2,11200,95],
  ['여수',2,13900,120],
  ['광양',2,10300,90],
  ['중마(동광양)',2,9800,85],
  ['목포',2,24800,210],
  ['나주',2,20300,175],
  ['담양',2,16800,145],
  ['영광',2,22200,185],
  ['무안',2,23200,195],
  ['해남',2,24600,210],
  ['완도',2,27800,235],
  ['진도',2,28500,245],
  ['고흥',2,16600,145],
  ['보성',2,14900,125],
  ['화순',2,17300,150],
  ['동대구',3,16800,145],
  ['서대구',3,15900,140],
  ['포항',3,21500,180],
  ['경주',3,17600,155],
  ['구미',3,17200,145],
  ['안동',3,23400,195],
  ['영주',3,25100,210],
  ['상주',3,18900,165],
  ['문경(점촌)',3,21800,180],
  ['김천',3,16800,140],
  ['영천',3,19100,160],
  ['경산',3,16800,145],
  ['부산(노포)',3,14900,125],
  ['울산',3,15600,135],
  ['마산',3,6800,60],
  ['진해',3,9300,85],
  ['사천(삼천포)',3,4900,45],
  ['밀양',3,11400,100],
  ['양산',3,13900,120],
  ['거창',3,9100,85],
  ['춘천',4,37900,315],
  ['원주',4,31600,260],
  ['강릉',4,36200,300],
  ['속초',4,41600,350],
  ['동해',4,34600,285],
  ['삼척',4,32800,270],
  ['태백',4,30400,250],
  ['홍천',4,35400,295],
  ['횡성',4,32900,275],
  ['평창',4,33700,280],
  ['양양',4,39400,325]
 ]
 const regions=['서울·수도권','충청권','전라권','경상권','강원권']
 const pageSize=12
 const aliases={부산서부:'부산사상(서부)','거제(고현)':'고현','센트럴시티(서울호남)':'서울호남','중마(동광양)':'동광양','사천(삼천포)':'삼천포'}
 const initial=name=>initials.indexOf(chosung[Math.floor((name.charCodeAt(0)-44032)/588)])
 function destinations(){
  const ids=routes.map((_,i)=>i).filter(i=>{
   const [name,region]=routes[i]
   if(s.filter<0)return true
   if(s.tab)return region===s.filter
   return initial(name)===s.filter||!!aliases[name]&&initial(aliases[name])===s.filter
  })
  if(s.filter>=0||s.tab)ids.sort((a,b)=>routes[a][0].localeCompare(routes[b][0],'ko'))
  return ids
 }
 const initials='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'
 const chosung='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
 // Practice timetables. Only these local or multi-stop services offer an open ticket.
 const openRoutes=new Set(['배둔','진동','마산남부','통영','사천','사천(삼천포)','부산서부'])
 const openTrip={time:'당일 유효',level:'일반',capacity:0}
 const standard={time:'10:30',level:'일반',capacity:45}
 const deluxe={time:'11:20',level:'우등',capacity:28}
 const afternoon={...deluxe,time:'16:20'}
 const schedule=()=>openRoutes.has(route()[0])?[openTrip,deluxe,afternoon]:[standard,deluxe,afternoon]
 const current=()=>schedule()[s.trip]
 const reserved=()=>s.dest>=0&&(s.trip<0||current().capacity>0)
 function taken(number,trip=s.trip){
  return (number*3+s.dest+s.day+trip)%11<2
 }
 function available(trip){
  const {capacity}=schedule()[trip]
  if(!capacity)return '자유석'
  let left=capacity
  for(let n=1;n<=capacity;n++)if(taken(n,trip))left--
  return '잔여 '+left
 }
 function seats(){
  const {capacity,level,time}=current()
  const width=capacity===45?4:3
  const rows=(capacity-1)/width
  let grid=''
  for(let n=1;n<=capacity;n++){
   const blocked=taken(n),on=s.seats.includes(n)
   const last=n>capacity-width-1
   if(!last&&(n-1)%width===2)grid+='<span></span>'
   grid+=btn(n,'bSeat '+n,blocked?'b-taken':on?'b-picked':'',blocked||(!on&&s.seats.length===count()))
  }
  return `<div class="b-seats">
   <div class="b-route">${origin} → ${route()[0]}<small>${date(s.day)}　${time} · ${level}</small></div>
   <div class="b-seat-title">좌석을 선택해 주세요 <b>${s.seats.length} / ${count()}석</b></div>
   <div class="b-key"><span>선택 가능</span><span>선택한 좌석</span><span>예매 완료</span></div>
   <div class="b-coach"><div class="b-front">운전석 <span>버스 앞쪽 ↑</span> 출입문</div>
   <div class="b-seat-grid" style="grid-template-columns:repeat(${width+1},1fr);grid-template-rows:repeat(${rows},1fr)">${grid}</div></div>
   <div class="b-chosen">${s.seats.length<count()?(s.seats.length<s.qty[0]?'일반':'학생')+' 좌석 선택':'선택 좌석'}　${s.seats.map(n=>n+'번').join(' · ')||'없음'}</div>
   </div>`+actions('결제하기　›','bCheckout',s.seats.length!==count())
 }
 const names=['일반','학생']
 const pad=n=>String(n).padStart(2,'0')
 function date(day){
  const d=new Date(s.today)
  d.setDate(d.getDate()+day)
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} (${'일월화수목금토'[d.getDay()]})`
 }
 function init(){
  s.today=Date.now();s.wallet=''
  s.listPage=0;s.day=0;s.tab=0;s.filter=-1;s.code='';s.paid=false
  select(-1)
 }
 function select(id){
  s.dest=id;s.trip=-1;s.qty=[0,0];s.seats=[]
 }
 const route=()=>routes[s.dest]
 const count=()=>s.qty[0]+s.qty[1]
 const fare=(kind,trip=s.trip)=>Math.round(route()[2]*(schedule()[trip].level==='우등'?1.3:1)*(kind ? .8 : 1)/100)*100
 const sum=()=>s.qty.reduce((v,q,i)=>v+(q?fare(i)*q:0),0)
 const departure=i=>schedule()[i].time
 const path=()=>origin+' → '+(s.dest===3&&!s.trip?'배둔 → 진동 → 마산남부 → ':'')+route()[0]
 const icon=d=>`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`
 const pick=(name,act,on)=>btn(name,act,on?'b-picked':'')
 const mainBtn=(name,act,off=false)=>btn(name,act,'b-next',off)
 const line=(a,b)=>`<div class="b-line"><span>${a}</span><b>${b}</b></div>`
 function header(){
  const step=s.page==='choose'?(s.dest<0?0:s.trip<0?1:2):s.page==='seats'?3:4
  return `<div class="b-head"><img src="gas-wing.svg" alt="">고속버스 승차권${homeButton('bHome','메인 메뉴')}</div>`+
   (s.page==='start'||s.paid||s.page==='lookup'?'':`<div class="b-steps">${(reserved()?['행선지','배차','인원','좌석','결제']:['행선지','배차','인원','결제']).map((a,i)=>`<span class="${i<=step?'b-on':''}">${i+1} ${a}</span>`).join('')}</div>`)
 }
 function start(){
  const desk=icon('M12 56V9q0-4 4-4h32q4 0 4 4v47M7 58h50M20 13h24v20H20ZM21 42h22M25 51h14')
  const ticket=icon('M5 13h54v12a7 7 0 0 0 0 14v12H5V39a7 7 0 0 0 0-14ZM42 14v5m0 10v6m0 10v5M16 26h16M16 36h11')
  return `<div class="b-hero"><b>${origin}</b><div>승차권 자동 발매기</div>발권 방법을 선택해 주세요</div>
   <img class="b-art" src="bus.svg" alt="">
   <div class="b-options">${btn(desk+'승차권 현장 발권<small>지금 승차권 구매하기</small>','bBuy')+btn(ticket+'예매 승차권 발권<small>인터넷 · 모바일 예매</small>','bLookup')}</div>`
 }
 function choose(){
  const filters=s.tab?regions:[...initials]
  const ids=destinations()
  const pages=Math.max(1,Math.ceil(ids.length/pageSize))
  const list=ids.slice(s.listPage*pageSize,(s.listPage+1)*pageSize).map(i=>{
   let name=routes[i][0]
   if(name==='부산서부')name='부산서부(사상)'
   if(name.length>6)name=name.replace('(','<small>(')+'</small>'
   return pick(name,'bDest '+i,s.dest===i)
  }).join('')
  const pager=btn('▲','bPage -1','',!s.listPage)+'<span>'+(s.listPage+1)+' / '+pages+'</span>'+btn('▼','bPage 1','',s.listPage+1>=pages)
  const columns=['출발시간','등급','일반요금','유형','좌석','소요시간'].map(n=>'<span>'+n+'</span>').join('')
  const rows=s.dest<0?'':schedule().map(({level,capacity},i)=>pick([departure(i),level,money(fare(0,i)),capacity?'지정석':'경유',available(i),route()[3]+'분'].map(t=>'<span>'+t+'</span>').join(''),'bTrip '+i,s.trip===i)).join('')
  const passengers=names.map((n,i)=>`<div class="b-person"><b>${n}</b>${btn('−','bMinus '+i,'',!s.qty[i])}<b>${s.qty[i]}</b>${btn('+','bPlus '+i,'',s.trip<0||count()>=6)}<span>${s.trip<0?'':money(fare(i))+' / 인'}</span><b>${money(s.qty[i]?s.qty[i]*fare(i):0)}</b></div>`).join('')
  return `<div class="b-form">
   <div class="b-tabs">${pick('주요 행선지','bTab 0',!s.tab)+pick('지역별','bTab 1',s.tab)}</div>
   <div class="b-filter ${s.tab?'b-regions':''}">${filters.map((n,i)=>pick(n,'bFilter '+i,s.filter===i)).join('')}</div>
   <div class="b-selector"><div class="b-list">${list||'<div>해당 행선지가 없습니다. 선택한 초성을 다시 눌러 주세요.</div>'}</div><div class="b-pager">${pager}</div></div>
   <div class="b-date">${date(s.day)}${btn('예매 날짜 변경','bDate')}</div>
   <div class="b-table"><div>${columns}</div>${rows||'<p>도착할 행선지를 선택해 주세요</p>'}</div>
   <div class="b-caption">${s.dest>=0&&s.trip<0?'출발 시간을 선택해 주세요':s.trip>=0&&!reserved()?'자유석입니다. 좌석을 고르려면 지정석 배차를 눌러 주세요':'인원 / 요금　·　최대 6명'}</div>${passengers}</div>
   <div class="b-total">합계　${count()}명<b>${money(sum())}</b></div>
   <div class="b-actions">${btn('취소','bCancel')+homeButton('bStart','버스 처음으로')+mainBtn(reserved()||s.dest<0?'좌석 선택　›':'자유석 결제　›','bPay',!count())}</div>`
 }
 function details(){
  return `<div class="b-details"><div>${path()}</div>${line('출발일',date(s.day))+line('출발시간',departure(s.trip)+' · '+current().level)+line('구입 매수',names.map((n,i)=>s.qty[i]?n+' '+s.qty[i]+'장':'').filter(Boolean).join(' · '))+line('좌석',reserved()?s.seats.map(n=>n+'번').join(' '):'자유석 (비좌석제)')+line(s.paid?'결제 완료':'결제 예정 금액',money(sum()))}</div>`
 }
 function lookup(){
  return `<div class="b-center"><h2>예매번호를 입력해 주세요</h2>연습용 예매번호　<b>1234</b>
   <div class="b-code">${s.code.padEnd(4,'_')}</div><div class="b-keys">${[1,2,3,4,5,6,7,8,9,'전체 삭제',0,'지우기'].map(n=>btn(n,'bKey '+(n==='전체 삭제'?'clear':n))).join('')}</div>
   <div class="b-alert">${s.error||''}</div></div>`+actions('예매 조회','bFind',s.code.length!==4)
 }
 function actions(text,act,off=false){
  return '<div class="b-actions">'+btn('이전','bBack')+mainBtn(text,act,off)+'</div>'
 }
 function transaction(){
  const state=s.page
  const guide={
   booked:['예매 내역을 확인해 주세요','온라인 결제 완료 · 연습용 예매'],
   pay:['카드를 넣어 주세요','아래 카드 투입구의 파란 카드를 눌러 주세요'],
   mobile:[s.wallet,'아래 버튼을 눌러 모의 결제를 진행해 주세요'],
   reading:['카드를 읽고 있습니다','카드를 빼지 말고 잠시 기다려 주세요'],
   remove:['카드를 빼 주세요','투입구에 꽂힌 파란 카드를 눌러 주세요'],
   pulling:['카드를 꺼내고 있습니다','잠시만 기다려 주세요'],
   issuing:['승인 및 발권 처리 중입니다','잠시만 기다려 주세요'],
   print:['승차권을 받아 주세요','아래 승차권을 눌러 주세요　'+(s.collected+1)+' / '+count()+'장'],
   done:['발권이 완료되었습니다','승차권 '+count()+'장을 수령했습니다']
  }[state]
  let controls=''
  if(state==='pay')controls='<div class="b-wallet">'+mobileMethods.map((label,i)=>btn(label,'bMobile '+i)).join('')+'</div>'
  if(state==='mobile')controls=mainBtn(wallets[mobileMethods.indexOf(s.wallet)]+'　모의 결제','bIssue')
  const bottom=state==='booked'?actions('승차권 발권','bIssue'):state==='done'?homeButton('bStart','버스 처음으로'):['pay','mobile'].includes(state)?btn('‹ 이전 단계','bBack','b-return'):''
  return `<div class="b-summary"><div class="b-prompt"><h2>${guide[0]}</h2>${guide[1]}</div>${controls}${details()}${bottom}</div>`
 }
 // QR Version 1-L, byte mode, mask 0. Only a 17-byte offline practice ID is encoded.
 function ticketQR(id){
  const bits='010000010001'+Array.from(id,ch=>ch.charCodeAt(0).toString(2).padStart(8,'0')).join('')+'0000'
  const data=bits.match(/.{8}/g).map(byte=>parseInt(byte,2))
  function multiply(a,b){
   let value=0
   while(b){
    if(b&1)value^=a
    a=(a<<1)^(a&128?0x11d:0)
    b>>=1
   }
   return value
  }
  const parity=Array(7).fill(0)
  const generator=[127,122,154,164,11,68,117]
  for(const byte of data){
   const lead=byte^parity.shift()
   parity.push(0)
   generator.forEach((coef,i)=>parity[i]^=multiply(coef,lead))
  }
  const bytes=data.concat(parity)
  const grid=Array.from({length:21},()=>Array(21).fill(null))
  for(const [cx,cy] of [[3,3],[17,3],[3,17]]){
   for(let y=cy-4;y<=cy+4;y++)for(let x=cx-4;x<=cx+4;x++){
    if(x<0||y<0||x>20||y>20)continue
    const r=Math.max(Math.abs(x-cx),Math.abs(y-cy))
    grid[y][x]=r===3||r<2
   }
  }
  for(let i=8;i<13;i++)grid[6][i]=grid[i][6]=i%2===0
  for(let i=0;i<15;i++){
   const bit=(0x77c4>>i)&1
   if(i<8)grid[i<6?i:i+1][8]=grid[8][20-i]=bit
   else grid[8][i===8?7:14-i]=grid[i+6][8]=bit
  }
  grid[13][8]=1
  let k=0,up=true
  for(let right=20;right>0;right-=2){
   if(right===6)right--
   for(let row=0;row<21;row++){
    const y=up?20-row:row
    for(let x=right;x>=right-1;x--)if(grid[y][x]===null){
     grid[y][x]=((bytes[k>>3]>>(7-k%8))&1)^((x+y)%2===0)
     k++
    }
   }
   up=!up
  }
  let path=''
  grid.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)path+='M'+x+' '+y+'h1v1h-1z'}))
  return `<svg class="b-ticket-qr" viewBox="-4 -4 29 29" aria-hidden="true" shape-rendering="crispEdges"><path d="${path}"/></svg>`
 }
 function printedTicket(){
  const kind=s.collected<s.qty[0]?0:1
  const day=date(s.day).slice(0,10)
  const seat=reserved()?s.seats[s.collected]:0
  const id='DEMO'+day.slice(2).replaceAll('.','')+String(s.dest).padStart(3,'0')+s.trip+pad(seat)+(s.collected+1)
  const dest=route()[0].split('(')[0]
  return `<div class="b-reel"><div class="b-paper">
   <div class="b-stub" aria-hidden="true">고속버스 승차권<br>${origin}<br>${id}</div>
   <div class="b-ticket-face">
    <b>${origin.split('(')[0]} → ${dest}</b>
    <div class="b-ticket-data">${ticketQR(id)}<div>${day}<strong>${departure(s.trip)} · ${seat?seat+'번석':'자유석'}</strong>${names[kind]} · ${money(fare(kind))}</div></div>
    <small>연습용 승차권　${s.collected+1} / ${count()}</small>
   </div></div></div>`
 }
 function tray(){
  const read=s.page==='reading',remove=s.page==='remove',pulling=s.page==='pulling',print=s.page==='print'
  const card=read||remove||pulling||s.page==='pay'?'<div class="b-pocket"><div class="b-card"></div></div>':''
  const ticket=print?printedTicket():''
  return btn('승차권 받는 곳<div class="b-slot"></div>'+ticket,'bCollect','b-printer',!print)+
   btn((remove||pulling?'카드 빼기':'카드 넣는 곳')+'<div class="b-slot"></div>'+card,remove?'bPull':'bRead','b-reader '+(read?'b-reading':remove?'b-held':pulling?'b-out':''),!remove&&s.page!=='pay')
 }
 function dialog(){
  if(s.popup==='date')return '<div class="b-shade"><div><h2>출발일 선택</h2>'+Array.from({length:7},(_,i)=>pick(date(i),'bDay '+i,i===s.day)).join('')+btn('닫기','bClose')+'</div></div>'
  if(s.popup==='cancel')return '<div class="b-shade"><div><h2>선택한 내용을 취소할까요?</h2>'+btn('계속 선택하기','bClose')+mainBtn('취소하기','bStart')+'</div></div>'
  return ''
 }
 function draw(){
  if(s.page==='start')init()
  const machine=['pay','mobile','reading','remove','pulling','issuing','print'].includes(s.page)
  if(!main.querySelector('.b-shell'))main.innerHTML='<div class="b-shell"><div class="b-screen"></div><div class="b-tray"></div></div>'
  const shell=main.firstChild
  shell.classList.toggle('b-zoom',machine)
  const body=({start,choose,lookup,seats}[s.page]||transaction)()
  shell.firstChild.innerHTML=header()+body+'<div class="b-foot">'+origin+'　·　승차권 발권 연습용</div>'+dialog()
  shell.lastChild.innerHTML=machine?tray():''
  if(s.page==='pulling')approvalTimer=setTimeout(()=>click('bIssue'),850)
  if(s.page==='reading')approvalTimer=setTimeout(()=>go('remove'),1500)
  if(s.page==='issuing')approvalTimer=setTimeout(()=>go('print'),1500)
 }
 function go(page){s.popup='';s.page=page;render()}
 function back(){
  if(s.popup)return go(s.page)
  if(s.page==='start')return reset()
  if(['reading','remove','pulling','issuing','print'].includes(s.page))return
  go(({seats:'choose',pay:reserved()?'seats':'choose',booked:'lookup',mobile:'pay'})[s.page]||'start')
 }
 function click(a,arg){
  const i=Number(arg)
  if(s.popup&&!['bClose','bStart','bDay'].includes(a))return
  switch(a){
   case 'bHome':return reset()
   case 'bBack':case 'bClose':return back()
   case 'bStart':return go('start')
   case 'bBuy':return go('choose')
   case 'bLookup':s.error='';return go('lookup')
   case 'bPage':s.listPage+=i;select(-1);break
   case 'bTab':s.listPage=0;s.tab=i;s.filter=-1;select(-1);break
   case 'bFilter':s.listPage=0;s.filter=s.filter===i?-1:i;select(-1);break
   case 'bDest':if(s.dest!==i)select(i);break
   case 'bTrip':if(s.trip!==i){s.trip=i;s.seats=[]}break
   case 'bPlus':if(count()<6&&s.trip>=0){s.qty[i]++;s.seats=[]};break
   case 'bMinus':if(s.qty[i]){s.qty[i]--;s.seats=[]};break
   case 'bDate':s.popup='date';break
   case 'bDay':if(s.day!==i){s.day=i;select(s.dest)}return go('choose')
   case 'bCancel':s.popup='cancel';break
   case 'bPay':if(count()&&s.trip>=0)return go(reserved()?'seats':'pay');return
   case 'bSeat':
    if(taken(i))return
    if(s.seats.includes(i))s.seats=s.seats.filter(n=>n!==i)
    else if(s.seats.length<count())s.seats.push(i)
    break
   case 'bCheckout':if(s.seats.length===count())return go('pay');return
   case 'bMobile':s.wallet=mobileMethods[i];return go('mobile')
   case 'bPull':return go('pulling')
   case 'bRead':s.wallet='신용카드';return go('reading')
   case 'bIssue':s.paid=true;s.collected=0;return go('issuing')
   case 'bCollect':s.collected++;return go(s.collected===count()?'done':'print')
   case 'bKey':
    s.error=''
    if(arg==='clear')s.code=''
    else if(arg==='지우기')s.code=s.code.slice(0,-1)
    else if(s.code.length<4)s.code+=arg
    break
   case 'bFind':
    if(s.code!=='1234'){s.error='예매번호를 다시 확인해 주세요';s.code='';break}
    select(3);s.trip=0;s.qty=[1,0];s.paid=true;return go('booked')
  }
  render()
 }
 return {draw,click,back,ticketQR,routes,mobileMethods}
})()
