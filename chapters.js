// A small print series inspired by the public projects in RepoLogs.
// Each entry adds a pair of facing pages before the annual summary.
const chapters=[
  {title:'Terminal double feature', links:[['ReelShell','ReelShell'],['TermTypo','TermTypo']],
   paper:['#181928','#ff693e'],art:[cinema,race]},
  {title:'Kolkata herbarium', links:[['Sabuj Plant House','Sabuj-PlantHouse']],
   paper:['#f1e7c8','#163f32'],art:[herbarium,nursery]},
  {title:'From sketch to sprite',links:[['CanVas','co-canvas'],['Tessera','Tessera']],
   paper:['#cfe1fb','#ffd863'],art:[sketch,pixels]},
  {title:'Listening library',links:[['TomeVoice','TomeVoice']],
   paper:['#5938ad','#ffe4cb'],art:[record,library]},
  {title:'Dawn Line',links:[['Dawn Line','dawn-line']],
   paper:['#ffb47b','#344479'],art:[()=>railway(0),()=>railway(1)]}
]
paint.splice(-3,0,...chapters.flatMap(c=>c.art))
stocks.splice(-3,0,...chapters.flatMap(c=>c.paper))

function shape(path,fill,stroke,width=1){
  const d=new Path2D(path)
  if(fill){g.fillStyle=fill;g.fill(d)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(d)}
}
function ellipse(x,y,rx,ry,col,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*PI);g.fillStyle=col;g.fill()
}
function burst(x,y,r,n,col){
  local(x,y,0,()=>{
    g.beginPath()
    for(let i=0;i<2*n;i++){
      const a=i*PI/n,b=r*(i%2?.71:1)
      g.lineTo(cos(a)*b,sin(a)*b)
    }
    g.closePath();g.fillStyle=col;g.fill()
  })
}
function strip(x,y,w,angle){
  local(x,y,angle,()=>{
    rect(-w/2,-17,w,34,'#fff2b6b0')
    for(let i=0;i<w;i+=3)line(i-w/2,-17,i-w/2,17,'#bdb98b42',1)
  })
}
function cinema(){
  const lime='#ccfa71',purple='#afa3f6'
  head('REPOLOGS  /  01     •     CONCEPT',cream)
  text('REELSHELL',38,183,135,'Display',lime,'left',510)
  mono('A CINEMA IN A TERMINAL',43,219,18,cream)
  local(302,449,-.05,()=>{
    cast(22);rect(-222,-166,444,316,'#79778c',32,ink,5);clean()
    rect(-223,-176,444,309,'#dcd9cc',32,ink,5)
    rect(-204,-157,404,239,'#908a87',25)
    rect(-193,-146,382,216,'#14151f',22)
    g.save();g.clip()
    dot(6,-44,80,'#ff673d')
    for(let y=-63;y<40;y+=10)rect(-90,y,190,4,'#14151f')
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-200,75)
      for(let x=-200;x<=200;x+=9)g.lineTo(x,-24+25*i+sin(x*.021+i)*24+random()*9)
      g.lineTo(200,75);g.fillStyle=[purple,'#755ab3','#222247'][i];g.fill()
    }
    for(let i=0;i<45;i++)dot(random()*364-182,random()*82-136,1.5,cream)
    for(let i=-144;i<=72;i+=5)line(-193,i,195,i,'#17102770',1.7)
    mono('> play_',-162,44,19,lime);g.restore()
    for(let i=0;i<17;i++)rect(-192+i*8,97,4,16,ink,2)
    dot(171,105,9,lime,ink,2);rect(69,98,69,12,ink,3)
    rect(-123,149,246,18,'#75727c',3,ink,4)
    rect(-168,167,336,13,'#cdc9be',4,ink,4)
  })
  local(476,587,.19,()=>{
    burst(0,0,91,16,red);text('MOVIE',0,0,34,'Display',ink,'center')
    text('NIGHT',0,34,34,'Display',ink,'center')
  })
  text('What if the command line',44,723,31,'Book',cream)
  text('could play a film?',44,764,31,'Book',cream)
}
function race(){
  const navy='#161827'
  head('REPOLOGS  /  02     •     RANKED')
  text('TERMTYPO',42,183,132,'Display',navy,'left',510)
  mono('TWO PLAYERS. ONE TYPING RACE.',47,218,18)
  for(let y=0;y<4;y++)for(let x=0;x<24;x++)if((x+y)%2===0)rect(48+21*x,256+y*21,21,21,navy)
  for(let i=0;i<2;i++){
    let y=418+i*102
    mono('P'+(i+1),50,y+8,28)
    rect(105,y-22,446,44,navy,3)
    for(let j=0;j<(i?16:22);j++)rect(116+j*18,y-13,14,26,i?cream:'#d1fb73')
  }
  local(303,660,-.09,()=>{
    cast();rect(-250,-80,500,163,navy,18);clean()
    for(let j=0;j<3;j++){
      let letters=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'][j]
      ;[...letters].forEach((key,i)=>{
        let x=(i-letters.length/2)*47
        rect(x,-65+j*45,42,39,'#b2aca8',6)
        rect(x,-68+j*45,42,36,key==='T'||key==='Y'?'#cbff69':cream,6)
        text(key,x+21,-42+j*45,21,'DM',navy,'center')
      })
    }
  })
  mono('1 V 1     /     LIVE RACES     /     ELO LADDER',300,795,15,navy,'center')
}

function monstera(x,y,angle,scale,dark,light){
  local(x,y,angle,()=>{
    g.scale(scale,scale)
    for(const side of [-1,1]){
      g.save();g.scale(side,1)
      const leaf=new Path2D('M0 0 C35 -113 144 -74 161 -9 Q163 5 77 44 Q159 19 176 13 Q203 60 162 77 L85 109 Q130 102 184 86 Q189 142 146 161 L65 193 Q119 184 159 172 Q153 217 101 247 L44 263 Q74 268 113 251 Q79 313 0 355 Z')
      for(const [a,b,c,d] of [[50,32,10,23],[45,104,8,30],[27,185,7,20],[92,-9,7,16],[111,123,6,14]]){
        leaf.moveTo(a+c,b);leaf.ellipse(a,b,c,d,.85,0,PI*2)
      }
      g.clip(leaf,'evenodd')
      rect(-1,-95,208,460,side===1?dark:light)
      for(let j=0;j<115;j++){
        let b=-14+j*3.2
        shape('M0 '+b+' q96 -29 194 -136',null,j%8?'#00160f30':'#faffb474',j%8?1:2.4)
      }
      g.restore()
    }
    shape('M0 -12 Q5 182 0 350',null,'#d3db82',4)
  })
}
function herbarium(){
  const pine='#1a4737'
  head('REPOLOGS  /  17     •     KOLKATA')
  text('Sabuj',39,173,124,'Book',pine)
  text('Plant House',44,219,47,'Book',pine)
  dot(464,141,68,'#f79b60')
  for(let i=0;i<12;i++)local(464,141,i*PI/6,()=>line(0,77,0,91,'#ee8252',3))
  shape('M60 694 Q146 240 309 327',null,pine,9)
  monstera(305,316,-.26,1.05,'#124334','#38794d')
  strip(119,487,119,.45)
  local(162,714,.05,()=>{
    rect(-111,-54,222,108,cream,0,pine,1.6)
    mono('SPECIMEN   •   01',-91,-24,14,pine)
    line(-91,-13,91,-13,pine);text('Monstera',-91,29,34,'Book',pine)
  })
  stamp(478,724,66,'CCU','INDIA',pine)
}
function nursery(){
  const apricot='#ffbb95',lemon='#dee982'
  mono('A NEIGHBOURHOOD NURSERY',53,64,16,lemon)
  text('Rooted in',49,159,73,'Book',cream)
  text('Kolkata.',49,233,73,'Book',cream)
  for(let i=0;i<3;i++)local(129+i*168,488+[38,-23,30][i],0,()=>{
    const colors=[apricot,lemon,'#c6b9f9']
    for(let j=-2;j<=2;j++){
      local(0,0,j*.48,()=>{
        line(0,0,0,-105,lemon,4)
        ellipse(0,-113,26,60,j%2?'#65af68':'#a3cf77')
        line(0,-60,0,-158,'#25543b',2)
      })
    }
    shape('M-65 0 L65 0 L48 119 H-48 Z',colors[i],ink,3)
    rect(-72,-14,144,29,colors[i],6,ink,3)
    for(const d of [-1,1]){ellipse(d*20,51,6,11,ink);ellipse(d*35,70,9,5,'#ff766a')}
    shape('M-12 68 Q0 88 12 68',null,ink,4)
    for(const d of [-1,1])ellipse(d*27,124,17,9,ink)
  })
  line(43,661,551,661,lemon,2)
  text('Every plant in the shop gets',47,717,30,'Book',cream)
  text('a little mascot drawn in code.',47,755,30,'Book',cream)
  mono('01    /    SHOP       02    /    CARE GUIDES',49,801,15,lemon)
}

function cursor(x,y,c,label){
  local(x,y,-.16,()=>{
    shape('M0 0L18 56L29 31L56 27Z',c,ink,3)
    rect(30,40,93,37,c,16,ink,2);mono(label,77,64,17,cream,'center')
  })
}
function sketch(){
  for(let i=0;i<20;i++)for(let j=0;j<27;j++)dot(15+i*30,15+j*31,1.4,'#244f8044')
  head('REPOLOGS  /  09     •     SHARED ROOM')
  text('CanVas',42,160,107,'Display',blue)
  mono('ONE LINK OPENS A ROOM FOR TWO.',48,203,17,ink)
  local(301,451,-.09,()=>{
    cast(23);rect(-209,-189,418,392,cream);clean()
    for(let j=-149;j<185;j+=23)line(-207,j,207,j,'#7199c562')
    line(-156,-184,-156,202,'#ef656970')
    strip(-118,-188,145,-.1);strip(144,196,120,.09)
    // Pencil study for the bird on the facing page.
    const strokes=['M-142 118 Q-62 21 -47 -47 Q10 -147 80 -80 L168 -43 L85 -32 Q80 89 -42 92 Z',
    'M-124 99 Q-12 -78 25 -9 Q40 44 -124 99','M-75 98 L-145 164 L-103 96',
    'M-14 -75 Q27 -15 85 -32 L76 -20','M-39 90L-30 126L-6 119 M-8 82L6 118L29 113','M-94 139L118 98']
    for(let i=0;i<5;i++)local(random()*5,random()*6,random()*.036,()=>{
      for(const d of strokes)shape(d,null,'#203fa58a',1.6)
    })
    dot(48,-66,9,blue);dot(51,-69,3,cream)
    for(let j=0;j<10;j++)line(-91+j*10,74-j*5,-71+j*10,45-j*5,blue,2)
    text('try blue?',-128,-116,25,'Marker',red)
  })
  cursor(63,251,blue,'01');cursor(413,553,'#e64b5a','02')
  text('One person sketches.',51,726,32,'Book')
  text('The other follows the cursor.',51,770,32,'Book')
}
const bird=[
 '.........kkkkk......',
 '.......kkbbbbbk.....',
 '......kbbcccbcbk....',
 '.....kbbbbkkbbbk....',
 '.....kbccckwkbbkkkk.',
 '.....kbbbcwkkkkoookk',
 '....kkbbkkwwwrkkkkk.',
 '...kbbccckwwwwk.....',
 '..kbbccbbkwwook.....',
 '..kbcbbkkkrooork....',
 '.kbbckkbkroooork....',
 '.kbbkkbkroooork.....',
 'kbbkkbkroooork......',
 'kkkbkkkrrrrkk.......',
 '.kbk...kkkk.........',
 'kbk....k..k.........',
 'kk.....kk.kk........']
function pixels(){
  head('REPOLOGS  /  10     •     PIXEL EDITOR')
  text('TESSERA',43,160,107,'Display')
  mono('ONE PIXEL. ONE PALETTE INDEX.',48,203,17)
  const colors={k:'#141b3e',b:'#3f59ed',c:'#4cdde1',o:'#ffa03c',r:'#f45732',w:cream}
  local(302,453,.045,()=>{
    cast(20);rect(-217,-201,434,413,cream,1);clean()
    for(let i=0;i<18;i++)for(const d of [-1,1])dot(-204+i*24,d*206+5,7,'#ffda59')
    rect(-197,-179,394,367,'#a1e0d2',1,ink,2)
    for(let i=0;i<22;i++)line(-189+i*18,-177,-189+i*18,187,'#337a8845')
    for(let i=0;i<20;i++)line(-195,-168+i*18,195,-168+i*18,'#337a8845')
    dot(72,-53,95,'#fff6b3')
    bird.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='.')rect(-180+x*18,-150+y*18,18.3,18.3,colors[v])}))
    mono('20 × 17     /     COLOUR STUDY',0,177,11,ink,'center')
  })
  Object.values(colors).forEach((c,i)=>rect(53+i*49,702,40,40,c,3,ink,2))
  mono('06 INKS',374,730,19)
  text('The drawing lives in JSON.',47,793,30,'Book')
}
function record(){
  const peach='#ffd9bb'
  head('REPOLOGS  /  12     •     AUDIO',cream)
  text('TomeVoice',43,162,107,'Display',peach,'left',505)
  mono('A LIBRARY YOU CAN LISTEN TO',47,207,19,cream)
  local(312,478,-.15,()=>{
    cast(22);dot(0,0,241,'#171322');clean()
    for(let i=97;i<239;i+=3)dot(0,0,i,'',i%4?'#a28dcb52':'#b5a5ce85',1)
    for(let i=0;i<2;i++)local(0,0,i*PI,()=>{
      g.beginPath();g.moveTo(0,0);g.arc(0,0,238,-1.32,-.7);g.fillStyle='#bcb8e71a';g.fill()
    })
    dot(0,0,96,peach);dot(0,0,86,'',ink,2)
    text('SIDE A',0,-34,22,'Display',ink,'center');mono('REIN RECORDS',0,48,13,ink,'center')
    dot(0,0,12,'#5938ad',ink,2)
    shape('M184 -172 L183 46 L123 102',null,'#f1efe3',9)
    dot(184,-172,33,blue,ink,5);dot(184,-172,15,peach)
    local(126,99,.86,()=>rect(-13,-29,26,63,red,4,ink,3))
  })
  local(103,656,-.19,()=>{
    burst(0,0,85,14,'#ccf55d');text('OFFLINE',0,10,29,'Display',ink,'center')
  })
  mono('EPUB    /    PDF    /    MOBI    /    DOCX',300,790,17,peach,'center')
}
function library(){
  text('Press play.',47,137,76,'Book')
  text('Close the book.',47,212,70,'Book',ink,'left',508)
  for(let i=0;i<83;i++){
    let x=60+i*5.8,h=7+abs(sin(i*.21)*cos(i*.037))*(28+random()*140)
    rect(x,349-h/2,3.5,h,i<45?'#5938ad':'#a06d9666',2)
  }
  line(315,243,315,458,red,3);dot(315,244,7,red)
  local(297,520,-.1,()=>{
    cast(22);rect(-180,-76,360,164,'#5938ad',6);clean()
    for(const side of [-1,1])local(0,0,0,()=>{
      g.scale(side,1)
      shape('M0 -66 Q77 -112 169 -70 V68 Q77 38 0 77Z',cream,ink,2)
      for(let i=0;i<8;i++){
        if(i===3&&side===1)rect(23,-22,123,14,gold)
        shape('M19 '+(-51+i*15)+' q58 -22 128 -4',null,ink,2)
      }
    })
    rect(108,-83,21,177,red);shape('M108 94 L118 83 L129 94Z',cream)
  })
  text('Read along as each word lights up,',43,704,27,'Book')
  text('or listen with the screen off.',43,743,27,'Book')
  mono('ON DEVICE     /     ANDROID',44,797,16)
}

function pine(x,y,r,color){
  local(x,y,0,()=>{
    g.scale(r,r)
    rect(-3,-70,6,74,color)
    for(let i=0;i<3;i++){
      let w=17+i*7,base=-60+i*24
      shape('M0 '+(base-54)+' L'+w+' '+base+' h-'+2*w+' Z',color)
    }
  })
}
function locomotive(){
  const navy='#18203c',scarlet='#df4530',butter='#ffdb76'
  rect(0,1,288,22,navy,5)
  rect(92,-80,174,85,scarlet,23,navy,6)
  for(let i=0;i<3;i++)rect(143+i*45,-79,7,80,butter)
  rect(7,-138,107,145,scarlet,3,navy,6)
  rect(-6,-156,135,22,navy,9)
  rect(25,-119,71,72,butter,7,navy,5)
  line(61,-115,61,-45,navy,6)
  shape('M208 -82L197 -153H249L241 -82Z',navy)
  rect(188,-161,69,17,navy,5)
  dot(272,-49,17,butter,navy,5)
  dot(61,-15,24,butter,navy,3);text('7',61,-4,27,'Display',navy,'center')
  for(const x of [55,135,205,256]){
    const r=x<150?39:25
    dot(x,29,r,navy,butter,4)
    for(let i=0;i<10;i++)local(x,29,PI*i/5,()=>line(0,0,r-6,0,scarlet,3))
    dot(x,29,8,cream)
  }
  line(54,37,210,37,cream,5)
}
function railway(side){
  // Both halves use the same landscape coordinates, horizon and random seed.
  const navy='#172039',sun='#ffe885',peach='#ffd7a4'
  g.save();rect(0,0,W,H,'',side?[3,30,30,3]:[30,3,3,30]);g.clip();g.translate(-side*W,0)
  const originalSeed=seed;seed=389
  rect(0,0,1200,840,ramp(0,400,1200,200,'#ffcb7c','#ff915f','#a06ba2','#363c83','#172440'))
  dot(422,363,129,sun)
  for(let i=0;i<112;i++){
    const x=538+random()*662,y=random()*464
    if(i%10===0)text('✦',x,y,14+random()*17,'serif',cream)
    else dot(x,y,random()*2.3,cream)
  }
  for(let i=0;i<4;i++){
    g.beginPath();g.moveTo(0,850)
    for(let x=0;x<=1200;x+=8)g.lineTo(x,392+i*72+sin(x*.016+i*4)*53+sin(x*.007+2*i)*45+random()*8)
    g.lineTo(1200,850);g.fillStyle=['#bd646f','#803f62','#414268','#282b50'][i];g.fill()
  }
  for(let i=0;i<110;i++)pine(i*11,550+sin(i/7)*27,.17+random()*.48,'#414268')
  local(1010,422,0,()=>{
    shape('M0 -85 L-474 -182 L-412 -79 Z','#fffbb158')
    shape('M0 -90 L-415 -145 L-404 -80Z','#fffab855')
    shape('M-38 90 L-18 -72 H18 L38 90Z',cream)
    shape('M-26 -13 L-24 -41 H24 L26 -13Z M-34 48 L-31 19 H31 L34 48Z','#e75141')
    rect(-25,-116,50,50,navy);rect(-18,-109,36,31,sun);rect(-34,-76,68,8,navy)
    shape('M-37 -115 L0 -153 L37 -115Z',navy)
    dot(0,-150,5,sun)
  })
  for(let i=0;i<10;i++){
    const x=i*140-89
    shape('M'+x+' 833 V603 h140 v230 h-10 V714 a60 60 0 0 0 -120 0 V833Z',navy)
  }
  rect(0,592,1200,20,navy);line(0,592,1200,592,peach,3)
  for(let i=0;i<19;i++)dot(414-i*15,345-i*4+sin(i*.39)*14,8+i*1.5,'#fff6cecc')
  local(192,522,0,locomotive)
  for(let i=0;i<72;i++)pine(i*18,881,.69+random()*1.27,navy)
  for(let i=0;i<23;i++)pine(i*16-35,844,1.6+random()*1.35-i*.08,navy)
  text('DAWN LINE',43,180,131,'Display',navy,'left',500)
  mono('NO. 07     /     A SCROLLING STORYBOOK',48,222,17,navy)
  text('One day,',680,119,56,'Book',cream)
  text('one train.',680,179,56,'Book',cream)
  local(930,735,-.06,()=>{
    cast(17);rect(-202,-49,404,98,peach,8);clean()
    rect(-196,-43,392,86,'',6,navy,2)
    mono('THROUGH TICKET    /    07',-178,-13,14,navy)
    text('Dawn to lighthouse',-180,25,30,'Book',navy,'left',286)
    for(let j=0;j<18;j++)rect(118+j*3.4,-30,1+random()*2,59,navy)
  })
  seed=originalSeed;g.restore()
}
