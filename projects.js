// The same edge position on both faces of a leaf keeps the tag attached
// when the page bends. The drawing is part of the cached page texture.
const tabInks=['#ffcf47','#f6634c','#a1e7ce','#c7b7fa','#ffb4d0','#f4efd4']
const tabNames=['OPEN','ID','WALL','CODE','DAYS','SITES','KEYS','SAVE','GROW','ROLL','ART','READ','DATA','REC','PLAY','DECK','RAIL','EXIT','END']
function bookmark(i){
  const side=i%2?-1:1,leaf=Math.floor(i/2),chapter=Math.ceil(i/2)
  const y=[204,352,152,214,550,289,454,180,594,345,212,508,283,610,166,370,559,237][leaf]
  local(side===1?W:0,0,0,()=>edgeTag(side,y,tabInks[leaf%6],tabNames[chapter],String(i).padStart(2,'0'),leaf%3))
}
function edgeTag(side,y,c,word,num,style){
  local(0,y,0,()=>{
    g.scale(side,1)
    cast(12)
    const outline=[
      'M-25 -74H55Q68 -74 68 -61V61Q68 74 55 74H-25Z',
      'M-25 -76H49L70 -55V55L49 76H-25Z',
      'M-25 -74H53Q67 -74 67 -60V-13C47 -12 47 12 67 13V60Q67 74 53 74H-25Z'
    ][style]
    shape(outline,c,'#2e2135',2);clean()
    g.clip(new Path2D(outline))
    rect(-1,-77,27,154,ramp(0,0,25,0,'#24182099','#24182000'))
    for(let k=0;k<72;k++)line(5,k*2-72,70,k*2-72,'#fff8e443',.8)
    g.setLineDash([4,4]);line(15,-74,15,74,ink,1);g.setLineDash([])
    g.scale(side,1)
    local(38*side,0,side*PI/2,()=>{
      dot(-41,0,17,ink);mono(num,-41,5,14,c,'center')
      text(word,18,7,19,'Display',ink,'center',62)
    })
  })
}

const dawnImages=['assets/dawn-forest.jpg','assets/dawn-river.jpg','assets/dawn-lake.jpg'].map(url=>{
  const image=new Image();image.src=url;return image
})
const dawnReady=Promise.allSettled(dawnImages.map(img=>img.decode()))
function railway(side){
  const night='#183532',rust='#ad392e'
  g.save()
  rect(0,0,W,H,'',side?[3,30,30,3]:[30,3,3,30]);g.clip();g.translate(-600*side,0)
  text('DAWN LINE',40,120,105,'Display',night)
  mono('PIP’S TRAVEL JOURNAL     /     NO. 07',46,151,16,rust)
  text('One day by rail',1148,95,55,'Book',night,'right')
  mono('DAWN VILLAGE    →    LANTERN LAKE',1145,140,18,rust,'right')
  const [forest,river,lake]=dawnImages
  function photo(image,sx,sy,sw,sh,x,y,w,h){
    rect(x-8,y-8,w+16,h+16,cream,1,'#bbaa92',1.5)
    if(image.naturalWidth)g.drawImage(image,sx,sy,sw,sh,x,y,w,h)
    else{
      rect(x,y,w,h,ramp(x,y,x,y+h,'#8caabd','#f5d39a','#457967'))
      text('DAWN LINE   /   07',x+w/2,y+h*.55,21,'Display',night,'center')
    }
  }
  photo(forest,65,204,1160,431,44,194,1112,413)
  local(165,219,-.035,()=>{
    cast(7);rect(-130,-35,260,70,night,4);clean()
    rect(-124,-29,248,58,'',2,cream,1)
    mono('PINE FOREST',6,9,24,cream,'center')
  })
  strip(59,193,87,-.45);strip(1116,596,104,-.37)
  local(275,712,-.034,()=>{
    cast(12);rect(-229,-73,458,146,'#fcd493',8);clean()
    rect(-222,-66,444,132,'',4,night,2)
    mono('DAY PASS   •   01',-195,-33,16,rust)
    text('The light keeper',-198,14,35,'Book',night)
    mono('STEAM SERVICE    /    RETURN',-195,46,14,night)
    g.setLineDash([5,5]);line(115,-67,115,65,rust,2);g.setLineDash([])
    text('07',165,30,67,'Display',rust,'center')
  })
  local(745,703,.049,()=>{photo(river,143,119,919,466,-113,-63,226,115);mono('GOLDEN HOUR',0,84,15,night,'center')})
  local(1017,705,-.037,()=>{photo(lake,160,6,932,525,-115,-65,230,130);mono('LANTERN LAKE',0,90,15,night,'center')})
  g.restore()
}

function reelCards(){
  const plum='#462039'
  head('MEMORY VAULT    /    ANDROID + WEB')
  text('ReelSharing',37,154,112,'Display',plum,'left',515)
  mono('SAVED FOR LATER',46,195,19,plum)
  for(let i=0;i<3;i++)local(300+(i-1)*77,448,[ -.25,.27,-.055 ][i],()=>{
    cast(20);rect(-145,-199,290,402,cream,17);clean()
    rect(-132,-185,264,321,['#a8aff4','#ff6b47','#3786be'][i],10)
    g.save();g.clip()
    dot(50,-94,49,gold)
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(-149,139)
      for(let x=-150;x<=150;x+=4)g.lineTo(x,-33+34*j+37*sin(x/64+j*2.6)+8*sin(x/29))
      g.lineTo(150,171);g.fillStyle=['#ff946c','#db4d51','#88325d',plum][j];g.fill()
    }
    dot(0,-21,39,'#2010288a',cream,2)
    shape('M-9 -39L18 -21L-9 -3Z',cream)
    shape('M81 -186 H113 V-116 L97 -130 L81 -116Z',gold)
    g.restore();mono(['PHOTO  /  01','WATCH  /  02','HIKE  /  03'][i],-116,176,15,plum)
    text('♥',104,177,28,'serif','#f44e5b','center')
  })
  text('Where did I save',46,728,40,'Book',plum)
  text('that one reel?',46,775,40,'Book',plum)
}
function reelNotes(){
  const ink2='#462039'
  for(let j=0;j<21;j++)line(18,48+j*38,580,48+j*38,'#928d804d')
  line(73,15,73,818,'#e27a7a88',2)
  text('04',92,221,198,'Display',ink2)
  text('places to',318,142,42,'Book',ink2)
  text('save from.',318,195,42,'Book',ink2)
  ;['Instagram','YouTube','TikTok','X'].forEach((n,i)=>{
    dot(114+i*112,286,33,['#da4f84','#f1534a','#31334c','#211f27'][i])
    text(['IG','▶','♫','X'][i],114+i*112,296,29,'DM',cream,'center')
    mono(n,114+i*112,347,16,ink2,'center')
  })
  local(317,570,-.055,()=>{
    cast(15);rect(-211,-152,422,319,'#fadd73');clean();strip(0,-148,137,.06)
    text('One useful note',-176,-85,35,'Marker',ink2)
    ;['Read the transcript','Check the key frames','Find the next step'].forEach((s,i)=>{
      let y=-25+61*i
      rect(-168,y-21,25,25,'',4,ink2,2)
      if(i!==2)shape('M-171 '+(y-14)+'l14 14 26 -34',null,'#097463',5)
      text(s,-118,y,25,'DM',ink2)
    })
  })
  mono('SEARCH   /   TAGS   /   REMINDERS',102,794,16,ink2)
}

function iso(x,y,w,h,c){
  local(x,y,0,()=>{
    const d=w*.52
    shape('M-'+w+' 0 L0 '+d+' V'+(d+h)+' L-'+w+' '+h+'Z',c[1])
    shape('M'+w+' 0 L0 '+d+' V'+(d+h)+' L'+w+' '+h+'Z',c[2])
    shape('M-'+w+' 0L0 '+(-d)+' L'+w+' 0 L0 '+d+'Z',c[0],'#fff7',1.3)
  })
}
const coral=['#ff7c60','#d84635','#942841'],sand=['#fff5cf','#dda979','#bb7f66']
function brickWorld(){
  const sea='#103c3b'
  head('ANDROID    /    PUZZLE')
  text('BRICKED',43,182,143,'Display',sea,'left',507)
  text('Tip it. Roll it. Stand it home.',47,233,30,'Book',sea)
  ellipse(292,581,241,78,'#236f6740')
  const board=['111100','110101','111111','001111','111110']
  board.forEach((r,j)=>[...r].forEach((v,i)=>{
    if(v==='0')return
    const x=271+(i-j)*48,y=337+(i+j)*25
    iso(x,y,46,30,(i===2&&j===2)?['#7cc7ec','#56acc6','#3f8193']:sand)
    if(i===4&&j===3)iso(x,y-2,34,1,[sea,sea,sea])
    if(i===1&&j===1)iso(x,y-94,44,94,coral)
  }))
  text('57',42,776,128,'Display',sea)
  text('levels',181,773,36,'Book',sea)
  line(314,678,314,782,sea,2);text('4',348,776,128,'Display',sea)
  text('chapters',422,773,31,'Book',sea)
}
function brickGuide(){
  text('One brick,',51,110,59,'Book');text('three states.',51,175,59,'Book')
  ;['Standing','Across','Along'].forEach((title,i)=>{
    const y=306+i*166
    line(51,y-85,544,y-85,'#b39379')
    local(168,y,0,()=>{
      ellipse(0,42,85,22,'#5d36212b')
      if(!i)iso(0,-49,46,96,coral)
      else{
        const sign=i===1?1:-1
        iso(-38*sign,-32,38,42,coral);iso(38*sign,7,38,42,coral)
      }
    })
    mono('0'+(i+1)+'     /     '+(i?'2 TILES':'1 TILE'),280,y-21,15,'#952e36')
    text(title,278,y+27,41,'Book')
  })
  rect(49,738,501,55,'#153e3d',8)
  mono('EVERY LEVEL CHECKED BY A BFS SOLVER',300,772,17,cream,'center')
}

function vaultParcel(){
  const ice='#e3f4ff',lime='#d3ff6b'
  for(let i=0;i<30;i++)line(i*22,0,i*22,840,'#b3c9ff30')
  for(let j=0;j<40;j++)line(0,j*22,600,j*22,'#b3c9ff30')
  head('REPOLOGS    /    03',ice)
  text('DISCVAULT',37,176,123,'Display',ice,'left',512)
  mono('PARCEL SERVICE    /    LARGE FILES',42,220,17,lime)
  for(let i=0;i<4;i++){
    const y=550-i*76
    iso(297,y,160,44,['#cfddff','#95a5ec','#6777d0'])
    for(let j=0;j<5;j++)line(160+j*18,y+28+j*9,160+j*18,y+42+j*9,'#222859',5)
    dot(403,y+48,6,lime)
    line(464,y,498,y-20,ice,2);mono('0'+(4-i),506,y-17,18,ice)
  }
  local(297,322,-.49,()=>{
    rect(-68,-21,136,42,lime,4)
    mono('FILE / 01',0,7,21,ink,'center')
  })
  text('A large file travels',40,725,38,'Book',ice)
  text('in small pieces.',40,775,38,'Book',ice)
}
function vaultManifest(){
  mono('INCOMING   /   FILE MANIFEST',54,70,16)
  text('2–30 GB',50,221,133,'Display','#293bcb','left',492)
  text('Video sizes used in practice.',54,273,30,'Book')
  local(295,525,.03,()=>{
    cast();rect(-226,-182,452,386,cream,2);clean()
    for(let i=0;i<16;i++){
      dot(-211+i*28,-182,6,'#dee6ff')
      dot(-211+i*28,205,6,'#dee6ff')
    }
    mono('DELIVERY RECEIPT',-191,-128,22)
    line(-194,-103,193,-103)
    ;['Split into chunks','Log each location','Reassemble','Check the hash'].forEach((v,i)=>{
      const y=-62+i*47
      mono('0'+(i+1),-191,y,16,blue);text(v,-135,y,22)
      shape('M157 '+(y-9)+' l9 8 19 -24',null,'#177759',5)
    })
    for(let i=-186;i<190;i+=5)rect(i,119,1+random()*3,46,ink)
  })
  stamp(458,709,76,'SHA','256','#253cb1','#d4ff6d')
  mono('VERIFIED BYTE FOR BYTE',57,787,17)
}
function recorder(){
  head('REPOLOGS    /    04')
  text('DiscRec',39,191,147,'Display',ink)
  mono('CALL RECORDER   /   WINDOWS',45,237,19)
  local(289,456,-.1,()=>{
    cast(22);rect(-206,-120,412,257,'#311e22',19);clean()
    rect(-206,-135,412,253,cream,19,ink,4)
    rect(-183,-110,366,156,ink,9)
    dot(-155,-84,9,red);mono('REC',-136,-78,16,red)
    for(let i=0;i<65;i++){
      const h=7+(49+random()*42)*abs(sin(i*.28)*sin(i*.11))
      rect(-160+i*5,-19-h/2,3,h,'#fff1b6',2)
    }
    for(let i=0;i<5;i++)rect(-168+i*16,65,7,30,ink,2)
    dot(139,81,22,'#e74938',ink,3);dot(80,81,22,'#fbb73e',ink,3)
  })
  text('<1 MB',41,766,124,'Display',ink)
  mono('WINDOWS',364,702,18);mono('RELEASE',364,730,18)
}
function tape(){
  const mint='#bbffc7',blush='#ff715e'
  text('One call.',46,118,64,'Book',cream)
  text('One file.',46,193,64,'Book',cream)
  local(304,416,.07,()=>{
    cast(20);rect(-239,-150,478,312,'#0f0e15',20);clean()
    rect(-238,-157,476,306,'#474351',18,cream,2)
    rect(-210,-125,420,213,'#ffe7ba',11)
    rect(-210,-49,420,130,blush,6)
    text('Discord',-187,-71,34,'Marker',ink)
    mono('SIDE    A',180,-78,17,ink,'right')
    rect(-162,-31,324,99,ink,49)
    for(const x of [-111,111]){
      dot(x,18,39,cream);dot(x,18,25,ink)
      for(let i=0;i<6;i++)local(x,18,i*PI/3,()=>rect(-5,17,10,12,cream))
    }
    rect(-49,-6,98,48,'#747388',5)
    for(let i=-3;i<=3;i++)rect(i*12-1,8,2,21,cream)
    shape('M-159 148L-139 101H139L159 148Z','#2a2832')
    for(const x of [-217,217])for(const y of [-132,127])dot(x,y,6,ink,cream,1)
  })
  ;['Discord audio','Music from other apps','Desktop notifications'].forEach((v,i)=>{
    const y=653+i*57
    line(55,y-37,540,y-37,'#fff5')
    text(v,55,y,24,'DM',cream)
    mono(i?'OUT':'IN',532,y,21,i?blush:mint,'right')
  })
}
function player(){
  const orange='#ffa441'
  head('WINDOWS     /     LIBVLC',cream)
  text('VLC',42,205,169,'Display',orange)
  text('REDESIGN',42,321,114,'Display',cream,'left',510)
  local(300,509,-.034,()=>{
    cast(18);rect(-250,-147,500,300,'#0b0b11',18,'#77757a',2);clean()
    rect(-232,-129,464,206,ramp(0,-129,0,75,'#363785','#ff7049','#ffd059'),5)
    g.save();g.clip();dot(71,-26,61,'#ffe997')
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(-244,90)
      for(let x=-244;x<252;x+=6)g.lineTo(x,4+j*22+sin(x*.016+j)*29+random()*6)
      g.lineTo(260,100);g.fillStyle=['#c65464','#702d58','#4d2247','#271e37'][j];g.fill()
    }
    g.restore()
    line(-219,92,216,92,'#666363',5);line(-219,92,-12,92,orange,5);dot(-12,92,7,orange)
    shape('M-209 109l19 10 -19 10Z',cream);mono('00:42',-167,125,14,cream)
    for(let i=0;i<8;i++)rect(134+i*10,130-i*3,6,i*3,orange)
    rect(-80,5,136,71,'#281e3e',8,cream,2);dot(0,34,16,orange)
    mono('00:42',-13,67,13,cream,'center')
  })
  text('A second, silent player draws',43,731,30,'Book',cream)
  text('the previews as you seek.',43,770,30,'Book',cream)
}
function volume(){
  mono('AUDIO     /     DEFAULT MAXIMUM',52,66,17)
  text('125%',45,251,180,'Display',ink,'left',500)
  local(295,478,-.095,()=>{
    ellipse(0,153,170,31,'#93401470')
    shape('M-192 110L28 71L192 115L-4 177Z',ink)
    shape('M-192 99L28 60L192 104L-4 166Z','#f45d18',ink,4)
    const cone='M-115 100L-22 -159Q0 -178 22 -159L115 100Q0 164 -115 100Z'
    shape(cone,'#ff6327',ink,4)
    g.save();g.clip(new Path2D(cone))
    for(const y of [-104,-9])shape('M-136 '+y+' q136 63 272 0 v42 q-136 63 -272 0Z',cream)
    shape('M-20 -170 L0 -170L-45 156L-115 151Z','#ffffff29');g.restore()
    ellipse(0,-157,22,8,ink)
    for(let i=0;i<15;i++)local(0,36,(i-7)*.167,()=>rect(-5,-230,10,24,i<11?'#144f3b':cream,3))
  })
  text('The volume control takes',53,721,31,'Book')
  text('the shape of a cone.',53,764,31,'Book')
  mono('INDEPENDENT REDESIGN   /   INSPIRED BY JUXTOPPOSED',52,809,13)
}
function playingCard(x,y,angle,rank,suit,color){
  local(x,y,angle,()=>{
    cast(22);rect(-123,-173,246,346,cream,17);clean()
    rect(-112,-162,224,324,'',13,color,2)
    for(let j=0;j<2;j++)local(0,0,j*PI,()=>{
      text(rank,-88,-116,37,'Display',color,'center')
      text(suit,-88,-85,31,'serif',color,'center')
    })
    for(let i=0;i<30;i++)local(0,0,i*PI/15,()=>line(0,75,0,89-i%2*9,color,2))
    text(suit,0,37,129,'serif',color,'center')
  })
}
function cardFan(){
  const pink='#ffaaca'
  for(let y=0;y<840;y+=34)for(let x=0;x<600;x+=34)dot(x+y%68/2,y,2,'#ffd68c36')
  head('MULTIPLAYER   /   MODPACK',cream)
  text('SHADES OF',41,159,99,'Display',pink)
  text('BALATRO',38,295,139,'Display',cream,'left',514)
  playingCard(187,511,-.36,'Q','♣',ink)
  playingCard(294,481,-.08,'K','♥','#cb3448')
  playingCard(411,506,.24,'A','♠','#522da5')
  text('Same mods. Same versions.',43,768,34,'Book',cream)
  mono('WINDOWS    +    ANDROID',47,807,16,pink)
}
function presets(){
  const peach='#ffe09f',mint='#85f1b4'
  mono('PACK   /   V1.3.0',53,65,18,cream)
  text('06',48,245,187,'Display',peach)
  text('presets',259,215,58,'Book',cream)
  ;['Showman','Stacking','Pokermon','Everything','Crafting','Vanilla MP'].forEach((name,i)=>{
    local(175+i%2*252,354+Math.floor(i/2)*132,(i%2?.02:-.02),()=>{
      const c=[mint,'#ffa1b8',peach][i%3]
      rect(-111,-53,222,106,c,8)
      for(const x of [-110,110])dot(x,0,11,'#391745')
      mono('0'+(i+1)+'     '+['♣','♥','♦','♠'][i%4],-80,-17,18)
      text(name,-80,29,30,'Display',ink,'left',167)
    })
  })
  line(52,709,543,709,'#fff9')
  text('12 mods',51,785,57,'Display',mint)
  text('in the manifest',262,781,31,'Book',cream)
}
