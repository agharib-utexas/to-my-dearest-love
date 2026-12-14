const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const memories=[
 ['dinner','Big backing with my best friend','Us making faces over chicken and fries','Every time I see this picture, I find myself grinning from ear to ear. I’m the luckiest man on earth to have found my best friend ever :) I’m grateful for every meal I get to share with you.'],
 ['city','A night I won’t ever forget.','Our evening together beneath the city lights','Can you believe we go here? To me, your name is written on every corner of this city. Our city :)'],
 ['close','right here ♡','The two of us cheek to cheek','By your side, just like this, is how I want to spend the rest of my life.']
]
const song=$('#song'),music=$('#music')
let muted=false
function playback(){
 const playing=!song.paused
 music.setAttribute('aria-pressed',playing)
 music.setAttribute('aria-label',(playing?'Pause':'Play')+' Coming Up Roses by Harry Styles')
}
function play(){song.play().catch(playback)}
song.onplay=song.onpause=playback
music.onclick=()=>{muted=!song.paused;if(muted)song.pause();else play()}
for(let h of all('.cut')){
 const label=h.textContent
 h.setAttribute('aria-label',label)
 h.replaceChildren(...Array.from(label.toUpperCase(),l=>{
 const b=document.createElement('b');b.textContent=l;b.setAttribute('aria-hidden','true')
 if(l===' ')b.className='space'
 return b
 }))
}
const pages=all('.page'),back=$('#back')
let current='gate',busy=false
function fly(el,frames,duration,delay=0){
 if(reduced.matches)return
 return el.animate(frames,{duration,delay,easing:'cubic-bezier(.21,.76,.28,1)',fill:'backwards'})
}
function confetti(target,n=36){
 if(reduced.matches)return
 const b=target.getBoundingClientRect()
 for(let i=0;i<n;i++){
 const p=document.createElement('span'),h=i%3===0
 p.textContent=h?'♡':i%2?'☆':'♥'
 p.style.cssText='position:fixed;pointer-events:none;z-index:10;top:'+b.top+'px;left:'+(b.left+b.width/2)+'px;font-size:'+(14+Math.random()*22)+'px;color:'+['#c9171c','#efac2f','#261d19','#e72934'][i%4]
 document.body.append(p)
 let dx=(Math.random()-.5)*Math.min(innerWidth*1.4,800)
 p.animate([{transform:'scale(.2)'},{transform:'translate('+dx+'px,-'+(50+Math.random()*200)+'px) rotate(135deg)',offset:.38},{transform:'translate('+(dx*1.16)+'px,58vh) rotate(360deg)',opacity:0}],{duration:1300+1100*Math.random(),easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
async function go(id,reverse=false){
 if(busy||current===id)return
 busy=true
 const from=$('#'+current),to=$('#'+id)
 from.style.zIndex=3;to.hidden=false
 to.style.zIndex=2
 if(id==='gate'){code='';dateDisplay()}
 $('main').classList.toggle('lit',id==='wish'&&stage===1)
 if(id==='mail')resetMail()
 if(id==='cover'){$('#open').classList.remove('flipped');showPhoto(false)}
 if(!reduced.matches){
 const dir=reverse?-1:1
 fly(to,[{transform:'scale(.86)',opacity:.1},{transform:'scale(1)',opacity:1}],590)
 await fly(from,[{transform:'perspective(1100px) rotateY(0)'},{transform:'perspective(1100px) rotateY('+(-dir*96)+'deg) translateX(-8%)',opacity:.15}],510).finished
 }
 from.hidden=true;from.style.zIndex=''
 current=id;back.hidden=id==='gate'
 to.tabIndex=-1;to.focus({preventScroll:true});to.style.outline='none'
 if(id==='letter')$('article').scrollTop=0
 if(id==='party')confetti($('.party'),64)
 all('#'+id+' .cut b').forEach((el,i)=>fly(el,[{translate:'-6px -68px',opacity:0,rotate:'-28deg'},{translate:'0 0',opacity:1,rotate:'0deg'}],370,i*34))
 const object=to.querySelector('.drawing,.photo,article')
 if(object)fly(object,[{scale:.5,opacity:0,translate:'0 55px'},{scale:1.06,opacity:1},{scale:1,translate:'0 0'}],620)
 if(id==='cover')confetti($('#open'),26)
 busy=false
}
back.onclick=()=>{
 if(busy)return
 if(current==='party'||current==='wish')setStage(0)
 go(pages[pages.indexOf($('#'+current))-1].id,true)
}
all('[data-page]').forEach(b=>b.onclick=()=>{
 if(b.dataset.page==='wish'&&index<memories.length-1){memory(1);return}
 go(b.dataset.page)
})
function showPhoto(photo){
 $('#peek').textContent=photo?'back to the drawing ↻':'tap to flip ↻'
}
$('#open').onclick=()=>{
 const photo=$('#open').classList.toggle('flipped')
 showPhoto(photo)
}
$('#gift').onclick=()=>confetti($('#gift'),12)
const answer='12142026'
let code=''
function dateDisplay(msg='Tap the hearts to unlock'){
 const d=$('.date')
 d.innerHTML=''
 Array.from('MMDDYYYY').forEach((l,i)=>{
 if(i===2||i===4)d.append('/')
 const digit=document.createElement('span')
 digit.textContent=code[i]||l;if(!code[i])digit.className='blank';d.append(digit)
 })
 $('#hint').textContent=msg
}
function input(k){
 if(busy||current!=='gate')return
 if(k==='⌫'){code=code.slice(0,-1);dateDisplay();return}
 if(k!=='→'&&code.length<8)code+=k
 dateDisplay()
 if(code.length<8){
 if(k==='→')dateDisplay('Month / day / year ♡')
 return
 }
 if(code!==answer){
 fly($('.date'),[{translate:'-6px'},{translate:'8px'},{translate:'-5px'},{translate:'0'}],400)
 code='';dateDisplay('Try again, beautiful birthday girl ♡');return
 }
 if(!muted&&song.paused)play()
 go('cover')
}
for(const key of '123456789⌫0→'){
 const b=document.createElement('button')
 if(!/\d/.test(key))b.className='special'
 b.setAttribute('aria-label',key==='⌫'?'Delete digit':key==='→'?'Unlock':key)
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 84 76"><use href="#heart" width="100%" height="100%"/></svg>'+key
 b.onclick=()=>input(key)
 $('#keys').append(b)
}
dateDisplay()
document.addEventListener('keydown',e=>{
 if(current!=='gate'||e.metaKey||e.ctrlKey)return
 if(/^\d$/.test(e.key))input(e.key)
 if(e.key==='Backspace')input('⌫')
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON')input('→')
})
let index=0,start=null,moved=false
const card=$('#memory')
function memory(step){
 index=(index+step+memories.length)%memories.length
 $('[data-page=wish]').textContent=index<memories.length-1?'Next photograph →':'Time for cake →'
 let [src,title,alt,text]=memories[index]
 card.classList.remove('flipped')
 $('#sketch').className='drawing '+src
 $('#snap').src=src+'.jpg';$('#snap').alt=alt;$('#title').textContent=title
 $('#scribble').textContent=text;$('#num').textContent='0'+(index+1)+' / 03'
 if(step)fly($('#stack'),[{translate:step*170+'px 0',opacity:.1,rotate:step*20+'deg'},{translate:'0 0',opacity:1,rotate:'0deg'}],440)
}
memory(0)
$('#previous').onclick=()=>memory(-1);$('#next').onclick=()=>memory(1)
card.onpointerdown=e=>{card.setPointerCapture(e.pointerId);start=e.clientX;moved=false}
card.onpointerup=e=>{if(Math.abs(e.clientX-start)>35){moved=true;memory(e.clientX<start?1:-1)}}
card.onclick=e=>{if(!moved||!e.detail)card.classList.toggle('flipped')}
card.ondragstart=()=>false
const main=$('main'),match=$('#match'),wick=$('#wick'),wish=$('#wish'),seal=$('#seal'),env=$('#envelope'),sheet=$('#insert')
let stage=0,swipe=null,ending=false
function setStage(value){
 stage=value
 main.classList.toggle('lit',stage===1)
 main.classList.toggle('spent',stage===2)
 match.hidden=stage!==0
 wick.setAttribute('aria-label',stage?'Blow out the candle':'Light the candle')
 $('#wishtext').textContent=['Drag the match to the wick','Swipe across the flame','For many beautiful years to come :)'][stage]
 $('#blow').textContent=['Or tap to light it','Or tap to blow it out','Wish made!'][stage]
}
function spark(){
 if(current!=='wish'||busy||stage!==0)return
 setStage(1)
 fly($('#cake'),[{scale:.97},{scale:1.04},{scale:1}],700)
}
function blow(){
 if(stage!==1||busy||current!=='wish')return
 setStage(2)
 confetti(wick,22)
 setTimeout(()=>{if(current==='wish'&&stage===2&&!busy)go('party')},reduced.matches?100:1300)
}
function candle(){if(!stage)spark();else if(stage===1)blow();else go('party')}
$('#blow').onclick=wick.onclick=candle
$('#again').onclick=()=>{if(!busy){setStage(0);go('wish',true)}}
wish.onpointerdown=e=>{
 if(stage!==1)return
 const b=wick.getBoundingClientRect()
 swipe={x:e.clientX,y:e.clientY,c:b.left+b.width/2,v:b.top+b.height/2}
}
wish.onpointermove=e=>{
 if(!swipe||stage!==1)return
 const d=e.clientX-swipe.x
 if(Math.abs(d)>35&&Math.abs(e.clientY-swipe.v)<95&&Math.min(swipe.x,e.clientX)<swipe.c+35&&Math.max(swipe.x,e.clientX)>swipe.c-35){swipe=null;blow()}
}
wish.onpointerup=wish.onpointercancel=()=>swipe=null
function draggable(el,move,drop,tap){
 let origin=null,ignore=false
 const clear=()=>{
 el.classList.remove('drag')
 for(const name of ['--x','--y','--lift','--angle'])el.style.removeProperty(name)
 origin=null
 }
 el.onpointerdown=e=>{
 if(busy||!e.isPrimary)return
 ignore=false
 origin={x:e.clientX,y:e.clientY,box:el.getBoundingClientRect()}
 el.setPointerCapture(e.pointerId)
 el.classList.add('drag')
 }
 el.onpointermove=e=>{
 if(!origin)return
 const x=e.clientX-origin.x,y=e.clientY-origin.y
 if(Math.hypot(x,y)>7)ignore=true
 if(ignore)move(x,y,origin.box)
 }
 el.onpointerup=e=>{
 if(!origin)return
 if(ignore)drop(e.clientX-origin.x,e.clientY-origin.y,origin.box)
 clear()
 }
 el.onpointercancel=el.onlostpointercapture=clear
 el.onclick=e=>{if(!busy&&(!ignore||!e.detail))tap()}
}
function shift(el,x,y){
 el.style.setProperty('--x',x+'px')
 el.style.setProperty('--y',y+'px')
}
function near(x,y,b){
 const end=wick.getBoundingClientRect()
 return Math.hypot(b.left+.14*b.width+x-end.left-end.width*.5,b.top+.23*b.height+y-end.top-end.height*.54)<Math.max(38,end.width*.8)
}
draggable(match,(x,y,b)=>{
 shift(match,x,y)
 if(near(x,y,b))spark()
},(x,y,b)=>{if(near(x,y,b))spark()},spark)
function resetMail(){
 ending=false
 env.classList.remove('opened')
 seal.hidden=false;sheet.disabled=true
 $('#unseal').textContent='Peel off the heart'
}
function peel(){
 if(seal.hidden||busy)return
 const r=seal.getBoundingClientRect()
 const p=seal.cloneNode(true);p.removeAttribute('id');p.disabled=true
 p.style.cssText='position:fixed;pointer-events:none;z-index:10;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
 p.querySelector('svg').style.width='100%';p.querySelector('svg').style.height='100%'
 if(!reduced.matches){
 document.body.append(p)
 p.animate([{transform:'rotate(-12deg)'},{transform:'translate(9vw,-15vh) rotate(40deg) scale(1.23)',opacity:1,offset:.45},{transform:'translate(35vw,49vh) rotate(172deg)',opacity:0}],{duration:1050,easing:'ease-in-out'}).onfinish=()=>p.remove()
 }
 seal.hidden=true
 env.classList.add('opened')
 sheet.disabled=false
 $('#unseal').textContent='Pull the letter up ↑'
}
async function pull(){
 if(ending||busy||sheet.disabled)return
 ending=true
 if(!reduced.matches){
 const pos=getComputedStyle(sheet).transform
 await fly(sheet,[{transform:pos},{transform:'translateY(-130%) rotate(-5deg)'}],480).finished
 }
 if(current==='mail'&&!busy)go('letter')
 ending=false
}
draggable(seal,(x,y)=>{
 shift(seal,x,y)
 seal.style.setProperty('--angle',x*.7+'deg')
},(x,y,b)=>{if(Math.hypot(x,y)>b.width*.42)peel()},peel)
draggable(sheet,(x,y,b)=>sheet.style.setProperty('--lift',Math.max(-130,-53+Math.min(y,0)*100/b.height)+'%'),(x,y)=>{if(y<-26)pull()},pull)
$('#unseal').onclick=()=>seal.hidden?pull():peel()
$('#replay').onclick=()=>{
 if(busy)return
 setStage(0);index=0;memory(0);resetMail()
 song.pause();song.currentTime=0;go('gate',true)
}
