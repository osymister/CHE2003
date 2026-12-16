{
const $=s=>document.querySelector(s);
const G=9.81,PI=Math.PI;
const rn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*PI*v)};
const FL={water:{n:'Water',rho:997,mu:0.00089,col:[120,190,235]},g80:{n:'Glycerol–water, 80 wt%',rho:1208,mu:0.0459,col:[150,205,225]},gly:{n:'Glycerol, 99.5 wt%',rho:1258,mu:0.904,col:[205,215,190]},syr:{n:'Glucose syrup',rho:1400,mu:4.8,col:[230,175,90]}};
const IMP={rt:{n:'Rushton turbine (6 flat blades)',s:'Rushton',NpT:5.0,Kp:70,ReT:250,ax:0},pbt:{n:'Pitched-blade turbine, 45°, 4 blades',s:'Pitched blade',NpT:1.27,Kp:50,ReT:150,ax:1},mp:{n:'Marine propeller, 3 blades',s:'Propeller',NpT:0.35,Kp:40,ReT:100,ax:1}};
const TK={L:{n:'Lab tank',T:0.30,fr:0.012,max:600},A:{n:'Tank A',T:0.20,fr:0.008,max:800},B:{n:'Tank B',T:0.45,fr:0.025,max:350}};
const SER={rt:'var(--s1)',pbt:'var(--s2)',mp:'var(--s3)'};
const KEY='che2003-u4a-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f3=(x,d=3)=>Number(x).toFixed(d);
const sig=(x,n=3)=>{if(!isFinite(x))return '–';const a=Math.abs(x);return a>=1e4||a<1e-3?x.toExponential(n-1):Number(x.toPrecision(n)).toString()};

// ---------- state ----------
let S;
try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
if(!S||!S.batch){S={batch:{},log:[],id:0,lab:{scaleup:{tank:'A',imp:'rt',baff:1,fl:'water',N:400},power:{tank:'L',imp:'rt',baff:1,fl:'water',N:300}}};for(const k in FL)S.batch[k]=Math.exp(0.03*rn())}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let view='scaleup';
const cur=()=>S.lab[view==='power'?'power':'scaleup'];

// ---------- model ----------
function Np(imp,Re,baff){const I=IMP[imp];let n=I.Kp/Re+I.NpT*(1-Math.exp(-Re/I.ReT));if(!baff&&Re>300)n*=Math.max(0.2,Math.pow(300/Re,0.25));return n}
function geom(t){const T=TK[t].T;return{T,H:T,D:T/3,C:T/3,B:T/10}}
function cond(st,Nrps){const g=geom(st.tank),f=FL[st.fl],mu=f.mu*S.batch[st.fl];const Re=f.rho*Nrps*g.D*g.D/mu;return{g,f,mu,Re}}
function vort(st){const {g,Re}=cond(st,st.N/60);const tip=PI*st.N/60*g.D;let dip=0.5*tip*tip/G*Math.min(1,Re/1000);if(st.baff)dip*=0.03;return{dip,air:!st.baff&&dip>(g.H-g.C)*0.9}}
function theta(st,Nrps){const {g,Re}=cond(st,Nrps);const n=IMP[st.imp].NpT,k=(g.T/g.D)**2,ReC=6370/Math.cbrt(n);let Nt=Re>=ReC?5.2*k/Math.cbrt(n):33500*k/(n**(2/3)*Re);if(!st.baff&&Re>300)Nt*=3;return Nt/Nrps}
function reading(st){const Nrps=st.N/60*(1+0.004*rn());const {g,f,Re}=cond(st,Nrps);let np=Np(st.imp,Re,st.baff);const air=vort(st).air;if(air)np*=0.7;const P=np*f.rho*Nrps**3*g.D**5;let tq=P/(2*PI*Nrps)+TK[st.tank].fr*(1+0.08*rn());tq=tq*(1+(air?0.08:0.015)*rn())+0.0015*rn();return{Nm:Nrps*60,tq:Math.max(0,tq),air}}
function dry(st){const Nrps=st.N/60*(1+0.004*rn());return{Nm:Nrps*60,tq:Math.max(0,TK[st.tank].fr*(1+0.08*rn())+0.0015*rn())}}
let temp=25+0.3*rn();

// ---------- views ----------
const nav=$('#nav'),rigband=$('#rigband');
function route(){let h=location.hash.slice(1);if(!['prelab','scaleup','postlab','report'].includes(h))h='scaleup';view=h;
 for(const a of nav.querySelectorAll('a'))a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+h);
 for(const s of document.querySelectorAll('section[data-v]'))s.classList.toggle('on',s.dataset.v===h);
 const lab=h==='scaleup'||h==='power';rigband.style.display=lab?'block':'none';
 if(lab){$('#labintro').innerHTML='';$('#labintro').append($('#t-'+h).content.cloneNode(true));$('#tankrow').style.display=h==='scaleup'?'':'none';$('#baffrow').style.display=h==='power'?'':'none';syncCtl();renderLog();lastTrace=null;drawTrace();sizeCv()}
}
addEventListener('hashchange',route);

$('#imp').innerHTML=Object.entries(IMP).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
$('#fl').innerHTML=Object.entries(FL).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
let busy=false;
function syncCtl(){const st=cur();if(view==='scaleup')st.baff=1;const t=TK[st.tank];st.N=Math.min(st.N,t.max);
 $('#imp').value=st.imp;$('#fl').value=st.fl;
 for(const b of document.querySelectorAll('#tankseg button'))b.setAttribute('aria-pressed',b.dataset.t===st.tank);
 for(const b of document.querySelectorAll('#baffseg button'))b.setAttribute('aria-pressed',b.dataset.b==String(st.baff));
 $('#nr').max=$('#nn').max=t.max;$('#nr').value=$('#nn').value=st.N;$('#maxn').textContent=`Motor limit for ${t.n}: ${t.max} rpm.`;
 const g=geom(st.tank);$('#geo').innerHTML=[['Diameter Dₜ',g.T],['Liquid height H',g.H],['Impeller D',g.D],['Clearance C',g.C],['Baffle width',st.baff?g.B:null]].map(([a,b])=>`<dt>${a}</dt><dd>${b==null?'none':f3(b,4)+' m'}</dd>`).join('');
 const f=FL[st.fl];$('#prop').innerHTML=`<dt>Density ρ</dt><dd>${f.rho} kg/m³</dd><dt>Viscosity μ</dt><dd>${sig(f.mu,3)} Pa·s</dd>`;
 for(const id of ['#imp','#fl','#nr','#nn','#bRead','#bMix','#bDry'])$(id).disabled=busy;
 for(const b of document.querySelectorAll('.seg button'))b.disabled=busy;
 save();resetParticles=true}
$('#imp').onchange=e=>{cur().imp=e.target.value;syncCtl()};
$('#fl').onchange=e=>{cur().fl=e.target.value;syncCtl()};
$('#nr').oninput=e=>{cur().N=+e.target.value;$('#nn').value=e.target.value;save()};
$('#nn').onchange=e=>{const t=TK[cur().tank];let v=Math.round(+e.target.value)||20;v=Math.max(20,Math.min(t.max,v));cur().N=v;syncCtl()};
$('#tankseg').onclick=e=>{const b=e.target.closest('button');if(b){cur().tank=b.dataset.t;syncCtl();sizeCv()}};
$('#baffseg').onclick=e=>{const b=e.target.closest('button');if(b){cur().baff=+b.dataset.b;syncCtl()}};

function toast(t){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>el.style.display='none',2200)}
function entry(kind,extra){const st=cur();const e=Object.assign({id:++S.id,lab:view,tank:st.tank,imp:st.imp,baff:st.baff,fl:st.fl,Nset:st.N,temp:+(temp).toFixed(1),kind},extra);S.log.push(e);save();renderLog();return e}
$('#bRead').onclick=()=>{const r=reading(cur());entry('tq',{Nm:+r.Nm.toFixed(1),tq:+r.tq.toFixed(4),air:r.air});toast(`Logged: ${r.Nm.toFixed(0)} rpm, ${r.tq.toFixed(4)} N·m`)};
$('#bDry').onclick=()=>{const r=dry(cur());entry('dry',{Nm:+r.Nm.toFixed(1),tq:+r.tq.toFixed(4)});toast(`Dry run logged: ${r.tq.toFixed(4)} N·m`)};
$('#bUndo').onclick=()=>{const e=S.log.filter(x=>x.lab===view).pop();if(!e)return;S.log=S.log.filter(x=>x!==e);save();renderLog();toast('Last entry removed')};

// ---------- tracer run ----------
let run=null,lastTrace=null;
$('#bMix').onclick=()=>{const st=cur();const Nrps=st.N/60*(1+0.004*rn());const th=theta(st,Nrps)*Math.exp(0.08*rn());const td=0.4,tEnd=Math.min(900,Math.max(20,2.5*th));const n=Math.min(600,Math.round(tEnd/0.1)),dt=tEnd/n;const c0=0.05+0.01*rn(),dC=0.90;const tau=Math.max(0.3,(th-td)/3),tc=Math.max(1,th/3.5);
 const tr=[];for(let i=0;i<=n;i++){const t=i*dt;let c=c0;if(t>td){const s=t-td;c+=dC*(1-Math.exp(-s/tau)*Math.cos(2*PI*s/tc))}c+=dC*0.006*rn();tr.push(+c.toFixed(4))}
 run={t:0,tEnd,dt,tr,th,Nm:Nrps*60,shown:0};lastTrace={dt,tr:[],lab:view};busy=true;syncCtl();inject(th)};
function finishRun(){const r=run;run=null;busy=false;const e=entry('mix',{Nm:+r.Nm.toFixed(1),dt:+r.dt.toFixed(4),tr:r.tr});lastTrace={dt:r.dt,tr:r.tr,id:e.id,lab:view};syncCtl();drawTrace();toast(`Tracer run #${e.id} logged`)}

// ---------- log table ----------
function dryMean(lab,tank){const d=S.log.filter(x=>x.lab===lab&&x.tank===tank&&x.kind==='dry');return d.length?d.reduce((a,x)=>a+x.tq,0)/d.length:0}
function theta95(e){const tr=e.tr,n=tr.length,c0=tr[0];const w=2,sm=tr.map((_,i)=>{let a=0,k=0;for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++){a+=tr[j];k++}return a/k});const fin=sm.slice(Math.floor(n*0.85)).reduce((a,b)=>a+b,0)/(n-Math.floor(n*0.85));const span=fin-c0;let last=-1;for(let i=0;i<n;i++)if(Math.abs(sm[i]-fin)>0.05*span)last=i;return last>=n*0.8?NaN:(last+1)*e.dt}
function worked(e){const g=geom(e.tank),f=FL[e.fl],N=e.Nm/60;const Re=f.rho*N*g.D*g.D/f.mu;const o={Re};if(e.kind==='tq'){const P=2*PI*N*(e.tq-dryMean(e.lab,e.tank));o.P=P;o.Np=P/(f.rho*N**3*g.D**5);o.PV=P/(PI/4*g.T*g.T*g.H)}if(e.kind==='mix'){o.th=theta95(e);o.Nth=o.th*N}o.tip=PI*N*g.D;return o}
function renderLog(){const rows=S.log.filter(x=>x.lab===view);const rev=$('#rev').checked;
 if(!rows.length){$('#log').innerHTML='<div class="empty">No readings yet. Set the conditions above and record a torque reading or inject tracer.</div>';$('#anal').style.display='none';return}
 const kinds={tq:'Torque',dry:'Dry run',mix:'Tracer'};
 $('#log').innerHTML=`<table class="stack"><thead><tr><th>#</th><th>Type</th>${view==='scaleup'?'<th>Tank</th>':''}<th>Impeller</th>${view==='power'?'<th>Baffles</th>':''}<th>Fluid</th><th class="num">N (rpm)</th><th class="num">Torque (N·m)</th><th class="num">T (°C)</th>${rev?'<th class="num"><span class="w">Re</span></th><th class="num"><span class="w">Np</span></th><th class="num"><span class="w"><i>W</i>/<i>V</i> (W/m³)</span></th><th class="num"><span class="w">θ95 (s)</span></th>':''}<th></th></tr></thead><tbody>${rows.map(e=>{const w=rev?worked(e):null;return `<tr><td>${e.id}</td><td>${kinds[e.kind]}${e.air?' (air)':''}</td>${view==='scaleup'?`<td>${e.tank}</td>`:''}<td>${IMP[e.imp].s}</td>${view==='power'?`<td>${e.baff?'Yes':'No'}</td>`:''}<td>${FL[e.fl].n}</td><td class="num">${f3(e.Nm,1)}</td><td class="num">${e.kind==='mix'?'':f3(e.tq,4)}</td><td class="num">${f3(e.temp,1)}</td>${rev?`<td class="num">${e.kind==='dry'?'':sig(w.Re)}</td><td class="num">${w.Np!=null?sig(w.Np):''}</td><td class="num">${w.PV!=null?sig(w.PV):''}</td><td class="num">${e.kind==='mix'?(isNaN(w.th)?'not settled':sig(w.th)):''}</td>`:''}<td>${e.kind==='mix'?`<button type="button" class="alt sm" data-show="${e.id}">Show</button> <button type="button" class="alt sm" data-copy="${e.id}">Copy trace</button>`:''}</td></tr>`}).join('')}</tbody></table>`;
 const pts=rows.filter(e=>e.kind==='tq');$('#anal').style.display=rev&&pts.length?'block':'none';if(rev&&pts.length)drawNp(pts)}
$('#rev').onchange=renderLog;
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch(e){toast('Copy was blocked by the browser')}}
$('#log').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=+(b.dataset.show||b.dataset.copy);const x=S.log.find(r=>r.id===id);if(!x)return;
 if(b.dataset.show){lastTrace={dt:x.dt,tr:x.tr,id:x.id,lab:view};drawTrace();$('#trace').scrollIntoView({block:'center'})}
 else copy('time_s,conductivity_mS_per_cm\n'+x.tr.map((c,i)=>`${(i*x.dt).toFixed(2)},${c}`).join('\n'),`Trace #${id} copied`)};
window.CHE_DATA=()=>{const rows=S.log.filter(x=>x.lab===view);if(!rows.length)return [];const h='run,type,tank,Dt_m,D_m,impeller,baffles,fluid,N_rpm,torque_Nm,temp_C';
 return [{title:'Runs',csv:h+'\n'+rows.map(e=>{const g=geom(e.tank);return [e.id,e.kind,TK[e.tank].n,g.T,f3(g.D,4),IMP[e.imp].s,e.baff?'yes':'no',FL[e.fl].n,e.Nm,e.kind==='mix'?'':e.tq,e.temp].join(',')}).join('\n')},
  ...rows.filter(x=>x.tr&&x.tr.length).map(x=>({title:'Conductivity trace, run '+x.id,csv:'time_s,conductivity_mS_per_cm\n'+x.tr.map((c,i)=>`${(i*x.dt).toFixed(2)},${c}`).join('\n')}))]};
$('#bCopy').onclick=()=>{const rows=S.log.filter(x=>x.lab===view);const h='run,type,tank,Dt_m,D_m,impeller,baffles,fluid,N_rpm,torque_Nm,temp_C';copy(h+'\n'+rows.map(e=>{const g=geom(e.tank);return [e.id,e.kind,TK[e.tank].n,g.T,f3(g.D,4),IMP[e.imp].s,e.baff?'yes':'no',FL[e.fl].n,e.Nm,e.kind==='mix'?'':e.tq,e.temp].join(',')}).join('\n'),'Table copied as CSV')};

// ---------- charts ----------
const NS='http://www.w3.org/2000/svg';
function drawTrace(){const svg=$('#trace'),W=svg.clientWidth||600,H=240,m={l:52,r:12,t:12,b:38};let s='';
 const tr=lastTrace&&lastTrace.lab===view?lastTrace.tr:[];const dt=lastTrace?lastTrace.dt:0.1;const tEnd=run&&lastTrace&&!lastTrace.id?run.tEnd:(tr.length?(tr.length-1)*dt:20);
 const x=t=>m.l+(W-m.l-m.r)*t/tEnd,y=c=>H-m.b-(H-m.t-m.b)*(c/1.3);
 for(let c=0;c<=1.2001;c+=0.3){s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(c)}" y2="${y(c)}" stroke="var(--line)"/><text x="${m.l-8}" y="${y(c)+4}" text-anchor="end">${c.toFixed(1)}</text>`}
 const step=[1,2,5,10,20,30,60,120,300][[1,2,5,10,20,30,60,120,300].findIndex(v=>tEnd/v<=8)]||300;
 for(let t=0;t<=tEnd+1e-6;t+=step)s+=`<text x="${x(t)}" y="${H-m.b+18}" text-anchor="middle">${t}</text>`;
 s+=`<text x="${(W+m.l)/2}" y="${H-2}" text-anchor="middle">Time after injection (s)</text><text transform="translate(12 ${(H-m.b)/2}) rotate(-90)" text-anchor="middle">Conductivity (mS/cm)</text>`;
 if(tr.length>1)s+=`<polyline fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round" points="${tr.map((c,i)=>x(i*dt).toFixed(1)+','+y(c).toFixed(1)).join(' ')}"/>`;
 s+=`<line id="tx" y1="${m.t}" y2="${H-m.b}" stroke="var(--mute)" stroke-dasharray="3 3" style="display:none"/>`;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;
 $('#trnote').textContent=lastTrace&&lastTrace.id&&lastTrace.lab===view?`Showing tracer run #${lastTrace.id}. Read the 95 % mixing time from the trace for your report.`:run?'Recording tracer response…':'Inject tracer to record a conductivity trace. Read the 95 % mixing time from the trace for your report.';
 svg.onpointermove=ev=>{if(tr.length<2)return;const r=svg.getBoundingClientRect();const t=Math.max(0,Math.min(tEnd,(ev.clientX-r.left-m.l)/(W-m.l-m.r)*tEnd));const i=Math.min(tr.length-1,Math.round(t/dt));const l=svg.querySelector('#tx');l.style.display='';l.setAttribute('x1',x(i*dt));l.setAttribute('x2',x(i*dt));const tp=$('#ttip');tp.style.display='block';tp.textContent=`t = ${(i*dt).toFixed(1)} s, ${tr[i].toFixed(3)} mS/cm`;tp.style.left=Math.min(W-170,x(i*dt)+8)+'px';tp.style.top='8px'};
 svg.onpointerleave=()=>{$('#ttip').style.display='none';const l=svg.querySelector('#tx');if(l)l.style.display='none'}}
const roT=new ResizeObserver(()=>drawTrace());roT.observe($('#trace'));

let npPts=[];
function drawNp(pts){npPts=pts;const svg=$('#nprc'),W=svg.clientWidth||600,H=320,m={l:52,r:16,t:12,b:40};
 const d=pts.map(e=>({e,w:worked(e)})).filter(p=>p.w.Np>0&&isFinite(p.w.Np));
 const used=[...new Set(d.map(p=>p.e.imp))];$('#leg').innerHTML=used.map(k=>`<span><i style="background:${SER[k]}"></i>${IMP[k].s}</span>`).join('')+(d.some(p=>!p.e.baff)?'<span>Filled: baffled. Open: unbaffled.</span>':'');
 if(!d.length){svg.innerHTML='';return}
 const lx=d.map(p=>Math.log10(p.w.Re)),ly=d.map(p=>Math.log10(p.w.Np));const x0=Math.floor(Math.min(...lx)),x1=Math.ceil(Math.max(...lx))+(Math.ceil(Math.max(...lx))===Math.floor(Math.min(...lx))?1:0);const y0=Math.floor(Math.min(...ly,-0.5)),y1=Math.ceil(Math.max(...ly,0.8));
 const X=v=>m.l+(W-m.l-m.r)*(v-x0)/(x1-x0),Y=v=>H-m.b-(H-m.t-m.b)*(v-y0)/(y1-y0);let s='';
 for(let k=x0;k<=x1;k++)s+=`<line x1="${X(k)}" x2="${X(k)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--line)"/><text x="${X(k)}" y="${H-m.b+18}" text-anchor="middle">10${sup(k)}</text>`;
 for(let k=y0;k<=y1;k++)s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(k)}" y2="${Y(k)}" stroke="var(--line)"/><text x="${m.l-8}" y="${Y(k)+4}" text-anchor="end">${k>=0?10**k:(10**k).toFixed(-k)}</text>`;
 s+=`<text x="${(W+m.l)/2}" y="${H-2}" text-anchor="middle">Impeller Reynolds number, Re</text><text transform="translate(12 ${(H-m.b)/2}) rotate(-90)" text-anchor="middle">Power number, Np</text>`;
 s+=d.map((p,i)=>`<circle cx="${X(Math.log10(p.w.Re)).toFixed(1)}" cy="${Y(Math.log10(p.w.Np)).toFixed(1)}" r="5" fill="${p.e.baff?SER[p.e.imp]:'var(--bg)'}" stroke="${p.e.baff?'var(--bg)':SER[p.e.imp]}" stroke-width="2" data-i="${i}"/>`).join('');
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;
 svg.onpointermove=ev=>{const r=svg.getBoundingClientRect();let best=null,bd=400;d.forEach(p=>{const dx=X(Math.log10(p.w.Re))-(ev.clientX-r.left),dy=Y(Math.log10(p.w.Np))-(ev.clientY-r.top);const dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=p}});const tp=$('#ntip');if(!best){tp.style.display='none';return}tp.style.display='block';tp.textContent=`Run #${best.e.id}, ${IMP[best.e.imp].s}, ${FL[best.e.fl].n}: Re ${sig(best.w.Re)}, Np ${sig(best.w.Np)}`;tp.style.left=Math.max(0,Math.min(W-300,X(Math.log10(best.w.Re))+10))+'px';tp.style.top=Math.max(0,Y(Math.log10(best.w.Np))-34)+'px'};
 svg.onpointerleave=()=>$('#ntip').style.display='none'}
const sup=k=>String(k).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)]||'⁻').join('');
const roN=new ResizeObserver(()=>{if(npPts.length&&$('#anal').style.display!=='none')drawNp(npPts)});roN.observe($('#nprc'));

// ---------- tank animation ----------
const cv=$('#cv'),cx=cv.getContext('2d');let CW=600,CH=520,dpr=1,resetParticles=true;
function sizeCv(){const w=cv.clientWidth||600;dpr=Math.min(2,devicePixelRatio||1);CW=w;CH=Math.round(Math.min(560,Math.max(360,w*0.95)));cv.width=w*dpr;cv.height=CH*dpr;cv.style.height=CH+'px';resetParticles=true}
const roC=new ResizeObserver(sizeCv);roC.observe(cv);
const P=[];const NPART=320;
function makeParticles(){P.length=0;for(let i=0;i<NPART;i++)P.push({side:i%2?1:-1,cell:Math.random()<0.5?0:1,u:0.12+0.85*Math.sqrt(Math.random()),ph:Math.random()*2*PI,ps:Math.random()*2*PI,c:0,j:Math.random()})}
makeParticles();
let ang=0,mixMean=0,mixK=0,last=performance.now(),meterT=0,dispN=0,dispT=0;
function inject(th){mixK=3/th;let n=0;for(const p of P){p.c=0}
 // mark particles currently near the surface on the right
 for(const p of P){if(p.side===1&&p.lastY!=null&&p.lastY<p.topY+0.22*(p.botY-p.topY)){p.c=1;n++}}
 if(!n)for(const p of P)if(p.side===1&&Math.random()<0.15){p.c=1;n++}
 mixMean=n/P.length}
function frame(now){const dtR=Math.min(0.05,(now-last)/1000);last=now;
 if(rigband.style.display!=='none'){const st=cur();
  if(run){const rate=Math.max(1,run.tEnd/6);run.t+=dtR*rate;const k=Math.min(run.tr.length,Math.floor(run.t/run.dt)+1);lastTrace.tr=run.tr.slice(0,k);if(k!==run.shown){run.shown=k;drawTrace()}
   const a=1-Math.exp(-dtR*rate*mixK);for(const p of P)p.c+=(mixMean-p.c)*a*(p.stag?0.15:1);if(run.t>=run.tEnd)finishRun()}
  draw(st,dtR);
  meterT+=dtR;if(meterT>0.25){meterT=0;temp+=0.01*rn()-(temp-25)*0.02;const r=reading(st);dispN=r.Nm;dispT=r.tq;$('#mN').textContent=dispN.toFixed(0);$('#mT').textContent=dispT.toFixed(3);$('#mC').textContent=temp.toFixed(1);$('#vwarn').classList.toggle('on',r.air)}}
 requestAnimationFrame(frame)}
function draw(st,dt){const c=cx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,CW,CH);
 const g=geom(st.tank),Tmax=st.tank==='B'?0.45:0.30;const pad=30;const s=Math.min((CW-2*pad)/Tmax,(CH-pad-74)/(Tmax*1.18));
 const W=g.T*s,Hh=g.H*s,x0=CW/2-W/2,yb=CH-pad,ys=yb-Hh,xm=CW/2,R=g.D*s/2,yi=yb-g.C*s,top=ys-0.18*Hh-6;
 const {f,Re}=cond(st,st.N/60);const v=vort(st);const dip=Math.min(v.dip*s,Hh*0.9);
 // bench glow
 const bg=c.createLinearGradient(0,0,0,CH);bg.addColorStop(0,'#0f2a62');bg.addColorStop(1,'#0b1f4b');c.fillStyle=bg;c.fillRect(0,0,CW,CH);
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(xm,yb+10,W*0.62,9,0,0,2*PI);c.fill();
 // motor
 const mw=Math.max(60,W*0.28);c.fillStyle='#1d3a7a';c.fillRect(xm-mw/2,top-58,mw,40);c.fillStyle='#2d55a8';c.fillRect(xm-mw/2,top-58,mw,6);c.fillStyle='#9fb0d8';c.font='500 13px "Red Hat Text",sans-serif';c.textAlign='center';c.fillText('Motor + torque cell',xm,top-33);c.fillStyle='#4b6bb3';c.fillRect(xm-8,top-18,16,12);
 // liquid surface path
 const ysurf=x=>ys-dip*0.35+dip*(1-((x-xm)/(W/2))**2);
 c.save();c.beginPath();c.moveTo(x0,yb);for(let i=0;i<=40;i++){const xx=x0+W*i/40;c.lineTo(xx,ysurf(xx))}c.lineTo(x0+W,yb);c.closePath();
 const [r0,g0,b0]=f.col;const lg=c.createLinearGradient(0,ys,0,yb);const tint=Math.min(1,mixMean*2.5);const mixc=(a,b)=>Math.round(a+(b-a)*tint*0.35);
 lg.addColorStop(0,`rgba(${mixc(r0,224)},${mixc(g0,17)},${mixc(b0,95)},.55)`);lg.addColorStop(1,`rgba(${mixc(r0*0.7,180)},${mixc(g0*0.7,10)},${mixc(b0*0.8,80)},.75)`);c.fillStyle=lg;c.fill();c.clip();
 // particles
 const regime=Math.max(0.06,Math.min(1,Math.log10(Math.max(1,Re))/4));const swirl=!st.baff&&Re>300;const Nv=Math.min(st.N/60,6);const om=(0.35+0.5*Nv)*regime;const reach=0.35+0.65*regime;
 const ax=IMP[st.imp].ax;
 for(const p of P){let cxl,cyl,hw,hh,sgn;const half=W/2-(st.baff?g.B*s:0)-4;
  if(ax){cxl=xm+p.side*half/2;hw=half/2;cyl=(ys+yb)/2;hh=(yb-ys)/2-4;sgn=p.side===1?-1:1;}
  else{cxl=xm+p.side*half/2;hw=half/2;if(p.cell===0){cyl=(ys+yi)/2;hh=(yi-ys)/2-3;sgn=p.side===1?-1:1}else{cyl=(yi+yb)/2;hh=(yb-yi)/2-3;sgn=p.side===1?1:-1}}
  p.topY=ys;p.botY=yb;p.stag=p.u>reach;
  const w=om*(p.stag?0.04:1)*(swirl?0.3:1)*(0.6+0.8*(1-p.u)+0.2*p.j);p.ph+=sgn*w*dt;
  let px=cxl+p.u*hw*Math.cos(p.ph),py=cyl+p.u*hh*Math.sin(p.ph);
  if(swirl){p.ps+=(0.8+2.2*Nv/6)*dt*(1.2-p.u*0.5);px=xm+(px-xm)*Math.cos(p.ps)}
  p.lastY=py;
  const k=Math.min(1,p.c*1.1);c.fillStyle=k>0.03?`rgba(224,17,95,${0.25+0.75*k})`:'rgba(255,255,255,.55)';c.beginPath();c.arc(px,py,k>0.03?2.6:1.6,0,2*PI);c.fill()}
 c.restore();
 // surface line
 c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.5;c.beginPath();for(let i=0;i<=40;i++){const xx=x0+W*i/40;i?c.lineTo(xx,ysurf(xx)):c.moveTo(xx,ysurf(xx))}c.stroke();
 // baffles
 if(st.baff){c.fillStyle='#c7d2ea';const bw=Math.max(3,g.B*s);c.fillRect(x0+2,ys-8,bw,Hh+6);c.fillRect(x0+W-2-bw,ys-8,bw,Hh+6);c.fillStyle='#8fa0c6';c.fillRect(x0+2+bw-2,ys-8,2,Hh+6);c.fillRect(x0+W-2-bw,ys-8,2,Hh+6)}
 // tank glass
 c.strokeStyle='#dbe4f7';c.lineWidth=3;c.beginPath();c.moveTo(x0,ys-0.18*Hh);c.lineTo(x0,yb);c.lineTo(x0+W,yb);c.lineTo(x0+W,ys-0.18*Hh);c.stroke();
 c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=6;c.beginPath();c.moveTo(x0+10,ys);c.lineTo(x0+10,yb-12);c.stroke();
 // shaft
 c.fillStyle='#d7dde9';c.fillRect(xm-2.5,top-8,5,yi-top+8);c.fillStyle='#ffffff';c.fillRect(xm-2.5,top-8,1.5,yi-top+8);
 // impeller
 ang+=2*PI*Math.min(st.N/60,1.6)*dt;
 drawImp(c,st.imp,xm,yi,R,g.D*s);
 // labels
 c.fillStyle='#c9d3ee';c.font='13px "Red Hat Text",sans-serif';c.textAlign='left';
 c.textAlign='center';c.fillText(`${TK[st.tank].n}, Dₜ = ${g.T.toFixed(2)} m`,xm,yb+20);
 c.textAlign='left';c.fillText(`${IMP[st.imp].ax?'Axial':'Radial'} flow${!st.baff&&Re>300?', swirling':''}`,14,22);c.fillText(`Drawn to scale (${Tmax===0.45?'Tank B':'0.30 m'} frame)`,14,40);
 if(Re<100){c.textAlign='center';c.fillStyle='#ffd0dd';c.fillText('Laminar: flow confined near the impeller',xm,ys+18)}}
function drawImp(c,type,x,y,R,D){const blades=type==='rt'?6:type==='pbt'?4:3;const arr=[];for(let k=0;k<blades;k++){const a=ang+k*2*PI/blades;arr.push({a,z:Math.sin(a)})}arr.sort((p,q)=>p.z-q.z);
 c.fillStyle='#9aa6bf';c.fillRect(x-R*0.18,y-D*0.07,R*0.36,D*0.14);
 for(const b of arr){const sh=b.z<0?'#8e9ab3':'#eef2fa',ca=Math.cos(b.a);c.fillStyle=sh;
  if(type==='rt'){const h=D/5,x1=x+ca*R*0.5,x2=x+ca*R;c.fillRect(Math.min(x1,x2),y-h/2,Math.max(2,Math.abs(x2-x1)),h);}
  else if(type==='pbt'){const h=D/5,x1=x+ca*R*0.18,x2=x+ca*R,sk=h/2*Math.sign(Math.sin(b.a)||1);c.beginPath();c.moveTo(x1,y-h/2+sk*0.2);c.lineTo(x2,y-h/2-sk);c.lineTo(x2,y+h/2-sk);c.lineTo(x1,y+h/2+sk*0.2);c.closePath();c.fill()}
  else{c.beginPath();c.ellipse(x+ca*R*0.55,y,Math.max(2,Math.abs(ca)*R*0.48),D*0.13,ca*0.5,0,2*PI);c.fill()}
  if(b.z<0&&type==='rt'){} }
 if(type==='rt'){c.fillStyle='#c4ccdc';c.fillRect(x-R*0.75,y-1.5,R*1.5,3)}}
requestAnimationFrame(frame);

// ---------- quizzes: quiz.js and the shared engine in che2003.js ----------

route();
}
