const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const output=document.getElementById('gpu')
let renderGPU=null
function selectRenderer(){
  try{renderGPU=createRenderer(output)}catch(error){console.warn('Using Canvas rendering',error)}
  output.hidden=!renderGPU
  document.getElementById('light').hidden=!!renderGPU
}
output.addEventListener('webglcontextlost',e=>{
  e.preventDefault();renderGPU=null;output.hidden=true;$('light').hidden=false
  cacheKey=null;draw(performance.now()*.001)
})
output.addEventListener('webglcontextrestored',()=>{selectRenderer();cacheKey=null;draw(performance.now()*.001)})
const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
let width,height,dpr,desk,canopies=[],flap=[],s,spine,clock=0,px=0,py=0,tx=0,ty=0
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
// Shadows are already blurred. Compose them at the original masks' sampling
// density on white, then multiply once instead of blending three full frames.
let light
function shadowTransform(i,t){
  const time=t*(.59+i*.13),drift=sin(time)*.058+sin(time*2.43)*.019
  return {x:width*(.5+drift+px*.014),y:height*(.5+cos(time*.83)*.045+py*.015),
    w:max(width*1.28,height*1.45),h:max(height*1.36,width*.77),
    a:.065*sin(.71*time+i*2)+.025*sin(time*1.86)}
}
function sunlight(t){
  const sx=light.canvas.width/width,sy=light.canvas.height/height
  light.setTransform(sx,0,0,sy,0,0)
  light.fillStyle='white'
  light.fillRect(0,0,width,height)
  light.globalCompositeOperation='multiply'
  canopies.forEach((c,i)=>{
    light.save()
    const {x,y,w,h,a}=shadowTransform(i,t)
    light.translate(x,y)
    light.rotate(a)
    light.globalAlpha=[.43,.29,.29][i]
    light.drawImage(c,-w/2,-h/2,w,h)
    light.restore()
  })
  light.globalCompositeOperation='source-over'
}
function resize(){
  width=innerWidth;height=innerHeight;dpr=min(devicePixelRatio,2,2200/width)
  canvas.width=width*dpr;canvas.height=height*dpr
  output.width=canvas.width;output.height=canvas.height
  cuttingMat()
  staticView=surface(canvas.width,canvas.height);cacheKey=null
  const lightCanvas=$('light')
  lightCanvas.width=Math.ceil(920*width/max(width*1.28,height*1.45))
  lightCanvas.height=Math.ceil(650*height/max(height*1.36,width*.77))
  light=lightCanvas.getContext('2d',{alpha:false})
  sheet=null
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
  g.drawImage(printedPage(i),x-pad,-pad,W+2*pad,H+2*pad)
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
  if(amount>.5)local(400,-420,0,()=>edgeTag(1,286,'#fff5dd','CAL','04',1))
  g.drawImage(flap[amount>.5?1:0],w>0?-400:0,-420,400,840)
  clean();rect(w>0?-400:0,-420,400,840,'rgba(15,11,24,'+(.38*sin(a))+')',24)
  g.restore()
}
// Project the sheet in print coordinates. The derivative changes sign at
// the curl, where the reverse face begins to overlap the front.
let sheet
function projectSheet(index,p){
  const lift=sin(p*PI),stiff=index===0||index===lastSheet
  const scale=s*dpr, n=Math.ceil(W*scale/1.55)+20,du=W/n
  const angle=u=>PI*p+lift*(stiff?.08:.57)*(min(1,u)*2-1)
  let X=0,Z=0,x=0,k=1
  const shade=a=>clamp(.44*(1-abs(cos(a)))+.12*lift*sin(a*2)+.035*lift)
  const cols=[{x,k,u:0,v:shade(angle(0))}]
  for(let j=0;j<n+Math.ceil(pad/du);j++){
    const a=angle((j+.5)/n)
    X+=du*cos(a);Z+=du*sin(a)
    k=2900/(2900-Z);x=X*k
    cols.push({x,k,u:(j+1)*du,v:shade(a)})
  }
  return cols
}
// Blur one opaque rectangle once. The corners keep the same Gaussian
// falloff as the radius varies, while the centre and edges stretch.
let penumbra
function castSheet(edge,lift){
  if(!penumbra){
    const mask=surface(512,512)
    mask.shadowColor='rgb(26,16,10)'
    mask.shadowBlur=80
    mask.shadowOffsetX=512
    mask.fillRect(-384,128,256,256)
    penumbra=mask.canvas
  }
  const radius=1.6*(18+80*lift)
  const w=abs(edge)+2,r=min(w/2,radius)
  const x=[-r,r,w-r,w+r],y=[-radius,2*radius,H-2*radius,H+radius]
  const u=[0,256,256,512]
  g.save()
  g.translate(min(0,edge),25*lift)
  g.globalAlpha=.46*.32*lift*lift
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    if(x[i+1]===x[i])continue
    g.drawImage(penumbra,u[i],u[j],i===1?1:256,j===1?1:256,x[i],y[j],x[i+1]-x[i],y[j+1]-y[j])
  }
  g.restore()
  rect(min(0,edge),0,w,H,'rgba(30,19,12,'+(.32*lift)+')',12)
}
function turn(index,p){
  const cols=projectSheet(index,p),lift=sin(p*PI),scale=s*dpr,du=cols[1].u
  g.save()
  castSheet(W*cos(PI*p)+lift*142,lift)
  // Shade only the projected pixels for each visible face. Keep the source
  // prints untouched, including translucent sticker margins.
  const halfMax=Math.ceil((420+pad)*cols[cols.length-1].k*scale)+1
  const requiredWidth=Math.ceil(1100*max(scale,normalScale()*dpr))+4
  if(!sheet||sheet.canvas.width<requiredWidth||sheet.canvas.height<halfMax*2)
    sheet=surface(requiredWidth,Math.ceil(1700*max(scale,normalScale()*dpr))+4)
  let start=0
  while(start<cols.length-1){
    const front=cols[start+1].x>cols[start].x
    let stop=start+1
    while(stop<cols.length-1 && (cols[stop+1].x>cols[stop].x)===front)stop++
    const src=front?(index===2?wallPrint:printedPage(index*2)):printedPage(index*2+1)
    const factor=src.width/(W+2*pad)
    const left=Math.floor(min(cols[start].x,cols[stop].x)*scale)-1
    const right=Math.ceil(max(cols[start].x,cols[stop].x)*scale)+2
    const w=right-left, half=Math.ceil((420+pad)*cols[stop].k*scale)+1
    sheet.setTransform(1,0,0,1,0,0)
    sheet.clearRect(0,0,w,half*2)
    const grad=sheet.createLinearGradient(0,0,w,0)
    for(let j=start;j<stop;j++){
      const x0=cols[j].x*scale-left,x1=cols[j+1].x*scale-left
      const u=(front?j*du:W-(j+1)*du)+pad
      const h=(420+pad)*cols[j+1].k*scale
      sheet.drawImage(src,u*factor,0,du*factor,src.height,min(x0,x1),half-h,abs(x1-x0)+.72,h*2)
      if(j===start||j===stop-1||j%8===0){
        const v=cols[j].v
        grad.addColorStop(clamp(x0/w),'rgba(18,13,28,'+v+')')
      }
    }
    sheet.globalCompositeOperation='source-atop'
    sheet.fillStyle=grad;sheet.fillRect(0,0,w,half*2)
    sheet.globalCompositeOperation='source-over'
    g.drawImage(sheet.canvas,0,0,w,half*2,left/scale,420-half/scale,w/scale,half*2/scale)
    start=stop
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
function normalScale(){
  return min(height*.716/H,width*(width/height<=1.2?.86:.755)/1200)
}
function draw(t){
  if(!ready){ctx.drawImage(desk,0,0);return}
  let f=smooth(1-abs(position-3)),open=smooth(position)
  let compact=width/height<=1.2
  s=normalScale()
  if(compact)s*=1+.59*(1-open)
  s*=1-.23*f
  let q=position<=2?position:position<=3?2:position<4?2+smooth((position-3.31)/.69):position-1
  let i=Math.floor(q),p=q-i
  spine=width*.5-s*(300*(1-open)+198*f)
  // The pages beneath a moving sheet remain fixed for the whole turn.
  const moving=p>0
  const key=[moving?'turn'+i:position,s,spine,px.toFixed(3),py.toFixed(3)].join('/')
  const changed=key!==cacheKey
  if(changed){
    g=staticView
    g.setTransform(1,0,0,1,0,0);g.drawImage(desk,0,0);g.scale(dpr,dpr)
    paintBook(q,i,p)
    cacheKey=key
  }
  if(renderGPU)renderGPU(t,i,p,q===0,changed)
  else drawCanvas(t,i,p,q,changed)
  if(changed&&position===end){
    Object.assign($('build').style,{left:spine+s*96+'px',top:height*.5+248*s+'px',width:440*s+'px',height:62*s+'px'})
  }
}
function drawCanvas(t,i,p,q,changed){
  const moving=p>0
  g=ctx
  if(moving||changed||q===0){
    g.setTransform(1,0,0,1,0,0)
    g.drawImage(staticView.canvas,0,0)
    g.scale(dpr,dpr)
  }
  if(moving){
    g.save();bookTransform();turn(i,p);g.restore()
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
}
function bookTransform(){
  g.translate(spine,height*.5);g.scale(s,s)
  g.transform(1,py*.005,px*.009,1,0,0);g.translate(0,-420)
}
function paintBook(q,i,p){
  g.save();bookTransform()
  if(q>lastSheet)endCard()
  if(q<=lastSheet){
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
    flat(i*2-1,-600)
  }
  let right=i+(p>0?1:0)
  if(right<=lastSheet){
    flat(right*2,0)

    if(right===2)fold(position<3?smooth(position-2):1-smooth((position-3)/.31))
  }
  if(q>=1&&q<=lastSheet){
    for(let j=0;j<6;j++)line(0,98+j*120,0,140+j*120,'#efe5caab',2.4)
  }
  g.restore()
}
const captions=['Open passport','Your year, stamped','The wall','Build calendar','Languages','Your rhythm','GitHub Pages',...chapters.map(c=>c.title),'Exit 2026','Rein on GitHub']
const end=captions.length-1,lastSheet=paint.length/2-1
let queued=0
function labels(){
  const chapter=chapters[goal-7]
  const links=$('projects')
  links.replaceChildren()
  if(chapter&&position===goal&&!motion){
    for(const [name,repo] of chapter.links){
      const a=document.createElement('a')
      a.textContent=name+' ↗';a.href='https://github.com/Sayandeep1013/'+repo
      a.target='_blank';a.rel='noopener';links.append(a)
    }
  }
  links.hidden=!links.childElementCount
  $('status').hidden=!links.hidden
  $('build').hidden=position!==end||goal!==end
  $('play').textContent=playing?'Ⅱ　Pause':goal===end?'↻　Replay':'▶　Play recap'
  $('status').textContent=goal===0?'SCROLL OR DRAG TO OPEN':(String(goal).padStart(2,'0')+'  /  '+captions[goal].toUpperCase())
}
function go(n,auto=false){
  if(!ready||drag)return
  if(!auto)playing=false
  goal=clamp(n,0,end)
  const duration=(position===3&&goal===4?980:690)*abs(position-goal)
  motion={from:position,start:performance.now(),length:reduced?1:max(135,duration)}
  labels()
}
function loop(now){
  if(!ready)return
  if(motion){
    const u=clamp((now-motion.start)/motion.length)
    position=motion.from+(goal-motion.from)*smooth(u)
    if(u===1){
      position=goal;motion=null;advance=now+1900
      if(goal===end)playing=false
      if(queued){
        const dir=queued;queued=0;go(goal+dir)
      }else{labels();warmPages()}
    }
  }else if(playing&&now>advance)go(goal+1,true)
  if(!motion&&!drag&&!reduced){
    px=abs(tx-px)<.001?tx:px+(tx-px)*.15
    py=abs(ty-py)<.001?ty:py+(ty-py)*.15
  }
  if(!reduced||motion||drag||clock!==position){draw(reduced?0:now*.001);clock=position}
  requestAnimationFrame(loop)
}
// Keep one pending turn during animation. Speed up the current turn from
// its existing point on the easing curve, so a second gesture feels immediate.
function step(dir){
  if(drag)return
  if(!ready){queued=dir>0?1:0;return}
  playing=false
  if(motion&&Math.sign(goal-motion.from)===dir){
    if(goal+dir<0||goal+dir>end)return
    queued=dir
    const now=performance.now(),u=clamp((now-motion.start)/motion.length)
    motion.length=min(340,motion.length)
    motion.start=now-u*motion.length
    return
  }
  queued=0
  const next=clamp(goal+dir,0,end)
  if(next!==goal)go(next)
  else labels()
}
// Discrete notches, a fresh trackpad impulse and sustained scrolling should
// all advance. A decaying momentum tail should stay on the same spread.
let lastWheel=-Infinity,wheelDir=0,travel=0,lastStep=-Infinity,previousDelta=0
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||drag)return
  e.preventDefault()
  const mode=e.deltaMode,unit=mode===1?16:mode===2?innerHeight:1
  const delta=(abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY)*unit
  if(!delta)return
  const now=e.timeStamp,gap=now-lastWheel,dir=Math.sign(delta),magnitude=abs(delta)
  const fresh=gap>=115||dir!==wheelDir
  const notch=gap>=42&&(mode!==0||magnitude>=40)&&magnitude>=previousDelta*.9
  const impulse=lastStep!==-Infinity&&now-lastStep>=85&&magnitude>=max(5,previousDelta*1.7)
  if(fresh||notch||impulse){travel=0;lastStep=-Infinity}
  lastWheel=now;wheelDir=dir
  const sustained=now-lastStep>=320&&magnitude>=previousDelta*.94
  previousDelta=magnitude
  if(lastStep!==-Infinity&&!sustained)return
  travel+=magnitude
  if(travel<(lastStep===-Infinity?6:44))return
  lastStep=now;travel=0
  step(dir)
},{passive:false})
$('play').onclick=()=>{
  queued=0
  if(goal===end&&!motion){position=0;goal=0;motion=null}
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
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const dir={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
  if(dir){e.preventDefault();if(!e.repeat)step(dir)}
}
canvas.onpointerdown=e=>{
  if(!ready||!e.isPrimary||motion||e.button!==0)return
  playing=false;labels()
  canvas.setPointerCapture(e.pointerId)
  $('projects').hidden=true
  drag={x:e.clientX,y:e.clientY,base:goal,axis:null,range:s*750}
}
function distance(e){
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY
  if(!drag.axis&&max(abs(dx),abs(dy))>=5)drag.axis=abs(dx)>abs(dy)?'x':'y'
  return drag.axis==='y'?dy:dx
}
canvas.onpointermove=e=>{
  if(!e.isPrimary)return
  tx=e.clientX/width-.5;ty=e.clientY/height-.5
  if(drag)position=clamp(drag.base+clamp(distance(e)/drag.range,-1,1),0,end)
}
canvas.onpointercancel=()=>{drag=null;go(goal)}
canvas.onpointerup=e=>{
  if(!drag||!e.isPrimary)return
  let dx=distance(e),dir=abs(dx)>14?Math.sign(dx):drag.axis?0:goal===0?1:goal===end?-1:e.clientX<spine?-1:1
  drag=null;go(goal+dir)
}
let resizeFrame
onresize=()=>{
  cancelAnimationFrame(resizeFrame)
  resizeFrame=requestAnimationFrame(()=>{resize();draw(reduced?0:performance.now()*.001)})
}
// Bound memory independently of book length. Draw nearby faces in idle
// time, and use fixed per-page seeds so a reprinted illustration is identical.
const cached=new Map()
function printedPage(i){
  let img=cached.get(i)
  if(!img){
    const saveG=g,saveSeed=seed
    seed=8546+719*i
    img=print(i)
    g=saveG;seed=saveSeed
    if(cached.size>=8)cached.delete(cached.keys().next().value)
  }else cached.delete(i)
  cached.set(i,img)
  return img
}
let warmGeneration=0
function warmPages(){
  const gen=++warmGeneration,first=2*(goal>2?goal-1:goal)
  const todo=[first+1,first+2,first-2,first-3].filter(i=>i>=0&&i<paint.length&&!cached.has(i))
  function warm(){
    if(!todo.length||gen!==warmGeneration||motion||drag)return
    printedPage(todo.shift())
    if(todo.length)schedule()
  }
  function schedule(){
    if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:350})
    else setTimeout(warm,40)
  }
  if(todo.length)schedule()
}
async function init(){
  resize();draw(0)
  await Promise.all(['Display','Book','DM','Marker'].map(name=>document.fonts.load('24px '+name)))
  // Let the cover open while the travel photographs decode.
  dawnReady.then(()=>{
    for(const i of [paint.length-5,paint.length-4])cached.delete(i)
    cacheKey=null
    if(ready&&position===end-2)draw(reduced?0:performance.now()*.001)
  })
  canopies=[0,1,2].map(canopy)
  g=foilMask=surface(W,H)
  logo(147,279,1,'white',true)
  const wallFace=printedPage(4)
  flap=[wall(false),wall(true)]
  g=surface(wallFace.width,wallFace.height)
  g.drawImage(wallFace,0,0)
  let multiplier=wallFace.width/(W+2*pad)
  g.scale(multiplier,multiplier);g.drawImage(flap[0],pad+200,pad,400,H)
  wallPrint=g.canvas
  selectRenderer()
  ready=true;labels();draw(0);warmPages()
  if(queued){queued=0;go(1)}
  requestAnimationFrame(loop)
}
init()
