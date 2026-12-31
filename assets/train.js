'use strict'
const train=(()=>{
 const stations='서울 용산 영등포 광명 수원 평택 천안아산 천안 조치원 대전 김천 구미 동대구 밀양 구포 부산 오송 서대전 공주 익산 정읍 광주송정 나주 목포 전주 남원 순천 여수EXPO 논산 장성 백양사 광주'.split(' ')
 const english='Seoul Yongsan Yeongdeungpo Gwangmyeong Suwon Pyeongtaek Cheonan-Asan Cheonan Jochiwon Daejeon Gimcheon Gumi Dongdaegu Miryang Gupo Busan Osong Seodaejeon Gongju Iksan Jeongeup Gwangju-Songjeong Naju Mokpo Jeonju Namwon Suncheon Yeosu-EXPO Nonsan Jangseong Baegyangsa Gwangju'.split(' ')
 const types=['전체열차','KTX/KTX-산천','ITX-청춘','새마을/ITX-새마을','무궁화/누리로','동해산타열차','협곡열차 (V-트레인)','남도해양 관광열차','중부내륙 관광열차','KTX공항버스']
 const ages=['어른','어린이','경로','할인/무임'], rooms=['일반실','특실','입석'], methods=['신용카드','현금','마일리지']
 const places=['자동배정','창측','내측'],directions=['방향 무관','순방향','역방향']
 const fields=['출발','도착','출발일','출발시각','열차종류','승객 연령 및 좌석 수','좌석속성 및 방향']
 const prompts=['출발역을 선택해 주세요','도착역을 선택해 주세요','원하시는 날짜를 선택하세요','열차 시간을 선택하세요','열차 종류를 선택하세요','여행하는 인원수를 선택하세요','좌석속성과 방향을 선택하세요']
 const pad=n=>String(n).padStart(2,'0')
 const time=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60)
 const now=(d=new Date())=>d.getHours()*60+d.getMinutes()
 const localDay=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate())
 const dateText=d=>(d.getMonth()+1)+'월 '+d.getDate()+'일 ('+'일월화수목금토'[d.getDay()]+')'
 const count=()=>s.people.reduce((a,b)=>a+b,0)
 const party=()=>ages.map((a,i)=>s.people[i]?a+' '+s.people[i]+'명':'').filter(Boolean).join(' · ')
 const route=()=>stations[s.from]+' → '+stations[s.to]
 const pick=(label,action,active,disabled)=>btn(label,action,active?'rt-on':'',disabled)
 const bar=(title,extra='')=>`<div class="rt-bar">${btn('‹','prev')}<b>${title}</b>${extra}${homeButton('first','기차 처음으로')}</div>`
 const pager=(n,total,act)=>`<div class="rt-pager">${btn('∧',act+' '+(n-1),'',!n)} ${n+1} / ${Math.max(total,1)} ${btn('∨',act+' '+(n+1),'',n+1>=total)}</div>`
 let last,booking,balance=100000
 function init(){
  const clock=new Date(),today=localDay(clock)
  Object.assign(s,{today,day:today,month:0,from:21,to:null,field:1,tab:0,index:0,minute:now(clock),liveTime:true,kind:0,people:[1,0,0,0],place:0,direction:0})
 }
 let clockTimer
 function syncClock(){
  const clock=new Date(),today=localDay(clock)
  if(+today!==+s.today){
   const shift=(today.getFullYear()-s.today.getFullYear())*12+today.getMonth()-s.today.getMonth()
   s.month=Math.min(2,Math.max(0,s.month-shift))
   if(s.liveTime||s.day<today){
    s.day=today
    s.liveTime=true
   }
   s.today=today
  }
  if(s.liveTime)s.minute=now(clock)
  clearTimeout(clockTimer)
  clockTimer=setTimeout(refreshClock,60000-clock.getSeconds()*1000-clock.getMilliseconds())
 }
 function refreshClock(){
  if(document.hidden||s.mode!=='train'||!['start','form'].includes(s.page))return
  // A redraw cancels the shared transaction timer and replaces the ticket in the slot.
  if(s.popup){syncClock();return}
  render()
 }
 document.addEventListener('visibilitychange',refreshClock)
 window.addEventListener('focus',refreshClock)
 function start(){
  const icons=['M5 5l7 7-7 7M13 5l7 7-7 7','M12 20V8m-6 6 6-6 6 6M4 4h16','M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0','M6 6l12 12M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0']
  return `<div class="rt-start"><div class="rt-brand"><img src="gas-wing.svg" alt="">국제철도<span>${dateText(s.today)}　${time(now())}</span>${rotationButton()}${homeButton('exit','메인메뉴')}</div>
  <div class="rt-actions">${['승차권 구매','승차권 환불','예약표 찾기','예약 취소'].map((x,i)=>btn(`<svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${x}`,['buy','refund','find','cancel'][i])).join('')}</div>
  <div class="rt-base">한국어　│　승차권 발매 연습 ${btn('영수증<br>출력','receipt')}${btn('입장권','entry')}</div></div>`
 }
 function stationPanel(){
  let ids=stations.map((_,i)=>i)
  if(s.tab===1)ids=ids.filter(i=>![5,7,8,10,11,28,29,30,31].includes(i))
  let initials=''
  if(s.tab===2){
   const initial=i=>'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((stations[i].charCodeAt(0)-44032)/588)]
   const letters=[...new Set(ids.map(initial))].sort()
   initials='<div class="rt-initials">'+['전체',...letters].map(x=>pick(x,'initial '+x,(s.initial||'전체')===x)).join('')+'</div>'
   ids=ids.filter(i=>!s.initial||s.initial==='전체'||initial(i)===s.initial).sort((a,b)=>stations[a].localeCompare(stations[b],'ko'))
  }
  const other=s.field?s.from:s.to
  return `<div class="rt-stations"><div class="rt-tabs">${['주요역','KTX','역이름 찾기'].map((x,i)=>pick(x,'tab '+i,s.tab===i)).join('')}</div>
  ${initials}<div class="rt-stops">${ids.slice(s.index*16,s.index*16+16).map(i=>pick(stations[i],'station '+i,i===(s.field?s.to:s.from),i===other)).join('')}</div>
  ${pager(s.index,Math.ceil(ids.length/16),'index')}</div>`
 }
 const monthDay=(m,d)=>new Date(s.today.getFullYear(),s.today.getMonth()+m,d)
 function calendar(){
  const d=monthDay(s.month,1)
  let cells='<i></i>'.repeat(d.getDay())
  for(let i=1;i<=monthDay(s.month+1,0).getDate();i++){
   const date=monthDay(s.month,i),active=+date===+s.day
   cells+=pick(i+(active?'<small>'+(+date===+s.today?'오늘':'출발일')+'</small>':+date===+s.today?'<small>오늘</small>':''),'day '+i,active,date<s.today)
  }
  return `<div class="rt-date"><div>${btn('이전달','month -1','',!s.month)}<b>${d.getFullYear()}년 ${d.getMonth()+1}월</b>${btn('다음달','month 1','',s.month>=2)}</div>
  <div class="rt-days">${[...'일월화수목금토'].map(x=>'<b>'+x+'</b>').join('')}${cells}</div></div>`
 }
 function panel(){
  switch(s.field){
   case 0:case 1:return stationPanel()
   case 2:return calendar()
   case 3:return '<div class="rt-hours">'+['오전 (AM)','오후 (PM)'].map((label,p)=>'<b>'+label+'</b>'+Array.from({length:12},(_,i)=>{
    const h=i+12*p
    return pick(time(h*60)+(p?'<small>('+(i||12)+'시)</small>':''),'hour '+h,h===Math.floor(s.minute/60),+s.day===+s.today&&h<Math.floor(now()/60))
   }).join('')).join('')+'</div>'
   case 4:return '<div class="rt-types">'+types.map((x,i)=>pick(x,'kind '+i,i===s.kind,![0,1,3,4].includes(i))).join('')+'</div>'
   case 5:return `<div class="rt-people"><b>총 9명까지 선택할 수 있습니다.</b>${ages.map((x,i)=>`<div><span>${i?x:'어른, 청소년'}</span>${btn('−','less '+i,'',!s.people[i])}<b>${s.people[i]}</b>${btn('＋','more '+i,'',count()>=9)}</div>`).join('')}<strong>총인원　${count()}명</strong></div>`
   case 6:return `<div class="rt-types"><b>좌석속성</b>${places.map((x,i)=>pick(x,'place '+i,i===s.place)).join('')}<b>좌석 방향</b>${directions.map((x,i)=>pick(x,'direction '+i,i===s.direction)).join('')}</div>`
  }
 }
 function form(){
  const values=[stations[s.from],stations[s.to]||'선택',dateText(s.day),time(s.minute),types[s.kind],party()||'0명',places[s.place]+' · '+directions[s.direction]]
  return bar(prompts[s.field])+`<div class="rt-form"><div class="rt-side">${values.map((v,i)=>pick('<small>'+fields[i]+'</small>'+v,'field '+i,i===s.field)).join('')}</div>
   <div class="rt-panel">${panel()}</div></div>`+btn('»　열차조회하기　«','search','rt-bottom',s.to==null||!count())
 }
 // Offline practice timetable. Coordinates approximate minutes from Seoul along each line.
 const marks=[0,6,11,15,28,40,36,45,56,61,85,91,105,129,151,162,46,65,61,76,90,111,122,148,93,121,150,173,82,102,97,115]
 // Reference fares in hundreds of won from Gwangju-Songjeong, korailtalk.co.kr/228/
 const honam={0:[471,659],1:[468,652],3:[449,629],6:[338,473],16:[282,395],18:[213,298],19:[142,199],20:[84,132],22:[84,132],23:[84,132]}
 const lines=['0 1 3 6 16 18 19 20 21 22 23','0 3 6 16 9 12 13 14 15','0 1 3 6 16 18 19 24 25 26 27'].map(x=>x.split(' ').map(Number))
 // Gwangju-Songjeong to Yongsan sample, makka.co.kr/train/gwangju/yongsan.
 // Train number, departure/arrival in minutes, model, day group (all, Fri-Sun, Mon-Thu).
 const yongsan=[
  [402,337,462,1,0],
  [452,346,511,1,0],
  [404,361,493,1,0],
  [464,370,565,0,0],
  [406,461,586,0,0],
  [408,528,659,1,0],
  [410,583,698,1,0],
  [412,617,738,0,0],
  [414,665,777,0,0],
  [416,681,806,1,0],
  [418,694,821,0,0],
  [456,713,912,1,0],
  [420,820,952,1,0],
  [422,849,961,0,0],
  [424,869,986,1,0],
  [426,897,1023,1,0],
  [428,956,1061,1,2],
  [430,977,1096,0,0],
  [458,1049,1215,1,0],
  [466,1055,1176,1,0],
  [492,1063,1242,1,1],
  [460,1068,1242,1,2],
  [432,1105,1205,2,2],
  [472,1105,1205,0,1],
  [434,1121,1246,0,0],
  [436,1166,1278,0,0],
  [474,1196,1314,1,1],
  [438,1229,1354,1,0],
  [440,1250,1374,1,2],
  [450,1250,1374,0,1],
  [442,1282,1406,1,0],
  [444,1344,1455,0,0]
 ]
 function services(){
  const fast=lines.some(line=>line.includes(s.from)&&line.includes(s.to))
  const linked=path=>path.includes(s.from)&&path.includes(s.to)
  const regular=[[1,2,4,5,7,8,17,28,19,20,30,29,21,22,23],[0,2,4,5,7,8,9,10,11,12,13,14,15],[1,2,4,5,7,8,17,28,19,24,25,26,27],[21,31,26]].some(linked)
  const diff=Math.max(12,Math.abs(marks[s.from]-marks[s.to]))
  const startAt=Math.max(s.minute,+s.day===+s.today?now()+1:0)
  const sampled=s.from===21&&s.to===1
  const rows=[]
  if(sampled&&(!s.kind||s.kind===1)){
   const group=[0,5,6].includes(s.day.getDay())?1:2
   for(const [no,departure,arrival,model,days] of yongsan){
    if(departure<startAt||days&&days!==group)continue
    const name=['KTX','KTX-산천','KTX-청룡'][model]
    rows.push({name,no,departure,arrival,base:46800,special:65200,fast:true})
   }
  }
  for(let m=300;m<1440;m+=20){
   const n=(m-300)/20,k=[1,1,3,1,4,1][n%6]
   if(m<startAt||s.kind&&s.kind!==k||(k===1?sampled||!fast:!regular))continue
   const name=k===1?(n%2?'KTX-산천':'KTX'):k===3?'ITX-새마을':'무궁화호'
   const arrival=m+Math.round(diff*(k===1?1:k===3?1.85:2.3))
   const tariff=k===1&&(s.from===21||s.to===21)?honam[s.from===21?s.to:s.from]:null
   const basic={1:[188,331],2:[184,326],4:[163,295],5:[141,262],7:[127,241],8:[106,210],17:[81,173],28:[52,130],19:[28,94],20:[35,52],30:[26,48],29:[26,48]}
   const conventional=(s.from===21||s.to===21)&&basic[s.from===21?s.to:s.from]
   const base=tariff?tariff[0]*100:k!==1&&conventional?conventional[k===3?1:0]*100:Math.max(k===1?8400:2600,Math.round(diff*(k===1?4.45:k===3?2.8:1.9))*100)
   rows.push({name,no:(k===1?400:k===3?1000:1400)+n,departure:m,arrival,base,special:tariff?.[1]*100,fast:k===1})
  }
  // Keep the exercise usable for unserved pairs and after the last departure.
  if(!rows.length){
   const first=Math.min(1439,Math.max(startAt,300))
   for(let i=0;i<3;i++){
    const k=s.kind||[1,3,4][i],departure=first+Math.floor(i*Math.min(30,(1439-first)/2))
    const name={1:'KTX',3:'ITX-새마을',4:'무궁화호'}[k]
    rows.push({practice:true,name,no:9001+i,departure,arrival:departure+Math.round(diff*[1,1.65,2][i]),
     fast:k===1,base:Math.max(k===1?8400:2600,Math.round(diff*(k===1?4.45:k===3?2.8:1.9))*100)})
   }
  }
  return rows.sort((a,b)=>a.departure-b.departure)
 }
 const arrival=t=>time(t.arrival)+(t.arrival>=1440?' (+1일)':'')
 function results(){
  const rows=s.trips.slice(s.list*5,s.list*5+5)
  return bar(route()+'　'+dateText(s.day),btn('↻','search'))+`<div class="rt-results"><div class="rt-line">${['여정','열차','출발','도착','차실 선택','지연'].map(x=>'<b>'+x+'</b>').join('')}</div>
  ${rows.map((t,i)=>`<div class="rt-line"><span>${t.practice?'연습':'직행'}</span><b>${t.name}<br>${t.no}</b><span>${time(t.departure)}<small>${stations[s.from]}</small></span><span>${arrival(t)}<small>${stations[s.to]}</small></span>
   <div>${rooms.map((x,j)=>btn(x,'room '+(i*3+j),'',j===1&&!t.fast||j===2&&t.fast&&t.no%5!==0)).join('')}</div>—</div>`).join('')}
  ${rows.length?'':`<div class="rt-none">조회 조건에 맞는 연습 열차가 없습니다.<br>날짜, 시각 또는 열차 종류를 변경해 주세요.${btn('조회 조건 변경','prev')}</div>`}</div>`+pager(s.list,Math.ceil(s.trips.length/5),'list')
 }
 function seats(){
  const special=s.room===1, letters=special?'ABC':'ABCD'
  const cars=special?[2,3,4]:[5,6,7,8,9,10]
  const first=s.half?13:1
  const full=s.chosen.length===count()
  const lines=[...letters].map((letter,i)=>{
   const windowSeat=i===0||i===letters.length-1
   let row='<span>'+(windowSeat?'창측':'내측')+'</span>'
   for(let n=first;n<first+12;n++){
    const seat=n+letter
    const selected=s.chosen.some(x=>x.car===s.car&&x.seat===seat)
    const sold=(n*7+i*3+s.car+s.trip.no)%13===0&&!s.automatic.includes(s.car+'-'+seat)
    row+=btn(seat,'seat '+seat,selected?'rt-picked':sold?'rt-sold':'',sold||full&&!selected)
   }
   return (i===(special?1:2)?'<div class="rt-aisle">열차 진행 방향</div>':'')+'<div class="rt-row">'+row+'</div>'
  }).join('')
  return bar(rooms[s.room]+' 좌석 선택　'+s.chosen.length+' / '+count()+'명')+
   '<div class="rt-cars">'+cars.map(c=>pick(c+'호차','car '+c,c===s.car)).join('')+'</div>'+
   '<div class="rt-seating"><div class="rt-halves">'+pick('1~12열　순방향','half 0',!s.half)+pick('13~24열　역방향','half 1',s.half)+'</div>'+
   '<div class="rt-coach'+(s.half?' rt-reverse':'')+'">'+lines+'</div><div class="rt-legend">□ 선택 가능　<span>■ 선택한 좌석</span>　▧ 예약 완료</div></div>'+
   '<div class="rt-selection">'+(s.chosen.map(x=>x.car+'호차 '+x.seat).join('　')||'원하는 좌석을 눌러 주세요. 다시 누르면 선택이 해제됩니다.')+'</div>'+
   '<div class="rt-seat-actions">'+btn('자동배정','autoSeat')+btn('선택 완료','acceptSeat','rt-ok',!full)+'</div>'
 }
 function allocate(trip,room){
  const letters=room===1?['ACB','AC','B'][s.place]:['ABCD','AD','BC'][s.place]
  const passengers=[]
  s.people.forEach((qty,k)=>{
   for(let i=0;i<qty;i++){
    const n=passengers.length,letter=letters[n%letters.length]
    const seat=(s.direction===2?13:3)+Math.floor(n/letters.length)+letter
    const price=room===1&&trip.special?trip.special:Math.round(trip.base*[1,1.4,.85][room]/100)*100
    const senior=trip.name==='무궁화호'||![0,6].includes(s.day.getDay())
    const discount=[0,.5,senior ? .3 : 0,1][k]
    const fare=k===3?0:Math.round((price-Math.min(trip.base,price)*discount)/100)*100
    passengers.push({age:ages[k],seat:room===2?'입석':seat,car:room===1?3:8,price,fare,
     position:room===2?'좌석 미지정':(directions[s.direction||1])+' · '+((room===1?'AC':'AD').includes(letter)?'창측':'내측')})
   }
  })
  return {trip,room,passengers,used:0,earned:false,redeem:false,sum:passengers.reduce((a,p)=>a+p.fare,0)}
 }
 // Only sample credentials are accepted. No account data is stored or sent.
 const demoCodes={memberNo:'1234567890',pin:'1234',reservation:'1001'}
 const payment=x=>x.used&&x.method!==2?'마일리지 + '+methods[x.method]:methods[x.method]
 const due=()=>s.sum-(s.used||0)
 function keypad(){
  const mode=s.popup,amount=mode==='miles',code=demoCodes[mode]
  const label={memberNo:'철도회원번호',pin:'창구발매용 비밀번호',reservation:'예약번호',miles:'사용할 마일리지'}[mode]
  const hint=amount?'보유 '+balance.toLocaleString()+'점 · 100점 단위':('연습용 '+label+'　'+code)
  const display=amount?money(+s.input):((mode==='pin'?'●'.repeat(s.input.length):s.input).padEnd(code.length,'_'))
  const valid=amount?+s.input>0&&+s.input<=Math.min(balance,s.sum)&&+s.input%100===0:s.input===code
  return `<div class="rt-shade"><div class="rt-keys"><div><b>${label}</b><p>${hint}</p><strong>${display}</strong>
   <p>${amount?'총 결제금액 '+money(s.sum):'실제 개인정보는 입력하지 마세요.'}</p>
   ${amount?btn('전액 사용','maxMiles','',balance<100):''}${btn('취소','keyCancel')}${btn('확인','keyOK','rt-ok',!valid)}</div>
   <div>${[1,2,3,4,5,6,7,8,9,'지움',0,'←'].map((x,n)=>btn(x,'digit '+n)).join('')}</div></div></div>`
 }
 function keys(name){s.input='';go(s.page,name)}
 function verified(){
  s.earned=true
  if(s.redeem)return keys('miles')
  message('회원 확인 완료<br>결제 후 연습용 이용실적이 등록됩니다.')
 }
 function beginPay(){
  if(s.method===2){
   go('pay','busy')
   approvalTimer=setTimeout(issue,900)
  }else{
   s.cash=0;s.inserted=false;go('reader')
  }
 }
 function pay(){
  const t=s.trip
  return bar('결제방법을 선택하세요')+`<div class="rt-summary"><div><b>${t.practice?'연습 노선':'직행'}</b>　${t.name} ${t.no}　│　${rooms[s.room]}　│　${dateText(s.day)}</div>
  <strong>${stations[s.from]} ${time(t.departure)} 출발　›　${stations[s.to]} ${arrival(t)} 도착</strong>
  <div>${party()} ${s.earned?'· 회원 확인':''}　　${s.room===2?'입석':s.passengers.map(p=>p.car+'-'+p.seat).join(', ')}</div></div>
  <div class="rt-total">총인원 <b>${count()}명</b>결제금액 <b>${money(due())}</b></div>
  ${s.used?'<div class="rt-deduction">승차권 금액 '+money(s.sum)+'　−　마일리지 '+money(s.used)+'</div>':''}
  <div class="rt-methods">${methods.map((x,i)=>btn(i===2&&s.used?'적용 취소':x,'method '+i,'',i===2&&!s.sum)).join('')}</div>`
 }
 function reader(){
  const card=s.method===0,cash=s.method===1
  const label=card?'신용카드 넣는 곳':cash?'현금 넣는 곳':'멤버십 읽는 곳'
  const text=card?'카드':cash?'지폐':'회원증'
  const instruction=card?'카드 투입구를 확인하여 주십시오':cash?'현금을 투입해 주세요':'회원증을 읽혀 주세요'
  const remove=s.page==='remove'
  const plastic=remove
   ?'<button class="rt-plastic rt-m0 rt-in rt-ready" data-act="pullCard" aria-label="카드 뽑기"><i></i>카드</button>'
   :btn(cash?'<i>₩</i>10,000원':'<i></i>'+text,'insert','rt-plastic rt-m'+s.method+(s.inserted?' rt-in':''),s.inserted)
  const device=`<div class="rt-reader"><div><div class="rt-device ${card?'rt-bank':''}">${label}<div class="rt-slot"></div><div class="rt-track">${plastic}</div></div></div>`
  if(remove)return '<div class="rt-bar"><b>결제가 완료되었습니다</b></div>'+device+
   '<div><strong>카드를 뽑아 주세요</strong><p>꽂혀 있는 파란색 카드를 눌러 주세요.</p>신용카드　<b>'+money(due())+'</b></div></div><div class="rt-return-hint">카드를 뽑으면 승차권이 나옵니다</div>'
  return bar(instruction)+device+`
  <div><strong>${s.inserted?'인식 완료':'주의사항'}</strong><p>${s.inserted?'아래 결제하기를 눌러 주세요.':'왼쪽의 연습용 '+text+' 그림을 눌러 주세요.'}</p>
  실제 결제나 개인정보 입력은 없습니다.<p>${methods[s.method]}　<b>${money(due())}</b></p>
  ${cash?'<div class="rt-notes">투입액 '+money(s.cash)+' · 거스름돈 '+money(Math.max(0,s.cash-due()))+'<br>'+[1000,5000,10000,50000].map(v=>btn(money(v),'note '+v,'rt-ok',s.inserted)).join('')+'</div>':btn('확인','insert','rt-ok',s.inserted)}</div></div>`+btn('›　결제하기　‹','charge','rt-bottom',!s.inserted)
 }
 function issue(){
  s.issued=new Date()
  s.serial='DEMO'+String(+s.issued).slice(-12)
  s.pos=0
  if(s.reserved)booking=true
  balance-=s.used
  s.expected=s.earned&&s.trip.fast?Math.round(Math.max(0,s.passengers[0].fare-s.used)*.05):0
  last={trip:s.trip,count:count(),used:s.used,expected:s.expected,serial:s.serial,from:s.from,to:s.to,sum:s.sum,day:s.day,method:s.method}
  go('print')
 }
 function paper(){
  const t=s.trip,p=s.passengers[s.pos],d=s.day
  const stamp=pad(s.issued.getHours())+':'+pad(s.issued.getMinutes())
  function end(id,from){
   return `<div><small>${from?'출발 From':'도착 To'}</small><b>${stations[id]}</b><small>${english[id]}</small><strong>${from?time(t.departure):arrival(t)}</strong></div>`
  }
  return `<div class="rt-paper"><div class="rt-title">열 차 승 차 권<small>Train Ticket　·　연습용</small></div>
  <div class="rt-dateprint">승차일자　<b>${d.getFullYear()}년 ${dateText(d)}</b></div>
  <div class="rt-ends">${end(s.from,true)}<b>➜</b>${end(s.to,false)}</div>
  <small>※ 승차일시와 이용구간을 확인하시기 바랍니다.</small>
  <div class="rt-no">열차번호　<b>${t.no}　${t.name}</b>　${p.age}</div>
  <div class="rt-boxes"><div>타는 곳<small>Tracks</small><b>전광판 확인</b></div><div>호차번호<small>Car No.</small><b>${p.car}호차</b>${rooms[s.room]}</div><div>좌석번호<small>Seat No.</small><b>${p.seat}</b>${p.position}</div></div>
  <div class="rt-cost"><div><b>영수액 ${money(p.fare)}</b><br>운임요금　${money(p.price)}<br>할인금액　${money(p.price-p.fare)}<br>${payment(s)}</div>${bus.ticketQR(s.serial+s.pos)}</div>
  <div class="rt-stub">발행일시　${s.issued.getMonth()+1}/${s.issued.getDate()} ${stamp}　·　${s.serial}-${s.pos+1}<br><b>국제철도　연습용 · 실제 탑승 불가</b></div></div>`
 }
 function printed(){
  return bar('승차권을 받아 주세요')+`<div class="rt-output"><div class="rt-bin"><b>승차권 나오는 곳</b><div class="rt-mouth">${btn(paper(),'take','rt-paperbtn')}</div></div>
  <div class="rt-collect"><strong>${route()}</strong><p>${s.trip.name} ${s.trip.no}　${rooms[s.room]}</p>총 ${count()}명　${money(s.sum)}${s.used?'<br>마일리지 사용 '+s.used.toLocaleString()+'점':''}${s.expected?'<br>본인 1매 적립 예정 '+s.expected.toLocaleString()+'점':''}${s.cash>due()?'<br>거스름돈 '+money(s.cash-due()):''}<p>승차권을 눌러 크게 확인하세요.</p>
  ${btn('승차권 받기 ('+(s.pos+1)+' / '+count()+')','take','rt-ok')}</div></div>`
 }
 function full(){
  return `<div class="rt-full">${paper()}<div>${btn('이전 표','previous','',!s.pos)}<b>${s.pos+1} / ${count()}</b>${btn(s.pos+1<count()?'다음 표':'처음으로','next','rt-ok')}</div></div>`
 }
 // Practice calculation for ordinary weekdays and weekends, excluding special holiday periods.
 function penalty(){
  const days=Math.round((last.day-s.today)/86400000)
  const remaining=days*1440+last.trip.departure-now()
  const weekend=[0,5,6].includes(last.day.getDay())
  if(weekend&&days>=2)return Math.min(last.sum,400*last.count)
  const rate=weekend?(days===1?5:remaining>=180?10:20):(remaining>=180?0:5)
  return Math.round(last.sum*rate/10000)*100
 }
 function dialog(){
  if(s.popup in demoCodes||s.popup==='miles')return keypad()
  const close=btn('취소','close')
  const panels={
   points:['멤버십 마일리지를 적립하시겠습니까?','회원이 아니거나 적립을 원하지 않으시면 아니오를 선택하세요.',btn('예','member')+btn('아니오','skip')],
   member:[s.redeem?'마일리지 사용':'마일리지 적립','회원 확인 방법을 선택해 주세요.',btn('회원카드','scanMember')+btn('회원번호','number')+btn('취소','keyCancel')],
   scanMember:['모바일 회원카드','회원카드의 바코드를 읽혀 주세요.<br><span class="rt-code"></span>1234567890',btn('회원카드 읽히기','earn')+close],
   returnSlot:['승차권 환불','아래 승차권을 눌러 투입구에 넣어 주세요.',
    btn(`<span class="rt-return-label">승차권 투입구</span>
     <span class="rt-return-mouth"></span>
     <span class="rt-return-track"><span class="rt-return-paper">
      <span>▲　열차 승차권　▲</span>
      <b>${last?stations[last.from]+' → '+stations[last.to]:''}</b>
      <span class="rt-code"></span>
     </span></span>`,'readReturn','rt-return')+btn('승차권 넣기','readReturn')+close],
   skip:['마일리지 및 이용실적 적립 안내','적립을 원하시면 열차 출발 전에 역 창구에 문의해 주세요.',btn('확인','close')],
   confirm:['결제 전 확인','날짜와 구간을 다시 확인해 주세요. 승차권을 반환할 때 수수료가 발생할 수 있습니다.',btn('확인','proceed')+close],
   busy:['처리 중입니다','잠시만 기다려 주세요.',''],
   refund:['승차권 환불',last?stations[last.from]+' → '+stations[last.to]+'　'+dateText(last.day)+'　'+time(last.trip.departure)+'<br>결제액 '+money(last.sum)+'　연습 위약금 '+money(penalty())+'<br>환불 예정 금액 '+money(last.sum-penalty()):'발권한 승차권이 없습니다.',last?btn('환불하기','returnTicket')+close:btn('확인','close')],
   receipt:['영수증 출력',last?stations[last.from]+' → '+stations[last.to]+'<br>'+dateText(last.day)+'　'+payment(last)+' '+money(last.sum)+(last.used?'<br>마일리지 '+last.used+'점':'')+'<br>'+last.serial:'출력할 영수증이 없습니다.',btn('확인','close')],
   entry:['입장권','광주송정역　1명　연습용',btn('발급','admit')+close],
   find:['예약표 찾기','연습 예약 1001　광주송정 → 용산<br>내일 09:43　어른 1명',btn('예약표 결제','book')+close],
   cancel:['예약 취소','연습 예약 1001을 취소하시겠습니까?',btn('예약 취소','unbook')+close],
   message:['국제철도',s.message,btn('확인','close')]
  }
  const [title,body,buttons]=panels[s.popup]
  return `<div class="rt-shade"><div role="dialog" class="rt-dialog"><b>${title}</b><p>${body}</p>${buttons}</div></div>`
 }
 function draw(){
  if(!s.today)init()
  if(s.page==='start'||s.page==='form')syncClock()
  const page={start,form,results,seats,pay,reader,remove:reader,print:printed,full}[s.page]
  main.innerHTML=`<div class="rt"><div class="rt-screen" ${s.popup?'inert':''}>${page()}</div>${s.popup?dialog():''}</div>`
 }
 function go(page,popup=''){s.page=page;s.popup=popup;render()}
 function message(text){s.message=text;go(s.page,'message')}
 function first(){reset('start','train')}
 function back(){
  if(s.popup==='busy'||s.page==='remove'||s.popup==='returnSlot'&&main.querySelector('.rt-feeding'))return
  if(s.popup==='member')return go('pay',s.redeem?'':'points')
  if(s.popup==='points')return s.reserved?first():go(s.room===2?'results':'seats')
  if(s.popup==='confirm'&&s.method===2)s.used=0
  if(s.popup)return go(s.page)
  if(s.page==='start')return click('exit')
  if(s.page==='form'||s.page==='print')return first()
  if(s.page==='pay'&&s.reserved)return first()
  go({full:'print',reader:'pay',pay:s.room===2?'results':'seats',seats:'results',results:'form'}[s.page])
 }
 function click(a,arg){
  const i=Number(arg)
  switch(a){
   case 'exit':booking=false;return reset()
   case 'first':return first()
   case 'prev':return back()
   case 'buy':init();return go('form')
   case 'close':
    if(s.popup==='confirm'&&s.method===2)s.used=0
    return go(s.page)
   case 'find':case 'cancel':
    s.lookup=a
    if(booking)return message('남아 있는 연습 예약이 없습니다.')
    return keys('reservation')
   case 'book':
    s.reserved=true;s.to=1;s.day=monthDay(0,s.today.getDate()+1);s.minute=583;s.kind=1
    Object.assign(s,allocate(services()[0],0))
    return go('pay','points')
   case 'unbook':booking=true;return message('예약이 취소되었습니다.')
   case 'refund':return go('start',last?'returnSlot':'refund')
   case 'readReturn':{
    const slot=main.querySelector('.rt-return')
    if(!slot||slot.disabled)return
    if(last.day<s.today||+last.day===+s.today&&last.trip.departure<=now())return message('출발시각이 지난 승차권은 역 창구에 문의해 주세요.')
    slot.closest('.rt-dialog').querySelectorAll('button').forEach(button=>button.disabled=true)
    slot.classList.add('rt-feeding')
    approvalTimer=setTimeout(()=>go('start','refund'),720)
    return
   }
   case 'receipt':case 'entry':return go('start',a)
   case 'admit':return message('<div class="rt-entry">광주송정역　입장권<br>'+dateText(s.today)+'　'+time(now())+'　1명<br>열차 탑승 불가 · 연습용</div>')
   case 'returnTicket':{
    const refund=last.sum-penalty()
    balance+=Math.min(refund,last.used)
    last=null
    return message(money(refund)+' 환불이 완료되었습니다.')
   }
   case 'field':s.field=i;s.index=0;break
   case 'initial':s.initial=arg;s.index=0;break
   case 'tab':s.initial='';s.tab=i;s.index=0;break
   case 'index':case 'list':case 'place':case 'direction':case 'kind':s[a]=i;break
   case 'station':if(s.field)s.to=i;else s.from=i;break
   case 'month':s.month+=i;break
   case 'day':s.day=monthDay(s.month,i);s.liveTime=+s.day===+s.today;s.minute=s.liveTime?now():0;break
   case 'hour':s.minute=i*60;s.liveTime=false;break
   case 'more':case 'less':s.people[i]+=a==='more'?1:-1;break
   case 'search':
    s.trips=services();s.list=0
    go('results','busy')
    approvalTimer=setTimeout(()=>go('results'),380)
    return
   case 'room':
    Object.assign(s,allocate(s.trips[s.list*5+Math.floor(i/3)],i%3))
    if(s.room===2)return go('pay','points')
    s.automatic=s.passengers.map(p=>p.car+'-'+p.seat)
    s.car=s.passengers[0].car;s.half=s.direction===2?1:0;s.chosen=[]
    return go('seats')
   case 'car':case 'half':s[a]=i;break
   case 'seat':{
    const index=s.chosen.findIndex(x=>x.car===s.car&&x.seat===arg)
    if(index>=0)s.chosen.splice(index,1)
    else if(s.chosen.length<count()){
     const windowSeat=arg.endsWith('A')||arg.endsWith(s.room===1?'C':'D')
     s.chosen.push({seat:arg,car:s.car,position:(s.half?'역방향':'순방향')+' · '+(windowSeat?'창측':'내측')})
    }
    break
   }
   case 'autoSeat':case 'acceptSeat':
    Object.assign(s,allocate(s.trip,s.room))
    if(a==='acceptSeat')s.chosen.forEach((x,n)=>Object.assign(s.passengers[n],x))
    return go('pay','points')
   case 'member':case 'skip':return go('pay',a)
   case 'scanMember':return go('pay','scanMember')
   case 'earn':return verified()
   case 'number':return keys('memberNo')
   case 'keyCancel':
    if(s.page==='start')return first()
    return go('pay',s.redeem?'':'points')
   case 'digit':
    if(i===9)s.input=''
    else if(i===11)s.input=s.input.slice(0,-1)
    else if(s.input.length<(demoCodes[s.popup]?.length||7))s.input+=i===10?'0':String(i+1)
    break
   case 'maxMiles':s.input=String(Math.min(balance,s.sum));break
   case 'keyOK':
    if(s.popup==='reservation')return go('start',s.lookup)
    if(s.popup==='memberNo')return keys('pin')
    if(s.popup==='pin')return verified()
    s.used=+s.input
    if(due())return message('마일리지 '+money(s.used)+' 적용<br>남은 '+money(due())+'의 결제방법을 선택해 주세요.')
    s.method=2
    return go('pay','confirm')
   case 'method':
    if(i===2){
     if(s.used){s.used=0;break}
     s.redeem=true
     return s.earned?keys('miles'):go('pay','member')
    }
    s.method=i;return go('pay','confirm')
   case 'proceed':return beginPay()
   case 'insert':case 'note':
    if(s.method===1)s.cash+=i||10000
    s.inserted=s.method===0||s.cash>=due()
    if(s.method===0){
     render()
     main.querySelector('.rt-m0').classList.add('rt-sliding')
     return
    }
    break
   case 'charge':
    if(s.popup||!s.inserted)return
    // Keep the original note in its track while the payment is processed.
    s.popup='busy'
    main.querySelector('.rt-screen').inert=true
    main.querySelector('.rt').insertAdjacentHTML('beforeend',dialog())
    approvalTimer=setTimeout(()=>s.method===0?go('remove'):issue(),1100)
    return
   case 'pullCard':{
    const card=main.querySelector('.rt-ready')
    if(!card)return
    card.style.setProperty('--pull-start',getComputedStyle(card).transform)
    card.disabled=true
    card.classList.replace('rt-ready','rt-pulling')
    main.querySelector('.rt-return-hint').textContent='승차권을 발급하고 있습니다'
    const finishPull=()=>{if(card.isConnected)issue()}
    card.addEventListener('animationend',finishPull,{once:true})
    approvalTimer=setTimeout(finishPull,950)
    return
   }
   case 'take':return go('full')
   case 'previous':s.pos--;break
   case 'next':if(++s.pos>=count())return first();break
  }
  render()
 }
 return {draw,click,back,stations,rooms,payment}
})()
