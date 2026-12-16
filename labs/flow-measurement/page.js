{
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const g=9.784,area=d=>Math.PI*d*d/4;
const D1=0.0254,DT=0.0159,D2=0.0508,DO=0.0222,D3=0.0381;
const A1=area(D1),AT=area(DT),A2=area(D2),AO=area(DO),A3=area(D3),BV=DT/D1,BO=DO/D2,QMAX=0.52e-3,TARE=2.0,TANKMAX=90;
const TX=[80,142,204,266,328,390,452,514],H2Y=h=>392-h*0.92,R2Y=r=>425-r;
const TAPS=[[75,470],[157,474],[228,470],[300,460],[358,460],[402,460],[505,460],[560,445]];
const KEY='che2003-flow-h10-v1';
const fx=(x,n)=>Number.isFinite(x)?x.toFixed(n):'–';

// ---------- water properties ----------
const rhoT=T=>1000*(1-(T+288.9414)/(508929.2*(T+68.12963))*(T-3.9863)**2);
const muT=T=>2.414e-5*10**(247.8/(T+273.15-140));
const nuT=T=>muT(T)/rhoT(T);
$('props').innerHTML=[20,24,26,28,30,32,40].map(T=>`<tr><td>${T}</td><td>${rhoT(T).toFixed(1)}</td><td>${(muT(T)*1e3).toFixed(3)}</td><td>${(nuT(T)*1e6).toFixed(3)}</td></tr>`).join('');

// ---------- rig model ----------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
let FP;
function rigFrom(seed){const r=mulberry(seed);return{cv:1+(r()-.5)*.02,co:1+(r()-.5)*.016,ke:0.50+r()*0.12,kb:0.23+r()*0.08,ra:0.97+r()*0.06,T0:26+r()*2.6,M0:190+r()*90,z:[0,1,2,3,4,5,6,7].map(()=>(r()-.5)*3)}}
function rhg(Re,b,Dmm){const A=(19000*b/Re)**0.8,L1=25.4/Dmm,M2=2*(25.4/Dmm)/(1-b);
 let C=0.5961+0.0261*b*b-0.216*b**8+0.000521*(1e6*b/Re)**0.7+(0.0188+0.0063*A)*b**3.5*(1e6/Re)**0.3
 +(0.043+0.080*Math.exp(-10*L1)-0.123*Math.exp(-7*L1))*(1-0.11*A)*b**4/(1-b**4)-0.031*(M2-0.8*M2**1.1)*b**1.3;
 if(Dmm<71.12)C+=0.011*(0.75-b)*(2.8-Dmm/25.4);return C}
// heads relative to h1 (mm), before the manifold air level is applied
function rel(Q,T){
 if(Q<1e-8)return{p:[0,0,0,0,0,0,0,0]};
 const nu=nuT(T),V1=Q/A1,V2=Q/A2,V3=Q/A3,Re=V1*D1/nu,Re2=V2*D2/nu,vh=V1*V1/(2*g);
 const cv=(0.985-1.2/Math.sqrt(Re))*FP.cv,co=rhg(Re2,BO,50.8)*FP.co;
 const dv=(Q/(cv*AT))**2*(1-BV**4)/(2*g),dO=(Q/(co*AO))**2*(1-BO**4)/(2*g);
 const f=0.316/Re2**0.25,hf=L=>f*L/D2*V2*V2/(2*g);
 const s=Math.sqrt(1-BO**4*(1-co*co)),lo=(s-co*BO*BO)/(s+co*BO*BO)*dO;
 const p1=0,p2=-dv,p3=-0.12*dv,p4=p3+vh*(1-(A1/A2)**2)-FP.ke*vh,p5=p4-hf(0.15),p6=p5-dO,p7=p5-lo-hf(0.25),p8=p7-((V3*V3-V2*V2)/(2*g)+FP.kb*vh);
 return{p:[p1,p2,p3,p4,p5,p6,p7,p8].map(x=>x*1000),cv,co,Re}}
const valveQ=v=>QMAX*(v/100)**0.85;
/* rotameter scale fitted to UTech class data (2026): 41 mm at 0.126 L/s, 196 mm at 0.507 L/s */
const rotR=Q=>Q<1e-8?0:FP.ra*194*(Q/0.5e-3)**1.12;

// ---------- state ----------
let S={seed:0,valve:0,M:null,rows:[],quiz:{pre:{},post:{}}};
const L={Qm:0,n:0,hd:[],j:[0,0,0,0,0,0,0,0],rj:0,m:0,drain:true,W:0,beam:4,T:27,sw:0,run:false,speed:1,sel:0,last:0,air:0,Q:0};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
const levels=(Q,T,M)=>{const p=rel(Q,T).p,mean=p.reduce((a,b)=>a+b,0)/8;return p.map(x=>x-mean+M)};
function newRig(seed,keepM){S.seed=seed;FP=rigFrom(seed);if(!keepM||S.M==null)S.M=FP.M0;L.T=FP.T0;L.Qm=valveQ(S.valve);L.hd=levels(L.Qm,L.T,S.M);$('rigid').textContent=String(seed).padStart(4,'0')}

// ---------- rig drawing (static) ----------
function el(tag,at,parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent&&parent.appendChild(e);return e}
{const sc=$('scale');for(let h=0;h<=380;h+=10){const y=H2Y(h),big=h%50==0;el('line',{x1:big?52:58,x2:66,y1:y,y2:y,stroke:'var(--mute)','stroke-width':big?1.4:.7},sc);if(h%100==0)el('text',{x:48,y:y+4,'font-size':12,'text-anchor':'end',fill:'var(--mute)'},sc).textContent=h}}
{// pipe outline: radius r(x) along the horizontal run, then the vertical leg after the bend
 const r=x=>x<100?10:x<150?10-(x-100)/50*3.7:x<165?6.3:x<215?6.3+(x-165)/50*3.7:x<240?10:x<262?10+(x-240)/22*10:20;
 const xs=[40,100,150,165,215,240,262,590];
 const outline=(k)=>{const top=xs.map(x=>`${x} ${480-r(x)-k}`),bot=xs.slice().reverse().map(x=>`${x} ${480+r(x)+k}`);return 'M'+top.join(' L')+' L'+bot.join(' L')+' Z'};
 $('pipeo').setAttribute('d',outline(4)+' M556 504 H594 V428 H556 Z');
 $('pipew').setAttribute('d',outline(0)+' M560 500 H590 V428 H560 Z')}
const TW=[],TO=[];
{const tb=$('tubes'),tg=$('tubing');TX.forEach((x,i)=>{
 const [tx,ty]=TAPS[i],yh=436-i*3;
 el('path',{d:i<7?`M${tx} ${ty-4} V${yh} H${x} V392`:`M${tx-4} ${ty} H${548} V${yh} H${x} V392`,fill:'none',stroke:'var(--steel)','stroke-width':2.5,opacity:.8},tg);
 el('rect',{x:x-7,y:40,width:14,height:352,rx:3,fill:'url(#gl)',stroke:'var(--steel)'},tb);
 TW[i]=el('rect',{x:x-5,y:300,width:10,height:92,fill:'var(--water)'},tb);
 TO[i]=el('rect',{x:x-12,y:36,width:24,height:374,rx:6,fill:'transparent',stroke:'transparent','stroke-width':2.5,style:'cursor:pointer'},tb);
 TO[i].addEventListener('click',()=>pick(i));
 el('text',{x,y:404,'font-size':13,'text-anchor':'middle','font-weight':700,fill:'var(--ink)'},tb).textContent='h'+(i+1)})}
{const t=$('rscale');for(let v=0;v<=270;v+=10){const y=R2Y(v),big=v%50==0;el('line',{x1:593,x2:big?606:600,y1:y,y2:y,stroke:'var(--mute)','stroke-width':big?1.4:.7},t);if(big)el('text',{x:610,y:y+4,'font-size':12,fill:'var(--mute)'},t).textContent=v}}
function drawWeights(){const w=$('weights');w.innerHTML='';let y=574;
 if(L.w1){el('rect',{x:935,y,width:40,height:12,rx:2,fill:'var(--steel)'},w);el('text',{x:955,y:y+10,'font-size':9,'text-anchor':'middle',fill:'#fff'},w).textContent='13.6';y+=13}
 if(L.w2){el('rect',{x:940,y,width:30,height:10,rx:2,fill:'var(--steel)'},w);el('text',{x:955,y:y+8.5,'font-size':8,'text-anchor':'middle',fill:'#fff'},w).textContent='6.8'}}

// ---------- magnifier ----------
const MB=$('magbtns');
MB.innerHTML=['h1','h2','h3','h4','h5','h6','h7','h8','Rotameter'].map((t,i)=>`<button id="mb${i}" style="min-width:44px;padding:6px 10px">${t}</button>`).join('');
[...MB.children].forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
const MG=$('mag');let MS,MWat,MCtr=null;
function pick(i){L.sel=i;MCtr=null;[...MB.children].forEach((b,k)=>b.classList.toggle('on',k==i));TO.forEach((o,k)=>o.setAttribute('stroke',k==i?'var(--acc)':'transparent'))}
function magScale(c){MG.innerHTML='';const k=7,half=22;
 el('rect',{x:0,y:0,width:260,height:330,rx:12,fill:'var(--soft)'},MG);
 el('rect',{x:110,y:8,width:40,height:314,fill:'url(#gl)',stroke:'var(--steel)'},MG);
 MWat=el('path',{fill:L.sel<8?'var(--water)':'var(--ink)',opacity:L.sel<8?.85:1},MG);
 const y=v=>165-(v-c)*k;
 for(let v=c-half;v<=c+half;v++){if(v<0)continue;const yy=y(v),isL=v%10==0,isM=v%5==0;
  el('line',{x1:150,x2:150+(isL?34:isM?24:14),y1:yy,y2:yy,stroke:'var(--ink)','stroke-width':isL?1.6:.8},MG);
  el('line',{x1:110,x2:110-(isL?20:isM?14:8),y1:yy,y2:yy,stroke:'var(--ink)','stroke-width':isL?1.6:.8},MG);
  if(isL)el('text',{x:190,y:yy+5,'font-size':15,fill:'var(--ink)'},MG).textContent=v}
 el('text',{x:12,y:24,'font-size':13,fill:'var(--mute)'},MG).textContent='mm';MS=y}
function magDraw(level){
 if(MCtr===null||Math.abs(level-MCtr)>15){MCtr=Math.round(level/5)*5;magScale(MCtr)}
 const yl=MS(level);
 if(L.sel<8)MWat.setAttribute('d',yl>322?'':`M111 322 V${Math.max(8,yl-6)} Q130 ${yl+6} 149 ${Math.max(8,yl-6)} V322 Z`);
 else MWat.setAttribute('d',`M114 ${yl} H146 L132 ${yl+40} H128 Z M128 ${yl+40} V${yl+52} H132 V${yl+40} Z`);
 $('magnote').textContent=L.sel<8?'Tube h'+(L.sel+1)+', read the bottom of the meniscus':'Read the top edge of the float'}

// ---------- simulation ----------
function step(dt){
 const Qs=valveQ(S.valve);L.Qm+=(Qs-L.Qm)*(1-Math.exp(-dt/2));
 L.n+=-L.n*dt/1.2+0.006*Math.sqrt(2*dt/1.2)*gauss();
 const Q=Math.max(0,L.Qm*(1+L.n)),r=(Q/QMAX)**2;
 if(L.air)S.M=Math.max(-50,Math.min(450,S.M+L.air*20*dt/L.speed));
 const tg=levels(Q,L.T,S.M);
 for(let i=0;i<8;i++){L.hd[i]+=(tg[i]-L.hd[i])*(1-Math.exp(-dt/0.9));
  const amp=([1,5].includes(i)?0.8+3.2*r:0.4+1.2*r);L.j[i]+=-L.j[i]*dt/0.35+amp*Math.sqrt(2*dt/0.35)*gauss()}
 L.rj+=-L.rj*dt/0.5+(0.3+1.5*r)*Math.sqrt(2*dt/0.5)*gauss();
 L.m=L.drain?Math.max(0,L.m-2.5*dt):Math.min(TANKMAX,L.m+Q*rhoT(L.T)*dt);
 const up=L.m>=TARE+L.W;L.beam+=((up?-4:4)-L.beam)*(1-Math.exp(-dt/0.12));
 L.T+=dt*0.0004;if(L.run)L.sw+=dt;L.Q=Q}
function draw(){
 const lv=L.hd.map((h,i)=>h+L.j[i]+FP.z[i]);let off=[];
 lv.forEach((h,i)=>{const hc=Math.max(0,Math.min(384,h)),y=H2Y(hc);TW[i].setAttribute('y',y);TW[i].setAttribute('height',392-y);if(h>380||h<0)off.push('h'+(i+1))});
 $('offscale').textContent=off.length?'Off scale: '+off.join(', ')+'. Use the air valve.':'';
 const R=Math.max(0,rotR(L.Q)+(L.Q>1e-6?L.rj:0)),fy=R2Y(R);
 $('float').setAttribute('d',`M566 ${fy} H584 L577 ${fy+14} H573 Z`);
 const fr=L.m/TANKMAX,ty=498-fr*206;$('tankw').setAttribute('y',ty);$('tankw').setAttribute('height',498-ty);
 $('stream').setAttribute('height',L.Q>2e-6?ty-290:0);
 const off2=-(performance.now()/1000*60*(L.Q/QMAX))%24;['flowline','outw','supw'].forEach(id=>{$(id).setAttribute('stroke-dashoffset',off2);});
 $('flowline').setAttribute('opacity',L.Q>1e-6?1:0);
 $('hand').setAttribute('transform',`rotate(${S.valve*0.9} 14 530)`);
 $('valvetx').textContent=S.valve+' % open';
 $('beam').setAttribute('transform',`rotate(${L.beam} 820 560)`);
 const up=L.beam<0;$('beamtx').textContent='beam '+(up?'up, on upper stop':'down, on lower stop');
 $('beamnote').textContent=(up?'Beam up':'Beam down')+(L.W?' · '+L.W.toFixed(1)+' kg hung':'');
 $('masstx').textContent=L.m>=TANKMAX-0.1?'full, open the drain':'';
 $('sw').textContent=L.sw.toFixed(2)+' s';$('temp').textContent=L.T.toFixed(1)+' °C';
 magDraw(L.sel<8?lv[L.sel]:R)}
function frame(t){const dt=Math.min(0.1,(t-(L.last||t))/1000)*L.speed;L.last=t;
 const n=Math.ceil(dt/0.05);for(let i=0;i<n;i++)step(dt/n);draw();requestAnimationFrame(frame)}

// ---------- controls ----------
$('valve').addEventListener('input',e=>{S.valve=+e.target.value;$('valveout').textContent=S.valve+' %';save()});
$('swgo').addEventListener('click',()=>{L.run=!L.run;$('swgo').textContent=L.run?'Stop':'Start'});
$('swreset').addEventListener('click',()=>{L.run=false;L.sw=0;$('swgo').textContent='Start'});
$('drainbtn').addEventListener('click',()=>{L.drain=!L.drain;$('drainbtn').textContent=L.drain?'Close drain valve':'Open drain valve';$('draintx').textContent='drain '+(L.drain?'open':'closed');$('drain').setAttribute('stroke',L.drain?'var(--steel)':'var(--acc)')});
const setW=()=>{L.W=(L.w1?13.6:0)+(L.w2?6.8:0);drawWeights()};
$('w136').addEventListener('click',()=>{L.w1=true;setW()});
$('w68').addEventListener('click',()=>{L.w2=true;setW()});
$('wclr').addEventListener('click',()=>{L.w1=L.w2=false;setW()});
[['airup',1],['airdn',-1]].forEach(([id,s])=>{const b=$(id),on=e=>{e.preventDefault();L.air=s},off=()=>{if(L.air){L.air=0;save()}};
 b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,off));
 b.addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter')on(e)});b.addEventListener('keyup',off)});
[1,5].forEach(s=>$('sp'+s).addEventListener('click',()=>{L.speed=s;$('sp1').classList.toggle('on',s==1);$('sp5').classList.toggle('on',s==5)}));
$('newrig').addEventListener('click',()=>{newRig(1+Math.floor(Math.random()*9999));save()});

// ---------- data table ----------
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return Number.isFinite(x)?x:NaN};
const isZero=r=>!(r.m>0&&r.t>0);
const HID=['h1','h2','h3','h4','h5','h6','h7','h8'];
function renderTable(){
 if(!S.rows.length){$('dt').innerHTML='<tbody><tr><td class="mute">No readings yet.</td></tr></tbody>';return}
 $('dt').innerHTML=`<thead><tr><th>Run</th><th>Valve</th><th>Rotameter</th><th>m (kg)</th><th>t (s)</th>${HID.map(h=>`<th>${h}</th>`).join('')}<th>T (°C)</th></tr></thead><tbody>`+
 S.rows.map((r,k)=>`<tr><td>${k+1}${r.ex?' <span class="tag">example</span>':''}${isZero(r)?' <span class="tag">zero</span>':''}</td><td>${r.valve} %</td><td>${fx(r.R,0)}</td><td>${fx(r.m,1)}</td><td>${fx(r.t,2)}</td>${r.h.map(h=>`<td>${fx(h,0)}</td>`).join('')}<td>${fx(r.T,1)}</td></tr>`).join('')+'</tbody>'}
$('rec').addEventListener('submit',e=>{e.preventDefault();
 const h=HID.map(i=>num($(i).value)),m=num($('mass').value),t=num($('tim').value),T=num($('tc').value),R=num($('rot').value);
 if(h.some(x=>!(x>=0&&x<=380))){$('recmsg').textContent='Enter all eight manometer readings in mm (0 to 380). If a tube is off scale, adjust the air valve first.';return}
 if(!(m>=0)||!(t>=0)||!(R>=0&&R<=270)){$('recmsg').textContent='Enter the rotameter reading, mass and time. Use 0 for all three in the zero-flow reading.';return}
 if(!(T>10&&T<50)){$('recmsg').textContent='Enter the water temperature in °C.';return}
 S.rows.push({valve:S.valve,R,m,t,h,T});save();renderTable();
 $('recmsg').textContent='Run '+S.rows.length+' added.';[...HID,'mass','tim','rot'].forEach(i=>$(i).value='')});
$('undo').addEventListener('click',()=>{S.rows.pop();save();renderTable()});
let clrArm=false;$('clr').addEventListener('click',()=>{if(!clrArm){clrArm=true;$('clr').textContent='Tap again to clear';setTimeout(()=>{clrArm=false;$('clr').textContent='Clear all'},3000);return}
 S.rows=[];save();renderTable();clrArm=false;$('clr').textContent='Clear all'});
window.CHE_DATA=()=>S.rows.length?['run,valve_pct,rotameter_mm,mass_kg,time_s,'+HID.map(h=>h+'_mm').join(',')+',temp_C',...S.rows.map((r,k)=>[k+1,r.valve,r.R,r.m,r.t,...r.h,r.T].join(','))].join('\n'):'';
$('copy').addEventListener('click',async()=>{const csv=['run,valve_pct,rotameter_mm,mass_kg,time_s,'+HID.map(h=>h+'_mm').join(',')+',temp_C',...S.rows.map((r,k)=>[k+1,r.valve,r.R,r.m,r.t,...r.h,r.T].join(','))].join('\n');
 try{await navigator.clipboard.writeText(csv);$('recmsg').textContent='Table copied. Paste it into Excel or your report.'}catch(e){$('recmsg').textContent='Copy was blocked by the browser. Select the table and copy it by hand.'}});
$('ex').addEventListener('click',()=>{const T=+L.T.toFixed(1),M=350-(levels(QMAX,T,0)[0]);
 S.rows.push({valve:0,R:0,m:0,t:0,h:FP.z.map(o=>Math.round(M+o+gauss()*0.5)),T,ex:1});
 [100,85,70,55,40,25,15].forEach(v=>{const Q=valveQ(v)*(1+gauss()*0.004),hh=levels(Q,T,M),m=13.6;
  S.rows.push({valve:v,R:Math.round(rotR(Q)+gauss()*1),m,t:+(m/(rhoT(T)*Q)+gauss()*0.2).toFixed(2),h:hh.map((x,i)=>Math.round(x+FP.z[i]+gauss()*1.2)),T,ex:1})});
 save();renderTable();$('recmsg').textContent='Example runs added from this rig with typical reading error. Mark them as examples in any report.'});

// ---------- analysis ----------
function zeroOff(){const z=S.rows.find(isZero);if(!z)return null;const m=z.h.reduce((a,b)=>a+b,0)/8;return z.h.map(x=>x-m)}
function calc(r,off){const h=r.h.map((x,i)=>(x-(off?off[i]:0))/1000),rho=rhoT(r.T),Q=r.m/(rho*r.t),nu=nuT(r.T);
 const V1=Q/A1,V2=Q/A2,V3=Q/A3,vh=V1*V1/(2*g),Re=V1*D1/nu;
 const dv=h[0]-h[1],dO=h[4]-h[5];
 const cv=Q/(AT*Math.sqrt(2*g*dv/(1-(AT/A1)**2))),co=Q/(AO*Math.sqrt(2*g*dO/(1-(AO/A2)**2)));
 const ke=(vh*(1-(A1/A2)**2)-(h[3]-h[2]))/vh,kb=((h[6]-h[7])-(V3*V3-V2*V2)/(2*g))/vh;
 return{Q,Re,V1,vh,dv,dO,cv,co,lv:(h[0]-h[2])/vh,lo:(h[4]-h[6])/vh,ke,kb,R:r.R}}
function runs(){return S.rows.map((r,k)=>({k,r})).filter(o=>!isZero(o.r))}
const SHOWCV=()=>window.CHE&&CHE.showCheckValues?CHE.showCheckValues():true;
let LAST=null;
function renderAnalysis(){
 const R=runs();$('empty').style.display=R.length?'none':'block';$('ana').style.display=R.length?'block':'none';if(!R.length)return;
 const off=zeroOff(),C=R.map(o=>({k:o.k,...calc(o.r,off)}));
 const cur=$('crun').value;$('crun').innerHTML=R.map(o=>`<option value="${o.k}">Run ${o.k+1} (${o.r.valve} %)</option>`).join('');if(cur&&R.some(o=>o.k==cur))$('crun').value=cur;
 $('cvals').style.display=SHOWCV()?'block':'none';
 $('zinfo').textContent=off?'Tube offsets from your zero-flow reading have been subtracted: '+off.map(x=>x.toFixed(1)).join(', ')+' mm.':'No zero-flow reading recorded, so no offset correction is applied.';
 $('ct').innerHTML='<thead><tr><th>Run</th><th>Q (L/s)</th><th>V₁ (m/s)</th><th>Re</th><th>Rotameter</th><th>Δh V (mm)</th><th>Cd V</th><th>Δh O (mm)</th><th>Cd O</th><th>Loss V / V₁²/2g</th><th>Loss O / V₁²/2g</th><th>Ke</th><th>Kb</th></tr></thead><tbody>'+
 C.map(c=>`<tr><td>${c.k+1}</td><td>${fx(c.Q*1000,4)}</td><td>${fx(c.V1,3)}</td><td>${fx(c.Re,0)}</td><td>${fx(c.R,0)}</td><td>${fx(c.dv*1000,0)}</td><td>${fx(c.cv,3)}</td><td>${fx(c.dO*1000,0)}</td><td>${fx(c.co,3)}</td><td>${fx(c.lv,2)}</td><td>${fx(c.lo,2)}</td><td>${fx(c.ke,2)}</td><td>${fx(c.kb,2)}</td></tr>`).join('')+'</tbody>';
 const hi=C.slice().sort((a,b)=>b.Q-a.Q).slice(0,3),mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const items=[['Venturi loss',mean(hi.map(c=>c.lv)),'× V₁²/2g'],['Orifice loss',mean(hi.map(c=>c.lo)),'× V₁²/2g'],['Ke',mean(hi.map(c=>c.ke)),'enlargement'],['Kb',mean(hi.map(c=>c.kb)),'90° bend']];
 $('loss').innerHTML=items.map(([n,v,u])=>`<div><span>${n}</span><b>${fx(v,2)}</b><span>${u}</span></div>`).join('');
 $('lossnote').textContent=`Mean of your ${hi.length} highest-flow run${hi.length>1?'s':''}. Low flows give small, noisy differences, which is why the handout asks for a high-flow set.`;
 LAST={C};drawPlots()}
function ticks(a,b,n){const st=10**Math.floor(Math.log10((b-a)/n)),m=[1,2,5,10].find(m=>(b-a)/(st*m)<=n)*st;const out=[];for(let v=Math.ceil(a/m)*m;v<=b+1e-12;v+=m)out.push(+v.toPrecision(10));return out}
function plot(svg,sets,xl,yl,o={}){
 const W=svg.clientWidth||500,H=300,m={l:58,r:16,t:14,b:46};svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
 const pts=sets.flatMap(s=>s.pts).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));if(!pts.length)return;
 let x0=o.x0??Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=o.y0??Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
 const px=(x1-x0)*0.06||1,py=(y1-y0)*0.08||0.05;if(o.x0==null)x0-=px;x1+=px;if(o.y0==null)y0-=py;y1+=py;
 const X=x=>m.l+(x-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>H-m.b-(y-y0)/(y1-y0)*(H-m.t-m.b);
 const xt=ticks(x0,x1,Math.max(3,Math.floor(W/110))),yt=ticks(y0,y1,5);
 yt.forEach(v=>{el('line',{x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v),stroke:'var(--line)'},svg);el('text',{x:m.l-8,y:Y(v)+4,'font-size':13,'text-anchor':'end',fill:'var(--mute)'},svg).textContent=o.fy?o.fy(v):v});
 xt.forEach(v=>el('text',{x:X(v),y:H-m.b+18,'font-size':13,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=o.fx?o.fx(v):v);
 el('line',{x1:m.l,x2:W-m.r,y1:H-m.b,y2:H-m.b,stroke:'var(--mute)'},svg);
 el('text',{x:(m.l+W-m.r)/2,y:H-6,'font-size':13,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=xl;
 el('text',{x:14,y:(m.t+H-m.b)/2,'font-size':13,'text-anchor':'middle',fill:'var(--mute)',transform:`rotate(-90 14 ${(m.t+H-m.b)/2})`},svg).textContent=yl;
 sets.forEach(s=>{if(s.line)el('path',{d:s.line.map((p,i)=>(i?'L':'M')+X(p[0])+' '+Y(p[1])).join(' '),fill:'none',stroke:s.c,'stroke-width':1.6,'stroke-dasharray':'5 4'},svg);
  s.pts.forEach(p=>el('circle',{cx:X(p[0]),cy:Y(p[1]),r:5,fill:s.c},svg));
  const sp=s.pts.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])).sort((a,b)=>a[0]-b[0]),lp=sp[Math.floor(sp.length*0.55)];
  if(lp&&s.n)el('text',{x:X(lp[0])+(s.below?10:-10),y:Y(lp[1])+(s.below?26:-16),'font-size':14,'font-weight':700,'text-anchor':s.below?'start':'end',fill:s.c},svg).textContent=s.n})}
function drawPlots(){if(!LAST||!$('v-analysis').classList.contains('on'))return;const C=LAST.C;
 const fit0=p=>{p=p.filter(q=>Number.isFinite(q[0])&&Number.isFinite(q[1]));return p.reduce((a,q)=>a+q[0]*q[1],0)/p.reduce((a,q)=>a+q[0]*q[0],0)};
 const pv=C.map(c=>[Math.sqrt(c.dv*1000),c.Q*1000]),po=C.map(c=>[Math.sqrt(c.dO*1000),c.Q*1000]),kv=fit0(pv),ko=fit0(po);
 const xm=Math.max(...pv.concat(po).map(p=>p[0]).filter(Number.isFinite));
 plot($('p2'),[{n:'Venturi',c:'var(--water)',pts:pv,line:[[0,0],[xm*1.06,kv*xm*1.06]],below:true},{n:'Orifice',c:'var(--acc)',pts:po,line:[[0,0],[xm*1.06,ko*xm*1.06]]}],'√Δh (mm H₂O)^½','Q (10⁻³ m³/s)',{x0:0,y0:0});
 const cdS=(k,A,b)=>k*1e-3/(A*Math.sqrt(2*g*1e-3/(1-b**4)));
 $('slopes').textContent=`Lines through the origin give Cd = ${fx(cdS(kv,AT,BV),3)} for the Venturi and ${fx(cdS(ko,AO,BO),3)} for the orifice.`;
 plot($('p1'),[{n:'Venturi',c:'var(--water)',pts:C.map(c=>[c.Re,c.cv])},{n:'Orifice',c:'var(--acc)',pts:C.map(c=>[c.Re,c.co])}],'Reynolds number at 25.4 mm inlet','Cd',{fx:v=>(v/1000)+'k'});
 const pr=C.map(c=>[c.R,c.Q*1000]).filter(p=>p[0]>0);
 if(pr.length>=2){const n=pr.length,sx=pr.reduce((a,p)=>a+p[0],0),sy=pr.reduce((a,p)=>a+p[1],0),sxx=pr.reduce((a,p)=>a+p[0]*p[0],0),sxy=pr.reduce((a,p)=>a+p[0]*p[1],0),b=(n*sxy-sx*sy)/(n*sxx-sx*sx),a=(sy-b*sx)/n;
  const xs=pr.map(p=>p[0]);plot($('p3'),[{c:'var(--band)',pts:pr,line:[[Math.min(...xs),a+b*Math.min(...xs)],[Math.max(...xs),a+b*Math.max(...xs)]]}],'Rotameter reading (mm)','Q (L/s)',{x0:0,y0:0});
  $('rotfit').textContent=`Straight-line fit: Q = ${fx(b*1000,3)} × 10⁻³ × reading ${a<0?'−':'+'} ${fx(Math.abs(a),4)} L/s.`}
 else{$('p3').innerHTML='';$('rotfit').textContent='Record rotameter readings on at least two runs for a calibration line.'}}
const plotRO=new ResizeObserver(()=>drawPlots());plotRO.observe($('p1'));
$('chk').addEventListener('click',()=>{const k=+$('crun').value,r=S.rows[k];if(!r)return;
 const a=calc(r,zeroOff()),b=calc(r,null),items=[['Q','cq',x=>x.Q*1000,0.02],['Re','cre',x=>x.Re,0.03],['Cd Venturi','ccv',x=>x.cv,0.02],['Cd orifice','cco',x=>x.co,0.02],['Ke','cke',x=>x.ke,0.10],['Kb','ckb',x=>x.kb,0.10]];
 $('chkout').innerHTML=items.map(([n,id,f,tol])=>{const v=num($(id).value);if(!Number.isFinite(v))return `<p style="margin:4px 0">${n}: <span class="mute">not entered</span></p>`;
  const e=Math.min(Math.abs(v-f(a))/Math.abs(f(a)),Math.abs(v-f(b))/Math.abs(f(b)));
  return `<p style="margin:4px 0">${n}: ${e<=tol?'<span class="ok">correct</span>':`<span class="bad">off by ${fx(e*100,1)} %</span>`}</p>`}).join('')});

// ---------- quizzes ----------
/* Quizzes: quiz.js and the shared engine in che2003.js. */
function renderQuiz(){}

// ---------- routing ----------
const VIEWS=['prelab','rig','analysis','postlab'];
function route(){const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'rig';
 VIEWS.forEach(n=>$('v-'+n).classList.toggle('on',n==v));
 document.querySelectorAll('#tabs a').forEach(a=>{if(a.getAttribute('href')=='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(v=='analysis')renderAnalysis()}
addEventListener('hashchange',route);

// ---------- boot ----------
function start(d){const s=(d&&d.rows)?d:load();
 if(s){S={...S,...s,quiz:{pre:{},post:{},...(s.quiz||{})}}}
 newRig(S.seed||1+Math.floor(Math.random()*9999),true);
 $('valve').value=S.valve;$('valveout').textContent=S.valve+' %';
 pick(0);drawWeights();renderTable();renderQuiz('pre');renderQuiz('post');route();save();
 requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
