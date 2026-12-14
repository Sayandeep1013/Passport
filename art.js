// Artwork is drawn once in print coordinates. The scene maps each print to a curved sheet.
const W=600,H=840, blue='#4147c9', cream='#faf6e9', ink='#211d19', red='#fa5669',gold='#ffda51'
const {sin,cos,PI,abs,min,max,exp,pow}=Math
let seed=2451
function random(){return (seed=seed*16807%2147483647)/2147483647}
function surface(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  return c.getContext('2d')
}
let g
function rect(x,y,w,h,color,r=0,border='',width=1){
  g.beginPath();g.roundRect(x,y,w,h,r)
  if(color){g.fillStyle=color;g.fill()}
  if(border){g.lineWidth=width;g.strokeStyle=border;g.stroke()}
}
function line(x,y,X,Y,color=ink,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function text(s,x,y,size,font='DM',color=ink,align='left',limit=600){
  g.font=size+'px '+font;g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y,limit)
}
function mono(s,x,y,size=14,color=ink,align='left'){text(s,x,y,size,'monospace',color,align)}
function dot(x,y,r,color,border,width){rect(x-r,y-r,r*2,r*2,color,r,border,width)}
function local(x,y,angle,draw){g.save();g.translate(x,y);g.rotate(angle);draw();g.restore()}
function ramp(x,y,X,Y,...stops){
  let grad=g.createLinearGradient(x,y,X,Y)
  stops.forEach((c,i)=>grad.addColorStop(i/(stops.length-1),c));return grad
}
function cast(blur=15){g.shadowColor='#21150866';g.shadowOffsetY=blur*.5;g.shadowBlur=blur}
function clean(){g.shadowColor='transparent'}
function head(title,color=ink){
  rect(42,29,46,25,color,15)
  for(let x of [57,73])dot(x,41,5,color===cream?blue:cream)
  mono(title,100,47,14,color)
}
function grain(leather=false){
  let c=surface(480,480),a=c.createImageData(480,480)
  const points=Array.from({length:3600},()=>[random(),random()])
  for(let i=0;i<480*480;i++){
    let x=i%480,y=i/480|0,v=random()*65+95
    if(leather){
      let u=x/8+.17*sin(y/5)+.07*sin(x/2),t=y/8+.13*sin(x/9),d=10,e=10
      for(let j=Math.floor(t)-1;j<=Math.floor(t)+1;j++)for(let k=Math.floor(u)-1;k<=Math.floor(u)+1;k++){
        let p=points[(j+60)%60*60+(k+60)%60],s=(k+p[0]-u)**2+(j+p[1]-t)**2
        if(s<d){e=d;d=s}else if(s<e)e=s
      }
      v+=32-94*exp(-18*(e-d))-63*d
    }
    a.data.set([v,v,v,255],i*4)
  }
  c.putImageData(a,0,0);return c.canvas
}
const fibers=grain(),hide=grain(true)
function texture(tile,opacity){
  g.save();g.globalCompositeOperation='overlay';g.globalAlpha=opacity
  g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(-200,-150,1050,1200);g.restore()
}
function logo(x,y,scale,foil,glint=false){
  local(x,y,0,()=>{
    g.scale(scale,scale)
    for(let side=0;side<2;side++){
      g.save()
      if(side){g.translate(328,328);g.rotate(PI)}
      g.clip(new Path2D('M80 0 H284 Q339 0 323 46 Q317 72 279 94 L96 173 Q28 195 4 136 Q-15 10 80 0'))
      for(let j=0;j<19;j++)for(let i=0;i<33;i++){
        let x=i*10.15+3,y=j*10+4
        if(!glint)dot(x+.6,y+1.6,4.1,'#13193399')
        dot(x,y,3.9,foil)
        if(!glint)dot(x-.6,y-1.5,1.45,'#ffffff50')
      }
      g.restore()
    }
  })
}
function cover(back){
  rect(0,0,W,H,ramp(0,80,630,670,'#203570','#3c559d','#233e80','#2b4382'))
  texture(hide,.82)
  let x=back?552:48
  rect(x-20,0,40,H,ramp(x-20,0,x+20,0,'#07174000','#0c18496b','#8096cd50','#12205600'))
  rect(6,6,588,828,'',27,'#111f4490',2)
  g.setLineDash([7,5]);rect(14,14,572,812,'',23,'#8aa1cd64',1.4);g.setLineDash([])
  const foil=ramp(88,165,446,593,'#91accd','#fff9e3','#96a8c8','#e8eee9','#a6b9d6')
  if(!back){
    mono('REIN.DEV',72,61,15,cream);mono('2026',550,61,15,cream,'right')
    for(let i=0;i<2;i++){
      let word=['BUILDER','PASSPORT'][i]
      g.lineWidth=1.8;g.textAlign='center';g.font='bold 45px DM';g.fillStyle=cream
      g.fillText(word,310,81+i*48);g.strokeStyle='#fffce8';g.strokeText(word,310,81+i*48)
    }
    logo(147,279,1,foil)
    mono('S A Y A N D E E P   /   R E I N',310,780,14,cream,'center')
  }else{
    logo(232,360,.36,'#192959')
    mono('REIN.DEV  /  BUILDER PASSPORT',300,781,14,cream,'center')
  }
}
function stamp(x,y,r,top,bottom,col,fill=''){
  local(x,y,-.18,()=>{
    dot(0,0,r,fill,col,2);dot(0,0,r-5,'',col,1)
    for(let j=0;j<54;j++)local(0,0,j*PI/27,()=>line(0,r-8,0,r-10,col,1.6))
    text(top,0,2,r*.55,'Display',col,'center',r*1.55);mono(bottom,0,r*.43,r*.24,col,'center')
  })
}
function portrait(){
  // An engraved Rein monogram on a two-colour security print.
  local(42,95,0,()=>{
    rect(10,10,265,322,red);rect(0,0,265,322,'#e8e6fc')
    g.clip(new Path2D('M0 0H265V322H0Z'))
    for(let j=-15;j<120;j++){
      g.beginPath()
      for(let x=0;x<=265;x+=2)g.lineTo(x,j*3.5+14*sin(x*.036+j*.05)+9*cos(j*.11-x*.022))
      g.strokeStyle='#34318780';g.lineWidth=.9;g.stroke()
    }
    for(let j=0;j<72;j++)local(133,157,j*PI/36,()=>{
      g.beginPath();g.ellipse(0,0,87,119,.3,0,PI*2);g.strokeStyle='#4c42ba85';g.stroke()
    })
    dot(133,157,84,blue,cream,4)
    text('R',133,211,150,'Book',cream,'center')
    rect(30,274,205,32,blue)
    mono('R E I N   /   1 0 1 3',132,296,13,cream,'center')
  })
}
function ticket(x,y,angle,name,bg){
  local(x,y,angle,()=>{
    cast(18);rect(-94,-163,188,326,bg,4);clean()
    rect(-87,-156,174,312,'',1,ink,1)
    text('ADMIT',0,-126,23,'DM',ink,'center');mono('•  O N E  •',0,-109,13,'#ba3043','center')
    g.setLineDash([5,4]);line(-92,-91,92,-91);g.setLineDash([])
    local(5,14,-PI/2,()=>text(name,0,0,32,'Display',ink,'center',161))
    for(let i=-74;i<75;i+=4)rect(i,103,1+random()*3,32,ink)
    mono('13  101326  2026',0,149,12,ink,'center')
    rect(-94,-163,188,326,'',4);g.clip();texture(fibers,.21)
  })
}
function card(x,y){
  local(x,y,-.11,()=>{
    cast();rect(-86,-117,172,234,cream);clean()
    rect(-81,-112,162,224,ramp(0,-111,0,96,'#462c43','#d66b62','#ffbe69','#222039'))
    mono('Greetings from',-71,-88,14,cream)
    dot(37,8,21,'#ffdfa7')
    for(let j=0;j<3;j++)for(let i=-81;i<81;i++)rect(i,10+j*14+sin(i/22+j)*12+random()*6,1.1,62,['#573643','#432333','#181525'][j])
    rect(-81,58,162,54,'#191727')
    text('OCTOBER',0,78,26,'Display',gold,'center');mono('31  /  2026',0,97,12,cream,'center')
  })
}
function mini(x,y,i){
  local(x,y,i*.035-.04,()=>{
    let c=['#a5c2ff','#98c6af','#ffc963','#eda190','#c2aae9'][i]
    rect(-47,-36,94,72,cream,0,ink,.7);rect(-41,-31,82,62,c)
    for(let j=0;j<10;j++){dot(-44+j*10,36,2.8,cream);dot(-44+j*10,-36,2.8,cream)}
    dot(0,-4,20,ink);text(['✦','⌘','▲','✳','◆'][i],0,4,24,'serif',cream,'center')
    mono('REIN    /  0'+(i+1),0,28,9,ink,'center')
  })
}
function jet(){
  local(600,475,.26,()=>{
    cast();rect(-81,-89,162,178,cream,10);clean()
    rect(-74,-82,148,164,'#1d2a46',6)
    dot(0,-6,57,'#f5644e',cream,3)
    mono('✦  CLASS  OF  26  ✦',0,-64,11,gold,'center')
    g.lineJoin='round'
    const path=new Path2D('M-97 4L98 -50L42 43L9 20L-16 45L-19 15Z')
    g.strokeStyle=cream;g.lineWidth=16;g.stroke(path);g.strokeStyle=ink;g.lineWidth=6;g.stroke(path);g.fillStyle=cream;g.fill(path)
    line(-19,15,98,-50,ink,3);line(9,19,98,-50,ink,3)
    text('CLEARED FOR TAKEOFF',0,72,15,'Display',cream,'center',140)
  })
}
const paint=[
  ()=>cover(false),
  ()=>{
    head('YOUR YEAR');portrait()
    for(let i=0;i<2;i++){
      mono(i?'CONTRIBUTIONS':'ACTIVE DAYS',340,135+100*i,17)
      text(i?'2,376':'120',340,182+100*i,42,'Display',i?ink:blue)
      line(340,202+i*100,540,202+i*100,'#44332640')
    }
    text('SAYANDEEP',42,536,87,'Display',blue,'left',514)
    mono('@Sayandeep1013   /   REIN.DEV',45,596,22,blue)
    mono('P<DEV<<SAYANDEEP<REIN<<<<<<<<<<<<<<<<<<<<<<<<<<',43,720,17)
    mono('GITHUB<<2026<<120<<2376<<013<<<<<<<<<<<<<<<<',43,751,17)
  },
  ()=>{
    text('YOUR YEAR, STAMPED',54,142,60,'Display',ink,'left',483)
    text('120 active days through December 13.',54,191,23,'Book')
    text('October led with 833 contributions.',54,222,23,'Book')
    for(let i=0;i<12;i++){
      let x=108+i%4*118,y=309+Math.floor(i/4)*126,n=calendar[i].filter(Boolean).length
      let month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[i]
      if(n){
        g.globalAlpha=i===9?1:.63
        if(i===9)dot(x,y,61,'','#b34239',2)
        stamp(x,y,i===9?55:45,month,n+(n>1?' DAYS':' DAY'),i===9?cream:blue,i===9?blue:'#4344d013')
        g.globalAlpha=1
      }else mono(month,x,y+4,17,ink,'center')
    }
    for(let j=0;j<9;j++)mono('GH2026DEV'[j],554,113+34*j,27,'#5f5a4a65')
    ;['August had the most','active days. You showed','up on 23 of them.'].forEach((s,i)=>text(s,55,680+i*28,22,'Book',blue))
    local(542,705,-.21,()=>{
      g.scale(.87,.87)
      cast(16);rect(-138,-80,276,160,cream,14);clean()
      rect(-134,-76,268,152,'#e93e56',11);rect(-126,-27,252,93,cream,3)
      text('H E L L O',0,-46,26,'Display',cream,'center')
      mono('MY NAME IS',0,-33,10,cream,'center')
      text('SAYANDEEP',0,39,45,'Marker',ink,'center',235)
    })
  },
  ()=>{
    head('WHAT YOU BUILT');text('48',40,606,600,'Display',ink,'left',464)
    text('public repositories.',54,693,47,'Book');mono('CREATED IN 2026  /  EXCLUDES FORKS + PASSPORT',55,751,14)
  },
  ()=>{
    for(let i=0;i<2;i++){
      line(60,137+170*i,536,137+170*i,'#47202366')
      text(i?'7':'16',68,255+i*170,119)
      mono(i?'GITHUB PAGES SITES':'PRIMARY LANGUAGES',527,260+i*170,16,ink,'right')
    }
    local(399,667,.77,()=>{rect(-49,-49,98,98,cream,3,ink,2);stamp(0,0,42,'BUILT','2026',ink)})
  },
  ()=>{
    head('WHAT IT TOOK')
    text('2,376',45,326,253,'Display',ink,'left',495)
    text('contributions on GitHub',47,379,32,'Book')
    text('through December 13.',47,416,32,'Book')
    for(let i=0;i<3;i++)local(50+i*17,515,i==2?.25:0,()=>{rect(0,-72,13,72,ink);rect(0,-63,13,4,gold)})
    line(43,516,548,516)
    text('201',46,630,60,'Display');text('on October 31 alone,',204,604,22,'Book');text('your busiest day.',204,633,22,'Book')
  },
  ()=>{
    text('Languages you used.',58,136,39,'Book',ink,'left',488)
    mono('PRIMARY LANGUAGE BY REPOSITORY',58,170,14)
    line(57,187,543,187)
    ;['TypeScript','JavaScript','Python','Kotlin','Dart'].forEach((s,i)=>{
      let y=263+115*i
      mini(128+i*12,y,i);rect(177+i*12,y-10,21*[14,6,5,4,2][i],21,gold,11);mono(s.toUpperCase()+'  /  '+[14,6,5,4,2][i],78+i*12,y+54,12)
    })
    jet()
  },
  ()=>{
    head('YOUR RHYTHM',cream)
    text('Most contributions on',45,124,34,'Book',cream)
    text('Fridays.',37,271,147,'Book',gold,'left',515)
    text('518 across the year.',45,342,40,'Book',cream)
    for(let i=0;i<36;i++)local(300,574,i*PI/18,()=>{
      let on=i<8
      rect(-8,-(on?171:140),16,on?62:31,on?gold:'#fff6')
    })
    text('22%',300,596,72,'Display',gold,'center')
    mono('OF ALL ACTIVITY',300,636,13,cream,'center')
  },
  ()=>{
    text('Your longest streak',61,139,37,'Book',ink,'left',344)
    text('13',58,352,218,'Display',blue);text('days in a row.',60,409,40,'Book')
    mono('MAY 17 – MAY 29',66,466,16)
    for(let i=0;i<13;i++){
      rect(65+i*35,478,35,39,'#fad64680',0,ink)
      text('X',72+i*35,508,24,'Marker',blue)
    }
    mono('CONTRIBUTIONS BY WEEKDAY',60,589,14)
    ;[217,331,306,280,518,401,323].forEach((n,i)=>{
      let v=n*0.28
      rect(67+i*68,767-v,48,v,i===4?blue:'#c6c2ec')
      mono(n,92+i*68,758-v,15,ink,'center')
      mono('MON TUE WED THU FRI SAT SUN'.split(' ')[i],92+i*68,789,13,ink,'center')
    })
    line(61,767,540,767);card(503,202)
  },
  ()=>{
    head('OUT IN THE WORLD');rect(45,100,495,420,ink,11)
    text('GITHUB PAGES SITES',65,149,31,'Display','#93ffca')
    mono('IN 2026',516,146,15,cream,'right');line(62,171,521,171,'#fff6')
    rect(183,198,214,271,ramp(0,198,0,469,'#393732','#24201f'),11)
    text('7',290,433,224,'Display',cream,'center')
    line(180,335,403,335,'#050403bc',5)
    stamp(469,506,78,'SHIPPED','APPROVED','#484069','#d1c6ec')
    text('Built to share',46,675,33,'Book');text('with the world.',46,714,33,'Book')
    g.beginPath();g.moveTo(338,702);g.quadraticCurveTo(450,637,576,651);g.strokeStyle=ink;g.stroke()
  },
  ()=>{
    mini(459,118,1);ticket(269,386,-.15,'TOMEVOICE','#d3eee1');ticket(582,698,.19,'REPOLOGS','#f7e6d2')
  },
  ()=>{
    head('EXIT 2026');text('Your year,',42,133,37,'Book');text('by the numbers.',42,175,37,'Book')
    ;['48','2,376','120'].forEach((s,i)=>{
      let y=347+i*141;line(43,y-115,546,y-115,'#33271255')
      text(s,38,y,134,'DM',ink,'left',315)
      cast(8);rect(362,y-72,175,41,[red,gold,'#88e4ba'][i],22);clean()
      text(['public repos','contributions','active days'][i],450,y-45,19,'Book',ink,'center')
    })
    mono('2026   /   THROUGH DECEMBER 13',46,695,13)
    for(let i=0;i<3;i++)mini(91+i*96,750,i)
  },
  ()=>{
    text('WHAT’S',64,196,111,'Display','#da4055');text('NEXT?',64,310,111,'Display','#da4055')
    line(64,394,539,394,'#33271255')
    mono('FROM THE WORKBENCH',65,449,16)
    text('Dawn Line',65,501,43)
    text('A train ride from dawn to dawn,',65,544,25,'Book')
    text('one scroll at a time.',65,578,25,'Book')
    local(192,686,-.11,()=>{
      rect(-101,-49,202,98,'',5,ink,3);rect(-95,-43,190,86,'',3,ink,1)
      text('EXIT 2026',0,11,43,'Display',ink,'center');mono('CLEARED',0,31,12,ink,'center')
    })
    cast();dot(449,674,76,ramp(394,600,487,735,'#9c6722','#fff4a2','#d4a141','#fdde73','#ac6e25'));clean()
    stamp(449,674,70,'2027','ENTRY','#73410a')
  },
  ()=>cover(true)
]
const stocks=['',cream,cream,red,red,gold,cream,'#4149df',cream,'#93fac7','#211f22',cream,cream,'']
const pad=150
function print(i){
  const scale=innerWidth<700?1:1.5
  g=surface((W+pad*2)*scale,(H+pad*2)*scale);g.scale(scale,scale);g.translate(pad,pad)
  bookmark(i)
  if(stocks[i]){
    rect(0,0,W,H,stocks[i],i%2?[30,3,3,30]:[3,30,30,3])
    g.save();g.clip();texture(fibers,.29);g.restore()
    paint[i]()
    g.save();rect(0,0,W,H,'',i%2?[30,3,3,30]:[3,30,30,3]);g.clip()
    if(i%2)g.transform(-1,0,0,1,W,0)
    let gutter=g.createLinearGradient(0,0,130,0)
    ;[[0,'#28170069'],[.08,'#28170031'],[.34,'#1d110b09'],[.57,'#fff8e60b'],[1,'#fff8e600']].forEach(([t,c])=>gutter.addColorStop(t,c))
    rect(0,0,130,H,gutter);rect(594,0,6,H,ramp(594,0,600,0,'#fff0','#fff4','#211c1455'))
    texture(fibers,.19);g.restore()
  }else{
    rect(0,0,W,H,'',i?[33,6,6,33]:[6,33,33,6]);g.clip();paint[i]()
  }
  return g.canvas
}
function wall(inside){
  g=surface(800,1680);g.scale(2,2);rect(0,0,400,H,inside?cream:'#191719',24)
  if(inside){
    mono('2026    /    GITHUB',32,62,19)
    for(let m=0;m<12;m++){
      mono('JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[m],25,119+m*56,15)
      calendar[m].forEach((count,d)=>rect(75+d*9.5,96+m*56,7,32,count>49?ink:count>9?'#675870':count?'#ad8792':'#e6e0d2'))
    }
    mono('347 DAYS    •    120 ACTIVE',28,797,16)
  }else{
    text('THE',33,255,171,'Display',red);text('WALL',33,435,171,'Display',red,'left',335)
    text('One mark per day on GitHub.',32,493,21,'Book',cream,'left',340)
    text('OPEN ME  →',32,753,24,'Marker',red)
  }
  texture(fibers,.32);return g.canvas
}
