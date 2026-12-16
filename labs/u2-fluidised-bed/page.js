{
const $=s=>document.querySelector(s);
const KEY='che2003-u2e-v1';
const showCheck=()=>window.CHE?CHE.showCheckValues():true;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const studentId=()=>{try{return (window.CHE&&CHE.student()&&CHE.student().id)||'guest'}catch(e){return 'guest'}};
const rhoT=T=>1000*(1-(T+288.9414)/(508929.2*(T+68.12963))*(T-3.9863)**2);
const muT=T=>2.414e-5*10**(247.8/(T+273.15-140));

/* ---------- given (nominal) data ---------- */
const G=9.81,DC=0.0266,A=Math.PI*DC*DC/4,MB=0.165,RP=2500,DN=4.0e-3,QMAX=9,ZM=150,RM={ccl4:1600,hg:13600};
/* ---------- hidden rig properties, seeded by student id ---------- */
let P,seedStr='';
function rig(){seedStr=studentId();const r=mul(hash(seedStr+'|u2e')),u=(a,b)=>a+(b-a)*r();
 const d=DN*u(0.97,1.03),psi=u(0.92,0.99),rp=RP*u(0.992,1.008),m=MB*u(0.996,1.004),e0=u(0.39,0.41),emf=e0+u(0.008,0.014);
 P={d,psi,rp,m,e0,emf,T0:u(24,28),cal:1+u(-0.02,0.02),vb:u(3,8),ov:u(0.06,0.10)}}
/* Ergun pressure drop (Pa) for a bed of voidage e */
const Hof=e=>P.m/(P.rp*(1-e)*A);
function ergun(U,e,T){const mu=muT(T),rho=rhoT(T),x=P.psi*P.d,H=Hof(e);return H*(150*mu*U*(1-e)**2/(e**3*x*x)+1.75*rho*U*U*(1-e)/(e**3*x))}
const dpW=T=>P.m*G*(1-rhoT(T)/P.rp)/A;
function umf(T){let a=0,b=0.2;for(let k=0;k<60;k++){const m=(a+b)/2;if(ergun(m,P.emf,T)>dpW(T))b=m;else a=m}return (a+b)/2}
function rzN(T){const rho=rhoT(T),mu=muT(T),Ar=rho*(P.rp-rho)*G*P.d**3/mu**2,c=0.043*Ar**0.57;return (4.8+2.4*c)/(1+c)}

/* ---------- state ---------- */
const S={man:'ccl4',on:false,v:0,Q:0,T:26,packed:true,fluid:false,H:0,eps:0,dp:0,nQ:0,nP:0,nH:0,drained:false};
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!D||!Array.isArray(D.rows))D={rows:[],void:null,H0:null,T:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
function msg(t,w){const e=$('#status');e.textContent=t;e.className=w?'warn':''}

/* steady state for flow Q (L/min) */
function steady(Q){const T=S.T,U=Q/60000/A,W=dpW(T),Um=umf(T),n=rzN(T),ui=Um/P.emf**n;
 if(S.fluid&&U<Um*0.995)S.fluid=false;
 if(!S.fluid){const e=S.packed?P.e0:P.emf,dp=ergun(U,e,T);
  if(dp>=W*(S.packed?1+P.ov:1)){S.fluid=true;S.packed=false}
  else return {eps:e,dp,H:Hof(e)}}
 const e=Math.max(P.emf,Math.min(0.97,(U/ui)**(1/n)));return {eps:e,dp:W*(1+0.008),H:Hof(e)}}

const qOf=v=>S.on?QMAX*(v/100)**1.6:0;
let last=performance.now(),tick=0;
function loop(now){const dt=Math.min(0.1,(now-last)/1000);last=now;
 S.Q+=(qOf(S.v)-S.Q)*(1-Math.exp(-dt/1.2));if(S.Q<1e-4&&!S.on)S.Q=0;
 const st=steady(S.Q);S.dp+=(st.dp-S.dp)*(1-Math.exp(-dt/0.8));S.H+=(st.H-S.H)*(1-Math.exp(-dt/(S.fluid?1.8:0.5)));S.eps=st.eps;
 tick+=dt;if(tick>0.35){tick=0;S.nQ=0.025*gauss();S.nP=0.6*gauss();S.nH=S.fluid?1.6*gauss():0;draw();warn()}
 requestAnimationFrame(loop)}

/* instrument readings */
const rotR=()=>S.Q<0.1?Math.max(0,S.Q*P.cal):S.Q*P.cal+S.nQ;
const rQ=()=>Math.round(rotR()*20)/20;
const dhmm=()=>Math.max(-3,(S.dp/((RM[S.man]-rhoT(S.T))*G))*1000+S.nP*(S.man==='hg'?0.05:1));
const over=()=>dhmm()/2>ZM-6;
const limbs=()=>{const d=Math.min(dhmm(),2*(ZM-6));const r=S.man==='hg'?v=>Math.round(v*2)/2:Math.round;return [r(ZM+d/2),r(ZM-d/2)]};
const rBed=()=>S.drained?0:Math.round(S.H*1000+S.nH);
const rTemp=()=>Math.round(S.T*2)/2;

let wOver=false,wTop=false;
function warn(){const o=S.man==='ccl4'&&over(),t=!S.drained&&rBed()>950;
 if(o&&!wOver)msg('The CCl₄ manometer has gone off scale. Switch to the mercury manometer.',1);
 if(t&&!wTop)msg('The bed is near the top of the column. Close the valve a little or beads will be carried over.',1);wOver=o;wTop=t}
/* ---------- drawing ---------- */
const YB=460,PXM=0.4; /* distributor at y=460, 0.4 px per mm of column */
{let s='';for(let mm=0;mm<=1000;mm+=10){const y=YB-mm*PXM,big=mm%100==0,mid=mm%50==0;s+=`<line x1="${154}" x2="${big?166:mid?162:159}" y1="${y}" y2="${y}" stroke="#c7d2db" stroke-width="${big?1:.5}"/>`;if(big)s+=`<text x="${88}" y="${y+4}" font-size="10" fill="#9fb0bf" text-anchor="end">${mm}</text>`}$('#ruler').innerHTML=s;
 let m='';for(let mm=0;mm<=300;mm+=10){const y=440-mm,big=mm%50==0;m+=`<line x1="${206}" x2="${big?226:214}" y1="${y}" y2="${y}" stroke="#c7d2db" stroke-width="${big?.8:.4}"/>`;if(big)m+=`<text x="216" y="${y-2}" font-size="9" fill="#9fb0bf" text-anchor="middle">${mm}</text>`}$('#mscale').innerHTML=m;
 let r='';for(let i=0;i<=50;i++){const q=i/5,y=356-q*23,big=i%5==0,mid=false;r+=`<line x1="340" x2="${big?352:mid?348:344}" y1="${y}" y2="${y}" stroke="#c7d2db" stroke-width="${big?.9:.4}"/>`;if(big)r+=`<text x="356" y="${y+4}" font-size="10" fill="#9fb0bf">${q}</text>`}$('#rscale').innerHTML=r}
function draw(){const H=rBed(),y=YB-Math.max(0,H)*PXM;$('#bed').setAttribute('y',y);$('#bed').setAttribute('height',Math.max(0,YB-y));$('#bed').setAttribute('fill',S.fluid?'url(#pBeadL)':'url(#pBead)');
 const [h1,h2]=limbs();for(const [id,h] of [['#m1',h1],['#m2',h2]]){const yy=440-h;$(id).setAttribute('y',yy);$(id).setAttribute('height',Math.max(0,438-yy))}
 const mc=S.man==='hg'?'#c9d1d8':'#e05a7a';['#m1','#m2'].forEach(i=>$(i).setAttribute('fill',mc));$('#mU').setAttribute('stroke',mc);$('#mLbl').textContent=S.man==='hg'?'Mercury manometer':'CCl₄ manometer';$('#rHu').textContent=S.man==='hg'?'mm of mercury':'mm of CCl₄';
 const q=Math.min(10,Math.max(0,rotR()));$('#float').setAttribute('transform',`translate(0 ${(356-q*23)-300-12})`);
 $('#vh').setAttribute('transform',`rotate(${S.v*0.9})`);$('#pumpC').setAttribute('fill',S.on?'#1d8a5a':'#56636e');
 $('#rQ').textContent=rQ().toFixed(2);$('#rH').textContent=h1+' / '+h2;$('#rB').textContent=S.drained?'drained':H;$('#rT').textContent=rTemp().toFixed(1)+' °C';
 $('#pump').setAttribute('aria-pressed',S.on);$('#pump').textContent=S.on?'Pump on':'Pump off';$('#vlvv').textContent=S.v+' %'}

/* ---------- controls ---------- */
const setV=v=>{S.v=Math.max(0,Math.min(100,v));$('#vlv').value=S.v;draw()};
$('#vlv').oninput=e=>setV(+e.target.value);$('#vup').onclick=()=>setV(S.v+1);$('#vdn').onclick=()=>setV(S.v-1);
$('#pump').onclick=()=>{if(S.drained)return msg('Refill the bed first: tap the column to repack it.',1);
 if(!S.on&&S.v>15)msg('Starting the pump with the valve well open sends a surge through the bed. Close the valve, then open it slowly.',1);
 S.on=!S.on;draw();if(S.on&&S.v<=15)msg('Pump running. Open the control valve in small steps and let each reading settle.');if(!S.on)msg('Pump off.')};
$('#tap').onclick=()=>{if(S.on&&S.Q>0.05)return msg('Stop the flow before repacking the bed.',1);S.packed=true;S.fluid=false;S.drained=false;S.H=Hof(P.e0);draw();msg('Column tapped: the bed settles into a close packing. Read its height before you start the flow.')};
$('#drain').onclick=()=>{if(S.on||S.Q>0.05)return msg('Switch the pump off and wait for the flow to stop before draining.',1);
 if(!S.packed)return msg('Repack the bed first, so you measure the voidage of the packed bed you start from.',1);
 const H0=Math.round(Hof(P.e0)*1000),vv=P.e0*A*Hof(P.e0)*1e6+P.vb+gauss();D.void=Math.round(vv);D.H0=H0;save();render();
 S.drained=true;draw();msg(`Bed height ${H0} mm before draining. The water drained from the bed measures ${D.void} mL. Tap the column to refill and repack the bed.`)};
$('#rec').onclick=()=>{if(S.drained)return msg('Refill the bed first.',1);
 const q=rQ(),[h1,h2]=limbs(),H=rBed(),prev=D.rows[D.rows.length-1],dir=prev&&q<prev.q-0.004?'down':(prev&&prev.dir==='down'&&q<=prev.q+0.004?'down':'up');
 if(prev&&Math.abs(q-prev.q)<0.004&&prev.dir===dir)msg('Same flow as the last reading. Change the valve setting before the next one.',1);
 if(over())return msg('The CCl₄ manometer is off scale. Switch to the mercury manometer before you record this reading.',1);
 D.rows.push({q,h1,h2,H,dir,T:rTemp(),man:S.man});save();render();
 if(!(prev&&Math.abs(q-prev.q)<0.004))msg(`Reading ${D.rows.length} recorded (${dir==='up'?'increasing':'decreasing'} flow): ${q.toFixed(2)} L/min, h₁ ${h1} mm, h₂ ${h2} mm, bed ${H} mm.`)};
document.querySelectorAll('#man button').forEach(b=>b.onclick=()=>{S.man=b.dataset.m;document.querySelectorAll('#man button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw();
 msg(S.man==='hg'?'Mercury manometer selected. Each mm of mercury is about 124 Pa, so read it to the nearest half millimetre.':'Carbon tetrachloride manometer selected: it reads about 8 times more than mercury for the same pressure drop.')});
$('#undo').onclick=()=>{D.rows.pop();save();render()};
$('#clear').onclick=e=>{const b=e.currentTarget;if(b.dataset.c){D={rows:[],void:null,H0:null,T:[]};save();render();b.textContent='Clear readings';delete b.dataset.c}else{b.dataset.c=1;b.textContent='Tap again to clear';setTimeout(()=>{b.textContent='Clear readings';delete b.dataset.c},3000)}};

/* ---------- results ---------- */
function analyse(){const rows=D.rows.map((r,i)=>{const T=r.T||26,U=r.q/60000/A,dh=r.h1-r.h2,dp=(RM[r.man||'ccl4']-rhoT(T))*G*dh/1000,e=r.H>0?1-MB/(RP*A*r.H/1000):null;return Object.assign({i:i+1,U,dh,dp,e},r)});
 const e0=D.void!=null&&D.H0?D.void/1e6/(A*D.H0/1000):null;return {rows,e0}}
function render(){const {rows,e0}=analyse(),chk=showCheck();
 document.querySelectorAll('.check').forEach(e=>e.hidden=!chk);
 $('#tbl thead').innerHTML=`<tr><th>#</th><th style="text-align:left">Flow</th><th>Rotameter Q (L/min)</th>${chk?'<th>U (mm/s)</th>':''}<th>Manometer</th><th>h<sub>1</sub> (mm)</th><th>h<sub>2</sub> (mm)</th><th>h<sub>1</sub> − h<sub>2</sub> (mm)</th>${chk?'<th>ΔP (Pa)</th>':''}<th>Bed height H (mm)</th>${chk?'<th>ε</th>':''}<th>T (°C)</th></tr>`;
 $('#tbl tbody').innerHTML=rows.length?rows.map(r=>`<tr><td>${r.i}</td><td style="text-align:left">${r.dir==='up'?'increasing':'decreasing'}</td><td>${r.q.toFixed(2)}</td>${chk?`<td>${(r.U*1000).toFixed(2)}</td>`:''}<td>${r.man==='hg'?'Hg':'CCl₄'}</td><td>${r.h1}</td><td>${r.h2}</td><td>${r.dh}</td>${chk?`<td>${r.dp.toFixed(0)}</td>`:''}<td>${r.H}</td>${chk?`<td>${r.e==null?'–':r.e.toFixed(3)}</td>`:''}<td>${r.T.toFixed(1)}</td></tr>`).join(''):`<tr><td colspan="${chk?12:9}" class="e" style="text-align:left">No readings yet.</td></tr>`;
 $('#fV').textContent=D.void==null?'–':D.void;$('#fV2').textContent=D.void==null?'void water, mL':chk&&e0?`mL in ${D.H0} mm of bed: ε₀ = ${e0.toFixed(3)}`:`mL in ${D.H0} mm of bed`;
 $('#fU').textContent=rows.filter(r=>r.dir==='up').length;$('#fD').textContent=rows.filter(r=>r.dir==='down').length;
 const mx=rows.reduce((a,r)=>Math.max(a,r.q),0);$('#fM').textContent=rows.length?mx.toFixed(2):'–';
 $('#headline').textContent=rows.length>=6?`${rows.length} readings, up to ${mx.toFixed(2)} L/min`:'Results table';
 $('#copyMsg').innerHTML=chk?'U = Q/A with A for a 26.6 mm bore; ΔP = (ρ<sub>m</sub> − ρ)g(h<sub>1</sub> − h<sub>2</sub>); ε from the bed height using the given bed mass and density.':'Work out U, ΔP and ε yourself from the formulas in the manual.';
 charts(rows,chk);if(window.CHE)CHE.refreshQuiz('post')}

function axes(svg,W,H,xs,ys,xl,yl,logx,logy){const ml=54,mr=12,mt=10,mb=42;
 const tx=v=>logx?Math.log10(v):v,ty=v=>logy?Math.log10(v):v;
 const X=v=>ml+(tx(v)-tx(xs[0]))/(tx(xs[1])-tx(xs[0]))*(W-ml-mr),Y=v=>mt+(ty(ys[1])-ty(v))/(ty(ys[1])-ty(ys[0]))*(H-mt-mb);
 let s='';const tk=(lo,hi,lg)=>{const o=[];if(lg){for(let e=Math.floor(Math.log10(lo));e<=Math.ceil(Math.log10(hi));e++)for(const m of [1,2,5]){const v=m*10**e;if(v>=lo*0.999&&v<=hi*1.001)o.push(v)}}else{const st=(hi-lo)/5,p=10**Math.floor(Math.log10(st)),k=[1,2,5,10].find(k=>k*p>=st)*p;for(let v=Math.ceil(lo/k)*k;v<=hi+1e-9;v+=k)o.push(+v.toPrecision(6))}return o};
 tk(xs[0],xs[1],logx).forEach(v=>s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${mt}" y2="${H-mb}" stroke="var(--line)"/><text x="${X(v)}" y="${H-mb+16}" font-size="12" text-anchor="middle" fill="var(--mute)">${v}</text>`);
 tk(ys[0],ys[1],logy).forEach(v=>s+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="var(--mute)">${v}</text>`);
 s+=`<text x="${(ml+W-mr)/2}" y="${H-6}" font-size="12" text-anchor="middle" fill="var(--mute)">${xl}</text><text x="14" y="${(mt+H-mb)/2}" font-size="12" text-anchor="middle" fill="var(--mute)" transform="rotate(-90 14 ${(mt+H-mb)/2})">${yl}</text>`;
 return {s,X,Y,clipX:v=>Math.min(Math.max(v,xs[0]),xs[1])}}
function charts(rows,chk){const W=520,H=340,T=rows.length?rows[rows.length-1].T:S.T;
 const pts=rows.filter(r=>r.U>0&&r.dp>0),Umax=Math.max(80,...pts.map(r=>r.U*1000))*1.15;
 /* chart 1: log-log dP (Pa) vs U (mm/s) */
 {const a=axes($('#c1'),W,H,[1,500],[10,5000],'U (mm/s), log scale','ΔP (Pa), log scale',true,true);let s=a.s;
  if(chk){for(const e of [P.e0,P.emf]){const pl=[];for(let i=0;i<=40;i++){const u=1*(Math.min(500,Umax)/1)**(i/40);const dp=ergun(u/1000,e,T);if(dp<=5000)pl.push(a.X(u)+','+a.Y(Math.max(10,dp)))}s+=`<polyline fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="${e===P.e0?'':'5 4'}" points="${pl.join(' ')}"/>`}
   const W0=MB*G*(1-rhoT(T)/RP)/A;s+=`<line x1="${a.X(1)}" x2="${a.X(500)}" y1="${a.Y(W0)}" y2="${a.Y(W0)}" stroke="var(--brass)" stroke-width="2"/>`}
  pts.forEach(r=>{const x=a.X(a.clipX(r.U*1000)),y=a.Y(Math.min(5000,Math.max(10,r.dp)));s+=r.dir==='up'?`<circle cx="${x}" cy="${y}" r="4.5" fill="var(--hot)"/>`:`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="var(--cool)" stroke-width="2"/>`});
  $('#c1').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#c1').innerHTML=s}
 /* chart 2: H (mm) vs U (mm/s) */
 {const Hm=Math.max(250,...rows.map(r=>r.H))*1.1,a=axes($('#c2'),W,H,[0,Math.ceil(Umax/10)*10],[0,Math.ceil(Hm/50)*50],'U (mm/s)','Bed height H (mm)',false,false);let s=a.s;
  if(chk){const Um=umf(T),n=rzN(T),ui=Um/P.emf**n,pl=[];for(let i=0;i<=60;i++){const u=Um*1000+(Umax-Um*1000)*i/60,e=Math.min(0.97,(u/1000/ui)**(1/n));pl.push(a.X(u)+','+a.Y(MB/(RP*A*(1-e))*1000))}s+=`<polyline fill="none" stroke="var(--ink)" stroke-width="1.2" points="${pl.join(' ')}"/>`}
  rows.forEach(r=>{const x=a.X(r.U*1000),y=a.Y(r.H);s+=r.dir==='up'?`<circle cx="${x}" cy="${y}" r="4.5" fill="var(--hot)"/>`:`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="var(--cool)" stroke-width="2"/>`});
  $('#c2').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#c2').innerHTML=s}}

const csv=()=>{const {rows}=analyse();return ['row,direction,Q_L_per_min,manometer,h1_mm,h2_mm,dh_mm,bed_height_mm,T_C',...rows.map(r=>[r.i,r.dir==='up'?'increasing':'decreasing',r.q.toFixed(2),r.man==='hg'?'mercury':'CCl4',r.h1,r.h2,r.dh,r.H,r.T.toFixed(1)].join(',')),'',`packed_bed_height_mm,${D.H0??''}`,`void_water_mL,${D.void??''}`].join('\n')};
window.CHE_DATA=()=>D.rows.length||D.void!=null?csv():'';
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(csv());$('#copyMsg').textContent='Copied. Paste into Excel or your report.'}catch(e){$('#copyMsg').textContent='Copy was blocked by the browser. Select the table and copy it instead.'}};

/* ---------- numeric post-lab questions ---------- */
window.CHE_NUM=k=>{const {rows,e0}=analyse(),T=rows.length?rows[rows.length-1].T:rTemp(),top=rows.reduce((a,r)=>!a||r.q>a.q?r:a,null);
 if(k==='dpw')return {text:`Using the given bed mass and bead density, and water at ${T.toFixed(1)} °C, what pressure drop should the fully fluidised bed give? Use g = 9.81 m/s².`,unit:'Pa',ref:MB*G*(1-rhoT(T)/RP)/A,explain:'ΔP = m g (1 − ρ/ρ<sub>p</sub>) / A, the buoyant weight of the bed per unit area.'};
 if(k==='umax')return {text:'What superficial velocity does your highest recorded flow rate give?'+(top?'':' (Record some readings first.)'),unit:'mm/s',ref:top?top.U*1000:null,explain:'U = Q/A, with Q in m³/s and A = π(0.0266)²/4.'};
 if(k==='emax')return {text:'What is the bed voidage at your highest recorded flow rate, from the bed height you read?'+(top?'':' (Record some readings first.)'),unit:'',ref:top&&top.e!=null?top.e:null,explain:'ε = 1 − m/(ρ<sub>p</sub> A H).'};
 if(k==='e0')return {text:'From the void water you drained and the packed bed height, what is the voidage of the packed bed?'+(e0==null?' (Drain and measure the void water first.)':''),unit:'',ref:e0,explain:'ε<sub>0</sub> = V<sub>voids</sub>/(A H<sub>0</sub>).'};
 const rho=rhoT(T),mu=muT(T),Ar=rho*(RP-rho)*G*DN**3/mu**2,Re=Math.sqrt(33.7**2+0.0408*Ar)-33.7;
 return {text:`Estimate U<sub>mf</sub> from the Wen and Yu correlation, Re<sub>mf</sub> = (33.7² + 0.0408 Ar)<sup>½</sup> − 33.7, for d = 4 mm beads in water at ${T.toFixed(1)} °C.`,unit:'mm/s',ref:Re*mu/(rho*DN)*1000,explain:`Ar = ρ(ρ<sub>p</sub> − ρ)g d³/μ² = ${Ar.toFixed(0)}; U<sub>mf</sub> = Re<sub>mf</sub> μ/(ρ d).`}};

rig();S.T=P.T0;S.H=Hof(P.e0);
document.addEventListener('che:student',()=>{if(studentId()!==seedStr){rig();S.T=P.T0;S.packed=true;S.fluid=false;S.H=Hof(P.e0);draw();render()}});
draw();render();requestAnimationFrame(loop);
}
