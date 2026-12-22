// The island artwork, drawn at build time. None of this code reaches the browser.
// Style: docs/portfolio-reference-images/05. Dark irregular rock, ragged grass,
// clustered foliage, timber and stone buildings, fine ink lines, light from upper left.
import { layouts } from './places';

const v = name => `var(--${name})`;
const INK = v('ink-line');
const tones = {
  red:[v('terracotta'),v('terracotta-light'),v('terracotta-shade')],
  ochre:[v('ochre'),v('ochre-light'),v('ochre-shade')],
  green:[v('foliage'),v('foliage-light'),v('foliage-shade')],
};
// Roof tones: main, lit, shadow. Each building keeps its own colour family.
const roofs = Object.fromEntries(['studio','arcade','house','library','laboratory'].map(id=>[id,[v(id),v(id+'-light'),v(id+'-shade')]]));
const slate = [v('rock-shade'),v('rock'),v('rock-deep')];

const f = n => Math.round(n*10)/10;
const P = (d,fill='none',stroke='none',w=2.5,extra='') => `<path d="${d}" fill="${fill}"${stroke==='none'?'':` stroke="${stroke}" stroke-width="${w}"`} ${extra}/>`;
const line = p => 'M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L');
const poly = p => line(p)+'Z';
const at = (x,y,s,body,flip=1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s*flip*100)/100} ${s})">${body}</g>`;
function curve(p,closed=true) { // Catmull-Rom
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const n=p.length, get=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];
  for (let i=0;i<(closed?n:n-1);i++) { const a=get(i-1),b=get(i),c=get(i+1),e=get(i+2);
    d += `C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(e[0]-b[0])/6)} ${f(c[1]-(e[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`; }
  return d+(closed?'Z':'');
}

function kit(prefix,start=11) {
  let seed = start;
  const rnd = () => (seed = (seed*16807)%2147483647)/2147483647;
  const between = (a,b) => a+rnd()*(b-a);

  // An irregular closed blob, used for patches of light and shade.
  const blob = (cx,cy,rx,ry,rough=.16,n=14) => curve(Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1+between(-rough,rough);return [cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)];}));
  // Leafy edge: small uneven arcs around an ellipse.
  function leafy(cx,cy,rx,ry,size=9) {
    const n=Math.max(7,Math.round((rx+ry)*2.6/size)), p=[];
    for (let i=0;i<n;i++) {const a=(i+between(-.3,.3))/n*Math.PI*2,k=between(.9,1.1);p.push([cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)]);}
    let d=`M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i=1;i<=n;i++) {const a=p[i-1],b=p[i%n],r=Math.hypot(a[0]-b[0],a[1]-b[1])*between(.52,.68);d+=`A${f(r)} ${f(r)} 0 0 1 ${f(b[0])} ${f(b[1])}`;}
    return d+'Z';
  }
  function cluster(cx,cy,rx,ry,[base,hi,lo]) {
    const d=leafy(cx,cy,rx,ry);
    return P(d,base,INK,3)+P(leafy(cx+rx*.16,cy+ry*.42,rx*.72,ry*.42,8),lo)+P(leafy(cx-rx*.2,cy-ry*.36,rx*.56,ry*.4,8),hi)
      +P(leafy(cx+rx*.38,cy-ry*.1,rx*.2,ry*.2,6),hi)+P(leafy(cx-rx*.55,cy+ry*.2,rx*.16,ry*.17,6),hi);
  }
  const groundShade = (rx,ry,x=8,y=0) => P(blob(x,y,rx,ry,.18),v('grass-deep'),'none',0,'opacity=".75"');
  function tree(tone='red') {
    const c=tones[tone], lean=between(-5,5), j=()=>between(-4,4);
    const limbs=[`M0 0C${f(-6+lean)} -16 ${f(6+lean)} -26 ${f(lean)} -44`,`M${f(lean)} -30Q-12-44-30-60`,`M${f(lean)} -34Q14-46 30-62`,`M${f(lean)} -42Q4-60 0-84`];
    return groundShade(46,11)+P(limbs.join('')+'M-1-4L-14 3M1-4L13 3','none',INK,15)
      +P(limbs[0],'none',v('timber-shade'),10)+P(limbs.slice(1).join(''),'none',v('timber-shade'),8)+P('M-1-4L-13 2M1-4L12 2','none',v('timber-shade'),7)+P(`M-3-4C-8-18 2-28-2-42`,'none',v('timber'),3)
      +cluster(2+j(),-70,27,17,[c[2],c[0],c[2]])+cluster(-36+j(),-68+j(),27,18,c)+cluster(38+j(),-72+j(),27,18,c)+cluster(-17+j(),-94+j(),29,20,c)+cluster(20+j(),-100+j(),27,18,c)+cluster(6+j(),-79,17,11,c);
  }
  const bush = () => groundShade(44,9)+cluster(-20,-13,22,15,tones.green)+cluster(20,-12,23,14,tones.green)+cluster(0,-22,24,17,tones.green)+cluster(4,-7,17,10,tones.green);
  const flowers = () => Array.from({length:5},()=>{const x=between(-18,18),y=between(-6,6);return P(`M${f(x)} ${f(y)}v-8`,'none',v('foliage'),2)+`<circle cx="${f(x)}" cy="${f(y-9)}" r="3" fill="${rnd()>.5?v('terracotta'):v('ochre-light')}"/>`;}).join('');
  const boulder = () => P('M-33 0C-36-14-24-24-16-32C-6-40 12-38 20-28C28-20 36-10 33 0Z',v('rock-shade'),INK,3)+P('M-26-10C-20-22-14-30-4-33C6-33 10-28 8-23C-4-22-10-14-14-6Z',v('rock-light'))+P('M8-23C18-24 30-10 31-2H12C16-10 12-16 8-23Z',v('rock-deep'))+P('M-14-6Q-10-14 8-23Q14-14 10-4M-20-3l5-6','none',INK,1.5);

  // A block of land: broken cliff faces under a ragged overhang of turf.
  function plateau(id,cx,cy,rx,ry,h,sea=true) {
    const wave=[[2,.045],[3,.04],[5,.026],[8,.018],[13,.012]].map(([k,a])=>[k,a,between(0,6.28)]);
    const pt=a=>{const k=1+wave.reduce((s,[n,m,o])=>s+m*Math.sin(n*a+o),0);return [cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)];};
    const back=Array.from({length:30},(_,i)=>pt(Math.PI+i/29*Math.PI));
    const cuts=[]; let a=Math.PI+.06,group=0,left=0;
    while (a>-.06) {
      if (left--<=0) {left=Math.floor(between(1,4));group=between(-.1,.1)*h;}
      const p=pt(a),face=Math.max(0,Math.sin(a)),drop=h*(.72+.28*face)+group+between(-4,4),out=(p[0]-cx)*.035;
      cuts.push([p,[p[0]+out*.4+between(-5,5),p[1]+drop*between(.28,.42)],[p[0]+out*.7+between(-6,6),p[1]+drop*between(.62,.76)],[p[0]+out+between(-3,3),p[1]+drop]]);
      a-=between(13,38)/rx*(.6+.4*face);
    }
    const first=cuts[0],last=cuts[cuts.length-1];
    const foot=cuts.map(c=>c[3]), body=poly([...first,...foot.slice(1,-1),...last.slice().reverse(),[cx,cy]]);
    let s='';
    if (sea) { const shore=curve(foot.map(p=>[p[0]+(p[0]-cx)*.03,p[1]+between(2,9)]),false);
      s+=P(shore,'none',v('sea-shade'),58,'opacity=".45"')+P(shore,'none',v('sea-light'),27,'opacity=".6"')+P(shore,'none',v('paper-light'),13)+P(curve(foot.map(p=>[p[0]+(p[0]-cx)*.08,p[1]+between(20,30)]),false),'none',v('paper-light'),2.5,'stroke-dasharray="46 30 14 38"'); }
    s+=P(body,v('rock-shade'),INK,5);
    const ramp=['rock-deep','rock-shade','rock','rock-light'].map(v);
    for (let i=1;i<cuts.length;i++) {
      const l=cuts[i-1],r=cuts[i],t=((l[0][0]+r[0][0])/2-cx)/rx, tone=Math.max(0,Math.min(2,Math.round(1.05-t*.95+between(-.75,.75))));
      s+=P(poly([...l,...r.slice().reverse()]),ramp[tone],ramp[tone],1);
      if (rnd()>.3) { const w=r[0][0]-l[0][0],k=between(.3,.6),y=between(.05,.3); // a lit plane catching the sun
        s+=P(poly([[l[0][0]+1,l[0][1]+h*y],[l[0][0]+w*k,l[0][1]+h*(y+.05)],[l[1][0]+w*k*.8,l[1][1]+h*.1],[l[2][0]+w*k*.35,l[2][1]-between(0,14)],[l[1][0]+1,l[1][1]]]),ramp[Math.min(3,tone+1)]); }
      if (rnd()>.55) { const x=(l[2][0]+r[2][0])/2,y=(l[2][1]+r[2][1])/2+between(-26,18); s+=P(`M${f(x-5)} ${f(y)}l5 4 1 9 4 5`,'none',INK,1.5); }
    }
    for (const c of cuts) { const from=rnd()>.35?0:1,to=rnd()>.3?3:2; s+=P(line(c.slice(from,to+1)),'none',INK,between(1.2,3)); }
    const edge=cuts.map(c=>c[0]);
    // Shadow the turf casts on the rock, then the wet foot of the cliff.
    s+=P(line([...edge,...edge.slice().reverse().map(p=>[p[0]+between(-4,4),p[1]+between(20,38)])])+'Z',INK,'none',0,'opacity=".34"');
    s+=P(line([...foot,...foot.slice().reverse().map(p=>[p[0],p[1]-between(8,24)])])+'Z',v('blue-deep'),'none',0,'opacity=".38"');
    const fringe=(lift,min,max)=>{const p=[];let b=Math.PI+.02,long=false;
      while(b>-.02){const q=pt(b);p.push([q[0],q[1]+lift+(long?min+(max-min)*rnd()**2.2:between(0,4))]);long=rnd()>.42;b-=between(5,24)/rx*(.6+.4*Math.max(0,Math.sin(b)));}return p;};
    const turf=curve([...back,...fringe(3,9,25).reverse()]), top=curve([...back,...fringe(-3,3,11).reverse()]);
    s+=P(turf,v('grass-deep'),INK,3.5)+`<defs><clipPath id="${prefix}-${id}"><path d="${top}"/></clipPath></defs>`+P(top,v('grass'));
    let paint='';
    for (let i=0;i<rx/22;i++) {const b=between(0,6.28),r=Math.sqrt(rnd())*.95; paint+=P(blob(cx+rx*r*Math.cos(b),cy+ry*r*Math.sin(b),between(20,62),between(5,13),.28,12),i%5<3?v('grass-light'):v('grass-shade'),'none',0,'opacity=".8"');}
    const rim=pt(Math.PI*.9); paint+=P(curve([...Array.from({length:18},(_,i)=>{const p=pt(Math.PI*(1-i/17));return [p[0],p[1]-between(3,9)];})],false),'none',v('grass-light'),6,'stroke-dasharray="44 16 20 24"');
    let blades=''; for(let i=0;i<rx/9;i++){const b=between(0,6.28),r=Math.sqrt(rnd())*.9;blades+=`M${f(cx+rx*r*Math.cos(b))} ${f(cy+ry*r*Math.sin(b))}l2-5 2 5 3-4`;}
    s+=`<g clip-path="url(#${prefix}-${id})">${paint}${P(blades,'none',v('grass-deep'),1.6)}</g>`;
    return {svg:s,on:art=>`<g clip-path="url(#${prefix}-${id})">${art}</g>`,pt};
  }
  // Dense planting along the far edge of a plateau.
  const hedge = (pt,from,to,step=.17) => {let s='';for(let a=from;a<to;a+=step*between(.8,1.2)){const p=pt(a),r=between(20,31);s+=cluster(p[0],p[1]-r*.4,r,r*.78,tones.green);}return s;};

  const road = (d,w=30) => P(d,'none',v('grass-deep'),w+7)+P(d,'none',v('sand-shade'),w+2)+P(d,'none',v('sand'),w-5,'transform="translate(-1 -2)"')+P(d,'none',v('sand-shade'),2.5,'stroke-dasharray="9 41 4 27" transform="translate(5 3)"');
  const river = (d,w=40) => P(d,'none',v('grass-deep'),w+12)+P(d,'none',v('rock-shade'),w+7)+P(d,'none',v('sea'),w)+P(d,'none',v('sea-light'),w*.4,'stroke-dasharray="60 24 30 40" opacity=".8"')+P(d,'none',v('paper-light'),2.5,'stroke-dasharray="26 40 12 30"');
  const fall = (w,h) => {
    const id=`${prefix}-fall-${w}-${h}`,d=`M${-w/2} 2Q${-w/4} -9 0 -7T${w/2} 1C${w/2+3} ${h*.4} ${w/2-1} ${h*.7} ${w/2+6} ${h}H${-w/2-6}C${-w/2+1} ${h*.7} ${-w/2-3} ${h*.35} ${-w/2} 2Z`;
    let s=`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`+P(d,v('sea-light'),INK,4)+`<g clip-path="url(#${id})">`;
    for (let x=-w/2;x<w/2+3;x+=between(4,8)) { const k=rnd(); s+=P(`M${f(x)} -20C${f(x+2)} ${f(h*.4)} ${f(x-2)} ${f(h*.7)} ${f(x*1.1)} ${h+20}`,'none',k>.72?v('blue'):v('paper-light'),between(2,k>.72?4:7),`class="streak" stroke-dasharray="${f(between(40,120))} ${f(between(12,36))}" style="animation-duration:${f(between(10,17)/10)}s"`); }
    s+=P(`M${-w/2} 2Q${-w/4} -9 0 -7T${w/2} 1`,'none',v('paper-light'),6)+'</g>';
    for (let i=0;i<7;i++) s+=`<g class="splash" style="animation-delay:-${f(i*.4)}s">${P(leafy(-w/2-8+i*(w+16)/6,h+between(-3,7),between(9,16),between(7,11),7),i%3===1?v('sea-light'):v('paper-light'))}</g>`;
    return s;
  };
  const stairs = (x,y,h,w=40,lean=0) => {const n=Math.round(h/13);let s=P(poly([[x-w/2-7,y-2],[x+w/2+7,y-2],[x+lean+w/2+12,y+h+4],[x+lean-w/2-12,y+h+4]]),v('rock'),INK,2.5);
    for(let i=0;i<n;i++){const k=i/n,q=x+lean*k,b=y+k*h,z=w+k*9+between(-3,3);s+=P(`M${f(q-z/2)} ${f(b)}h${f(z)}v13h${f(-z)}Z`,v('rock-shade'),INK,1.3)+P(`M${f(q-z/2+1)} ${f(b+1)}h${f(z-2)}v7.5h${f(-z+2)}Z`,i%4===1?v('rock-light'):v('sand'));}return s;};
  const bridge = (x,y,r=0,s=1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M-66 6Q0-22 66 6V22Q0-4-66 22Z',v('timber-shade'),INK,3)}${P('M-66-6Q0-34 66-6V9Q0-18-66 9Z',v('timber-light'),INK,2.5)}${P(Array.from({length:13},(_,i)=>{const q=-60+i*10,b=-6-14*(1-(q/66)**2);return `M${q} ${f(b)}v14`;}).join(''),'none',v('timber-shade'),1.8)}${P('M-62 14V-28M-21 2V-40M21 2V-40M62 14V-28','none',INK,9)}${P('M-62 12V-26M-21 0V-38M21 0V-38M62 12V-26','none',v('timber'),5)}${P('M-62-20Q0-50 62-20','none',INK,7)}${P('M-62-20Q0-50 62-20','none',v('timber-light'),3.5)}</g>`;
  const plaza = (x,y,s) => at(x,y,s,P('M-112 6A112 45 0 0 0 112 6V-2H-112Z',v('rock-shade'),INK,3)+`<ellipse cy="-2" rx="112" ry="45" fill="${v('paper-shade')}" stroke="${INK}" stroke-width="3"/><ellipse cy="-3" rx="104" ry="40" fill="${v('paper')}"/><ellipse cy="-3" rx="72" ry="28" fill="none" stroke="${v('rock')}" stroke-width="2.5"/><ellipse cy="-3" rx="42" ry="16" fill="none" stroke="${v('rock')}" stroke-width="2"/>`
    +P(Array.from({length:12},(_,i)=>{const a=(i+.5)/12*6.283;return `M${f(74*Math.cos(a))} ${f(-3+29*Math.sin(a))}L${f(103*Math.cos(a))} ${f(-3+39*Math.sin(a))}`;}).join(''),'none',v('rock'),1.6));
  const jetty = (x,y,s) => at(x,y,s,P('M20 10V56M92 22V84M168 34V104M36-10V30M112 2V50M188 14V78','none',INK,15)+P('M20 10V54M92 22V82M168 34V102M36-10V30M112 2V50M188 14V76','none',v('timber'),9)+P('M0 2L172 36V48L0 14Z',v('timber-shade'),INK,3)+P('M0 2L26-22L200 10L172 36Z',v('timber-light'),INK,3)
    +P(Array.from({length:11},(_,i)=>`M${f(14+i*14.6)} ${f(5+i*2.9)}l27-25`).join(''),'none',v('timber'),2)+P('M20 0V-20M92 14V-8M168 30V6M190 6V-16','none',INK,14)+P('M20 0V-18M92 14V-6M168 30V8M190 6V-14','none',v('timber'),8)+P('M18-14v10M90-2v10M166 12v10M188-10v10','none',v('timber-light'),2.5));
  const rocks = list => list.map(([x,y,s])=>at(x,y,s,P(blob(0,4,56,15,.1),v('sea-light'),'none',0,'opacity=".7"')+P(blob(0,3,46,11,.1),v('paper-light'))+boulder())).join('');
  const swells = (w,h,top) => {let s='';for(let i=0;i<w*h/11000;i++){const x=between(20,w-120),y=between(top,h-10),l=between(24,86)*(0.4+(y-top)/h);s+=P(`M${f(x)} ${f(y)}q${f(l*.3)} ${f(-l*.07)} ${f(l)} 0q${f(-l*.6)} ${f(l*.09)} ${f(-l)} 0Z`,['sea-light','sea-shade','sea-shade','paper-light'].map(v)[i%4],'none',0,'opacity=".6"');}return s;};
  // Blue silhouettes far out on the horizon.
  const distance = (w,y) => [[.13,190,30],[.36,110,18],[.67,130,22],[.85,220,34]].map(([x,r,h])=>{const p=[[w*x-r,y]];for(let i=1;i<10;i++)p.push([w*x-r+r*i/5,y-h*Math.sin(i/10*3.14)*between(.6,1.2)]);p.push([w*x+r,y]);return P(poly(p),v('blue'),'none',0,'opacity=".7"')+P(`M${f(w*x-r)} ${y+1}h${2*r}`,'none',v('sea-light'),3);}).join('');

  // ---- buildings: a front face, a receding right side and a real roof
  const pr = (x,y,z=0) => [x+z*.7,-y-z*.28];
  const face = (p,fill,w=2.5,extra='') => P(poly(p.map(q=>pr(...q))),fill,INK,w,extra);
  const seg = (p,c,w) => P(line(p.map(q=>pr(...q))),'none',c,w);
  const beam = (p,w=6,c=v('timber')) => seg(p,INK,w+4)+seg(p,c,w);
  const pane = (x,y,w,h,arch=false) => {const d=arch?`M${x-w/2} ${-y}V${-y-h+w/2}A${w/2} ${w/2} 0 0 1 ${x+w/2} ${-y-h+w/2}V${-y}Z`:`M${x-w/2} ${-y}V${-y-h}H${x+w/2}V${-y}Z`;
    return P(d,v('ochre-light'),INK,7)+P(d,'none',v('timber'),3.5)+P(`M${x-w/2+3} ${-y-h*.55}L${x+w*.1} ${-y-h+3}`,'none','#fff',3,'opacity=".55"')+P(`M${x} ${-y}V${-y-h}M${x-w/2} ${-y-h/2}H${x+w/2}`,'none',v('timber-shade'),2);};
  const sidePane = (x,z0,z1,y,h) => face([[x,y,z0],[x,y+h,z0],[x,y+h,z1],[x,y,z1]],v('ochre'),3)+seg([[x,y,(z0+z1)/2],[x,y+h,(z0+z1)/2]],v('timber-shade'),2)+seg([[x,y+h/2,z0],[x,y+h/2,z1]],v('timber-shade'),2);
  const door = (x,w,h,fill=v('timber')) => P(`M${x-w/2} 0V${-h}H${x+w/2}V0Z`,fill,INK,4)+P(`M${x-w/6} 0V${-h}M${x+w/6} 0V${-h}`,'none',INK,1.3)+`<circle cx="${x+w/3}" cy="${-h*.45}" r="2" fill="${v('ochre-light')}"/>`+P(`M${x-w/2-4} ${-h}h${w+8}`,'none',INK,7)+P(`M${x-w/2-3} ${-h}h${w+6}`,'none',v('timber-light'),3.5);
  function base(w,d,h=10) { // stone footing with a step
    let s=P(blob(d*.22,2,w/2+d*.3+8,14,.08),v('grass-deep'),'none',0,'opacity=".8"');
    s+=face([[w/2,0,0],[w/2,h,0],[w/2,h,d],[w/2,0,d]],v('rock-deep'))+face([[-w/2,0,0],[-w/2,h,0],[w/2,h,0],[w/2,0,0]],v('rock'));
    for(let x=-w/2+between(8,18);x<w/2;x+=between(14,26)) s+=P(`M${f(x)} -1v${f(-h+2)}`,'none',INK,1.4);
    return s;
  }
  // Ridge runs away from the viewer. y0 is where the walls start.
  function gable({w,wall,peak,d,x=0,y0=10,over=11,walls=v('paper'),side=v('paper-shade'),roof=roofs.studio,trim=v('timber-light'),planks=true}) {
    const l=x-w/2,r=x+w/2,k=(peak-wall)/(w/2),ey=wall-over*k,b=y0;let s='';
    s+=face([[r,b,0],[r,wall,0],[r,wall,d],[r,b,d]],side);
    if(planks) for(let z=9;z<d;z+=11) s+=seg([[r,b,z],[r,wall,z]],v('timber-shade'),1.2);
    s+=face([[r,wall-12,0],[r,wall,0],[r,wall,d],[r,wall-12,d]],INK,0,'opacity=".35"');
    s+=face([[l,b,0],[l,wall,0],[x,peak,0],[r,wall,0],[r,b,0]],walls);
    if(planks) for(let q=l+10;q<r;q+=11) s+=seg([[q,b,0],[q,peak-Math.abs(q-x)*k,0]],v('paper-shade'),1.4);
    s+=P(poly([[l,wall],[x,peak],[r,wall],[r,wall-15],[x,peak-18],[l,wall-15]].map(q=>pr(...q))),v('timber-shade'),'none',0,'opacity=".5"');
    s+=beam([[l+3,b,0],[l+3,wall-4,0]])+beam([[r-3,b,0],[r-3,wall-4,0]])+beam([[l+3,wall-6,0],[r-3,wall-6,0]],5);
    const er=[r+over,ey], el=[l-over,ey];
    s+=face([[x,peak+4,-over],[x,peak+4,d+over],[er[0],er[1],d+over],[er[0],er[1],-over]],roof[0],3);
    const rows=Math.round((peak-wall+w*.4)/13);
    for(let i=1;i<rows;i++){const t=i/rows,px=x+(er[0]-x)*t,py=peak+4+(er[1]-peak-4)*t;s+=seg([[px,py,-over],[px,py,d+over]],roof[2],2);
      for(let z=-over+between(3,14);z<d+over;z+=between(12,20)){const t2=(i-1)/rows;s+=seg([[px,py,z],[x+(er[0]-x)*t2,peak+4+(er[1]-peak-4)*t2,z]],roof[2],1.3);if(rnd()>.72)s+=P(poly([[px,py,z],[px,py,z+11],[x+(er[0]-x)*t2,peak+4+(er[1]-peak-4)*t2,z+11],[x+(er[0]-x)*t2,peak+4+(er[1]-peak-4)*t2,z]].map(q=>pr(...q))),roof[1],'none',0,'opacity=".7"');}}
    s+=seg([[x,peak+4,-over],[x,peak+4,d+over]],INK,8)+seg([[x,peak+4,-over],[x,peak+4,d+over]],roof[1],4);
    const barge=[[el[0],el[1],-over],[x,peak+4,-over],[er[0],er[1],-over]];
    s+=seg(barge,INK,14)+seg(barge,roof[2],10)+seg(barge.map(q=>[q[0],q[1]-2,q[2]]),trim,5);
    return s;
  }
  const chimney = (x,y,h) => P(`M${x-9} ${-y}V${-y-h}H${x+9}V${-y}Z`,v('rock'),INK,3)+P(`M${x+2} ${-y}V${-y-h}H${x+8}V${-y}Z`,v('rock-deep'))+P(`M${x-8} ${-y-h*.35}h9m-3-10h10`,'none',INK,1.3)+P(`M${x-12} ${-y-h}h24`,'none',INK,9)+P(`M${x-11} ${-y-h}h22`,'none',v('rock-light'),4.5);
  const flag = (x,y,h,c) => P(`M${x} ${-y}V${-y-h}`,'none',INK,6)+P(`M${x} ${-y}V${-y-h}`,'none',v('timber'),2.5)+`<g class="lift">${P(`M${x+2} ${-y-h+2}q14-5 30 2l-7 11 9 11q-18-5-32 0Z`,c,INK,2.5)}</g>`;
  const planter = (x,w) => cluster(x-w*.2,-12,w*.3,8,tones.green)+cluster(x+w*.2,-12,w*.3,8,tones.green)+P(`M${x-w/2} -9h${w}l-3 10h${-w+6}Z`,v('timber'),INK,2.5);

  const studio = () => base(176,84)+chimney(76,120,62)
    +gable({w:66,wall:52,peak:84,d:52,x:-62,roof:roofs.studio})+gable({w:132,wall:78,peak:158,d:80,x:14,roof:roofs.studio,trim:v('ochre')})
    +sidePane(80,14,34,34,30)+sidePane(80,48,68,34,30)
    // Two chevrons from the sketch: the bargeboards and this inner truss.
    +beam([[-26,84,0],[14,132,0],[54,84,0]],5,v('ochre'))
    +P('M-32-22V-72H60V-22Z',v('studio-deep'),INK,6)+P('M-32-22V-72H60V-22Z','none',v('timber'),3)+P('M-20-32h28m-28-9h18m-18-9h34m-34-9h22','none',v('studio-light'),3)+`<g class="lamp">${P('M34-59l-9 11 9 11M44-59l9 11-9 11','none',v('ochre-light'),4)}</g>`
    +pane(-74,20,20,26)+door(-47,19,38,v('studio-shade'))+P('M-62-12h30v5h-30ZM-66-6h38v6h-38Z',v('rock-light'),INK,2)+flag(-94,10,96,v('ochre'))+planter(14,60)+planter(98,26);
  const house = () => base(150,70)+chimney(68,104,48)+gable({w:124,wall:58,peak:120,d:68,roof:roofs.house,walls:v('butter'),side:v('butter-shade'),trim:v('paper-light')})+sidePane(62,20,44,26,26)
    // The petals from the sketch, carved as a fan over the door.
    +`<g class="petals">${[-64,-32,0,32,64].map((r,i)=>P('M0-6C-9-16-8-27 0-36C8-27 9-16 0-6Z',i%2?v('ochre'):v('terracotta'),INK,2.2,`transform="translate(0 -64) rotate(${r})"`)).join('')}<circle cy="-66" r="7" fill="${v('ochre-light')}" stroke="${INK}" stroke-width="2.5"/></g>`
    +door(0,26,42,v('foliage'))+P('M-24-10h48v5h-48ZM-29-5h58v6h-58Z',v('rock-light'),INK,2)+pane(-40,22,22,26)+pane(40,22,22,26)+planter(-42,32)+planter(42,32)
    +P('M-92 2V-22M-76 2V-24','none',INK,7)+P('M-92 0V-20M-76 0V-22','none',v('timber-light'),3)+P('M-98-14h30','none',INK,7)+P('M-97-14h28','none',v('timber-light'),3);
  const arcade = () => { const wall=v('arcade-shade');
    const cab=(x,c)=>P(`M${x-13} 2V-26L${x-9}-31V-52H${x+11}V-30L${x+15}-24V2Z`,c,INK,3)+P(`M${x-6}-48H${x+8}V-34H${x-6}Z`,v('sea-light'),INK,2)+P(`M${x-7}-26h16`,'none',v('ochre-light'),3);
    return base(214,74)+gable({w:204,wall:30,peak:162,d:70,over:9,walls:wall,side:v('arcade-deep'),roof:roofs.arcade,trim:v('neon'),planks:false})
      +beam([[-74,64,0],[74,64,0]],6)+beam([[-34,64,0],[-34,10,0]],5)+beam([[34,64,0],[34,10,0]],5)
      +P('M-36-74H36V-118L18-134H-18L-36-118Z',v('arcade-deep'),v('neon'),4)+`<g class="lamp">${P('M-21-90q-2-18 9-18h24q11 0 9 18q-7 6-13-4h-16q-6 10-13 4ZM-11-101h8m-4-4v8M8-102h.1m5 4h.1','none',v('arcade-light'),4)}</g>`
      +P('M-27-10V-50H27V-10Z',v('arcade-deep'),INK,3)+P('M-27-10V-50H-3V-10ZM3-10V-50H27V-10Z',v('ochre-light'),INK,2.5)+P('M-22-14L-8-46M8-14L22-46','none','#fff',4,'opacity=".45"')
      +P('M-68-60h136','none',v('ochre-light'),4,'stroke-dasharray=".1 11"')+pane(-58,22,24,24)+pane(58,22,24,24)
      +[[0,-168],[-109,-24],[109,-24]].map(([x,y])=>`<circle class="lamp" cx="${x}" cy="${y}" r="8" fill="${v('neon')}" stroke="${INK}" stroke-width="3"/>`).join('')
      +cab(-126,v('ochre'))+cab(140,v('neon-shade'))+P('M-36-9h72v5h-72ZM-42-4h84v6h-84Z',v('rock-light'),INK,2); };
  const library = () => { const R=84,d=74,arc=(r,z,y=26)=>Array.from({length:17},(_,i)=>{const a=Math.PI*i/16;return [-r*Math.cos(a),y+r*Math.sin(a),z];});
    let s=base(206,d+4,12)+face([[R,12,0],[R,28,0],[R,28,d],[R,12,d]],v('rock-shade'));
    const front=arc(R+5,-6),back=arc(R+5,d+6); // barrel roof
    s+=P(poly([...front,...back.slice().reverse()].map(q=>pr(...q))),roofs.library[0],INK,3);
    for(let i=8;i<17;i++){s+=seg([front[i],back[i]],roofs.library[2],1.8);if(i<16&&i%3)s+=P(poly([front[i],back[i],back[i+1],front[i+1]].map(q=>pr(...q))),roofs.library[1],'none',0,`opacity="${f(.75-(i-8)*.09)}"`);}
    for(let z=8;z<d;z+=17)s+=seg(arc(R+5,z).slice(7),roofs.library[2],1.8);
    s+=face([[-R,12,0],...arc(R,0),[R,12,0]],v('paper'),3);
    for(const [r,c] of [[R+3,'rock-light'],[62,'ochre'],[48,'paper-shade']]) s+=seg(arc(r,0),INK,12)+seg(arc(r,0),v(c),8);
    for(let i=1;i<14;i++){const a=Math.PI*i/14;s+=P(`M${f((R-1)*Math.cos(a))} ${f(-26-(R-1)*Math.sin(a))}L${f((R+7)*Math.cos(a))} ${f(-26-(R+7)*Math.sin(a))}`,'none',INK,1.3);}
    s+=P('M-41-12V-28A41 41 0 0 1 41-28V-12Z',v('ochre-light'),INK,3)+P('M0-12V-68M-40-38H40M-21-38V-63M21-38V-63','none',v('timber-shade'),3)+P('M-17-12V-38H17V-12Z',v('mahogany'),INK,3)+P('M0-12V-38','none',INK,2);
    for(const x of [-95,95]) s+=P(`M${x-10}-12V-92H${x+10}V-12Z`,v('paper-light'),INK,3)+P(`M${x+3}-14V-90H${x+8}V-14ZM${x-4}-20V-86`,v('paper-shade'),v('paper-shade'),1.6)+P(`M${x-15}-98h30v8h-30ZM${x-15}-18h30v7h-30Z`,v('rock-light'),INK,2.5);
    s+=`<g class="lift" >${P('M0-116Q-14-126-32-121V-146Q-14-151 0-141Q14-151 32-146V-121Q14-126 0-116Z',v('paper-light'),INK,3)}${P('M0-141V-118M-25-140q12-1 19 5m-19 3q12-1 19 5M25-140q-12-1-19 5m19 3q-12-1-19 5','none',v('library'),2)}</g>`;
    return s+P('M-34-11h68v5h-68ZM-42-6h84v7h-84Z',v('rock-light'),INK,2); };
  const university = () => { let s=base(220,70,12)
      +gable({w:104,wall:74,peak:112,d:66,x:-52,y0:12,walls:v('sand'),side:v('sand-shade'),roof:slate,planks:false})
      +gable({w:110,wall:62,peak:108,d:66,x:56,y0:12,walls:v('university'),side:v('university-shade'),roof:slate,planks:false})+sidePane(111,20,40,24,26);
    for(let i=0;i<16;i++){const x=between(-98,104),y=between(18,60);s+=P(`M${f(x)} ${f(-y)}h9v5h-9Z`,v(x<0?'sand-shade':'university-light'),'none',0,'opacity=".55"');}
    // Clock tower. Its interlocking stone corners stand for the puzzle pieces in the sketch.
    s+=face([[24,12,-4],[24,150,-4],[24,150,34],[24,12,34]],v('rock-shade'))+face([[-22,12,-4],[-22,150,-4],[24,150,-4],[24,12,-4]],v('paper'));
    for(let i=0;i<9;i++) s+=P(`M${i%2?-24:-24} ${-2-i*15}h${i%2?15:9}v-11h${i%2?-15:-9}ZM${i%2?14:8} ${-2-i*15}h${i%2?7:13}v-11h${i%2?-7:-13}Z`,v('rock-light'),INK,1.4);
    const A=pr(-29,148,-9),B=pr(30,148,-9),D=pr(30,148,40),T=pr(1,214,14);
    s+=P(poly([B,D,T]),v('university-shade'),INK,3)+P(poly([A,B,T]),v('university'),INK,3)+P(poly([A,[A[0]+22,A[1]],T]),v('university-light'))+P(line([A,B,D]),'none',INK,8)+P(line([A,B,D]),'none',v('timber-light'),4)+P(`M${f(T[0])} ${f(T[1])}v-16`,'none',INK,4)+`<g class="lift"><circle cx="${f(T[0])}" cy="${f(T[1]-18)}" r="6" fill="${v('ochre')}" stroke="${INK}" stroke-width="2.5"/></g>`;
    s+=`<circle cx="-3" cy="-120" r="15" fill="${v('paper-light')}" stroke="${INK}" stroke-width="3"/>`+P('M-3-130V-120L4-116','none',INK,2.5)+pane(-3,66,14,26,true)+door(-3,24,44,v('timber'))+P('M-22-11h38v5h-38ZM-28-6h50v7h-50Z',v('rock-light'),INK,2);
    return s+pane(-78,24,18,36,true)+pane(-46,24,18,36,true)+pane(48,24,18,32,true)+pane(80,24,18,32,true)+planter(-62,46)+planter(66,46); };
  const laboratory = () => { let s=base(180,64)+P('M118 0V-112','none',INK,13)+P('M118 0V-112','none',v('rock-light'),7)+P('M109-112h18','none',INK,8)
      +gable({w:70,wall:44,peak:68,d:46,x:66,roof:roofs.laboratory});
    // Observatory drum and dome.
    s+=P('M-84-8V-70H32V-8Q-26 8-84-8Z',v('paper-light'),INK,3)+P('M6-3V-70H31V-8Q18-3 6-3Z',v('paper-shade'))+P('M-83-28Q-26-14 31-28M-83-48Q-26-36 31-48M-62-10v-14m30 18v-14m34 16v-15M-48-26v-15m36 15v-14','none',v('rock'),1.5)
      +P('M-90-72Q-26-54 38-72V-84H-90Z',v('rock-light'),INK,3)+P('M-84-82A58 62 0 0 1 32-82Q-26-66-84-82Z',v('laboratory'),INK,3)+P('M-78-84A54 58 0 0 1-40-138Q-60-112-60-79Z',v('laboratory-light'))+P('M4-134A58 62 0 0 1 32-82L8-77Q14-108 4-134Z',v('laboratory-shade'))
      +P('M-52-76Q-58-120-32-143M2-76Q10-116-18-143','none',INK,1.5)+P('M-34-76Q-38-112-24-143L0-138Q2-104-4-75Z',v('laboratory-deep'),INK,3);
    s+=P('M-22-104L34-154','none',INK,31)+P('M-22-104L34-154','none',v('paper'),25)+P('M-16-99L40-149','none',v('paper-shade'),9)+P('M24-165L45-142','none',INK,13)+P('M24-165L45-142','none',v('ochre'),7)+P('M-4-133L18-109','none',v('terracotta'),5)
      +door(-26,24,42,v('laboratory-shade'))+P('M-46-6h40v7h-40Z',v('rock-light'),INK,2)+pane(-62,26,17,24,true)+pane(10,26,17,24,true)+pane(66,20,30,22);
    // Bubbling bean flask from the sketch.
    s+=P('M84-14C80-34 98-34 106-28C116-36 132-30 128-14C126 2 88 2 84-14Z',v('paper-light'),INK,3)+P('M87-16Q106-23 125-16C126-2 88-2 87-16Z',v('lime'))+[[98,-12],[108,-16],[117,-10]].map(([x,y])=>`<circle class="lamp" cx="${x}" cy="${y}" r="3.2" fill="${v('ochre-light')}"/>`).join('')
      +`<g class="lift">${[[118,-126,7],[126,-142,5],[116,-154,3.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${v('paper-light')}" stroke="${INK}" stroke-width="2"/>`).join('')}</g>`;
    return s+planter(-68,24); };

  const yash = () => at(0,0,.78,P(blob(2,2,28,6,.1),v('grass-deep'),'none',0,'opacity=".7"')+[-76,-38,0,38,76].map((r,i)=>P('M0-15C-12-26-10-38 0-48C10-38 12-26 0-15Z',i%2?v('ochre'):v('terracotta'),INK,2.5,`transform="translate(0 -58) rotate(${r})"`)).join('')+P('M-10-14L-27-5H6M10-14L27-5H-4','none',INK,14)+P('M-19-14L-15-42H15L19-14Z',v('blue'),INK,3)+`<circle cy="-58" r="18" fill="#c98a5e" stroke="${INK}" stroke-width="3"/>`+P('M-18-57Q-22-82 0-80Q22-82 18-57Q14-68 3-67Q-12-66-18-57ZM-14-52Q-10-38 0-39Q10-38 14-52Q6-46 0-47Q-6-46-14-52Z',INK)+P('M-12-58h8m8 0h8','none',INK,6));
  const creature = () => { const d='M-66 122C-20 150 34 98 0 62S-64 8-32-26C-14-46 22-46 42-30C56-22 66-8 62 2C56 12 34 8 18 4C2 2-6 14 14 30C62 66 78 142-6 166C-42 176-86 160-92 138C-94 126-80 114-66 122Z';
    return P('M-30-30L-50-40L-40-20L-58-14L-40-6L-52 8L-32 8M34 52L58 58L44 72L66 86L48 98L62 118L42 122',v('terracotta'),INK,2.5)+P(d,v('blue-light'),INK,3.5)+P('M28 46C64 88 58 144-8 160C-34 166-62 162-78 150C-18 158 48 126 28 46Z',v('blue'))+P('M-36-14C-44 10-28 30-8 52C10 72 10 92-4 108C-16 80-60 40-46 0Z',v('paper'),'none',0,'opacity=".75"')+P('M-38 8l14-4M-30 24l14-6M-18 38l12-8M-6 54l12-8M2 72l12-4M2 90l12 2','none',v('blue'),2)+P(d,'none',INK,3.5)
      +P('M-14-42Q-24-58-38-60M2-44Q0-60-10-70','none',INK,8)+P('M-14-42Q-24-58-38-60M2-44Q0-60-10-70','none',v('ochre'),4)+`<ellipse class="wink" cx="20" cy="-20" rx="4" ry="5" fill="${INK}"/>`+P('M34 0Q48 2 60-2M54-14h.1','none',INK,2.5); };
  const afloat = body => `<defs><clipPath id="${prefix}-waterline"><path d="M-140-110H100V144H92q-22 9-44 0t-44 0t-44 0t-44 0t-44 0H-140Z"/></clipPath></defs><g clip-path="url(#${prefix}-waterline)">${body}</g>`+P('M-118 144q22 9 44 0t44 0t44 0t44 0t24 4','none',v('sea-light'),9)+P('M-128 146q22 9 44 0t44 0t44 0t44 0t44 0','none',v('paper-light'),4.5);
  const boat = () => P(blob(0,20,66,9,.08),v('paper-light'),'none',0,'opacity=".85"')+P('M2-4V-104','none',INK,8)+P('M2-4V-102','none',v('timber'),4)+P('M8-98C42-78 58-50 54-22Q30-28 8-20Q16-60 8-98Z',v('paper'),INK,3)+P('M34-76C50-58 57-42 54-22Q44-26 34-25Q40-50 34-76Z',v('paper-shade'))+P('M-4-86C-26-66-36-44-36-20Q-18-26-4-20Z',v('terracotta'),INK,3)+P('M-28-48l24-8M-34-32l30-5','none',v('terracotta-shade'),2)+P('M-56-10Q0 4 60-14Q52 18 26 22H-24Q-48 18-56-10Z',v('timber'),INK,3)+P('M-50 0Q0 12 54-4M-42 10Q0 19 46 7','none',v('timber-shade'),2)+P('M-56-10Q0 4 60-14','none',INK,7)+P('M-55-10Q0 4 59-14','none',v('timber-light'),3.5);
  // Flat, unlined and wind-drawn, like the reference.
  const cloud = () => { const d='M-160-6C-128-12-116-14-108-22C-122-46-94-62-76-52C-72-88-24-96-6-66C10-84 44-78 46-52C68-62 92-46 84-26C104-24 130-12 160-10C120 0 70-4 40 0C0 4-40-6-80-2C-110 2-130-4-160-6Z';
    return P(d,v('paper-light'))+P('M-108-22C-80-10-50-18-30-30C-26-14 20-12 40-24C52-14 70-16 84-26C104-24 130-12 160-10C120 0 70-4 40 0C0 4-40-6-80-2C-110 2-130-4-160-6C-128-12-116-14-108-22Z',v('paper'))+P('M-64-46Q-56-72-28-74M8-54Q18-66 32-62','none',v('paper'),4); };

  return {P,at,plateau,hedge,road,river,fall,stairs,bridge,plaza,jetty,rocks,swells,distance,tree,bush,flowers,boulder,
    buildings:{studio,house,arcade,library,university,laboratory},yash,creature,afloat,boat,cloud};
}

const planting = k => (x,y,kind,s=1,tone='red') => [y,k.at(x,y,s,kind==='t'?k.tree(tone):k[{b:'bush',f:'flowers',r:'boulder'}[kind]](),kind==='b'&&x%2?-1:1)];
const stack = items => items.sort((a,b)=>a[0]-b[0]).map(i=>i[1]).join('');

const ground = {
  // An archipelago around a central clearing.
  wide(k) {
    const {road,stairs,bridge}=k,T=planting(k),[w,h]=layouts.wide.size,sky=layouts.wide.horizon;
    const lab=k.plateau('lab',330,356,196,68,178),studio=k.plateau('studio',800,340,250,80,168),library=k.plateau('library',1270,356,196,68,178);
    const uni=k.plateau('uni',262,656,218,86,118),arcade=k.plateau('arcade',1338,656,218,86,118),centre=k.plateau('centre',800,744,312,186,96);
    return k.distance(w,sky)+k.swells(w,h,sky+24)+k.rocks([[590,520,.6],[1010,540,.7]])
      +lab.svg+library.svg+studio.svg
      +studio.on(road('M800 330C790 366 804 380 800 440',30))+lab.on(road('M330 356C380 372 424 380 432 440',24))+library.on(road('M1270 356C1220 372 1176 380 1168 440',24))
      +k.hedge(studio.pt,3.3,6.1)+k.hedge(lab.pt,3.2,5.9,.21)+k.hedge(library.pt,3.4,6.2,.21)
      +stairs(800,418,160,42)+stairs(432,408,186,34)+stairs(1168,408,186,34)
      +stack([T(606,352,'t',1),T(668,316,'t',.95,'ochre'),T(1000,352,'t',1.05),T(950,312,'t',.85),T(640,392,'b',.75),T(912,398,'b',.7),T(716,398,'f',1),
        T(190,366,'t',.85),T(466,352,'t',.85,'ochre'),T(238,404,'b',.6),T(1126,362,'t',.85,'ochre'),T(1420,366,'t',.9),T(1336,404,'b',.6),T(1220,406,'f',.9)])
      +uni.svg+arcade.svg+uni.on(road('M560 676C470 676 420 716 250 700')+road('M432 580C430 630 420 660 400 692',24))+arcade.on(road('M1040 676C1130 676 1180 716 1350 700')+road('M1168 580C1170 630 1180 660 1200 692',24))
      +k.hedge(uni.pt,3.3,4.9,.2)+k.hedge(arcade.pt,4.7,6.1,.2)
      +stack([T(84,664,'t',.95),T(140,714,'b',.75),T(388,640,'t',.8,'ochre'),T(330,730,'f',1),T(200,734,'f',1),T(420,722,'b',.55),T(1514,664,'t',.95),T(1462,716,'b',.8),T(1240,632,'t',.75),T(1290,732,'f',1),T(1420,734,'f',1)])
      +centre.svg+centre.on(road('M760 700C780 640 806 620 800 550')+road('M760 700C660 730 570 676 470 676')+road('M760 700C900 740 1020 676 1130 676')+road('M760 700C770 780 830 850 960 880')+road('M960 880C1010 880 1050 850 1090 830',26)+road('M760 710C700 780 690 830 640 850',22))
      +k.hedge(centre.pt,3.45,3.8,.12)+k.hedge(centre.pt,5.6,5.95,.12)+k.plaza(760,700,.86)
      +stack([[694,bridge(490,690,0,.9)],[695,bridge(1112,690,0,.9)],
        T(676,636,'t',.72),T(916,636,'t',.75,'ochre'),T(1010,662,'b',.7),T(596,776,'t',1.05,'ochre'),T(560,808,'b',.8),T(690,866,'t',1.1),T(740,900,'b',.95),T(630,880,'b',.75),T(1056,790,'t',.95),T(870,780,'b',.6),T(846,914,'f',1.1),T(900,694,'f',1),T(640,752,'f',1),T(800,802,'f',1),T(1010,908,'b',.6),T(690,772,'r',.45),T(574,722,'r',.4)])
      +k.jetty(1050,826,1)+k.rocks([[60,850,1],[440,900,.9],[1530,850,.85],[700,1010,1],[1180,1000,.6],[520,968,.6],[30,520,.7]]);
  },
  // Phones and tall windows: the same places on three stacked levels.
  tall(k) {
    const {road,river,stairs,bridge}=k,T=planting(k),[w,h]=layouts.tall.size,sky=layouts.tall.horizon;
    const studio=k.plateau('studio',500,356,284,96,430),lab=k.plateau('lab',228,650,214,92,330),library=k.plateau('library',772,650,214,92,330),base=k.plateau('base',500,1112,452,308,112);
    return k.distance(w,sky)+k.swells(w,h,sky+24)+studio.svg+studio.on(road('M490 340C480 380 470 400 470 500',28)+river('M650 290C580 330 540 380 552 500',30))+k.hedge(studio.pt,3.3,6.1,.15)
      +stack([T(276,350,'t',1.1),T(330,310,'t',.95,'ochre'),T(730,350,'t',1.1),T(690,308,'t',.9),T(300,410,'b',.8),T(680,412,'b',.8),T(400,432,'f',1.1)])+stairs(470,446,390,38)
      +lab.svg+library.svg+lab.on(road('M232 640C270 670 300 690 304 790',26))+library.on(road('M768 640C730 670 700 690 696 790',26))+k.hedge(lab.pt,3.2,4.6,.18)+k.hedge(library.pt,4.8,6.2,.18)
      +stack([T(64,660,'t',.95),T(398,628,'t',.8,'ochre'),T(110,714,'b',.8),T(612,628,'t',.8),T(936,660,'t',.95,'ochre'),T(890,714,'b',.8)])+stairs(304,730,140,36)+stairs(696,730,140,36)
      +base.svg+base.on(river('M552 800C540 900 650 930 634 1040S560 1220 640 1480',42)+road('M400 920C340 960 300 1010 225 1064')+road('M400 920C480 960 640 1010 790 1064')+road('M400 920C440 880 468 860 470 800',28)+road('M400 920C420 1060 400 1200 392 1290')+road('M400 920C340 900 306 880 304 820',26)+road('M790 1064C800 960 712 930 696 820',26)+road('M790 1064C850 1180 770 1260 764 1440',26))
      +k.plaza(400,920,.86)
      +stack([T(96,1010,'t',1),T(84,1150,'t',1.05,'ochre'),T(150,1210,'b',1),T(176,1290,'t',1.1),T(246,1372,'b',.9),T(536,1130,'t',.95),T(520,1240,'t',1,'ochre'),T(520,1370,'b',.9),
        T(910,1150,'t',1.05),T(700,1200,'t',1,'ochre'),T(890,1280,'t',1),T(700,1340,'t',.9),T(836,1350,'b',.9),T(566,1040,'b',.7),T(860,930,'b',.8),T(600,880,'b',.7),T(180,890,'t',.85),T(330,1160,'f',1.3),T(470,1090,'f',1.3),T(780,1220,'f',1.3),T(330,1390,'f',1.3),T(600,1390,'f',1.2),T(230,1130,'f',1.2),T(950,1060,'r',.6),
        [1030,bridge(634,1018,8,.95)]])
      +k.jetty(744,1410,1)+k.rocks([[60,1450,.9],[300,1546,.9],[520,1580,.7],[962,1340,.6]]);
  },
};

export const landscape = name => ground[name](kit(name,name==='wide'?11:23));
export const building = id => kit('b',5).buildings[id]();
export const waterfall = (name,w,h) => kit(name,w*h).fall(w,h);
const art = kit('art');
export const cloud = art.cloud(), boat = art.boat(), creature = art.creature(), yash = art.yash();
export const beast = name => kit(name).afloat(`<g class="bob">${creature}</g>`);

// Pictures cannot read the page's custom properties, so write the palette in.
const root = 'xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round"';
const paint = (svg,css) => { const palette=new Map(Array.from(css.matchAll(/(--[\w-]+):\s*(#\w+)/g),m=>[m[1],m[2]])); return svg.replace(/var\((--[\w-]+)\)/g,(_,n)=>{ if(!palette.has(n)) throw new Error('Unknown colour '+n); return palette.get(n); }); };
export const groundPicture = (name,css) => { const [w,h]=layouts[name].size; return paint(`<svg ${root} viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${landscape(name)}</svg>`,css); };
// The whole wide map as one picture, for the homepage.
export function postcard(css) {
  const k=kit('wide'),l=layouts.wide,[w,h]=l.size,ids=Object.keys(l.places).sort((a,b)=>l.places[a][1]-l.places[b][1]);
  return paint(`<svg ${root} viewBox="0 60 ${w} 960"><defs><clipPath id="card"><rect y="60" width="${w}" height="960" rx="34"/></clipPath><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset="1" stop-color="var(--sky-low)"/></linearGradient></defs><g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="var(--sea)"/><rect width="${w}" height="${l.horizon}" fill="url(#sky)"/>`
    +l.clouds.map(c=>k.at(...c,cloud)).join('')+landscape('wide')+l.falls.map(([x,y,a,b])=>k.at(x,y,1,k.fall(a,b))).join('')
    +[...ids.map(id=>[l.places[id][1],k.at(...l.places[id],building(id))]),[l.home[1],k.at(...l.home,1,yash)]].sort((a,b)=>a[0]-b[0]).map(i=>i[1]).join('')
    +k.at(...l.creature,k.afloat(creature))+k.at(...l.boat,boat)+'</g></svg>',css);
}
