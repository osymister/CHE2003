{
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const G=9.784,DS=0.021,AS=Math.PI*DS*DS/4,PSI=6894.757,ZG=0.78,ETA_CM=0.85,LAB='u3p';
const KEY='che2003-pump-v1';
const fx=(x,n)=>Number.isFinite(x)?x.toFixed(n):'–';
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function el(tag,at,parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent&&parent.appendChild(e);return e}

// ---------- water properties (lab manual table) ----------
const WT=[[0,999.9,1.792,1.792,588],[5,1000.0,1.519,1.519,882],[10,999.7,1.308,1.308,1176],[15,999.1,1.140,1.141,1666],[20,998.2,1.005,1.007,2447],[30,995.7,0.801,0.804,4297],[40,992.2,0.656,0.661,7400],[50,988.1,0.549,0.556,12220],[60,983.2,0.469,0.477,19600],[70,977.8,0.406,0.415,30700],[80,971.8,0.357,0.367,46400],[90,965.3,0.317,0.328,68200],[100,958.4,0.284,0.296,97500]];
function wprop(T,c){T=Math.max(0,Math.min(100,T));let i=0;while(i<WT.length-2&&WT[i+1][0]<T)i++;const a=WT[i],b=WT[i+1],f=(T-a[0])/(b[0]-a[0]);return a[c]+(b[c]-a[c])*f}
const rhoT=T=>wprop(T,1),pvT=T=>wprop(T,4);
$('props').innerHTML=WT.map(r=>`<tr><td>${r[0]}</td><td>${r[1].toFixed(1)}</td><td>${r[2].toFixed(3)}</td><td>${r[3].toFixed(3)}</td><td>${r[4]}</td></tr>`).join('');

// ---------- pump and system model (Q in L/s, N in rps) ----------
/* fitted to UTech class data (P6100 bench, 2024 to 2026): shut-off about 7 to 7.5 psi at 60 rps and 10 psi at 70 rps, run-out 0.42 and 0.56 L/s, peak overall efficiency 21 to 23 % */
const h0=7.9,h1=-2.15,h2=8.42,p0=48.5,p1=125,p2=0,HST=1.0,KP=9.6,ZS=0.25,KSUC=2.5;
let FP;
function rigFrom(seed){const r=mulberry(seed),u=(a,b)=>a+(b-a)*r();
 return{fh:u(.97,1.03),fp:u(.97,1.03),ecm:u(.83,.87),z1:u(-.01,.01),z2:u(-.4,.4),kr:u(.93,1.05),ro:u(.25,.45),kw:u(.95,1.05),T0:u(25,29)}}
const headQ=(Q,N)=>{const r=N/70;return FP.fh*(h0*r*r+h1*r*Q-h2*Q*Q)};
const shaftW=(Q,N)=>{if(N<1)return 0;const r=N/70;return Math.max(0,FP.fp*(p0*r**3+p1*r*r*Q-p2*r*Q*Q)*(70/N)**0.06)};
const sysK=v=>v<=0?Infinity:KP/((v/100)**1.3)**2;
function opQ(N,v){const K=sysK(v);if(!isFinite(K)||N<1)return 0;const r=N/70,a=FP.fh*h2+K,b=FP.fh*h1*r,c=FP.fh*h0*r*r-HST;if(c<=0)return 0;return(b+Math.sqrt(b*b+4*a*c))/(2*a)}
function gaugesTrue(Q,N,T){const rho=rhoT(T),v=Q/1000/AS,P1=(rho*G*ZS-KSUC*rho*v*v/2)/1e5;
 const P2=(P1*1e5+rho*G*headQ(Q,N)-rho*G*ZG)/PSI;return{P1,P2:N<1&&Q<=0?(P1*1e5+rho*G*0-rho*G*ZG)/PSI:P2}}
const slipN=(knob,Q,N)=>knob*(1-0.05*shaftW(Q,N)/150);
const qToH=Qlpm=>Qlpm<=0?0:1000*(Qlpm/60000/1.392)**0.4; // mm over a 90° notch

// ---------- state ----------
let S={seed:0,valve:0,knob:50,on:true,rows:[],quiz:{pre:{},post:{}},spSel:70};
const L={N:0,Q:0,Qc:0,n:0,V:0,ball:true,T:27,sw:0,run:false,speed:1,last:0,j1:0,j2:0,jr:0,jw:0,nd:0,wd:0,tN:0,tW:0,ang:0,zsel:0,zc:null};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function newRig(seed){S.seed=seed;FP=rigFrom(seed);L.T=FP.T0;$('rigid').textContent=String(seed).padStart(4,'0')}

// ---------- static drawing ----------
const GA={g1:{cx:330,cy:440,r:32,min:-1,max:1,minor:0.02,mid:0.1,lab:0.2,d:1,unit:'bar',title:'P₁ suction'},
          g2:{cx:160,cy:410,r:32,min:0,max:60,minor:1,mid:5,lab:10,d:0,unit:'psi',title:'P₂ delivery'}};
const gAng=(g,v)=>(-135+270*(v-g.min)/(g.max-g.min))*Math.PI/180;
const gPt=(g,a,R)=>[g.cx+R*Math.sin(a),g.cy-R*Math.cos(a)];
for(const id in GA){const g=GA[id],grp=$(id);
 el('circle',{cx:g.cx,cy:g.cy,r:g.r+3,fill:'var(--steel)'},grp);el('circle',{cx:g.cx,cy:g.cy,r:g.r,fill:'#fbfbf7',stroke:'#333','stroke-width':.6},grp);
 const n=Math.round((g.max-g.min)/g.minor);
 for(let i=0;i<=n;i++){const v=g.min+i*g.minor,a=gAng(g,v),isL=Math.abs(v/g.lab-Math.round(v/g.lab))<1e-6,isM=Math.abs(v/g.mid-Math.round(v/g.mid))<1e-6;
  const [x1,y1]=gPt(g,a,g.r-1),[x2,y2]=gPt(g,a,g.r-(isL?5:isM?3.8:2.4));el('line',{x1,y1,x2,y2,stroke:'#222','stroke-width':isL?.45:.22},grp);
  if(isL){const [tx,ty]=gPt(g,a,g.r-8.5);el('text',{x:tx,y:ty+1.4,'font-size':3.6,'text-anchor':'middle',fill:'#222'},grp).textContent=(Math.abs(v)<1e-9?0:v).toFixed(g.d)}}
 el('text',{x:g.cx,y:g.cy+12,'font-size':5,'text-anchor':'middle',fill:'#444'},grp).textContent=g.unit;
 g.nd=el('line',{x1:g.cx,y1:g.cy,x2:g.cx,y2:g.cy-g.r+3,stroke:'#c0102f','stroke-width':.4,'stroke-linecap':'round'},grp);
 el('circle',{cx:g.cx,cy:g.cy,r:2.2,fill:'#222'},grp);
 el('text',{x:g.cx,y:g.cy+g.r+16,'font-size':13,'text-anchor':'middle',fill:'var(--ink)'},grp).textContent=g.title}
const rotY=v=>270-v*34;
{const sc=$('rotsc');for(let i=0;i<=50;i++){const v=i/10,y=rotY(v),isL=i%5==0;el('line',{x1:274,x2:isL?281:278,y1:y,y2:y,stroke:'var(--ink)','stroke-width':isL?.5:.25},sc);if(isL)el('text',{x:282.5,y:y+1.5,'font-size':4.2,fill:'var(--ink)'},sc).textContent=v.toFixed(1)}}
const vY=Qlpm=>128-qToH(Qlpm)*1.5;
{const sc=$('vsc');el('line',{x1:716,x2:716,y1:24,y2:128,stroke:'var(--ink)','stroke-width':.4},sc);
 for(let q=0;q<=90;q+=5){const y=vY(q),isL=q%10==0;el('line',{x1:716,x2:isL?724:720,y1:y,y2:y,stroke:'var(--ink)','stroke-width':isL?.5:.3},sc);if(isL)el('text',{x:726,y:y+1.5,'font-size':4.2,fill:'var(--ink)'},sc).textContent=q}}
const tY=V=>V<=10?460-V*9:370-(V-10)*6;
{const sc=$('tsc');for(let i=0;i<=50;i++){const V=i*0.2,y=tY(V),isL=i%5==0;el('line',{x1:928,x2:isL?936:932,y1:y,y2:y,stroke:'var(--ink)','stroke-width':isL?.5:.25},sc);if(isL)el('text',{x:937.5,y:y+1.5,'font-size':4.2,fill:'var(--ink)'},sc).textContent=V.toFixed(0)}
 for(let i=1;i<=70;i++){const V=10+i*0.5,y=tY(V),isL=i%10==0,isM=i%2==0;el('line',{x1:928,x2:isL?936:isM?933:931,y1:y,y2:y,stroke:'var(--ink)','stroke-width':isL?.5:.25},sc);if(isL)el('text',{x:937.5,y:y+1.5,'font-size':4.2,fill:'var(--ink)'},sc).textContent=V.toFixed(0)}}

// ---------- close-up viewer ----------
const ZI=[{n:'P₁ gauge',note:'Suction gauge, bar. Read where the needle crosses the scale.'},{n:'P₂ gauge',note:'Delivery gauge, psi.'},{n:'Rotameter',note:'Read at the top edge of the float, m³/h.'},{n:'V-notch',note:'Channel level against the V-notch scale, L/min.'},{n:'Tank',note:'Sight glass, litres. 0.2 L steps below 10 L, 0.5 L above.'}];
$('zbtns').innerHTML=ZI.map((z,i)=>`<button data-z="${i}" style="min-height:40px;padding:6px 10px">${z.n}</button>`).join('');
$('zbtns').addEventListener('click',e=>{const b=e.target.closest('button[data-z]');if(b)zpick(+b.dataset.z)});
function zpick(i){L.zsel=i;L.zc=null;[...$('zbtns').children].forEach((b,k)=>b.classList.toggle('on',k==i));$('zoomnote').textContent=ZI[i].note}
function zfocus(p){const w=40,h=46;if(!L.zc||Math.abs(p[0]-L.zc[0])>w*0.3||Math.abs(p[1]-L.zc[1])>h*0.3){L.zc=p;$('zoom').setAttribute('viewBox',`${p[0]-w/2} ${p[1]-h/2} ${w} ${h}`)}}

// ---------- simulation ----------
let DISP={P1:0,P2:0,rot:0,wlev:0};
function step(dt){
 const knob=S.on?S.knob:0,Nt=slipN(knob,L.Q,L.N);L.N+=(Nt-L.N)*(1-Math.exp(-dt/(S.on?1.0:2.5)));if(L.N<0.05&&!S.on)L.N=0;
 const Qt=opQ(L.N,S.valve);L.Q+=(Qt-L.Q)*(1-Math.exp(-dt/0.6));
 L.n+=-L.n*dt/0.8+0.004*Math.sqrt(2*dt/0.8)*gauss();
 const Q=Math.max(0,L.Q*(1+L.n)),qn=Math.min(1,Q/0.6);L.Qi=Q;
 L.Qc+=(Q-L.Qc)*(1-Math.exp(-dt/4));
 const ou=(x,tau,amp)=>x-x*dt/tau+amp*Math.sqrt(2*dt/tau)*gauss();
 L.j1=ou(L.j1,.25,.003+.006*qn);L.j2=ou(L.j2,.25,.12+.3*qn);L.jr=ou(L.jr,.4,.015+.035*qn);L.jw=ou(L.jw,.6,.3);
 const gt=gaugesTrue(Q,L.N,L.T);
 DISP.P1=gt.P1+FP.z1+L.j1;DISP.P2=Math.max(-.5,gt.P2+FP.z2+L.j2);DISP.rot=Math.max(0,FP.kr*(Q*3.6-FP.ro)+(Q*3.6>FP.ro?L.jr:0));
 DISP.wlev=Math.max(0,qToH(L.Qc*60*FP.kw)+(L.Qc>0.02?L.jw:0));
 const inflow=L.Qc;L.V=L.ball?Math.max(0,L.V+inflow*dt-2.5*dt):Math.min(45,L.V+inflow*dt);
 L.Wi=shaftW(Q,L.N)/FP.ecm;L.T+=dt*L.Wi/(120*4180);
 L.tN+=dt;if(L.tN>0.5){L.tN=0;L.nd=Math.max(0,L.N+(L.N>1?gauss()*0.08:0))}
 L.tW+=dt;if(L.tW>0.7){L.tW=0;L.wd=Math.max(0,Math.round(L.Wi*(1+gauss()*0.004)))}
 if(L.run)L.sw+=dt;L.ang=(L.ang+dt*Math.min(L.N,80)*9)%360}
function draw(){
 for(const id in GA){const g=GA[id],v=Math.max(g.min-.02*(g.max-g.min),Math.min(g.max+.02*(g.max-g.min),id=='g1'?DISP.P1:DISP.P2)),a=gAng(g,v),[x,y]=gPt(g,a,g.r-2);g.nd.setAttribute('x2',x);g.nd.setAttribute('y2',y);g.tip=gPt(g,a,g.r-7)}
 const fy=rotY(Math.min(5.1,DISP.rot));$('float').setAttribute('d',`M250 ${fy} H270 L264 ${fy+12} H256 Z`);
 const wy=128-DISP.wlev*1.5;$('vlev').setAttribute('y',wy);$('vlev').setAttribute('height',Math.max(0,130-wy));
 $('chw').setAttribute('y',112-DISP.wlev*0.25);$('chw').setAttribute('height',16+DISP.wlev*0.25);
 const ty=tY(L.V);$('tankw').setAttribute('y',ty);$('tankw').setAttribute('height',460-ty);$('sightw').setAttribute('y',ty);$('sightw').setAttribute('height',460-ty);
 $('fall').setAttribute('height',L.Qc>0.01?Math.max(0,ty-132):0);$('fall').setAttribute('width',2+6*Math.min(1,L.Qc/1.3));
 $('nappe').setAttribute('d',L.Qc>0.01?`M766 ${110-DISP.wlev*.25} q10 4 12 22 h-6 q-2 -14 -6 -16 Z`:'');
 $('drain').setAttribute('height',L.ball&&L.V>0.05?15:0);
 const off=-(performance.now()/1000*60*Math.min(1,L.Qi/1.3))%24;['sucw','delw'].forEach(i=>{$(i).setAttribute('stroke-dashoffset',off);$(i).setAttribute('opacity',L.Qi>0.01?1:0.85)});
 $('imp').setAttribute('transform',`rotate(${L.ang} 260 525)`);
 $('hand').setAttribute('transform',`rotate(${S.valve*0.9} 304 315)`);$('valvetx').textContent=S.valve+' % open';
 $('nd').textContent=L.nd.toFixed(1);$('wd').textContent=L.wd;
 $('sw').textContent=L.sw.toFixed(2)+' s';$('temp').textContent=L.T.toFixed(1)+' °C';
 const z=L.zsel;zfocus(z==0?GA.g1.tip:z==1?GA.g2.tip:z==2?[268,fy]:z==3?[722,wy]:[928,ty])}
function frame(t){const dt=Math.min(0.1,(t-(L.last||t))/1000)*L.speed;L.last=t;const n=Math.ceil(dt/0.05);for(let i=0;i<n;i++)step(dt/n);draw();requestAnimationFrame(frame)}

// ---------- controls ----------
function setKnob(v){S.knob=Math.max(0,Math.min(100,Math.round(v*10)/10));$('knob').value=S.knob;$('knobout').textContent=S.knob.toFixed(1);save()}
function setValve(v){S.valve=Math.max(0,Math.min(100,Math.round(v)));$('valve').value=S.valve;$('valveout').textContent=S.valve+' %';save()}
$('knob').addEventListener('input',e=>setKnob(+e.target.value));
$('valve').addEventListener('input',e=>setValve(+e.target.value));
document.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>setKnob(S.knob+ +b.dataset.k)));
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>setValve(S.valve+ +b.dataset.v)));
$('swgo').addEventListener('click',()=>{L.run=!L.run;$('swgo').textContent=L.run?'Stop':'Start'});
$('swreset').addEventListener('click',()=>{L.run=false;L.sw=0;$('swgo').textContent='Start'});
$('ballbtn').addEventListener('click',()=>{L.ball=!L.ball;$('ballbtn').textContent=L.ball?'Close ball valve':'Open ball valve';$('balltx').textContent='ball valve '+(L.ball?'open':'closed');$('ball').setAttribute('fill',L.ball?'var(--steel)':'var(--acc)')});
$('pwr').addEventListener('click',()=>{S.on=!S.on;$('pwr').textContent=S.on?'Running':'Stopped';$('pwr').classList.toggle('on',S.on);save()});
[1,5].forEach(s=>$('sp'+s).addEventListener('click',()=>{L.speed=s;$('sp1').classList.toggle('on',s==1);$('sp5').classList.toggle('on',s==5)}));
$('newrig').addEventListener('click',()=>{newRig(1+Math.floor(Math.random()*9999));save()});

// ---------- data table ----------
const num=v=>{const s=String(v).trim();if(!s)return NaN;const x=parseFloat(s.replace(',','.'));return Number.isFinite(x)?x:NaN};
const F=['fN','fV','ft1','ft2','fR','fW','fP1','fP2','fWi','fT'];
function renderTable(){
 if(!S.rows.length){$('dt').innerHTML='<tbody><tr><td class="mute">No readings yet.</td></tr></tbody>';return}
 $('dt').innerHTML=`<thead><tr><th>Run</th><th>Valve</th><th>N (rps)</th><th>V (L)</th><th>t₁ (s)</th><th>t₂ (s)</th><th>Rot (m³/h)</th><th>V-notch (L/min)</th><th>P₁ (bar)</th><th>P₂ (psi)</th><th>Wᵢ (W)</th><th>T (°C)</th></tr></thead><tbody>`+
 S.rows.map((r,k)=>`<tr><td>${k+1}${r.ex?' <span class="tag">example</span>':''}${r.V>0?'':' <span class="tag">shut-off</span>'}</td><td>${r.valve} %</td><td>${fx(r.N,1)}</td><td>${fx(r.V,1)}</td><td>${fx(r.t1,2)}</td><td>${fx(r.t2,2)}</td><td>${fx(r.R,2)}</td><td>${fx(r.W,0)}</td><td>${fx(r.P1,2)}</td><td>${fx(r.P2,1)}</td><td>${fx(r.Wi,0)}</td><td>${fx(r.T,1)}</td></tr>`).join('')+'</tbody>'}
$('rec').addEventListener('submit',e=>{e.preventDefault();
 const [N,V,t1,t2,R,W,P1,P2,Wi,T]=F.map(i=>num($(i).value)),msg=t=>$('recmsg').textContent=t;
 if(!(N>0&&N<120))return msg('Enter the pump speed from the P6102 display, in rps.');
 if(!(V>=0&&V<=45))return msg('Enter the volume collected in litres (0 for a shut-off reading).');
 if(V>0&&!(t1>0))return msg('Enter at least one timing for the volume collected.');
 if(!(P1>=-1&&P1<=1))return msg('Enter the suction gauge reading P₁ in bar (−1 to 1).');
 if(!(P2>=0&&P2<=60))return msg('Enter the delivery gauge reading P₂ in psi (0 to 60).');
 if(!(Wi>0))return msg('Enter the wattmeter reading in W.');
 if(!(T>10&&T<60))return msg('Enter the water temperature in °C.');
 S.rows.push({valve:S.valve,N,V,t1:V>0?t1:NaN,t2:V>0&&t2>0?t2:NaN,R:R>=0?R:NaN,W:W>=0?W:NaN,P1,P2,Wi,T});save();renderTable();
 msg('Run '+S.rows.length+' added.');F.slice(1,9).forEach(i=>$(i).value='');$('fN').value=N;$('fT').value=T});
$('undo').addEventListener('click',()=>{S.rows.pop();save();renderTable()});
let clrArm=false;$('clr').addEventListener('click',()=>{if(!clrArm){clrArm=true;$('clr').textContent='Tap again to clear';setTimeout(()=>{clrArm=false;$('clr').textContent='Clear all'},3000);return}
 S.rows=[];save();renderTable();clrArm=false;$('clr').textContent='Clear all'});
window.CHE_DATA=()=>S.rows.length?['run,valve_pct,speed_rps,volume_L,time1_s,time2_s,rotameter_m3h,vnotch_Lmin,P1_bar,P2_psi,Wi_W,temp_C',...S.rows.map((r,k)=>[k+1,r.valve,r.N,r.V,r.t1,r.t2,r.R,r.W,r.P1,r.P2,r.Wi,r.T].map(x=>Number.isFinite(x)||typeof x=='number'&&!isNaN(x)?x:'').join(','))].join('\n'):'';
$('copy').addEventListener('click',async()=>{const csv=['run,valve_pct,speed_rps,volume_L,time1_s,time2_s,rotameter_m3h,vnotch_Lmin,P1_bar,P2_psi,Wi_W,temp_C',...S.rows.map((r,k)=>[k+1,r.valve,r.N,r.V,r.t1,r.t2,r.R,r.W,r.P1,r.P2,r.Wi,r.T].map(x=>Number.isFinite(x)||typeof x=='number'&&!isNaN(x)?x:'').join(','))].join('\n');
 try{await navigator.clipboard.writeText(csv);$('recmsg').textContent='Table copied. Paste it into Excel or your report.'}catch(e){$('recmsg').textContent='Copy was blocked by the browser. Select the table and copy it by hand.'}});
// example data: follows the manual's procedure at 60, 70 and 80 rps
function knobFor(Nt,v){let k=Nt;for(let i=0;i<30;i++){const Q=opQ(Nt,v);k=Nt/(1-0.05*shaftW(Q,Nt)/400)}return k}
function valveForP2(Nt,P2t,T){let lo=1,hi=100;for(let i=0;i<30;i++){const m=(lo+hi)/2,p=gaugesTrue(opQ(Nt,m),Nt,T).P2;if(p>P2t)lo=m;else hi=m}return Math.round((lo+hi)/2)}
$('ex').addEventListener('click',()=>{const r=(x,s)=>Math.round(x/s)*s;let T=+L.T.toFixed(1);
 [60,70,80].forEach(Nt=>{const pS=gaugesTrue(0,Nt,T).P2,pO=gaugesTrue(opQ(Nt,100),Nt,T).P2,dp=pS-pO;
  [0,.1,.18,.26,.34,.42,.5,.62,.75,.88,1].forEach(f=>{const v=f==0?0:f==1?100:valveForP2(Nt,pS-f*dp,T),Q=opQ(Nt,v)*(1+gauss()*0.004),N=Nt+gauss()*0.15,gt=gaugesTrue(Q,N,T);
   const V=Q<=0?0:Q<0.35?5:Q<0.7?10:20,tt=()=>+(V/Q+gauss()*0.2).toFixed(2);
   S.rows.push({valve:v,N:r(N,.1),V,t1:V?tt():NaN,t2:V?tt():NaN,R:Q>0?+Math.max(0,r(FP.kr*Q*3.6+gauss()*.03,.05)).toFixed(2):0,W:Q>0?Math.max(0,Math.round(Q*60*FP.kw+gauss()*1.5)):0,
    P1:+r(gt.P1+FP.z1+gauss()*.004,.01).toFixed(2),P2:+r(gt.P2+FP.z2+gauss()*.25,.5).toFixed(1),Wi:Math.round(shaftW(Q,N)/FP.ecm*(1+gauss()*.006)),T,ex:1})});
  T=+(T+0.4).toFixed(1)});
 save();renderTable();$('recmsg').textContent='Example runs at 60, 70 and 80 rps added from this rig with typical reading error. Mark them as examples in any report.'});

// ---------- analysis ----------
const SPEEDS=[60,70,80],SC={60:'var(--water)',70:'var(--acc)',80:'#d98200'};
function calc(r){const ts=[r.t1,r.t2].filter(t=>t>0),t=ts.length?ts.reduce((a,b)=>a+b)/ts.length:NaN,Q=r.V>0?r.V/t:0;
 const rho=rhoT(r.T),dP=(r.P2*PSI/1e5+0.076-r.P1),Hm=dP*1e5/(rho*G),Wh=dP*1e5*Q/1000,Wsh=ETA_CM*r.Wi,eta=Wh/Wsh;
 const v1=Q/1000/AS,npsh=((1+r.P1)*1e5-pvT(r.T))/(rho*G)+v1*v1/(2*G);
 const grp=SPEEDS.find(s=>Math.abs(r.N-s)<=3)||null;
 return{Q,t,dP,Hm,Wh,Wsh,eta,npsh,grp,rho,Qr:r.R/3.6,Qw:r.W/60,N:r.N}}
function lsq(pts,cols){// least squares y = sum c_i f_i(x)
 const n=cols.length,A=Array.from({length:n},()=>Array(n+1).fill(0));
 pts.forEach(([x,y])=>{const f=cols.map(c=>c(x));for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=f[i]*f[j];A[i][n]+=f[i]*y}});
 for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];if(Math.abs(A[i][i])<1e-12)return null;
  for(let k=0;k<n;k++)if(k!=i){const m=A[k][i]/A[i][i];for(let j=i;j<=n;j++)A[k][j]-=m*A[i][j]}}
 return A.map((r,i)=>r[n]/r[i])}
const quad=pts=>{const c=pts.length>=3?lsq(pts,[x=>1,x=>x,x=>x*x]):null;return c&&(x=>c[0]+c[1]*x+c[2]*x*x)};
function groups(C){const o={};SPEEDS.forEach(s=>{const g=C.filter(c=>c.grp==s);if(g.length)o[s]={rows:g,N:g.reduce((a,c)=>a+c.N,0)/g.length,
 Hf:quad(g.map(c=>[c.Q,c.Hm])),etaC:(()=>{const p=g.filter(c=>c.Q>0).map(c=>[c.Q,c.eta]);return p.length>=3?lsq(p,[x=>x,x=>x*x]):null})(),
 P1f:(()=>{const p=g.map(c=>[c.Q,c.r.P1]);return p.length>=2?lsq(p,[x=>1,x=>x*x]):null})(),Qmax:Math.max(...g.map(c=>c.Q))}});return o}
function bepOf(gr){if(!gr||!gr.etaC)return null;const[a,b]=gr.etaC;let Q,e;if(b<0){Q=-a/(2*b);e=-a*a/(4*b)}if(!(b<0)||Q>gr.Qmax*1.1||Q<0){const best=gr.rows.filter(c=>c.Q>0).sort((x,y)=>y.eta-x.eta)[0];Q=best.Q;e=best.eta}
 return{Q,eta:e,H:gr.Hf?gr.Hf(Q):NaN}}
let LAST=null;
function renderAnalysis(){
 const R=S.rows.map((r,k)=>({k,r,...calc(r)}));$('empty').style.display=R.length?'none':'block';$('ana').style.display=R.length?'block':'none';if(!R.length)return;
 const cur=$('crun').value;$('crun').innerHTML=R.map(c=>`<option value="${c.k}">Run ${c.k+1} (${fx(c.r.N,1)} rps, ${c.r.valve} %)</option>`).join('');if(cur&&R.some(c=>c.k==cur))$('crun').value=cur;
 const Gs=groups(R);
 $('runsum').innerHTML='<div class="kv">'+SPEEDS.map(s=>`<span>${s} rps</span><b>${Gs[s]?Gs[s].rows.length+' runs, '+Gs[s].rows.filter(c=>c.Q>0).length+' with flow':'none yet'}</b>`).join('')+(R.some(c=>!c.grp)?`<span>Other speeds</span><b>${R.filter(c=>!c.grp).length} runs (not used)</b>`:'')+'</div>';
 $('ct').innerHTML='<thead><tr><th>Run</th><th>N</th><th>Q (L/s)</th><th>Q rot</th><th>Q notch</th><th>ΔP (bar)</th><th>Hₘ (m)</th><th>Wₕ (W)</th><th>W_SH (W)</th><th>ηₒ</th><th>NPSHₐ (m)</th></tr></thead><tbody>'+
  R.map(c=>`<tr><td>${c.k+1}</td><td>${fx(c.N,1)}</td><td>${fx(c.Q,4)}</td><td>${fx(c.Qr,3)}</td><td>${fx(c.Qw,3)}</td><td>${fx(c.dP,3)}</td><td>${fx(c.Hm,2)}</td><td>${fx(c.Wh,1)}</td><td>${fx(c.Wsh,1)}</td><td>${fx(c.eta*100,1)} %</td><td>${fx(c.npsh,2)}</td></tr>`).join('')+'</tbody>';
 // question helpers
 const have=SPEEDS.filter(s=>Gs[s]&&Gs[s].rows.filter(c=>c.Q>0).length>=3);let html='';
 if(have.length>=2){const lo=Gs[have[0]],hi=Gs[have[have.length-1]],b=bepOf(lo),bh=bepOf(hi),k=hi.N/lo.N;
  if(b&&bh){const Qp=b.Q*k,Hp=b.H*k*k,ea=hi.etaC[0]*Qp+hi.etaC[1]*Qp*Qp;
   html+=`<p><b>Question 1.</b> Best efficiency at ${have[0]} rps (fit η = aQ + bQ²): Q = ${fx(b.Q,3)} L/s, Hₘ = ${fx(b.H,2)} m, ηₘ = ${fx(b.eta*100,1)} %. Scaled to ${have[have.length-1]} rps (N ratio ${fx(k,3)}): Q = ${fx(Qp,3)} L/s, Hₘ = ${fx(Hp,2)} m. Efficiency the ${have[have.length-1]} rps data give at that Q: ${fx(ea*100,1)} %; maximum measured at that speed: ${fx(bh.eta*100,1)} % at ${fx(bh.Q,3)} L/s.</p>`}}
 if(Gs[70]&&Gs[70].P1f){const b=bepOf(Gs[70]);if(b){const c=Gs[70],T=c.rows.reduce((a,x)=>a+x.r.T,0)/c.rows.length,P1=c.P1f[0]+c.P1f[1]*b.Q*b.Q,v=b.Q/1000/AS,rho=rhoT(T);
  html+=`<p><b>Question 3.</b> At 70 rps best efficiency (Q = ${fx(b.Q,3)} L/s), P₁ from your fit is ${fx(P1,3)} bar g, suction velocity ${fx(v,2)} m/s, P<sub>v</sub> = ${fx(pvT(T),0)} Pa at ${fx(T,1)} °C, so NPSHₐ = ${fx(((1+P1)*1e5-pvT(T))/(rho*G)+v*v/(2*G),2)} m.</p>`}}
 $('bep').innerHTML=html||'<p class="mute">Record at least three flowing runs at two speeds to see the question checks.</p>';
 LAST={R,Gs};drawPlots()}
function nice(v){const p=10**Math.floor(Math.log10(v||1)),m=[1,1.2,1.5,2,2.5,3,4,5,6,8,10].find(m=>m*p>=v);return m*p}
function frameAx(svg,o){const W=svg.clientWidth||500,H=svg.clientHeight||300,m={l:52,r:o.rAx?o.rAx*52+12:16,t:14,b:46};svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML='';
 const X=x=>m.l+x/o.xm*(W-m.l-m.r),Y=(y,ym)=>H-m.b-y/ym*(H-m.t-m.b);
 for(let i=0;i<=5;i++){const yy=H-m.b-i/5*(H-m.t-m.b);el('line',{x1:m.l,x2:W-m.r,y1:yy,y2:yy,stroke:'var(--line)'},svg);
  el('text',{x:m.l-8,y:yy+4,'font-size':12,'text-anchor':'end',fill:o.yc||'var(--mute)'},svg).textContent=+(o.ym*i/5).toPrecision(3);
  (o.right||[]).forEach((ax,j)=>el('text',{x:W-m.r+8+j*52,y:yy+4,'font-size':12,fill:ax.c},svg).textContent=+(ax.m*i/5).toPrecision(3))}
 const xs=nice(o.xm/5);for(let x=0;x<=o.xm+1e-9;x+=xs)el('text',{x:X(x),y:H-m.b+18,'font-size':12,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=+x.toFixed(2);
 el('line',{x1:m.l,x2:W-m.r,y1:H-m.b,y2:H-m.b,stroke:'var(--mute)'},svg);
 el('text',{x:(m.l+W-m.r)/2,y:H-6,'font-size':13,'text-anchor':'middle',fill:'var(--mute)'},svg).textContent=o.xl;
 el('text',{x:13,y:(m.t+H-m.b)/2,'font-size':13,'text-anchor':'middle',fill:o.yc||'var(--mute)',transform:`rotate(-90 13 ${(m.t+H-m.b)/2})`},svg).textContent=o.yl;
 return{X,Y}}
function curve(svg,f,x0,x1,X,Y,ym,c,dash){let d='';for(let i=0;i<=40;i++){const x=x0+(x1-x0)*i/40,y=f(x);if(Number.isFinite(y)&&y>=0)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y,ym).toFixed(1)}if(d)el('path',{d,fill:'none',stroke:c,'stroke-width':2,'stroke-dasharray':dash||''},svg)}
function dots(svg,pts,X,Y,ym,c,shape){pts.forEach(([x,y])=>{if(!Number.isFinite(x)||!Number.isFinite(y))return;shape=='sq'?el('rect',{x:X(x)-4,y:Y(y,ym)-4,width:8,height:8,fill:c},svg):shape=='tri'?el('path',{d:`M${X(x)} ${Y(y,ym)-5} l5 9 h-10 Z`,fill:c},svg):el('circle',{cx:X(x),cy:Y(y,ym),r:4.5,fill:c},svg)})}
const legend=(id,items)=>$(id).innerHTML=items.map(([n,c,dash])=>`<span><i style="background:${c}${dash?';border-radius:2px;height:3px;vertical-align:3px;width:16px':''}"></i>${n}</span>`).join('');
function drawPlots(){if(!LAST||!$('v-analysis').classList.contains('on'))return;const{R,Gs}=LAST;
 const qm=nice(Math.max(.2,...R.map(c=>c.Q))*1.05),hm=nice(Math.max(1,...R.map(c=>c.Hm))*1.05);
 {const svg=$('p1'),{X,Y}=frameAx(svg,{xm:qm,ym:hm,xl:'Q (L/s)',yl:'Hₘ (m)'});
  SPEEDS.forEach(s=>{const g=Gs[s];if(!g)return;if(g.Hf)curve(svg,g.Hf,0,g.Qmax,X,Y,hm,SC[s]);dots(svg,g.rows.map(c=>[c.Q,c.Hm]),X,Y,hm,SC[s])});
  legend('lg1',SPEEDS.filter(s=>Gs[s]).map(s=>[s+' rps',SC[s]]))}
 const sp=Gs[S.spSel]?S.spSel:SPEEDS.find(s=>Gs[s]);
 $('spbtns').innerHTML=SPEEDS.map(s=>`<button data-sp="${s}" class="${s==sp?'on':''}" ${Gs[s]?'':'disabled'} style="min-height:38px;padding:4px 12px">${s} rps</button>`).join('');
 if(sp){const g=Gs[sp],hm2=nice(Math.max(1,...g.rows.map(c=>c.Hm))*1.05),wm=nice(Math.max(1,...g.rows.map(c=>c.Wh))*1.1),em=nice(Math.max(.05,...g.rows.map(c=>c.eta))*1.1)*100,qm2=nice(Math.max(.2,g.Qmax)*1.05);
  const svg=$('p2'),c1='var(--water)',c2='var(--acc)',c3='#d98200',{X,Y}=frameAx(svg,{xm:qm2,ym:hm2,xl:'Q (L/s)',yl:'Hₘ (m)',yc:c1,rAx:2,right:[{m:wm,c:c2},{m:em,c:c3}]});
  if(g.Hf)curve(svg,g.Hf,0,g.Qmax,X,Y,hm2,c1);
  if(g.etaC)curve(svg,x=>100*(g.etaC[0]*x+g.etaC[1]*x*x),0,g.Qmax,X,Y,em,c3);
  dots(svg,g.rows.map(c=>[c.Q,c.Hm]),X,Y,hm2,c1);dots(svg,g.rows.map(c=>[c.Q,c.Wh]),X,Y,wm,c2,'sq');dots(svg,g.rows.map(c=>[c.Q,c.eta*100]),X,Y,em,c3,'tri');
  legend('lg2',[['Hₘ (m)',c1],['Wₕ (W)',c2],['ηₒ (%)',c3]])}
 {const svg=$('p3'),g=Gs[70];if(g&&g.Hf){const fam=[[.85,'#6b7a99','6 4'],[1,SC[70],''],[1.15,'#0b7a43','6 4']],xm=nice(g.Qmax*1.15**3*1.02),ym=nice(g.Hf(0)*1.15**2*1.05);
   const{X,Y}=frameAx(svg,{xm,ym,xl:'Q (L/s)',yl:'Hₘ (m)'});fam.forEach(([k,c,d])=>curve(svg,Q=>k*k*g.Hf(Q/k**3),0,g.Qmax*k**3,X,Y,ym,c,d));dots(svg,g.rows.map(c=>[c.Q,c.Hm]),X,Y,ym,SC[70]);
   legend('lg3',[['0.85D',fam[0][1],1],['D (your 70 rps fit)',SC[70]],['1.15D',fam[2][1],1]])}
  else{svg.innerHTML='';$('lg3').innerHTML='<span class="mute">Needs at least three runs at 70 rps.</span>'}}}
$('spbtns').addEventListener('click',e=>{const b=e.target.closest('button[data-sp]');if(b){S.spSel=+b.dataset.sp;save();drawPlots()}});
const plotRO=new ResizeObserver(()=>drawPlots());plotRO.observe($('p1'));
$('chk').addEventListener('click',()=>{const k=+$('crun').value,r=S.rows[k];if(!r)return;const a=calc(r);
 const items=[['Q','cq',a.Q,.02],['Hₘ','ch',a.Hm,.02],['Wₕ','cw',a.Wh,.02],['ηₒ','ce',a.eta*100,.03]];
 $('chkout').innerHTML=items.map(([n,id,t,tol])=>{const v=num($(id).value);if(!Number.isFinite(v))return `<p style="margin:4px 0">${n}: <span class="mute">not entered</span></p>`;
  const e=t==0?Math.abs(v):Math.abs(v-t)/Math.abs(t);return `<p style="margin:4px 0">${n}: ${(t==0?e<1e-3:e<=tol)?'<span class="ok">correct</span>':`<span class="bad">off by ${t==0?fx(v,3):fx(e*100,1)+' %'}</span>`}</p>`}).join('')});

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
 newRig(S.seed||1+Math.floor(Math.random()*9999));
 setKnob(S.knob);setValve(S.valve);$('pwr').textContent=S.on?'Running':'Stopped';$('pwr').classList.toggle('on',S.on);
 L.N=S.on?slipN(S.knob,0,S.knob):0;L.Q=opQ(L.N,S.valve);L.Qc=L.Q;L.nd=L.N;
 zpick(0);renderTable();renderQuiz('pre');renderQuiz('post');route();save();
 $('fT').placeholder='e.g. 27.3';
 requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
