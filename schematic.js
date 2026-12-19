/* "You are here" schematic for the die level.  Our own drawing of the standard 555 circuit,
   numbered to match the die signs (Ken Shirriff's numbering).  Die names: Q18 and Q23 are
   transistors wired as diodes, Q19 is a two-part transistor, so it appears twice. */
(function(){
'use strict';
const W=1150,H=680,OX=60,OY=80;          // drawing coordinates run x 60..1210, y 80..760
const parts={};                          // key -> list of [x,y,rx,ry] to circle

/* each real electrical connection: [parts it joins, wires to draw] */
const NODES={
 VCC:['PIN8 R1 R2 R3 R4 R7 R12 Q19 Q22',['135,136 1095,136','207,136 207,153','311,136 311,152','447,136 447,152','498,136 498,152','604,136 604,152',
      '725,136 725,237','845,136 845,237','897,136 897,151','938,136 938,205','1095,136 1095,242']],
 R1Q5:['R1 Q5',['207,201 207,237']],
 R2Q6:['R2 Q6 Q7',['311,200 311,217','280,237 280,217 343,217 343,237']],
 R3Q8:['R3 Q8',['447,200 447,237']],
 COMPA:['Q5 Q6 Q1 Q2',['228,261 260,261','244,261 244,301 208,301','208,285 208,378','208,360 244,360 244,418']],
 COMPB:['Q7 Q8 Q3 Q4',['363,261 426,261','395,261 395,292 446,292','446,285 446,360 296,360 296,418','344,360 344,378']],
 D12:['Q1 Q2',['208,426 208,442 224,442']],
 D43:['Q4 Q3',['344,426 344,442 316,442']],
 TAIL:['Q2 Q3 R5',['244,466 244,485 296,485 296,466','271,485 271,636']],
 COUT:['Q6 R11 Q16 Q15',['280,285 280,301 762,301 762,427','762,427 776,427','762,427 762,495 710,543 697,543','698,543 698,597']],
 THRES:['PIN6 Q1',['135,402 188,402']],
 TRIG:['PIN2 Q10',['135,517 364,517']],
 CTRL:['R7 R8 PIN5 Q4',['604,200 604,426','604,224 671,224 671,100','604,402 364,402']],
 THIRD:['R8 R9 Q13',['604,474 604,636','604,513 573,513']],
 R4Q9:['R4 Q9',['498,200 498,237']],
 TTAIL:['Q9 Q11 Q12',['498,285 498,433','474,446 474,433 516,433 516,446']],
 Q10Q11:['Q10 Q11',['384,493 384,470 454,470']],
 Q13Q12:['Q13 Q12',['553,489 553,470 536,470']],
 TOUT:['Q11 R6 Q15',['474,494 474,636','474,621 678,621']],
 Q12Q13:['Q12 Q13',['516,494 516,636','516,543 553,543 553,537']],
 BIAS:['Q9 Q19 R10',['518,261 825,261','725,285 725,296 657,296','657,261 657,323']],
 RESETLINE:['R10 Q18 Q25',['657,371 657,445','242,571 242,554 638,554 638,402 657,402']],
 DIODE:['Q18 Q16 Q17',['657,469 657,519','657,495 737,495 765,543 825,543']],
 FFOUT:['Q19 Q17 R11 Q20',['845,285 845,519','828,427 878,427']],
 Q21BASE:['R12 Q21 Q20 Q23',['897,199 897,403','897,229 918,229','897,360 988,360']],
 Q22BASE:['Q21 R13 Q22',['938,253 938,266 1075,266','938,266 938,308 988,308']],
 OUT:['PIN3 Q22 R13 Q23 Q24',['1095,290 1095,455','1095,390 1172,390','1040,308 1095,308','1008,360 1095,360']],
 DRIVE:['Q20 R14 R15 R16',['898,451 898,521','898,479 992,479','971,479 971,521']],
 Q24BASE:['R14 Q24',['1044,479 1075,479']],
 Q14BASE:['R16 Q14 Q25',['242,619 242,732 897,732 897,569','242,662 238,662']],
 RESET:['PIN4 Q25',['135,595 222,595']],
 DISCH:['PIN7 Q14',['135,620 202,620 202,638']],
 GND:['PIN1 R5 Q10 R6 R9 Q16 Q15 Q17 Q14 R15 Q24 Q7',['135,705 845,705','271,684 271,705','384,541 384,705','474,684 474,705','516,684 516,705','604,684 604,705',
      '657,567 657,705','698,645 698,705','845,567 845,705','202,686 202,705','971,569 971,590','1095,503 1095,590','343,285 343,318']],
};
/* die corridor groups that really are a single supply or pin line */
const RAIL={NGND:'GND',NVCC:'VCC',NTRIG:'TRIG',NTHRES:'THRES',NDIV23:'CTRL',NDIV13:'THIRD',NOUT:'OUT',NDIS:'DISCH',NRST:'RESET'};
/* which real connection does the corridor between parts a and b stand for?  null = none */
function nodeFor(link){
  if(!link)return null;
  const [net,a,b]=link,has=(n,p)=>NODES[n][0].split(' ').includes(p),rail=RAIL[net];
  /* ground and supply only light up in their own corridors; a ground corridor lights nothing else */
  const fits=n=>(n!=='GND'&&n!=='VCC'||n===rail)&&(net!=='NGND'||n==='GND');
  if(a&&b){const hit=Object.keys(NODES).find(n=>fits(n)&&has(n,a)&&has(n,b));if(hit)return hit}
  if(rail&&(!a&&!b||[a,b].some(p=>p&&p.startsWith('PIN')&&has(rail,p))))return rail;
  return null;
}
const PINS={PIN1:[135,705,'1 GND'],PIN2:[135,517,'2 TRIG'],PIN3:[1172,390,'3 OUT'],PIN4:[135,595,'4 RESET'],
  PIN5:[671,100,'5 CTRL'],PIN6:[135,402,'6 THRES'],PIN7:[135,620,'7 DISCH'],PIN8:[135,136,'8 VCC']};
const SECTIONS=[
 ['UPPER COMPARATOR','#d85cff',260,108,'162,126 464,126 464,376 326,500 326,718 258,718 258,548 162,430'],
 ['LOWER COMPARATOR','#3fd6e0',420,750,'474,126 576,126 576,716 332,716 332,480 474,382'],
 ['DIVIDER','#e8c23c',560,108,'582,126 624,126 624,716 582,716'],
 ['FLIP-FLOP','#4bd37b',690,750,'630,126 857,126 857,716 630,716'],
 ['OUTPUT','#5f7bff',990,108,'866,126 1132,126 1132,612 866,612'],
 ['DISCHARGE','#ff6a6a',120,750,'174,618 234,618 234,716 174,716']];

const base=document.createElement('canvas');base.width=W;base.height=H;
const g=base.getContext('2d');g.translate(-OX,-OY);
function path(c,str){c.beginPath();str.split(' ').forEach((p,i)=>{const [x,y]=p.split(',').map(Number);i?c.lineTo(x,y):c.moveTo(x,y)})}
function line(a,b,c,d){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
function text(t,x,y,col,size,align){g.fillStyle=col||'#e8eef5';g.font=`bold ${size||17}px "Segoe UI",Arial`;g.textAlign=align||'left';g.textBaseline='middle';g.fillText(t,x,y)}
const add=(k,x,y,rx,ry)=>(parts[k]=parts[k]||[]).push([x,y,rx,ry]);
const INK='#dfe7ef';

g.fillStyle='#07131a';g.fillRect(OX,OY,W,H);
SECTIONS.forEach(([name,col,tx,ty,pts])=>{path(g,pts);g.closePath();g.setLineDash([6,6]);g.strokeStyle=col;g.lineWidth=2.5;g.stroke();g.setLineDash([]);text(name,tx,ty,col,16,'center')});
g.strokeStyle='#8fa6b8';g.lineWidth=2.5;g.lineJoin='round';
for(const k in NODES)NODES[k][1].forEach(w=>{path(g,w);g.stroke()});

/* junction dots: wherever one wire of a net ends partway along another */
g.fillStyle='#8fa6b8';
for(const k in NODES){
  const wires=NODES[k][1],pts=w=>w.split(' ').map(q=>q.split(',').map(Number)),segs=[];
  wires.forEach(w=>{const p=pts(w);for(let i=1;i<p.length;i++)segs.push([p[i-1],p[i],w])});
  wires.forEach(w=>{const p=pts(w);
    [p[0],p[p.length-1]].forEach(([x,y])=>{
      if(segs.some(([a,b,o])=>o!==w&&((a[0]===b[0]&&x===a[0]&&y>Math.min(a[1],b[1])&&y<Math.max(a[1],b[1]))||(a[1]===b[1]&&y===a[1]&&x>Math.min(a[0],b[0])&&x<Math.max(a[0],b[0]))))){g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}});
  });
}

/* transistor: bar at x, centre y; dir = which side collector/emitter leave; top = 'E' or 'C' */
function tr(id,x,y,dir,type,top,lx){
  g.strokeStyle=INK;g.lineWidth=2.5;
  g.lineWidth=5;line(x,y-15,x,y+15);g.lineWidth=2.5;
  line(x,y,x-16*dir,y);
  line(x,y-7,x+20*dir,y-24);line(x,y+7,x+20*dir,y+24);
  const s=(top==='E')?-1:1;                                  // which lead is the emitter
  const ax=x,ay=y+7*s,bx=x+20*dir,by=y+24*s,a=Math.atan2(by-ay,bx-ax);
  const out=type==='NPN';                                    // NPN arrow points away from the bar
  const tip=out?.82:.3, hx=ax+(bx-ax)*tip,hy=ay+(by-ay)*tip,h=out?a:a+Math.PI;
  g.fillStyle=INK;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx-11*Math.cos(h-.45),hy-11*Math.sin(h-.45));g.lineTo(hx-11*Math.cos(h+.45),hy-11*Math.sin(h+.45));g.fill();
  text(id,lx!==undefined?lx:x+(dir>0?22:-22),y,'#fff',16,dir>0?'left':'right');
  add(id,x+6*dir,y,30,34);
}
function res(id,value,x,y,horiz){
  const w=horiz?52:22,h=horiz?18:48;
  g.fillStyle='#07131a';g.fillRect(x-w/2,y-h/2,w,h);g.strokeStyle=id?INK:'#566978';g.lineWidth=2.5;g.strokeRect(x-w/2,y-h/2,w,h);
  if(!id)return;
  if(horiz){text(`${id} ${value}`,x,y-19,'#fff',15,'center')}
  else{const L=id==='R3'||id==='R6',tx=L?x-16:x+16,al=L?'right':'left';text(id,tx,y-9,'#fff',16,al);text(value,tx,y+10,'#9fb3c8',14,al)}
  add(id,x,y,horiz?38:24,horiz?22:36);
}
function diode(id,x,y,dx,dy,lx,ly){                           // points along (dx,dy)
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=3;
  g.beginPath();g.moveTo(-10,-11);g.lineTo(9,0);g.lineTo(-10,11);g.fill();g.beginPath();g.moveTo(10,-11);g.lineTo(10,11);g.stroke();g.restore();
  text(id,lx,ly,'#fff',16);add(id,x,y,28,28);
}
function ground(x,y){g.strokeStyle=INK;g.lineWidth=2.5;line(x-13,y,x+13,y);line(x-8,y+6,x+8,y+6);line(x-3,y+12,x+3,y+12)}

tr('Q1',188,402,1,'NPN','C',196);tr('Q2',224,442,1,'NPN','C',250);tr('Q3',316,442,-1,'NPN','C',292);tr('Q4',364,402,-1,'NPN','C',340);
tr('Q5',228,261,-1,'PNP','E',204);tr('Q6',260,261,1,'PNP','E');tr('Q7',363,261,-1,'PNP','E');tr('Q8',426,261,1,'PNP','E');
tr('Q9',518,261,-1,'PNP','E',494);
tr('Q10',364,517,1,'PNP','E');tr('Q11',454,470,1,'PNP','E',458);tr('Q12',536,470,-1,'PNP','E',530);tr('Q13',573,513,-1,'PNP','E',548);
tr('Q19',745,261,-1,'PNP','E',720);tr('Q19',825,261,1,'PNP','E');
tr('Q14',222,662,-1,'NPN','C',176);tr('Q25',222,595,1,'PNP','E',250);
tr('Q16',677,543,-1,'NPN','C',652);tr('Q17',825,543,1,'NPN','C');tr('Q15',678,621,1,'NPN','C');
tr('Q20',878,427,1,'NPN','C',903);tr('Q21',918,229,1,'PNP','E');tr('Q22',1075,266,1,'NPN','C');tr('Q24',1075,479,1,'NPN','C');
diode('Q18',657,457,0,1,672,457);diode('Q23',998,360,-1,0,982,386);

res('R1','4.7k',207,177);res('R2','830',311,176);res('R3','4.7k',447,176);res('R4','1k',498,176);
res('R7','5k',604,176);res('R8','5k',604,450);res('R9','5k',604,660);
res('R5','10k',271,660);res('R6','100k',474,660);res(null,'',516,660);
res('R10','5k',657,347);res('R11','4.7k',802,427,true);res('R12','6.8k',897,175);res('R13','3.9k',1014,308,true);
res('R14','220',1018,479,true);res('R15','4.7k',971,545);res('R16','100',897,545);
ground(343,318);ground(971,590);ground(1095,590);
for(const k in PINS){const [x,y,label]=PINS[k];g.fillStyle='#07131a';g.strokeStyle='#ffd23f';g.lineWidth=3;g.beginPath();g.arc(x,y,7,0,7);g.fill();g.stroke();
  if(k==='PIN3')text(label,x+4,y-22,'#ffd23f',17,'center');else if(k==='PIN5')text(label,x+16,y,'#ffd23f',17);else text(label,x-12,y,'#ffd23f',16,'right');
  add(k,x,y,20,20);}

/* ---- on-screen panel: small → large → hidden ---- */
const style=document.createElement('style');
style.textContent=`
 #schem{position:fixed;right:14px;bottom:92px;width:min(470px,36vw);z-index:4;border:2px solid #fff4;border-radius:8px;background:#07131a;cursor:pointer;opacity:.95}
 #schem canvas{display:block;width:100%;height:auto;border-radius:0 0 6px 6px}
 #schem .cap{font:700 12px "Segoe UI",Arial;color:#ffd23f;padding:4px 9px;display:flex;justify-content:space-between;gap:8px}
 #schem .cap span:last-child{color:#9fb3c8;font-weight:500}
 #schem.big{right:auto;left:50%;bottom:auto;top:50%;transform:translate(-50%,-50%);width:min(96vw,150vh)}
 #schem.off{display:none}
 @media (pointer:coarse),(max-width:700px){#schem:not(.big){display:none}}`;
const box=document.createElement('div');box.id='schem';
const cap=document.createElement('div');cap.className='cap';const capName=document.createElement('span'),capHint=document.createElement('span');cap.append(capName,capHint);
const view=document.createElement('canvas');view.width=W;view.height=H;box.append(cap,view);
const v=view.getContext('2d');
let key='PCB',name='',node=null,last=null,state=0;                 // 0 small, 1 large, 2 hidden
const touch=()=>document.body.classList.contains('touch')||matchMedia('(max-width:700px)').matches;

function paint(){
  if(state===2||!box.isConnected)return;
  const pulse=.5+.5*Math.sin(performance.now()/220);
  v.setTransform(1,0,0,1,0,0);v.drawImage(base,0,0);v.translate(-OX,-OY);
  v.lineJoin='round';v.lineCap='round';
  if(node){v.strokeStyle='#ffe14d';v.lineWidth=6+pulse*3;NODES[node][1].forEach(w=>{path(v,w);v.stroke()})}
  if(!parts[key]&&last)(parts[last.key]||[]).forEach(([x,y,rx,ry])=>{          // faint ring: the part you just left
    v.strokeStyle='rgba(255,225,77,.55)';v.lineWidth=3;v.setLineDash([7,6]);v.beginPath();v.ellipse(x,y,rx+4,ry+4,0,0,7);v.stroke();v.setLineDash([]);
  });
  (parts[key]||[]).forEach(([x,y,rx,ry])=>{
    v.fillStyle=`rgba(255,225,77,${.22+pulse*.2})`;v.strokeStyle='#ffe14d';v.lineWidth=5;
    v.beginPath();v.ellipse(x,y,rx+pulse*5,ry+pulse*5,0,0,7);v.fill();v.stroke();
    v.strokeStyle=`rgba(255,225,77,${1-pulse})`;v.lineWidth=4;v.beginPath();v.arc(x,y,Math.max(rx,ry)+14+pulse*30,0,7);v.stroke();
  });
}
function caption(){
  capName.textContent=key==='PCB'?'● OUTSIDE THE DIE':parts[key]?'● YOU ARE HERE: '+name:'● '+(node?'ON A WIRE':'PASSAGE')+(last?' · last part: '+last.key:'');
  capHint.textContent=touch()?'tap to close':state===1?'C or click: hide':'C or click: enlarge';
}
function show(s){state=s;box.classList.toggle('big',s===1);box.classList.toggle('off',s===2);caption();paint()}
function cycle(){ if(touch())show(state===1?2:1); else show((state+1)%3) }

window.SCHEM={
  enable(){
    document.head.appendChild(style);document.body.appendChild(box);
    box.addEventListener('click',cycle);
    addEventListener('keydown',e=>{if(e.code==='KeyC'&&document.getElementById('start').style.display==='none')cycle()});
    const b=document.createElement('button');b.textContent='SCHEMATIC';b.addEventListener('click',cycle);
    const bar=document.getElementById('tbtns');if(bar)bar.prepend(b);
    setInterval(paint,80);caption();paint();
  },
  set(k,n,link){
    key=k;name=n;
    if(parts[k])last={key:k};else if(k==='PCB')last=null;
    node=parts[k]||k==='PCB'?null:nodeFor(link);
    caption();paint();
  },
  nodeFor,NODES
};
})();
