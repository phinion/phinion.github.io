// Interior walls and floors, drawn at build time in the same hand as the map.
// Every colour is a --room token set per room in interiors.css, apart from the
// view outside, which is always the island at a different time of day.
const v = n => `var(--${n})`;
const INK = v('ink-line');
const f = n => Math.round(n*10)/10;
const P = (d,fill='none',stroke='none',w=2.5,extra='') => `<path d="${d}" fill="${fill}"${stroke==='none'?'':` stroke="${stroke}" stroke-width="${w}"`} ${extra}/>`;
const R = (x,y,w,h,fill,sw=3,r=0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}"${sw?` stroke="${INK}" stroke-width="${sw}"`:''}/>`;
const C = (x,y,r,fill,sw=0,extra='') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${sw?` stroke="${INK}" stroke-width="${sw}"`:''} ${extra}/>`;
const range = n => Array.from({length:n},(_,i)=>i);
let seed = 1;
const rnd = () => (seed = (seed*16807)%2147483647)/2147483647;
const between = (a,b) => a+rnd()*(b-a);
const at = (x,y,s,body,r=0) => `<g transform="translate(${x} ${y})${r?` rotate(${r})`:''} scale(${s})">${body}</g>`;

// Timber with a lit top edge and grain.
function beam(x1,y1,x2,y2,w,c='timber') {
  const l=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;let s=R(0,-w/2,l,w,v(c),3.5)+P(`M2 ${f(-w/2+w*.18)}H${f(l-2)}`,'none',v(c==='timber'?'timber-light':'room-light'),w*.16)+P(`M2 ${f(w*.36)}H${f(l-2)}`,'none',v(c==='timber'?'timber-shade':'room-deep'),w*.2);
  for(let q=20;q<l-40;q+=between(60,140)) s+=P(`M${f(q)} ${f(between(-w*.15,w*.15))}q${f(between(10,20))} ${f(between(-3,3))} ${f(between(24,44))} 0`,'none',v(c==='timber'?'timber-shade':'room-deep'),1.6);
  return `<g transform="translate(${x1} ${y1}) rotate(${f(a)})">${s}</g>`;
}
const boardsWall = (c1,c2,step=46) => {let s='';for(let x=-20;x<1220;x+=step){if(rnd()>.6)s+=R(x,0,step,500,v(c1),0);s+=P(`M${x} 0V500`,'none',v(c2),2.4);if(rnd()>.4){const y=between(20,300);s+=P(`M${f(x+between(10,30))} ${f(y)}q4 ${f(between(10,20))} 0 ${f(between(28,50))}`,'none',v(c2),1.5);}}return s;};
const cloud = (x,y,s,c='#fff8e6') => at(x,y,s,P('M-120 0C-96-6-88-12-82-20C-92-44-60-52-48-42C-42-72 0-74 12-50C28-66 54-54 52-36C74-40 86-20 80-10C96-8 108-4 120 0C70 6-60 6-120 0Z',c));
// The island seen through a window.
const views = {
  day:['#68b3cb','#c5e3da','#fff8e6','#2f7fa3'], night:['#27234f','#8b5b8f','#b79bc0','#2b3c74'],
  gold:['#6f9f8a','#f3d08a','#fff0cb','#35776f'],
};
function view(id,shape,x,y,w,h,time) {
  const [top,low,puff,sea]=views[time],line=y+h*.58;let s=`<defs><clipPath id="${id}">${shape}</clipPath><linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}-sky)"/>`;
  if(time==='night'){s+=C(x+w*.41,y+h*.42,24,'#fbe7ad')+C(x+w*.41+10,y+h*.42-7,21,'#5a4378');for(let i=0;i<26;i++)s+=C(x+between(0,w),y+between(0,h*.5),between(1,2.4),'#fbe7ad',0,i%4?'':'class="spark"');}
  s+=cloud(x+w*.25,y+h*.3,w/760,puff)+cloud(x+w*.68,y+h*.44,w/900,puff)+R(x,line,w,h,sea,0)+P(`M${x} ${line}h${w}`,'none',puff,2);
  const dim=time==='night';
  const rock=dim?'#453d6b':'#6d757a',lit=dim?'#5e5388':'#a99d8a',grass=dim?'#4d6673':'#a9b04c',leaf=dim?['#6b3f63','#8f5470']:['#d4693f','#f0976a'];
  for(const [k,q,b] of [[.16,1,.0],[.82,1.25,.04]]){const cx=x+w*k,u=w/520*q,t=line-34*u+h*b;
    s+=P(`M${f(cx-86*u)} ${f(t)}L${f(cx-78*u)} ${f(t+86*u)}L${f(cx+80*u)} ${f(t+90*u)}L${f(cx+90*u)} ${f(t)}Z`,rock,INK,2)+P(`M${f(cx-80*u)} ${f(t)}l8 ${f(60*u)}l${f(26*u)} 0l${f(-4*u)} ${f(-60*u)}ZM${f(cx)} ${f(t)}l4 ${f(48*u)}l${f(18*u)} 8l${f(4*u)} ${f(-56*u)}Z`,lit)+P(`M${f(cx-94*u)} ${f(t)}Q${f(cx-60*u)} ${f(t-22*u)} ${f(cx)} ${f(t-20*u)}T${f(cx+96*u)} ${f(t)}q${f(-12*u)} ${f(18*u)} ${f(-26*u)} ${f(6*u)}q${f(-14*u)} ${f(16*u)} ${f(-30*u)} ${f(3*u)}q${f(-20*u)} ${f(18*u)} ${f(-46*u)} ${f(3*u)}q${f(-20*u)} ${f(14*u)} ${f(-40*u)} 0q${f(-20*u)} ${f(14*u)} ${f(-48*u)} ${f(-12*u)}Z`,grass,INK,2);
    s+=at(f(cx-20*u),f(t-14*u),f(u*.62),P('M0 0C-4-14 6-24 0-44M0-26L-18-46M0-28L20-46','none',INK,9)+P('M-48-52C-54-78-28-86-18-80C-10-104 26-100 28-80C52-84 60-58 44-46C28-34-32-32-48-52Z',leaf[0],INK,3)+P('M-40-58C-42-76-24-80-14-74C-4-94 18-92 20-80C4-80-4-70-8-62C-20-66-32-62-40-58Z',leaf[1]));
  }
  for(let i=0;i<9;i++){const l=between(20,60);s+=P(`M${f(x+between(0,w))} ${f(line+between(16,h*.4))}q${f(l/2)}-4 ${f(l)} 0q${f(-l/2)} 5 ${f(-l)} 0Z`,puff,'none',0,'opacity=".5"');}
  return s+'</g>';
}
const LEAF = 'M0 0C-13-6-16-22 0-36C16-22 13-6 0 0Z';
const leaf = (x,y,r,s,i=0) => at(f(x),f(y),f(s),P(LEAF,v(i%3?'foliage':'foliage-light'),INK,2.6)+P('M0-2V-28','none',v(i%3?'foliage-light':'foliage'),2),f(r));
function vine(x,y,len) { let s=P(`M${x} ${y}q10 ${len*.3} 0 ${len*.55}t2 ${len*.45}`,'none',v('foliage-shade'),4);for(let q=6;q<len;q+=13)s+=leaf(x+Math.sin(q/16)*5,y+q,(q/13%2<1?118:-118)+between(-16,16),between(.62,.9),Math.floor(q));return s; }
export function plant() {
  let s=`<ellipse cx="75" cy="246" rx="62" ry="10" fill="${INK}" opacity=".35"/>`;
  const stems=[[-58,96],[52,102],[-32,136],[30,142],[-8,166],[-74,60],[72,64],[10,112]];
  for(const [r,l] of stems){const a=r*Math.PI/180,x=75+Math.sin(a)*l,y=180-Math.cos(a)*l;s+=P(`M75 184Q${f(75+Math.sin(a)*l*.3)} ${f(180-l*.6)} ${f(x)} ${f(y)}`,'none',v('foliage-shade'),4);}
  stems.forEach(([r,l],i)=>{const a=r*Math.PI/180,x=75+Math.sin(a)*l,y=180-Math.cos(a)*l;
    s+=at(f(x),f(y+14),1,P('M0 20C-32 4-34-30 0-60C34-30 32 4 0 20Z',v('foliage'),INK,3)+P('M0 18C-28 2-30-28 0-56C-6-30-6-6 0 18Z',v('foliage-light'))+P('M0 18V-48M0 0l-16-12M0-14l-14-12M0-2l16-12M0-16l13-12','none',v('foliage-shade'),1.8),f(r*.9));});
  return s+P('M30 178H120L108 246H42Z',v('pot'),INK,3.5)+P('M88 180H118L107 244H78Z',v('pot-shade'))+P('M38 184L48 240','none',v('pot-light'),5)+R(24,168,102,18,v('pot'),3.5,5)+P('M30 173H92','none',v('pot-light'),4);
}
const books = (x,y,w,h=44) => {let s='';const t=['room','room-light','ochre','paper','room-shade','sand-shade','terracotta-shade'];for(let q=x;q<x+w-9;){const b=between(8,15),k=h*between(.68,1);s+=R(q,y-k,b,k,v(t[Math.floor(rnd()*7)]),2)+P(`M${f(q+3)} ${f(y-k+8)}h${f(b-6)}M${f(q+3)} ${f(y-8)}h${f(b-6)}`,'none',v('ochre-light'),1.6);q+=b;}return s;};
const shelf = (x,y,w) => R(x-6,y,w+12,11,v('timber'),3)+P(`M${x-3} ${y+3}h${w+6}`,'none',v('timber-light'),2.5)+P(`M${x+10} ${y+11}v14h8l8-14M${x+w-10} ${y+11}v14h-8l-8-14`,v('timber-shade'),INK,2.5);
const frame = (x,y,w,h,art,r=0) => at(x,y,1,R(-w/2,-h/2,w,h,v('timber'),3)+R(-w/2+7,-h/2+7,w-14,h-14,v('paper-light'),2)+art,r);
const lantern = (x,y) => P(`M${x} 0V${y}`,'none',INK,5)+light(x,y+40,130,120,.6)+P(`M${x-34} ${y+22}Q${x-30} ${y-8} ${x-8} ${y-12}h16Q${x+30} ${y-8} ${x+34} ${y+22}Z`,v('room-shade'),INK,3.5)+P(`M${x-26} ${y+16}Q${x-22} ${y-2} ${x-8} ${y-6}`,'none',v('room-light'),4)+P(`M${x-17} ${y+23}a17 15 0 0 0 34 0Z`,v('glow'),INK,3);
let glows = 0;
// Soft light from a lamp or window.
function light(cx,cy,rx,ry,strength=.42) { const id=`glow-${glows++}`;
  return `<defs><radialGradient id="${id}"><stop style="stop-color:var(--glow)" stop-opacity="${strength}"/><stop offset="1" style="stop-color:var(--glow)" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; }

const murals = {
  // An indigo loft at night, lit by lamps and monitors.
  studio() {
    const gable='M262 500V206L600 30L938 206V500Z';
    return boardsWall('room','room-shade')+light(600,300,560,330)+view('studio-view',`<path d="${gable}"/>`,250,20,700,480,'night')
      +beam(430,120,430,500,15)+beam(770,120,770,500,15)+beam(262,262,938,262,18)+beam(600,38,600,262,15)
      +beam(262,500,262,196,30)+beam(938,196,938,500,30)+beam(238,220,612,24,32)+beam(588,24,962,220,32)
      +beam(-20,150,250,-10,24)+beam(950,-10,1220,150,24)+beam(-20,18,1220,18,26)
      // Pinboard and shelf
      +R(66,192,150,104,v('timber-light'),4)+R(74,200,134,88,v('sand-shade'),2)+[[84,210,'ochre-light'],[124,206,'room-light'],[164,214,'terracotta-light'],[92,248,'paper-light'],[136,250,'ochre-light'],[172,254,'paper-light']].map(([x,y,c],i)=>R(x,y,28,28,v(c),1.6)+P(`M${x+5} ${y+10}h18m-18 7h12`,'none',INK,1.5)+C(x+14,y+3,2.6,v(i%2?'terracotta':'room'))).join('')
      +shelf(985,226,130)+books(990,226,72)+P('M1074 226v-9q-8-22 8-23h20q16 1 8 23v9l-9-9h-18Z',v('room-light'),INK,2.5)+C(1085,206,3,INK)+C(1099,206,3,INK)
      +vine(66,24,120)+vine(1142,24,100)+vine(92,24,70)+lantern(190,52)+lantern(1010,52);
  },
  // A sunny front room with the petal window from the sketch.
  house() {
    let s='';for(let i=0;i<26;i++)s+=P(`M${f(between(0,1200))} ${f(between(20,460))}q14-5 ${f(between(20,46))} 0`,'none',v('wall-shade'),2.5);
    s+=light(600,300,560,330)+R(-10,428,1220,80,v('room'),3.5)+P('M-10 440H1210','none',v('room-light'),5);for(let x=30;x<1200;x+=74)s+=R(x,452,54,44,v('room-shade'),2.5,3);
    s+=[-96,-72,-48,-24,0,24,48,72,96].map((r,i)=>at(600,322,1,P('M0-190C-44-222-42-268 0-306C42-268 44-222 0-190Z',v(i%2?'room':'ochre'),INK,4)+P('M2-196C34-226 32-266 2-298Q18-246 2-196Z',v(i%2?'room-shade':'ochre-shade'))+P('M-8-206C-30-230-26-262-8-284','none',v(i%2?'room-light':'ochre-light'),5),r)).join('');
    s+=view('house-view','<circle cx="600" cy="322" r="186"/>',410,130,380,384,'day')+P('M600 136V508M414 322H786M508 162V482M692 162V482','none',INK,12)+P('M600 136V508M414 322H786M508 162V482M692 162V482','none',v('timber-light'),6)
      +'<circle cx="600" cy="322" r="190" fill="none" stroke="var(--ink-line)" stroke-width="30"/><circle cx="600" cy="322" r="190" fill="none" stroke="var(--timber)" stroke-width="23"/><circle cx="600" cy="322" r="194" fill="none" stroke="var(--timber-light)" stroke-width="6"/>';
    s+=shelf(96,196,140)+books(100,196,80)+at(206,196,.34,`<g transform="translate(-75 -246)">${plant()}</g>`)+shelf(84,304,150)+books(136,304,94,40)+C(106,288,14,v('ochre'),3)+P('M98 282q8-8 16 0','none',v('ochre-light'),3);
    s+=frame(994,176,76,92,P('M-29 18L-8-12L8 6L20-8L29 6V38H-29Z',v('foliage-light'))+C(14,-24,8,v('ochre')),-3)+frame(1086,152,72,58,P('M-28 10q14-14 28 0t28 0V21H-28Z','#2f7fa3')+P('M-4 6V-16L12 4Z',v('room'),INK,2),3)+frame(1084,232,62,72,P('M0 20C-26 4-16-20 0-8C16-20 26 4 0 20Z',v('room'),INK,2),-2);
    return s+beam(-20,16,1220,16,28)+[150,390,810,1050].map(x=>R(x,0,26,52,v('timber'),3)+P(`M${x+5} 2V46`,'none',v('timber-light'),3)).join('')+vine(44,28,170)+vine(70,28,100)+vine(1150,28,150)+vine(1122,28,80)+vine(402,28,60)+vine(806,28,64);
  },
  // Nested arches of books in green, mahogany and brass.
  library() {
    let s=boardsWall('room','room-deep',58)+light(600,420,600,420);
    const tone=['mahogany','mahogany-shade'];
    [[700,0],[575,1],[450,0],[325,1]].forEach(([r,k])=>{s+=C(600,520,r,v(tone[k]),4)+`<circle cx="600" cy="520" r="${r-5}" fill="none" stroke="${v('mahogany-light')}" stroke-width="4"/>`;});
    const t=['library','library-light','ochre','paper','burgundy','sand-shade','library-shade','ochre-shade'];
    [[216,38,84],[337,58,90],[462,78,92],[587,98,90]].forEach(([r,n,m])=>range(n).forEach(i=>{if((i*7+n)%23===4)return;const k=m*between(.66,1),w=r*Math.PI/n*between(.82,.98);
      s+=`<g transform="translate(600 520) rotate(${f(-90+(i+.5)*180/n)})">${R(-w/2,-r-k,w,k,v(t[Math.floor(rnd()*8)]),2.2,2)}${P(`M${f(-w/2+2)} ${f(-r-k+12)}h${f(w-4)}m${f(-w+4)} 5h${f(w-4)}M${f(-w/2+2)} ${f(-r-12)}h${f(w-4)}`,'none',v('ochre-light'),1.7)}${P(`M${f(-w/2+3)} ${f(-r-k+4)}V${f(-r-4)}`,'none','#fff',1.6,'opacity=".28"')}</g>`;}));
    s+=C(600,520,208,v('mahogany'),4)+view('library-view','<circle cx="600" cy="520" r="190"/>',410,330,380,300,'gold')+P('M600 330V500M466 385L600 520M734 385L600 520','none',INK,12)+P('M600 330V500M466 385L600 520M734 385L600 520','none',v('mahogany-light'),6)+`<circle cx="600" cy="520" r="190" fill="none" stroke="${INK}" stroke-width="16"/><circle cx="600" cy="520" r="190" fill="none" stroke="${v('ochre')}" stroke-width="9"/>`;
    // Rolling ladder
    s+=at(1000,70,1,P('M0 0L-46 440M44 0L-2 440','none',INK,15)+P('M0 0L-46 440M44 0L-2 440','none',v('ochre'),8)+range(9).map(i=>{const q=30+i*46,x=-q*.1045;return P(`M${f(x)} ${q}h44`,'none',INK,11)+P(`M${f(x)} ${q}h44`,'none',v('ochre-light'),5);}).join(''));
    return s+lantern(236,60)+lantern(930,46)+vine(60,0,130)+vine(88,0,80)+vine(1146,0,120);
  },
  // White tiles, copper pipes and the bean tank.
  laboratory() {
    let s='';for(let y=0;y<500;y+=50)for(let x=-(y/50%2)*50;x<1200;x+=100){if(rnd()>.72)s+=R(x,y,100,50,v(rnd()>.5?'room-light':'paper-light'),0).replace('/>',' opacity=".55"/>');}
    s+=P(range(10).map(i=>`M0 ${i*50}H1200`).join('')+range(10).map(y=>range(13).map(x=>`M${x*100-(y%2)*50} ${y*50}v50`).join('')).join(''),'none',v('wall-shade'),2.5)+R(-10,420,1220,90,v('room-shade'),3.5)+P('M-10 430H1210','none',v('room-light'),5)+range(13).map(i=>C(30+i*96,462,5,v('room-light'),2)).join('');
    const pipe=(d,w=22)=>P(d,'none',INK,w+7)+P(d,'none',v('copper'),w)+P(d,'none',v('copper-light'),w*.25,'transform="translate(-3 -5)"');
    s+=pipe('M-20 66H260Q300 66 300 110V240M1220 66H940Q900 66 900 110V240M-20 116H190Q214 116 214 150V420M1220 116H1012Q986 116 986 150V420',17)+[[70,66],[150,66],[1050,66],[1130,66],[214,250],[986,250],[300,150],[900,150]].map(([x,y])=>R(x-15,y-15,30,30,v('copper-shade'),3,4)).join('');
    s+=light(600,300,480,260);
    const bean='M176 330C158 190 330 158 596 214C858 152 1046 182 1024 332C1010 468 800 462 600 452C392 466 190 456 176 330Z';
    s+=P(bean,v('paper-light'),INK,4.5)+P('M188 356C206 452 400 458 600 444C800 456 990 456 1016 352C1010 468 800 474 600 464C392 478 196 466 188 356Z',v('paper-shade'));
    const pool='M212 330C200 216 360 200 596 252C836 194 998 220 988 332C978 432 790 428 600 418C404 430 220 424 212 330Z';
    s+=`<defs><clipPath id="tank"><path d="${pool}"/></clipPath></defs>`+P(pool,v('room-deep'),INK,4.5)+`<g clip-path="url(#tank)">`+P('M190 300q50-18 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V480H190Z',v('room-shade'))+P('M190 340q50-18 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0V480H190Z',v('room'))
      +range(9).map(i=>P(`M${240+i*90} 440q-16-${30+i%3*16} 2-${50+i%3*18}q14 ${20+i%2*12} 8 ${66+i%3*16}Z`,v(i%2?'lime':'foliage-light'),INK,2.5)).join('')
      +range(18).map(i=>`<circle class="bubble" cx="${240+i*157%720}" cy="${270+i*47%130}" r="${5+i%4*4}" fill="${v(['lime','room-light','glow','room-light'][i%4])}" stroke="${INK}" stroke-width="2.5" style="animation-delay:-${f(i*.55)}s"/>`).join('')
      +P('M236 300C250 236 360 226 470 240','none','#fff',14,'opacity=".35"')+P('M900 236q56 10 64 56','none','#fff',10,'opacity=".3"')+'</g>'+P(pool,'none',INK,4.5);
    // Gauges and specimen shelves
    s+=[[400,120],[800,120]].map(([x,y],i)=>C(x,y,34,v('copper'),3.5)+C(x,y,25,v('paper-light'),2.5)+P(`M${x-16} ${y+9}A18 18 0 0 1 ${x+16} ${y+9}`,'none',v(i?'terracotta':'lime'),5)+P(`M${x} ${y+4}l${i?-9:10}-15`,'none',INK,3.5)).join('');
    const flask=(x,y,c)=>P(`M${x-6} ${y-44}h12v14l14 24q3 6-4 6h-32q-7 0-4-6l14-24Z`,v('paper-light'),INK,2.6)+P(`M${x-11} ${y-18}h22l7 12q2 4-3 4h-30q-5 0-3-4Z`,v(c))+P(`M${x-9} ${y-46}h18`,'none',INK,5);
    return s+shelf(44,226,130)+flask(70,226,'lime')+flask(110,226,'terracotta')+flask(150,226,'room')+shelf(1030,226,120)+flask(1056,226,'ochre')+flask(1096,226,'room')+flask(1134,226,'lime');
  },
  // Sandstone puzzle blocks above burgundy panelling.
  university() {
    let s='';for(let i=0;i<28;i++){const x=i%7*190-60,y=Math.floor(i/7)*130-40;s+=`<g transform="translate(${x} ${y})">${P('M0 0H64C50-26 122-26 108 0H190V48C162 36 162 102 190 90V130H108C122 104 50 104 64 130H0V90C-28 102-28 36 0 48Z',(i*5+Math.floor(i/7))%3===0?v('sand'):(i%4===1?v('paper-light'):'none'),v('wall-shade'),3.5)}${rnd()>.5?P(`M${f(between(20,90))} ${f(between(50,90))}q12-5 26 0`,'none',v('wall-shade'),2.4):''}</g>`;}
    s+=light(600,220,560,300)+R(-10,330,1220,180,v('room'),4)+P('M-10 342H1210','none',v('ochre'),6)+P('M-10 352H1210','none',INK,2.5);
    for(let x=8;x<1200;x+=120)s+=R(x,366,102,150,v('room-shade'),3)+P(`M${x+6} 510V372H${x+96}`,'none',v('room-light'),3)+R(x+14,382,74,140,v('room'),2.5);
    const col=x=>R(x-24,40,48,460,v('paper-light'),3.5)+R(x+8,42,14,456,v('paper-shade'),0)+P(`M${x-12} 70V480M${x} 70V480`,'none',v('paper-shade'),3)+R(x-36,28,72,24,v('sand'),3.5)+R(x-32,52,64,10,v('sand-shade'),3);
    const banner=(x,g)=>P(`M${x-30} 60H${x+30}V206L${x} 184L${x-30} 206Z`,v('room'),INK,3.5)+P(`M${x-22} 62V190M${x+22} 62V190`,'none',v('ochre'),4)+P(`M${x+12} 62h16v138l-16-12Z`,v('room-shade'),'none',0,'opacity=".6"')+P(g,'none',v('ochre-light'),4.5,`transform="translate(${x} 120)"`)+P(`M${x-40} 58h80`,'none',INK,11)+P(`M${x-38} 58h76`,'none',v('ochre'),5);
    s+=[24,1176].map(col).join('')+banner(300,'M-8-16L-20-2L-8 12M8-16L20-2L8 12')+banner(900,'M-18-2L0-12L18-2L0 8ZM-10 4v10q10 8 20 0V4');
    s+=C(1086,150,52,v('timber'),4)+C(1086,150,42,v('paper-light'),3)+range(12).map(i=>{const a=i*Math.PI/6;return P(`M${f(1086+35*Math.sin(a))} ${f(150-35*Math.cos(a))}L${f(1086+(i%3?31:27)*Math.sin(a))} ${f(150-(i%3?31:27)*Math.cos(a))}`,'none',INK,i%3?2:3.5);}).join('')+P('M1086 122V150L1104 160','none',v('room-shade'),4.5)+C(1086,150,4,INK);
    s+=shelf(74,246,84)+books(78,246,78);
    return s+beam(-20,14,1220,14,30)+lantern(180,46)+lantern(1010,46);
  },
};
export const mural = room => { seed = room.length*977+13; return murals[room](); };

// Planks or tiles running towards the middle of the back wall.
export function floor(room) {
  seed = room.length*331+7;
  const tiles = room==='laboratory', n=tiles?14:25; let s='';
  const X=(t,y)=>600+(t-.5)*(1250+y*5.2), row=k=>300*Math.pow(k,1.7);
  for(let i=0;i<n;i++){ const a=i/n,b=(i+1)/n, cuts=tiles?range(6).map(k=>row(k/5)):[0,...[.25,.5,.75].map(k=>row(Math.min(.97,k+between(-.12,.12)))),300];
    for(let k=0;k<cuts.length-1;k++){const y=cuts[k],z=cuts[k+1],c=tiles?((i+k)%2?'floor':'floor-light'):['floor','floor','floor-light','floor-shade'][Math.floor(rnd()*4)];
      s+=P(`M${f(X(a,y))} ${f(y)}L${f(X(b,y))} ${f(y)}L${f(X(b,z))} ${f(z)}L${f(X(a,z))} ${f(z)}Z`,tiles||c==='floor'?v(c):`color-mix(in srgb,${v(c)} 32%,${v('floor')})`,v('floor-line'),2);
      if(!tiles&&z-y>30){const t=a+(b-a)*between(.3,.7);s+=P(`M${f(X(t,y+(z-y)*.2))} ${f(y+(z-y)*.2)}L${f(X(t,y+(z-y)*.7))} ${f(y+(z-y)*.7)}`,'none',v('floor-line'),1.4,'opacity=".6"');}}}
  return s+light(600,0,520,190,.45);
}
