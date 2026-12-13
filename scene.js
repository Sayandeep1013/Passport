const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
let width,height,dpr,desk,canopies=[],pages=[],flap=[],s,spine,clock=0,px=0,py=0,tx=0,ty=0
let position=0,goal=0,motion=null,drag=null,playing=false,advance=0,ready=false

function cuttingMat(){
  g=surface(canvas.width,canvas.height);g.scale(dpr,dpr)
  const wash=g.createRadialGradient(width*.42,height*.36,5,width*.47,height*.48,width*.61+height*.14)
  wash.addColorStop(0,'#91cf8c');wash.addColorStop(.55,'#65aa73');wash.addColorStop(1,'#357652')
  rect(0,0,width,height,wash)
  const margin=min(width*.072,height*.12),top=height*.094
  const cols=width<720?12:24,unit=(width-2*margin)/cols,right=width-margin,bottom=height-top
  rect(margin,top,right-margin,bottom-top,'',0,'#ecffdf60')
  for(let i=0;i<=cols*10;i++){
    let x=margin+i*unit/10
    if(i%10===0){
      line(x,top,x,bottom,'#f7ffdb22')
      mono(String(i/10),x,top-10,9,'#f5ffe595','center')
    }
    for(let y of [top,bottom])line(x,y,x,y+(y===top?1:-1)*(i%5?3:8),'#fffed653',.8)
  }
  for(let i=0;i*unit/10<bottom-top;i++){
    let y=top+i*unit/10
    if(i%10===0){
      line(margin,y,right,y,'#fffed622')
      if(i)mono(String(i/10),right+13,y+3,9,'#fffed68a','center')
    }
    for(let x of [margin,right])line(x,y,x+(x===margin?1:-1)*(i%5?3:8),y,'#fffed653',.8)
  }
  for(let i=0;i<500;i++){
    let x=random()*width,y=random()*height
    line(x,y,x+random()*160-80,y+random()*100-50,random()<.5?'#102d2216':'#f6ffc91c',.45)
  }
  g.globalCompositeOperation='overlay';g.globalAlpha=.32;g.fillStyle=g.createPattern(fibers,'repeat');g.fillRect(0,0,width,height)
  desk=g.canvas
}
// Branches are rasterized at different distances from the table, then moved independently.
function canopy(layer){
  g=surface(920,650);g.fillStyle='#061833'
  function branch(x,y,a,l,n){
    let X=x+cos(a)*l,Y=y+sin(a)*l
    line(x,y,X,Y,'#0c2224',n*n*.56+1)
    if(n>0){
      branch(X,Y,a-.29-random()*.5,l*.73,n-1)
      branch(X,Y,a+.19+random()*.52,l*.75,n-1)
    }
    if(n<2)for(let k=-1;k<=1;k++){
      local(X,Y,a+k*(.7+random()*.55),()=>{
        g.beginPath();let length=23+random()*43,h=length*(.24+random()*.23)
        g.moveTo(0,0);g.bezierCurveTo(length*.31,-h,length*.65,-h,length,2)
        g.bezierCurveTo(length*.6,h,length*.28,h,0,0);g.fill()
      })
    }
  }
  const groups=[
    [[34,85,.35,97,4],[872,56,2.26,118,4],[870,600,3.7,101,4],[26,619,-.62,109,4]],
    [[425,590,-1.16,72,3],[232,12,.76,101,4],[694,665,-2.09,89,4],[917,297,3.08,63,3],[1,400,-.45,60,3]],
    [[508,65,1.83,101,3],[570,-8,1.28,88,3],[115,660,-.9,106,3],[925,565,-2.2,108,3],[0,20,.7,93,3]]
  ]
  groups[layer].forEach(args=>branch(...args))
  let b=surface(920,650);b.filter='blur('+[14,7,5][layer]+'px)';b.drawImage(g.canvas,0,0)
  return b.canvas
}
function sunlight(t){
  g.save()
  g.globalCompositeOperation='multiply'
  canopies.forEach((c,i)=>{
    g.save()
    let time=t*(.59+i*.13),drift=sin(time)*.058+sin(time*2.43)*.019
    g.translate(width*(.5+drift+px*.014),height*(.5+cos(time*.83)*.045+py*.015))
    g.rotate(.065*sin(.71*time+i*2)+.025*sin(time*1.86))
    g.globalAlpha=[.43,.29,.29][i]
    let w=max(width*1.28,height*1.45),h=max(height*1.36,width*.77)
    g.drawImage(c,-w/2,-h/2,w,h)
    g.restore()
  })
  g.restore()
}
function resize(){
  width=innerWidth;height=innerHeight;dpr=min(devicePixelRatio,2,2200/width)
  canvas.width=width*dpr;canvas.height=height*dpr
  cuttingMat()
  staticView=surface(canvas.width,canvas.height);cacheKey=null
}
function stack(side){
  // Multiple thin, offset layers give the book a visible page block.
  g.save();g.scale(side,1)
  g.shadowBlur=36*s*dpr;g.shadowColor='#0c2119a1';g.shadowOffsetX=12*dpr*s;g.shadowOffsetY=20*dpr*s
  rect(-3,-6,616,856,'#17285b',[5,36,36,5]);clean()
  for(let i=5;i>=0;i--)rect(0,i*1.25,600+i*1.55,840,i%2?'#d2c4a5':'#f9f3dd',[4,30,30,4])
  g.restore()
}
function flat(i,x){
  g.drawImage(pages[i],x-pad,-pad,W+2*pad,H+2*pad)
}
function shimmer(t){
  g.save();rect(0,0,W,H,'',[6,33,33,6]);g.clip()
  const a=300+260*sin(t*.81)+px*220
  g.globalCompositeOperation='screen'
  rect(0,0,W,H,ramp(a-264,270,a+170,537,'#a4d5ff00','#cde6fc26','#fff4d000'))
  g.restore()
}
function fold(amount){
  let a=amount*PI,w=400*cos(a),stretch=sin(a)*56
  g.save();g.translate(600,420)
  cast(12+stretch*.6)
  g.scale(max(.001,abs(w)/400),1+stretch/420)
  g.drawImage(flap[amount>.5?1:0],w>0?-400:0,-420,400,840)
  clean();rect(w>0?-400:0,-420,400,840,'rgba(15,11,24,'+(.38*sin(a))+')',24)
  g.restore()
}
// Integrate the tangent along the sheet to preserve arc length as it bends.
// A perspective projection gives raised portions more height and apparent width.
let scratch=[]
function litSheet(image,reverse,angle,lift){
  let k=Number(reverse)
  const c=scratch[k]??=surface(image.width,image.height)
  c.clearRect(0,0,image.width,image.height)
  c.drawImage(image,0,0)
  const f=image.width/(W+pad*2)
  let shade=c.createLinearGradient(f*pad,0,f*(pad+W),0)
  for(let i=0;i<=24;i++){
    const t=i/24,a=angle(reverse?1-t:t)
    const v=clamp(.44*(1-abs(cos(a)))+.12*lift*sin(a*2)+.035*lift)
    shade.addColorStop(t,'rgba(18,13,28,'+v+')')
  }
  c.globalCompositeOperation='source-atop'
  c.fillStyle=shade;c.fillRect(0,0,image.width,image.height)
  c.globalCompositeOperation='source-over'
  return c.canvas
}
function turn(index,p,t){
  const lift=sin(p*PI),stiff=index===0||index===6
  const n=Math.ceil(W*s*dpr/1.55)+20,du=W/n
  let X=0,Z=0,prev=0
  let split=index===2
  let front=pages[2*index],back=pages[2*index+1]
  const angle=u=>PI*p+lift*(stiff?.08:.57)*(min(1,u)*2-1)
  // Shade the continuous print first. Shading each projected column separately
  // would double the shadow anywhere two antialiased edges meet.
  let useFront=p<.71, useBack=p>.29
  if(useFront)front=litSheet(split?wallPrint:front,false,angle,lift)
  if(useBack)back=litSheet(back,true,angle,lift)
  g.save()
  // Soft cast shadow on the facing page, displaced toward the lower right.
  g.shadowColor='rgba(26,16,10,'+(.46*lift)+')';g.shadowBlur=(18+80*lift)*s*dpr
  g.shadowOffsetY=25*lift*s*dpr
  let edge=W*cos(PI*p)+lift*142
  rect(min(0,edge),0,abs(edge)+2,840,'rgba(30,19,12,'+(.32*lift)+')',12)
  clean()
  // Include the overhanging stickers and ticket in the same coordinate system.
  for(let j=0;j<n+Math.ceil(pad/du);j++){
    let a=angle((j+.5)/n)
    X+=du*cos(a);Z+=du*sin(a)
    let k=2900/(2900-Z),x=X*k,dx=x-prev
    let face=dx>0,src=face?front:back

    let factor=src.width/(W+2*pad)
    let u=(face?j*du:W-(j+1)*du)+pad
    let h=k,top=420-(420+pad)*h
    let left=min(prev,x),w=abs(dx)+.72/(s*dpr)
    g.drawImage(src,u*factor,0,du*factor,src.height,left,top,w,(H+pad*2)*h)
    prev=x
  }
  g.restore()
}
let wallPrint
function endCard(){
  g.save();g.translate(65,99)
  cast(20);rect(0,0,502,646,'#f3e2bc');clean()
  text('More from',32,58,32);text('Sayandeep',32,94,32)
  text('REIN.DEV',471,58,32,'DM',ink,'right');text('2026',471,94,32,'DM',ink,'right')
  for(let i=0;i<36;i++)for(let j=0;j<25;j++){
    let x=i-17.5,y=j-12
    let gift=abs(x)<8&&y>0&&y<10&&abs(x)>1||abs(x)<10&&y>=-3&&y<0||abs((abs(x)-3.2)**2+(y+6)**2-10)<7
    dot(41+i*12,139+j*12,gift?5:1.3,ink)
  }
  line(30,465,472,465);mono('PUBLIC PROFILE',32,505,15);text('@Sayandeep1013',32,551,31)
  texture(fibers,.2);g.restore()
}
let staticView,cacheKey,foilMask
function draw(t){
  if(!ready){ctx.drawImage(desk,0,0);return}
  let f=smooth(1-abs(position-3)),open=smooth(position)
  let compact=width/height<=1.2
  s=min(height*.716/H,width*(compact?.87:.755)/1200)
  if(compact)s*=1+.59*(1-open)
  s*=1-.23*f
  let q=position<=2?position:position<=3?2:position<4?2+smooth((position-3.31)/.69):position-1
  let i=Math.floor(q),p=q-i
  spine=width*.5-s*(300*(1-open)+198*f)
  const still=Number.isInteger(position)
  const key=still?[position,px.toFixed(3),py.toFixed(3)].join('/'):null
  ctx.setTransform(1,0,0,1,0,0)
  if(!still||key!==cacheKey){
    g=still?staticView:ctx
    g.setTransform(1,0,0,1,0,0);g.drawImage(desk,0,0);g.scale(dpr,dpr)
    paintBook(q,i,p,t)
    cacheKey=key
  }
  g=ctx
  if(still){
    g.drawImage(staticView.canvas,0,0)
    g.scale(dpr,dpr)
  }
  if(q===0){
    g.save();bookTransform();shimmer(t)
    const focus=210+265*sin(t*.94)+px*350
    const prev=g
    g=foilMask;g.globalCompositeOperation='source-in'
    rect(0,0,600,840,ramp(focus-130,380,focus+125,468,'#252525','#fffbe8','#252525'))
    g=prev;g.globalCompositeOperation='screen';g.globalAlpha=.5
    g.drawImage(foilMask.canvas,0,0);g.restore()
  }
  sunlight(t)
  if(position===8){
    Object.assign($('build').style,{left:spine+s*96+'px',top:height*.5+248*s+'px',width:440*s+'px',height:62*s+'px'})
  }
}
function bookTransform(){
  g.translate(spine,height*.5);g.scale(s,s)
  g.transform(1,py*.005,px*.009,1,0,0);g.translate(0,-420)
}
function paintBook(q,i,p,t){
  g.save();bookTransform()
  if(q>6)endCard()
  if(q<=6){
    stack(1)
    if(q<4)card(384,84)
    if(q<5){
      g.save();rect(245,840,315,110,'');g.clip()
      ticket(401,709,.064,'TOMEVOICE','#efdfba')
      g.restore()
    }
    if(q===0){
      local(516,664,.115,()=>{
        cast();rect(-123,-70,246,140,cream,11);clean();rect(-117,-64,234,128,'#e84454',8)
        rect(-109,-21,218,76,cream);text('HELLO',0,-32,24,'Display',cream,'center')
        text('SAYANDEEP',0,36,40,'Marker',ink,'center')
      })
    }
  }
  if(q>=1){
    stack(-1)
    if(q>=5)rect(-278,-51,180,113,cream)
    if(q>=2)local(-548,615,-.13,()=>rect(-95,-57,190,138,cream,9))
    flat(i*2-1,-600)
  }
  let right=i+(p>0?1:0)
  if(right<7){
    flat(right*2,0)

    if(right===2)fold(position<3?smooth(position-2):1-smooth((position-3)/.31))
  }
  if(q>=1&&q<7){
    for(let j=0;j<6;j++)line(0,98+j*120,0,140+j*120,'#efe5caab',2.4)
  }
  if(p>0)turn(i,p,t)
  g.restore()
}
const captions=['Open passport','Your year, stamped','The wall','Build calendar','Languages','Your rhythm','GitHub Pages','Exit 2026','Rein on GitHub']
function labels(){
  $('prev').disabled=goal===0
  $('next').disabled=goal===8
  $('build').hidden=position!==8
  $('play').textContent=playing?'Ⅱ　Pause':goal===8?'↻　Replay':'▶　Play recap'
  $('status').textContent=goal===0?'CLICK OR DRAG TO OPEN':('0'+goal+'  /  '+captions[goal].toUpperCase())
}
function go(n,auto=false){
  if(!ready||drag)return
  if(!auto)playing=false
  goal=clamp(n,0,8)
  motion={from:position,start:performance.now(),length:reduced?1:max(220,(position===3&&goal===4?1280:905)*abs(position-goal))}
  labels()
}
function loop(now){
  if(!ready)return
  if(motion){
    let u=clamp((now-motion.start)/motion.length)
    position=motion.from+(goal-motion.from)*smooth(u)
    if(u===1){position=goal;motion=null;advance=now+1470;if(goal===8)playing=false;labels()}
  }else if(playing&&now>advance)go(goal+1,true)
  px+=(tx-px)*.08;py+=(ty-py)*.08
  if(!reduced||motion||drag||clock!==position){draw(reduced?0:now*.001);clock=position}
  requestAnimationFrame(loop)
}
$('next').onclick=()=>go(goal+1)
$('prev').onclick=()=>go(goal-1)
$('play').onclick=()=>{
  if(goal===8&&!motion){position=0;goal=0;motion=null}
  playing=!playing;advance=performance.now()+850;labels()
}
$('share').onclick=async()=>{
  let text='Sayandeep’s Builder Passport • 2,376 GitHub contributions across 120 days in 2026.'
  try{
    if(location.protocol.startsWith('http'))text+=' '+location.href
    if(navigator.share)return await navigator.share({text})
    await navigator.clipboard.writeText(text)
    const original=$('share').innerHTML;$('share').textContent='Copied ✓'
    setTimeout(()=>$('share').innerHTML=original,1600)
  }catch(e){if(e.name!=='AbortError')prompt('Copy recap',text)}
}
onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(goal+(e.key==='ArrowRight'?1:-1))}
}
canvas.onpointerdown=e=>{
  if(!ready||!e.isPrimary||motion)return
  playing=false;labels()
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,base:goal}
}
canvas.onpointermove=e=>{
  if(!e.isPrimary)return
  tx=e.clientX/width-.5;ty=e.clientY/height-.5
  if(drag)position=clamp(drag.base+clamp((drag.x-e.clientX)/(s*750),-1,1),0,8)
}
canvas.onpointercancel=()=>{drag=null;go(goal)}
canvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return
  let dx=drag.x-e.clientX,dir=abs(dx)>14?Math.sign(dx):goal===0?1:goal===8?-1:e.clientX<spine?-1:1
  drag=null;go(goal+dir)
}
onresize=()=>{resize();draw(0)}
async function init(){
  resize();draw(0)
  await Promise.all(['Display','Book','DM','Marker'].map(name=>document.fonts.load('24px '+name)))
  canopies=[0,1,2].map(canopy)
  g=foilMask=surface(W,H)
  logo(147,279,1,'white',true)
  pages=paint.map((_,i)=>print(i))
  flap=[wall(false),wall(true)]
  g=surface(pages[4].width,pages[4].height)
  g.drawImage(pages[4],0,0)
  let multiplier=pages[4].width/(W+2*pad)
  g.scale(multiplier,multiplier);g.drawImage(flap[0],pad+200,pad,400,H)
  wallPrint=g.canvas
  ready=true;labels();draw(0);requestAnimationFrame(loop)
}
init()
