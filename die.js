/* "Real silicon" level: a simplified, game-friendly map of a 555 die.
   Part positions and roles follow Ken Shirriff's die teardown of the 555:
   https://www.righto.com/2016/02/555-timer-teardown-inside-worlds-most.html
   Wiring routes are hand-drawn and approximate. No image from that article is used. */
(function(){
'use strict';
const DW=128, DH=106, OX=7, OY=7, MW=DW+14, MH=DH+14;

/* part boxes: [x, y, w, h] as fractions of the die (x right, y down) */
const BOX={
 Q1:[.7469,.6441,.0271,.0553],Q2:[.7467,.5196,.0274,.119],Q3:[.6481,.5196,.0323,.119],Q4:[.6484,.6441,.0323,.0553],
 Q5:[.7477,.4171,.0841,.094],Q6:[.7477,.323,.0841,.094],Q7:[.6402,.323,.0841,.094],Q8:[.6402,.4171,.0841,.094],
 Q9:[.3944,.2331,.0613,.0857],Q10:[.5141,.0739,.1269,.0857],Q11:[.6493,.0739,.099,.0872],Q12:[.7613,.0739,.0705,.1134],
 Q13:[.8368,.0739,.0705,.1134],Q14:[.6172,.7161,.2375,.209],Q15:[.2983,.1639,.042,.0954],Q16:[.2832,.2843,.0514,.101],
 Q17:[.2227,.4102,.0765,.0733],Q18:[.3073,.6067,.0628,.0609],Q19:[.3944,.3563,.0613,.1836],Q20:[.1961,.5611,.0525,.0388],
 Q21:[.1598,.6482,.0525,.0388],Q22:[.0525,.7355,.2238,.1979],Q23:[.1266,.5613,.0445,.0388],Q24:[.0502,.1625,.2238,.2158],
 Q25:[.2981,.6774,.0777,.1646],
 R2:[.8479,.3535,.024,.0497],R4:[.5145,.1971,.024,.0872],R14:[.1062,.3999,.0477,.0414],R15:[.1526,.4045,.0407,.127],R16:[.1036,.4477,.0509,.0792],
};
/* long resistors, as the centre line of their strip */
const STRIP={
 R1:[[.855,.35],[.855,.282],[.687,.282]],
 R3:[[.59,.432],[.59,.283],[.683,.283]],
 R5:[[.604,.44],[.604,.69]],
 R6:[[.479,.065],[.479,.195],[.375,.195]],
 R7:[[.569,.33],[.569,.83]],
 R8:[[.540,.33],[.540,.83]],
 R9:[[.516,.29],[.516,.80]],
 R10:[[.277,.56],[.41,.56],[.41,.655]],
 R11:[[.491,.32],[.491,.57]],
 R12:[[.148,.705],[.28,.705]],
 R13:[[.14,.648],[.265,.648]],
};
/* bond pads: [pin number, short name, x, y, die edge it wires out to] */
const PADS=[
 [1,'GND',.303,.092,'T'],[2,'TRIG',.080,.097,'L'],[3,'OUT',.084,.656,'L'],[4,'RESET',.341,.897,'B'],
 [5,'CTRL',.466,.900,'B'],[6,'THRES',.923,.895,'R'],[7,'DISCH',.920,.700,'R'],[8,'VCC',.917,.253,'R']];

/* ---- metal wiring.  Points are part names or [x,y] fractions ---- */
const NETS={
 NGND:['METAL · GROUND','Return path to pin 1','#4f8cff','GND','PIN1',[
   ['PIN1',[.30,.03],[.60,.03],'Q11'],
   ['PIN1',[.30,.19],[.20,.19],'Q24'],
   ['Q24',[.03,.30],[.03,.55],[.03,.86],'Q22'],
   ['PIN1',[.36,.12],[.36,.30],'Q16'],
   [[.516,.80],[.516,.97],[.62,.97],'Q14']]],
 NVCC:['METAL · VCC','Supply from pin 8','#ff4d4d','VCC','PIN8',[
   ['PIN8',[.917,.35],'R2'],
   ['PIN8',[.87,.42],[.85,.51],[.80,.575],[.58,.575],[.55,.60],[.47,.60]],
   [[.80,.575],[.80,.86],[.569,.86],[.569,.83]],
   ['R2','Q6'],
   [[.47,.60],[.47,.27],'Q9'],
   ['Q9',[.43,.15],'R6']]],
 NTRIG:['METAL · TRIGGER','Pin 2 → lower comparator','#ff9a3c','TRG','PIN2',[
   ['PIN2',[.11,.14],[.29,.14],[.33,.045],[.50,.045],'Q10']]],
 NTOUT:['METAL · TRIGGER OUTPUT','Lower comparator → flip-flop','#ffb870','SET','CMPR',[
   ['Q10','Q11','Q12','Q13'],
   ['Q11','R4',[.46,.26],'Q9'],
   ['Q10',[.57,.215],[.479,.215],'R6'],
   ['R6',[.34,.21],'Q15'],
   ['Q15','Q16']]],
 NTHRES:['METAL · THRESHOLD','Pin 6 → upper comparator','#b57bff','THR','PIN6',[
   ['PIN6',[.87,.90],[.87,.67],'Q1'],
   ['Q1','Q2']]],
 NCOMP:['METAL · UPPER COMPARATOR','Differential pair + current mirrors','#c99cff','CMP','CMPT',[
   ['Q2','Q5','Q6','Q7','Q8','Q3','Q4'],
   ['Q4',[.66,.72],[.604,.72],'R5'],
   ['Q1',[.75,.72],[.66,.72]],
   ['Q6','R1'],['R1','R2'],['R3','Q7'],
   ['R3',[.59,.245],[.44,.245],[.44,.37],'Q19']]],
 NDIV23:['METAL · 2/3 Vcc TAP','Divider → comparator and pin 5','#ff8f8f','2/3','REF23',[
   ['PIN5',[.466,.83],[.554,.83],[.554,.73],[.569,.73]],
   [[.554,.73],[.63,.73],[.63,.66],'Q4']]],
 NDIV13:['METAL · 1/3 Vcc TAP','Divider → lower comparator','#7fb2ff','1/3','NODE13',[
   [[.528,.77],[.528,.31],[.56,.25],[.76,.235],'Q12']]],
 NFF:['METAL · FLIP-FLOP','Stored state and feedback','#4bd37b','FF','FF',[
   ['Q16','Q17'],['Q16',[.42,.31],[.491,.32]],['R11',[.491,.57],[.41,.57],'R10'],
   ['Q19',[.425,.56],'R10'],['Q17',[.26,.50],'Q20']]],
 NRST:['METAL · RESET','Pin 4 → flip-flop','#ff5fa8','RST','PIN4',[
   ['PIN4',[.337,.84],'Q25'],['Q25','Q18'],['Q18',[.34,.50],[.30,.45],'Q17']]],
 NDRV:['METAL · OUTPUT DRIVE','Flip-flop → big transistors','#66d9c8','DRV','OUTS',[
   ['Q20','Q23','R16','R14','R15'],['R15','Q24'],['Q23','R13','Q21','R12'],
   ['Q21',[.11,.70],'Q22'],['Q20','R10'],
   ['R14',[.075,.42],'Q24'],
   ['R12',[.29,.72],[.29,.93],[.55,.93],[.60,.90],'Q14']]],
 NOUT:['METAL · OUTPUT','To pin 3','#36e0d0','OUT','PIN3',[
   ['PIN3',[.08,.56],[.035,.50],[.035,.33],'Q24'],
   ['PIN3',[.09,.75],'Q22']]],
 NDIS:['METAL · DISCHARGE','To pin 7','#ffd23f','DIS','PIN7',[
   ['PIN7',[.86,.70],'Q14']]],
};

/* ---- named parts: [sign title, subtitle, description, colour, block it belongs to] ---- */
const P={purple:'#b57bff',orange:'#ff9a3c',green:'#4bd37b',cyan:'#36e0d0',yellow:'#ffd23f',pink:'#ff5fa8',tan:'#c9a36a',mirror:'#8fa8c8'};
const PART={};
const def=(ids,title,sub,desc,col,blk)=>ids.split(' ').forEach(id=>PART[id]=[title.replace('#',id),sub,desc,col,blk]);
def('Q1 Q2','# · THRESHOLD PAIR','Upper comparator input','Q1 and Q2 are a Darlington pair: one half of the threshold comparator’s differential pair, listening to pin 6.',P.purple,'CMPT');
def('Q3 Q4','# · REFERENCE PAIR','Upper comparator, 2/3 Vcc side','Q3 and Q4 are the other half of the threshold comparator’s differential pair, held at 2/3 Vcc.',P.purple,'CMPT');
def('Q5 Q6','# · CURRENT MIRROR','Amplifies comparator output','Q5 and Q6 copy and amplify the current that comes out of the threshold comparator.',P.purple,'CMPT');
def('Q7 Q8','# · SNAP MIRROR','Sharpens the switch-off','Q7 and Q8 form a second mirror that chokes off Q6, so the comparator turns off more crisply.',P.purple,'CMPT');
def('Q10 Q11','# · TRIGGER PAIR','Lower comparator, pin 2 side','Q10 and Q11 are a Darlington pair: the half of the trigger comparator that listens to pin 2.',P.orange,'CMPR');
def('Q12 Q13','# · REFERENCE PAIR','Lower comparator, 1/3 Vcc side','Q12 and Q13 are the other half of the trigger comparator, held at 1/3 Vcc.',P.orange,'CMPR');
def('Q9 Q19','# · CURRENT SOURCE','Feeds the lower comparator','Q9 and Q19 form current mirrors that supply a steady current to the trigger comparator. Q19 is really two transistors sharing terminals.',P.mirror,'CMPR');
def('Q15','# · SET TRANSISTOR','Passes trigger to the flip-flop','Q15 acts on the trigger comparator’s output and drives the flip-flop.',P.green,'FF');
def('Q16 Q17','# · FLIP-FLOP','Half of the one-bit memory','Q16 and Q17 are cross-coupled: each holds the other in place, which is how the chip remembers its state.',P.green,'FF');
def('Q18','# · RESET DIODE','Transistor used as a diode','Q18 is wired as a diode to shift the reset signal by one voltage drop.',P.pink,'RSTQ');
def('Q25','# · RESET BUFFER','Pin 4 takes control','Q25 buffers the reset pin and forces the flip-flop to reset.',P.pink,'RSTQ');
def('Q20','# · DRIVER','Buffers the flip-flop','Q20 buffers the flip-flop output and drives the output transistors.',P.cyan,'OUTS');
def('Q21 Q23','# · OUTPUT DRIVE','Prepares the high side','Q23 is wired as a diode and helps drive Q21, which in turn drives the big output transistor Q22.',P.cyan,'OUTS');
def('Q22','# · HIGH-SIDE GIANT','Pulls pin 3 up','One of the three huge transistors on the die. Q22 carries enough current to pull the output pin high under load.',P.cyan,'OUTS');
def('Q24','# · LOW-SIDE GIANT','Pulls pin 3 down','Another of the big three. Q24 pulls the output pin low. Compare its size with the little signal transistors.',P.cyan,'OUTS');
def('Q14','# · DISCHARGE GIANT','Drains the timing capacitor','Q14 is the high-current transistor on pin 7. It empties the external timing capacitor.',P.yellow,'DISCH');
def('R7','# · 5 kΩ','Top divider resistor','R7, R8 and R9 are the three 5 kΩ resistors of the voltage divider, long strips down the middle of the die.',P.tan,'R1');
def('R8','# · 5 kΩ','Middle divider resistor','Sits between the 2/3 Vcc and 1/3 Vcc taps.',P.tan,'R2');
def('R9','# · 5 kΩ','Bottom divider resistor','Runs from the 1/3 Vcc tap to ground.',P.tan,'R3');
def('R1 R2 R3','# · MIRROR RESISTOR','Sets the mirror gain','R1, R2 and R3 sit under the current-mirror transistors. R2 is much smaller, which boosts the mirrored current.',P.tan,'CMPT');
def('R4','# · RESISTOR','Trims the current source','R4 reduces the current coming from Q9.',P.tan,'CMPR');
def('R5','# · RESISTOR','Comparator current','R5 controls the current through the threshold comparator.',P.tan,'CMPT');
def('R6','# · RESISTOR','Trigger comparator load','R6 is the load resistor for the trigger comparator’s output.',P.tan,'CMPR');
def('R10','# · RESISTOR','Sets mirror current','R10 sets the current through the Q19 current mirror.',P.tan,'CMPR');
def('R11','# · RESISTOR','Flip-flop feedback','R11 is the feedback path that helps the flip-flop hold its state.',P.tan,'FF');
def('R12 R13 R15','# · BIAS RESISTOR','Holds an output transistor','These resistors give the output transistors a default state: R12 and R13 on the high side, R15 keeping Q24 off.',P.tan,'OUTS');
def('R14 R16','# · RESISTOR','Splits Q20’s output','R14 and R16 divide the signal coming from the driver Q20.',P.tan,'OUTS');

const PINCOL=['#4f8cff','#ff9a3c','#36e0d0','#ff5fa8','#b6e84a','#b57bff','#ffd23f','#ff4d4d'];
const PINTXT=['Ground: 0 V.','Trigger input.','Output.','Reset, active low.','Control voltage.','Threshold input.','Discharge.','Positive supply.'];

/* zone list: [key, title, sub, desc, colour, glyph, block, isResistor] */
const ZD=[['PCB','OUTSIDE · THE PCB','Around the bare silicon die','You are outside the die. Each gold gate is a bond wire to one of the 8 pins. Die layout after Ken Shirriff’s 555 teardown; wiring simplified.','#2fbf5c','PCB','PCB']];
PADS.forEach(([n,name])=>ZD.push(['PIN'+n,`PIN ${n} PAD · ${name}`,'Bond pad',`${PINTXT[n-1]} On the real die a fine wire is bonded to this square pad and runs to pin ${n} of the package.`,PINCOL[n-1],String(n),'PIN'+n]));
Object.keys(PART).forEach(id=>{const q=PART[id];ZD.push([id,q[0],q[1],q[2],q[3],id,q[4],id[0]==='R'])});
Object.keys(NETS).forEach(k=>{const n=NETS[k];ZD.push([k,n[0],n[1],'Aluminium wiring on top of the silicon. Where two routes cross, the game lets you step between them; the real wires stay insulated.',n[2],n[3],n[4]])});

/* ---- no dead ends: slide a corridor-wide (2x2) walker over the floor; a spot with only one
   way out, at the end of a run, is a dead end.  Cut through to a corridor that is a long walk away. ---- */
function deadEnds(open){
  const B=i=>open[i]&&open[i+1]&&open[i+MW]&&open[i+MW+1],nb=i=>[1,-1,MW,-MW].map(d=>i+d).filter(B),out=[];
  for(let i=MW;i<MW*MH-MW-1;i++){
    if(!B(i)||nb(i).length!==1)continue;
    let prev=i,cur=nb(i)[0],len=1;
    while(len<60&&nb(cur).length===2){const next=nb(cur).find(j=>j!==prev);prev=cur;cur=next;len++}
    if(len>=2)out.push(i);
  }
  return out;
}
/* separate doorways of one part: groups of corridor cells touching it */
function doorways(zoneMap,Z,z){
  const edge=new Set();
  zoneMap.forEach((v,c)=>{if(v===z)for(const n of[c+1,c-1,c+MW,c-MW])if(zoneMap[n]&&zoneMap[n]!==z&&zoneMap[n]!==Z.PCB)edge.add(n)});
  const seen=new Set(),groups=[];
  for(const c of edge){if(seen.has(c))continue;const g=[c];seen.add(c);
    for(let h=0;h<g.length;h++)for(const d of[1,-1,MW,-MW,MW+1,MW-1,-MW+1,-MW-1]){const n=g[h]+d;if(edge.has(n)&&!seen.has(n)){seen.add(n);g.push(n)}}
    groups.push(g)}
  return groups;
}
/* a part with a single doorway is a dead-end room: give it a second way out */
function secondDoors(zoneMap,Z,parts){
  for(const reach of[3,1])for(const z of parts){        // small parts need the tighter second try
    const g=doorways(zoneMap,Z,z);if(g.length!==1)continue;
    const inDie=i=>{const x=i%MW,y=i/MW|0;return x>OX&&x<OX+DW-1&&y>OY&&y<OY+DH-1};
    const gap=(a,b)=>Math.max(Math.abs(a%MW-b%MW),Math.abs((a/MW|0)-(b/MW|0)));
    const away=j=>g[0].every(d=>gap(j,d)>reach);
    const from=new Int32Array(MW*MH).fill(-1),q=[];
    zoneMap.forEach((v,c)=>{if(v===z&&away(c)){from[c]=c;q.push(c)}});
    let hit=-1;
    for(let h=0;h<q.length&&hit<0;h++){const c=q[h];
      for(const d of[1,-1,MW,-MW]){const j=c+d;if(from[j]>=0||!inDie(j)||zoneMap[j]===z)continue;
        if(zoneMap[j]){if(!zoneMap[c]&&away(j)){from[j]=c;hit=j;break}continue}
        from[j]=c;q.push(j);}}
    if(hit<0)continue;
    for(let c=from[hit];!zoneMap[c]||c===from[hit];c=from[c]){
      for(const d of[0,-1,-MW,-MW-1]){const j=c+d;if(inDie(j)&&!zoneMap[j])zoneMap[j]=z}
      if(zoneMap[from[c]]===z)break;}
  }
}
function joinDeadEnds(zoneMap,Z){
  const isPad=z=>z>=Z.PIN1&&z<=Z.PIN8;
  const inDie=i=>{const x=i%MW,y=i/MW|0;return x>OX&&x<OX+DW-1&&y>OY&&y<OY+DH-1};
  const tried={};
  for(let pass=0;pass<80;pass++){
    const open=new Uint8Array(MW*MH);
    zoneMap.forEach((z,i)=>{if(z&&z!==Z.PCB)open[i]=1});
    const tip=deadEnds(open).find(i=>(tried[i]||0)<3&&!isPad(zoneMap[i]));
    if(tip===undefined)return;
    tried[tip]=(tried[tip]||0)+1;
    const end=[tip,tip+1,tip+MW,tip+MW+1],walk=new Int32Array(MW*MH).fill(-1);end.forEach(i=>walk[i]=0);
    for(let q=end.slice(),h=0;h<q.length;h++)for(const d of[1,-1,MW,-MW]){const j=q[h]+d;if(open[j]&&walk[j]<0){walk[j]=walk[q[h]]+1;q.push(j)}}
    /* shortest route through solid silicon from around the tip to somewhere far away */
    let from,hit=-1;
    for(const [reach,far] of[[22,14],[40,4]]){        // second, looser try for awkward ends
    from=new Int32Array(MW*MH).fill(-1);const depth=new Int32Array(MW*MH),q=[];
    end.forEach(i=>{from[i]=i;q.push(i)});
    for(let h=0;h<q.length&&hit<0;h++){const c=q[h];if(depth[c]>=reach)continue;
      for(const d of[1,-1,MW,-MW]){const j=c+d;if(from[j]>=0||!inDie(j))continue;
        if(open[j]){if(!open[c]&&(walk[j]<0||walk[j]>depth[c]*2+far)){from[j]=c;hit=j;break}continue}
        from[j]=c;depth[j]=depth[c]+1;q.push(j);}
    }
    if(hit>=0)break;
    }
    if(hit<0){tried[tip]=3;continue}
    for(let c=from[hit];!open[c];c=from[c])
      for(const d of[0,-1,-MW,-MW-1]){const j=c+d;if(inDie(j)&&!zoneMap[j])zoneMap[j]=zoneMap[tip]}
  }
}

function build(api){
  const {zoneMap,kind,Z,rect}=api;
  const gx=x=>OX+x*DW, gy=y=>OY+y*DH;
  const set=(x,y,z)=>{zoneMap[y*MW+x]=z};
  rect(1,1,MW-2,MH-2,Z.PCB);
  for(let y=OY;y<OY+DH;y++)for(let x=OX;x<OX+DW;x++){set(x,y,0);kind[y*MW+x]=1}
  /* stamp a 2x2 brush along a horizontal-then-vertical run */
  const dot=(x,y,z)=>{
    const cx=Math.min(OX+DW-2,Math.max(OX+1,Math.round(x))),cy=Math.min(OY+DH-2,Math.max(OY+1,Math.round(y)));
    for(let j=-1;j<=0;j++)for(let i=-1;i<=0;i++){set(cx+i,cy+j,z);linkMap[(cy+j)*MW+cx+i]=link}
  };
  const run=(a,b,z)=>{
    const x0=Math.round(gx(a[0])),y0=Math.round(gy(a[1])),x1=Math.round(gx(b[0])),y1=Math.round(gy(b[1]));
    for(let x=x0;;x+=Math.sign(x1-x0)){dot(x,y0,z);if(x===x1)break}
    for(let y=y0;;y+=Math.sign(y1-y0)){dot(x1,y,z);if(y===y1)break}
  };
  const centre=id=>{
    if(id.startsWith('PIN')){const p=PADS[+id.slice(3)-1];return[p[2],p[3]]}
    if(STRIP[id]){const s=STRIP[id];return s[s.length>>1]}
    const b=BOX[id];return[b[0]+b[2]/2,b[1]+b[3]/2];
  };
  const at=p=>typeof p==='string'?centre(p):p;
  const signs=[];
  const linkMap=new Uint16Array(MW*MH),links=[null];   // which connection each wiring cell belongs to
  let link=0;
  /* wiring first, parts on top */
  for(const k in NETS){
    NETS[k][5].forEach(route=>{
      let from=typeof route[0]==='string'?route[0]:null,begin=1;
      for(let e=1;e<route.length;e++){
        if(e<route.length-1&&typeof route[e]!=='string')continue;     // a hop ends at the next named part
        const to=typeof route[e]==='string'?route[e]:null;
        link=links.push([k,from,to])-1;
        for(let i=begin;i<=e;i++)run(at(route[i-1]),at(route[i]),Z[k]);
        from=to;begin=e+1;
      }
    });
  }
  link=0;
  for(const id in STRIP){const s=STRIP[id];for(let i=1;i<s.length;i++)run(s[i-1],s[i],Z[id])}
  for(const id in BOX){
    const b=BOX[id];
    let x0=Math.round(gx(b[0]))+1,x1=Math.round(gx(b[0]+b[2]))-2,y0=Math.round(gy(b[1]))+1,y1=Math.round(gy(b[1]+b[3]))-2;
    if(x1<x0+1)x1=x0+1; if(y1<y0+1)y1=y0+1;
    rect(x0,y0,x1,y1,Z[id]);
    if(id==='Q24'||id==='Q22'||id==='Q14'){            // interleaved "comb" fingers
      const mx=(x0+x1)>>1;
      for(let k=1;k<=3;k++){const y=y0+Math.round((y1-y0)*k/4);
        for(let x=x0+3;x<=x1-3;x++)if(Math.abs(x-mx)>1)set(x,y,0);}
    }
  }
  /* bond pads, each with a gate in the die edge */
  const pins=[];
  PADS.forEach(([n,name,fx,fy,side])=>{
    const z=Z['PIN'+n],cx=Math.round(gx(fx)),cy=Math.round(gy(fy));
    let x=cx,y=cy;
    if(side==='L'){x=OX;rect(x,cy-1,cx+2,cy+1,z)}
    if(side==='R'){x=OX+DW-1;rect(cx-2,cy-1,x,cy+1,z)}
    if(side==='T'){y=OY;rect(cx-1,y,cx+1,cy+2,z)}
    if(side==='B'){y=OY+DH-1;rect(cx-1,cy-2,cx+1,y,z)}
    rect(cx-2,cy-2,cx+2,cy+2,z);
    pins.push({n,key:'PIN'+n,x,y,side,name});
    signs.push([cx+.5,cy-1.4,'PIN'+n]);
  });
  const rooms=Object.keys(PART).map(id=>Z[id]);
  secondDoors(zoneMap,Z,rooms);
  joinDeadEnds(zoneMap,Z);
  /* one sign per part (on its top edge) and one per net */
  for(const id in PART){
    const c=centre(id),b=BOX[id];
    signs.push(b?[gx(c[0]),Math.round(gy(b[1]))+1.5,id]:[gx(c[0]),gy(c[1]),id]);
  }
  for(const k in NETS){const r=NETS[k][5][0],p=at(r[1]);signs.push([gx(p[0]),gy(p[1]),k])}
  const path=(pts,n,spd,col)=>{           // electron paths follow the same right-angle routes
    const out=[];
    pts.map(at).forEach((p,i)=>{const q=[gx(p[0]),gy(p[1])];if(i)out.push([q[0],out[out.length-1][1]]);out.push(q)});
    return{pts:out,n,spd,rgb:col};
  };
  return{pins,signs,linkMap,links,comps:[],paths:[
    path(NETS.NVCC[5][1],40,3,'255,90,90'),
    path(NETS.NOUT[5][0],14,3,'54,224,208'),
    path(NETS.NDIV13[5][0],24,2.6,'127,178,255'),
    path(NETS.NTRIG[5][0],16,2.6,'255,154,60')]};
}
window.DIE555={MW,MH,OX,OY,DW,DH,ZD,build,deadEnds,doorways};
})();
