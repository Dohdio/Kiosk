'use strict'
const groups=tableOrder.categories.map(c=>c.name)
const items=[]
const lists=tableOrder.categories.map(c=>c.items.map(([name,price,photo,steak])=>
 items.push({name,price,photo,steak,category:c})-1))
const names=items.map(i=>i.name)
const prices=items.map(i=>i.price)
const doneness=['레어','미디엄','웰던']
const money=n=>n.toLocaleString('ko-KR')+'원'
const unit=x=>prices[x.id]+x.extra.reduce((a,i)=>a+prices[i],0)
const cost=x=>unit(x)*x.qty
const main=document.querySelector('main')
const logo='<span class="logo">테이블<b>오더</b></span>'
document.title=tableOrder.title+' 연습'
function photoStyle(i){
 const n=items[i].photo
 return '--sheet:url('+tableOrder.sheets[Math.floor(n/9)]+');--p:'+n%3*50+'% '+Math.floor(n%9/3)*50+'%'
}
const picture=i=>'<span class="photo" style="'+photoStyle(i)+'"></span>'
const btn=(label,action,cls='',disabled=false)=>'<button class="'+cls+'" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(a,b,c='')=>'<div class="row '+c+'">'+a+b+'</div>'
const options=x=>'<small>'+[items[x.id].steak?doneness[x.cook]:'',...x.extra.map(i=>names[i])].filter(Boolean).join(' · ')+'</small>'
let s,number=0,timer
function reset(){s={page:'home',cat:0,cart:[],people:2,index:0,menuY:0,cartY:0};render()}
function idle(){clearTimeout(timer);if(s.page!=='home')timer=setTimeout(reset,120000)}
for(const event of ['pointerdown','touchmove','keydown','wheel'])document.addEventListener(event,idle,{passive:true})
const total=()=>s.cart.reduce((n,x)=>n+cost(x),0)
const sum=()=>row(s.cart.reduce((n,x)=>n+x.qty,0)+'개','<b>'+money(total())+'</b>','total')
function product(i){
 const open='open '+i
 return '<article>'+btn('',open,'photo').replace('<button','<button aria-label="'+names[i]+'" style="'+photoStyle(i)+'"')+
 '<div class="col"><small>'+groups[s.cat]+'</small>'+btn(names[i],open,'name')+row(money(prices[i]),btn('담기',open,'orange round'))+'</div></article>'
}
function cartItem(x,i){
 return '<div class="item">'+row(btn(names[x.id],'edit '+i,'name'),btn('삭제','delete '+i,'orange round'))+options(x)+
 row(btn('−','minus '+i,'',x.qty===1)+' '+x.qty+' '+btn('+','plus '+i,'',x.qty>=99),money(cost(x)),'qty')+'</div>'
}
function grid(){
 return '<div class="grid"><nav>'+logo+groups.map((g,i)=>btn(g,'cat '+i,i===s.cat?'selected':'')).join('')+
 row(btn('♟<br>직원호출','staff','orange'),btn('☷<br>주문내역','list','green'))+'</nav>'+
 '<div class="menu scroll">'+lists[s.cat].map(product).join('')+'</div><aside>'+
 row('▰ 1-1',btn('처음부터','restart'),'table')+'<div class="cart scroll">'+s.cart.map(cartItem).join('')+'</div>'+
 sum()+btn('✓ 주문하기','pay','gold order',!s.cart.length)+'</aside></div>'
}
const backBtn=()=>btn('이전','back','gray')
const dialog=(title,body,foot='',cls='')=>'<div class="overlay"><section role="dialog" aria-label="'+title+'" class="'+cls+'"><header>'+title+btn('×','back')+'</header>'+body+(foot?'<footer>'+foot+'</footer>':'')+'</section></div>'
const box=(title,body,foot)=>dialog(title,'<div class="body">'+body+'</div>',foot)
function detail(){
 const x=s.draft,i=x.id
 const choices=items[i].category.pair.map(name=>names.indexOf(name)).filter(j=>j>=0&&j!==i)
 let content='<div class="split"><div class="summary">'+picture(i)+'<p><b>'+names[i]+'</b><br>'+money(prices[i])+'</p></div><div class="options scroll">'
 if(items[i].steak)content+='<b>굽기 선택</b><p>'+doneness.map((d,j)=>btn(d,'cook '+j,'choice '+(j===x.cook?'selected':''))).join('')+'</p>'
 content+='<p>함께 먹을 메뉴를 선택할 수 있습니다.</p>'+choices.map(j=>btn(picture(j)+names[j]+'<br>+ '+money(prices[j]),'extra '+j,'choice '+(x.extra.includes(j)?'selected':''))).join('')+'</div></div>'
 return dialog('상품정보',content,'<b>'+money(cost(x))+'</b>'+btn('× 닫기','back','gray')+btn(s.edit<0?'장바구니 담기':'변경하기','save','gold'),'detail')
}
const paths=['M24 34V9a4 4 0 0 1 8 0v16q20 -1 20 10l-5 20H25L10 34q-1 -9 14 0M13 16a15 15 0 0 1 30 0','M3 10H61V53H3ZM3 20H61V26H3Z M10 43H25','M5 5H59V59H5ZM12 19H26M19 12V26M38 19H52M12 38L25 51M12 51L25 38M38 44H52M45 37H46M45 51H46']
const icon=i=>'<svg viewBox="0 0 64 64" fill="none" stroke="white" stroke-width="3"><path d="'+paths[i]+'"/></svg>'
const bill=()=>s.cart.map(x=>row('<div>'+names[x.id]+options(x)+'</div>',x.qty+'개 · '+money(cost(x)),'bill')).join('')+sum()
const shares=()=>Array.from({length:s.people},(_,i)=>Math.floor(total()/s.people)+(i<total()%s.people?1:0))
function payment(){
 return box('주문&결제','<h2>주문&결제 방법을 선택해주세요.</h2><div class="pay">'+['후불 주문하기','카드결제','더치페이'].map((t,i)=>btn(icon(i)+t,['later','credit','split'][i],'gold')).join('')+'</div>')
}
function modal(){
 const again=btn('처음부터','reset','gold')
 switch(s.page){
 case 'detail':return detail()
 case 'restart':return box('연습 초기화','선택한 메뉴를 지우고 처음부터 시작할까요?',backBtn()+again)
 case 'staff':return box('직원호출','직원을 호출했습니다. (연습용)',btn('확인','back','gold'))
 case 'list':return box('주문내역',s.cart.length?bill():'담은 메뉴가 없습니다.',backBtn())
 case 'pay':return payment()
 case 'split':return box('더치페이','<h2>몇 명이 나누어 결제하나요?</h2>'+[2,3,4,5,6].map(i=>btn(i+'명','people '+i,'choice '+(i===s.people?'selected':''))).join('')+
 shares().map((v,i)=>row((i+1)+'번째',money(v),'bill')).join('')+sum(),backBtn()+btn('카드결제 시작','begin','gold'))
 case 'insert':case 'remove':{
 const insert=s.page==='insert'
 return box('가상 카드결제 · 실제 청구 없음','<b>'+(s.method==='더치페이'?(s.index+1)+' / '+s.people+'번째 · '+money(shares()[s.index]):money(total()))+'</b><h2>'+(insert?'카드를 눌러 삽입해 주세요.':'승인되었습니다. 카드를 빼 주세요.')+'</h2><div class="slot"></div>'+btn(icon(1)+(insert?'카드 삽입':'카드 제거'),insert?'approve':'next','card'),backBtn())
 }
 case 'done':return payment()+box('주문내역','감사합니다. 주문 접수가 완료되었습니다.<h2>주문번호 '+number+'</h2>'+bill(),btn('영수증 보기','receipt','gray')+again)
 case 'receipt':return box('연습용 영수증','<h2>테이블오더 · '+number+'번</h2>'+bill()+s.method+(s.method==='더치페이'?shares().map((v,i)=>row((i+1)+'번째',money(v),'bill')).join(''):'')+'<p>교육용 · 실제 결제 내역이 없습니다.</p>',backBtn()+again)
 default:return ''
 }
}
function render(){
 idle()
 main.innerHTML=s.page==='home'?btn('<b>주문</b>하시려면 <b>화면</b>을 <b>터치</b>해 주세요.'+logo,'start','home'):grid()+modal()
 if(s.page!=='home'){
 document.querySelector('.menu').scrollTop=s.menuY
 document.querySelector('.cart').scrollTop=s.cartY
 if(s.page!=='menu')document.querySelector('.grid').inert=true
 if(s.page==='done')document.querySelector('.overlay').inert=true
 }
}
function finish(){number++;s.page='done'}
function back(){
 switch(s.page){
 case 'home':return
 case 'menu':s.page='restart';break
 case 'receipt':s.page='done';break
 case 'done':reset();return
 case 'remove':s.page='insert';break
 case 'insert':
 if(s.index){s.index--;s.page='remove'}
 else s.page=s.method==='더치페이'?'split':'pay'
 break
 case 'split':s.page='pay';break
 default:s.page='menu'
 }
 render()
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const [a,arg]=b.dataset.act.split(' '),i=Number(arg)
 const y=document.querySelector('.options')?.scrollTop||0
 if(s.page==='menu'){
 s.menuY=document.querySelector('.menu').scrollTop
 s.cartY=document.querySelector('.cart').scrollTop
 }
 switch(a){
 case 'reset':return reset()
 case 'back':return back()
 case 'start':s.page='menu';break
 case 'cat':s.cat=i;s.menuY=0;break
 case 'open':case 'edit':
 s.edit=a==='edit'?i:-1
 s.draft=a==='edit'?JSON.parse(JSON.stringify(s.cart[i])):{id:i,qty:1,cook:1,extra:[]}
 s.page='detail';break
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
 case 'delete':s.cart.splice(i,1);break
 case 'plus':s.cart[i].qty++;break
 case 'minus':s.cart[i].qty--;break
 case 'later':s.method='후불';finish();break
 case 'people':s.people=i;break
 case 'begin':case 'credit':s.method=a==='begin'?'더치페이':'카드결제';s.index=0;s.page='insert';break
 case 'approve':s.page='remove';break
 case 'next':
 if(s.method==='더치페이'&&s.index+1<s.people){s.index++;s.page='insert'}
 else finish()
 break
 default:s.page=a
 }
 render()
 if(s.page==='detail')document.querySelector('.options').scrollTop=y
}
reset()
