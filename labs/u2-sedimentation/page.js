{
const SHOW_CHECK = window.CHE ? CHE.showCheckValues() : !/[?&]students\b/.test(location.search);
const $ = s => document.querySelector(s);
const g = 9.81;
const COLS = ['var(--water)','var(--dye)','var(--sed)','var(--blue)','#6b7a82','#8a5bb5'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
const fx = (x,d) => Number.isFinite(x) ? x.toFixed(d) : '—';
const sig = (x,n=3) => !Number.isFinite(x) ? '—' : (Math.abs(x)>=1e4||Math.abs(x)<1e-3&&x!==0) ? x.toExponential(n-1) : Number(x.toPrecision(n)).toString();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- random numbers ---------- */
function h32(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mb(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let group = 'DEMO';
const gp = (k,s) => 1 + s*(2*mb(h32(group+'|'+k))() - 1);
function nrm(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function lgam(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x)}
const gpdf = (t,N,m) => t<=0||m<=0 ? 0 : Math.exp(N*Math.log(N/m)+(N-1)*Math.log(t)-N*t/m-lgam(N));
function erf(x){const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x))}
const lncdf = (d,d50,sg) => d<=0 ? 0 : 0.5*(1+erf(Math.log(d/d50)/(Math.log(sg)*Math.SQRT2)));
const muW = T => 2.414e-5*10**(247.8/(T+273.15-140));
const rhoW = T => 1000*(1-((T+288.9414)/(508929.2*(T+68.12963)))*(T-3.9863)**2);
function linfit(xs,ys){const n=xs.length;let sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=xs[i];sy+=ys[i];sxx+=xs[i]*xs[i];sxy+=xs[i]*ys[i]}const b=(n*sxy-sx*sy)/(n*sxx-sx*sx);return{b,a:(sy-b*sx)/n}}

/* ---------- storage ---------- */
const KEY='che2003-u2a-v1';
let store={runs:{},group:'DEMO',quiz:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.runs)store=Object.assign(store,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}};
group=store.group||'DEMO';$('#gcode').value=group;
$('#gset').addEventListener('click',()=>{group=($('#gcode').value.trim()||'DEMO').toUpperCase();$('#gcode').value=group;store.group=group;save();flash('Group code set to '+group+'. New runs use this group’s rig.')});
function flash(msg){for(const t of document.querySelectorAll('.toast'))t.textContent=msg}

/* ---------- plotting ---------- */
const plots=new Map();
function plot(svg,series,o){
 plots.set(svg,[series,o]);
 const W=svg.clientWidth||600,H=o.h||300;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);
 const m={l:62,r:14,t:12,b:46},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const pts=series.flatMap(s=>s.pts).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])&&(!o.logx||p[0]>0)&&(!o.logy||p[1]>0));
 if(!pts.length){svg.innerHTML='';return}
 const tf=(v,l)=>l?Math.log10(v):v;
 let [x0,x1]=o.xr||[Math.min(...pts.map(p=>tf(p[0],o.logx))),Math.max(...pts.map(p=>tf(p[0],o.logx)))];
 let [y0,y1]=o.yr||[Math.min(...pts.map(p=>tf(p[1],o.logy))),Math.max(...pts.map(p=>tf(p[1],o.logy)))];
 if(!o.logx&&!o.xr&&x0>0&&x0<x1*0.5)x0=0; if(!o.logy&&!o.yr&&y0>0&&y0<y1*0.6)y0=0;
 if(x1===x0){x1+=1;x0-=o.logx?1:0} if(y1===y0){y1+=1;y0-=1}
 const tk=(a,b,l)=>{if(l){const r=[];for(let e=Math.floor(a);e<=Math.ceil(b);e++)r.push(e);return r}
  const st=10**Math.floor(Math.log10((b-a)/5)),c=[1,2,2.5,5,10].map(k=>k*st).find(k=>(b-a)/k<=6);const r=[];for(let v=Math.ceil(a/c)*c;v<=b+1e-9;v+=c)r.push(+v.toPrecision(10));return r};
 const xt=tk(x0,x1,o.logx),yt=tk(y0,y1,o.logy);
 if(o.logx){x0=Math.min(x0,xt[0]);x1=Math.max(x1,xt[xt.length-1])} else {x0=Math.min(x0,xt[0]);x1=Math.max(x1,xt[xt.length-1])}
 if(o.logy){y0=Math.min(y0,yt[0]);y1=Math.max(y1,yt[yt.length-1])} else {y0=Math.min(y0,yt[0]);y1=Math.max(y1,yt[yt.length-1])}
 const X=v=>m.l+(tf(v,o.logx)-x0)/(x1-x0)*iw,Y=v=>m.t+ih-(tf(v,o.logy)-y0)/(y1-y0)*ih;

 let s='';
 for(const v of xt){const x=m.l+(v-x0)/(x1-x0)*iw;s+=`<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t+ih}" stroke="var(--line)"/><text x="${x}" y="${H-26}" text-anchor="middle">${o.logx?fmtExp(v):sig(v,4)}</text>`}
 for(const v of yt){const y=m.t+ih-(v-y0)/(y1-y0)*ih;s+=`<line x1="${m.l}" x2="${m.l+iw}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${m.l-8}" y="${y+4}" text-anchor="end">${o.logy?fmtExp(v):sig(v,4)}</text>`}
 s+=`<text x="${m.l+iw/2}" y="${H-4}" text-anchor="middle">${esc(o.xl)}</text><text transform="translate(14 ${m.t+ih/2}) rotate(-90)" text-anchor="middle">${esc(o.yl)}</text>`;
 series.forEach((se,i)=>{const c=se.c||COLS[i%COLS.length];const p=se.pts.filter(q=>Number.isFinite(q[0])&&Number.isFinite(q[1])&&(!o.logx||q[0]>0)&&(!o.logy||q[1]>0));
  if(se.line!==false&&p.length>1)s+=`<path d="${p.map((q,j)=>(j?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${se.w||2}" ${se.dash?'stroke-dasharray="6 5"':''}/>`;
  if(se.dots!==false)for(const q of p)s+=`<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="3.2" fill="${c}"/>`});
 svg.innerHTML=s;
}
function fmtExp(e){return Math.abs(e)<=3?String(+(10**e).toPrecision(3)):'10'+String(e).split('').map(c=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]).join('')}
const ro=new ResizeObserver(es=>{for(const e of es){const p=plots.get(e.target);if(p)plot(e.target,p[0],p[1])}});

/* ---------- run panel (table + plot + log) ---------- */
function panel(el,key,plotFn){
 const runs=()=>store.runs[key]||[];
 el.innerHTML=`<div><h3 style="margin-top:0">Results plot</h3><div class="plot"><svg></svg></div><div class="legend"></div></div>
 <div><h3 style="margin-top:0">Raw data</h3><div class="runs" aria-label="Runs"></div><div class="given"></div><div class="scroll"><table></table></div>
 <div class="btns" style="margin-top:10px"><button type="button" data-a="copy">Copy CSV</button><button type="button" data-a="all">Copy all runs</button><button type="button" data-a="del">Delete run</button></div>
 <div class="toast" aria-live="polite"></div><textarea hidden aria-label="CSV text"></textarea>
 ${SHOW_CHECK?'<details class="check"><summary>Check values (instructor view)</summary><div class="cv"></div></details>':''}</div>`;
 const svg=el.querySelector('svg');ro.observe(svg);
 let sel=runs().length-1;
 function render(){
  const R=runs();sel=clamp(sel,-1,R.length-1);
  el.querySelector('.runs').innerHTML=R.length?R.map((r,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===sel}">${i+1}. ${esc(r.label)}</button>`).join(''):'<span class="note">No runs yet. Set the conditions and run the experiment.</span>';
  const r=R[sel];
  el.querySelector('.given').innerHTML=r?r.given.map(esc).join('<br>'):'';
  el.querySelector('.given').hidden=!r;
  el.querySelector('table').innerHTML=r?`<thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.map(w=>`<tr>${w.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>`:'';
  const cv=el.querySelector('.cv');if(cv)cv.innerHTML=r&&r.check?r.check:'';
  const {series,opts}=plotFn(R,sel);plot(svg,series,opts);
  el.querySelector('.legend').innerHTML=series.filter(s=>s.name).map((s,i)=>`<span style="--c:${s.c||COLS[i%COLS.length]}">${esc(s.name)}</span>`).join('');
 }
 const csv=r=>[...r.given.map(x=>'# '+x),r.cols.join(','),...r.rows.map(w=>w.join(','))].join('\n');
 async function copy(text){const ta=el.querySelector('textarea'),t=el.querySelector('.toast');try{await navigator.clipboard.writeText(text);t.textContent='Copied. Paste into Excel or your report.';ta.hidden=true}catch(e){ta.hidden=false;ta.value=text;ta.select();t.textContent='Copy is blocked here. Select the text below and copy it.'}}
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.i!=null){sel=+b.dataset.i;render()}
  const R=runs();
  if(b.dataset.a==='copy'&&R[sel])copy(csv(R[sel]));
  if(b.dataset.a==='all'&&R.length)copy(R.map((r,i)=>'# Run '+(i+1)+': '+r.label+'\n'+csv(r)).join('\n\n'));
  if(b.dataset.a==='del'&&R[sel]){R.splice(sel,1);save();sel=R.length-1;render()}});
 return{render,add(run){(store.runs[key]=store.runs[key]||[]).push(run);if(store.runs[key].length>12)store.runs[key].shift();save();sel=store.runs[key].length-1;render()}};
}

window.CHE_DATA=()=>({'che2003-u2a-v1':['batch','tracer','eff'],'che2003-u2b-v1':['filt'],'che2003-u2c-v1':['par']}[KEY]||Object.keys(store.runs||{})).flatMap(k=>(store.runs[k]||[]).filter(r=>!r.demo).map((r,i)=>({title:'Run '+(i+1)+': '+r.label,csv:[...r.given.map(x=>'# '+x),r.cols.join(','),...r.rows.map(w=>w.join(','))].join('\n')})));
/* ---------- animation helper ---------- */
function animate(ms,draw,done,skipBtn){let stop=false,t0=null;const end=()=>{stop=true;draw(1);done()};
 if(reduce){end();return}
 skipBtn.onclick=end;
 const f=ts=>{if(stop)return;t0??=ts;const p=Math.min(1,(ts-t0)/ms);draw(p);if(p<1)requestAnimationFrame(f);else{stop=true;done()}};requestAnimationFrame(f)}
function bindOut(id,outId,f=v=>v){const i=$(id),o=$(outId);const u=()=>o.textContent=f(i.value);i.addEventListener('input',u);u()}

/* =========================================================
   LAB 1 SEDIMENTATION
   ========================================================= */
const TK={L:0.8,W:0.2,H:0.25,V:40}; // m, m, m, L
const A_TANK=TK.L*TK.W;
const MU25=muW(25),RHO25=rhoW(25);
const SIL={d50:22e-6,sg:2.0,rho:2650};
function rtd(Q,baf){
 const tau=TK.V/Q;let fs,ms,Ns,fd,N,del;
 if(baf){fs=(0.05+0.015*(Q-2.5))*gp('fsB',0.15);ms=0.35*tau;Ns=3;fd=0.13*gp('fdB',0.15);N=5*gp('NB',0.12);del=0.3}
 else{fs=(0.2+0.04*(Q-2.5))*gp('fsN',0.12);ms=0.2*tau;Ns=2;fd=0.3*gp('fdN',0.12);N=2.5*gp('NN',0.12);del=0.12}
 fs=clamp(fs,0.01,0.4);
 const mm=(tau*(1-fd)-fs*ms)/(1-fs),t0=del*mm;
 return{tau,fs,fd,N,ms,mm,t0,E:t=>fs*gpdf(t,Ns,ms)+(1-fs)*gpdf(t-t0,N,mm-t0)}}
const vsStokes=d=>g*(SIL.rho-RHO25)*d*d/(18*MU25);
const dStokes=v=>Math.sqrt(18*MU25*v/(g*(SIL.rho-RHO25)));
function psdClasses(){const d50=SIL.d50*gp('d50',0.08),sg=SIL.sg*gp('sg',0.05),out=[];const n=90,a=Math.log(0.5e-6),b=Math.log(300e-6);
 for(let i=0;i<n;i++){const l0=a+(b-a)*i/n,l1=a+(b-a)*(i+1)/n,d=Math.exp((l0+l1)/2);out.push({d,w:lncdf(Math.exp(l1),d50,sg)-lncdf(Math.exp(l0),d50,sg)})}
 return{cls:out,d50,sg}}

let sedExp='tracer';
const sedPanels={batch:null,tracer:null,eff:null};
function sedUI(){
 for(const b of document.querySelectorAll('#sedExp button'))b.setAttribute('aria-pressed',b.dataset.e===sedExp);
 for(const el of document.querySelectorAll('#sedForm [data-for]'))el.hidden=!el.dataset.for.split(' ').includes(sedExp);
 const t=$('#sb_type').value;
 $('#sb_c').min=t==='zone'?20:t==='rz'?2:1;$('#sb_c').max=t==='zone'?120:t==='rz'?30:5;$('#sb_c').step=t==='zone'?10:t==='rz'?2:0.5;
 $('#sb_cl').textContent=t==='rz'?'Solids volume fraction, %':'Initial concentration, g/L';
 $('#sb_dur').min=t==='rz'?2:10;$('#sb_dur').max=t==='rz'?15:120;$('#sb_dur').step=t==='rz'?1:5;$('#sb_duro').textContent=$('#sb_dur').value;
 $('#sb_co').textContent=$('#sb_c').value;
 const Q=+$('#st_q').value;
 $('#sedHint').textContent=sedExp==='batch'?(t==='rz'?'Uniform beads settle as a block: read the falling top interface and the rising sediment against time. Make up several suspensions from 2 to 30 % solids by volume.':t==='zone'?'Read the height of the sludge line (interface) against time.':'No sharp interface forms. A 10 mL pipette sample is taken 200 mm below the surface at set times and dried.')
  :sedExp==='tracer'?`Theoretical residence time tₕ = V/Q = ${fx(TK.V/Q,1)} min. The salt pulse goes in at the inlet at t = 0 and the probe logs outlet conductivity.`
  :`Overflow rate Q/A = ${fx(Q/60000/A_TANK*1000,3)} mm/s. Samples are taken after the tank has run for 3tₕ (${fx(3*TK.V/Q,0)} min) so it is at steady state.`;
 const p=sedPanels[sedExp];if(p)p.render();
 for(const k in sedPanels)if(sedPanels[k])sedPanels[k].el.hidden=k!==sedExp;
 drawSed(sedExp,null,0);
}
$('#sedExp').addEventListener('click',e=>{const b=e.target.closest('button');if(b){sedExp=b.dataset.e;sedUI()}});
$('#sb_type').addEventListener('change',()=>{sedUI();sedUI();const ty=$('#sb_type').value;$('#sb_c').value=ty==='zone'?60:ty==='rz'?10:2;$('#sb_dur').value=ty==='zone'?40:ty==='rz'?6:120;$('#sb_duro').textContent=$('#sb_dur').value;sedUI()});
for(const id of ['#sb_c','#st_q','#st_baf'])$(id).addEventListener('input',sedUI);
bindOut('#sb_dur','#sb_duro');bindOut('#st_q','#st_qo',v=>(+v).toFixed(2));bindOut('#st_dur','#st_duro');

/* --- sims --- */
function simBatch(type,C0,dur){
 const H0=350;
 if(type==='rz'){const phi=C0/100,rp=2500,d=100e-6*gp('rzd',0.04),Hc0=509,pm=0.60*gp('rzpm',0.02);
  let ut=g*(rp-RHO25)*d*d/(18*MU25);for(let i=0;i<30;i++){const Re=RHO25*ut*d/MU25;ut=g*(rp-RHO25)*d*d/(18*MU25*(1+0.15*Re**0.687))}
  const Re=RHO25*ut*d/MU25,c=0.043*(RHO25*(rp-RHO25)*g*d**3/MU25**2)**0.57,n=(4.8+2.4*c)/(1+c),u=ut*(1-phi)**n,sr=u*phi/(pm-phi),tc=Hc0/1000/(u+sr),Hf=Hc0*phi/pm;
  const top=t=>t<tc?Hc0-u*1000*t:Hf,bot=t=>t<tc?sr*1000*t:Hf,times=[];for(let t=0;t<=dur*60+1e-6;t+=10)times.push(t);
  const rows=times.map(t=>[t,t===0?Hc0:Math.round(top(t)+0.8*nrm()),t===0?0:Math.round(Math.max(0,bot(t)+0.8*nrm()))]);
  const mass=phi*rp*1;
  const check=`<table><tbody><tr><td>Terminal velocity of one bead (Schiller–Naumann)</td><td>${fx(ut*1000,2)} mm/s, Re = ${fx(Re,2)}</td></tr><tr><td>Richardson–Zaki n (Khan–Richardson)</td><td>${fx(n,2)}</td></tr><tr><td>Voidage ε = 1 − φ</td><td>${fx(1-phi,2)}</td></tr><tr><td>Interface velocity u = u<sub>t</sub>ε<sup>n</sup> (model)</td><td>${fx(u*1000,3)} mm/s</td></tr><tr><td>Sediment rise rate, final height</td><td>${fx(sr*1000,3)} mm/s, ${fx(Hf,0)} mm</td></tr></tbody></table><p class="note">Plot log u against log ε for all your runs: the slope is n and the intercept at ε = 1 is u<sub>t</sub>.</p>`;
  return{kind:'rz',label:`Beads φ = ${C0} %`,given:[`Uniform glass beads, nominal d = 100 µm, ρ<sub>p</sub> = 2500 kg/m³, volume fraction φ = ${C0} %: ${fx(mass*1000,0)} g of beads made up to 1.000 L with water (m = φρ<sub>p</sub>V)`,`1 L measuring cylinder, 50 mm bore, so the suspension height H₀ = 4V/(πD²) = 509 mm. Water 25 °C (ρ = ${fx(RHO25,1)} kg/m³, μ = ${sig(MU25,3)} Pa·s)`,`Top interface and sediment surface read by eye from the cylinder scale (±1 mm)`],
   cols:['t (s)','Top interface (mm)','Sediment surface (mm)'],rows,check,anim:{type,top,bot,dur:dur*60,H0:Hc0}}}
 if(type==='zone'){
  const vh=6*gp('v0',0.12)*Math.exp(-0.032*C0),Cc=150*gp('cc',0.08),Cu=320*gp('cu',0.06),lag=25*gp('lag',0.3);
  const Hc=H0*Math.min(0.97,C0/Cc),Hi=H0*C0/Cu,Hl=H0-vh*lag/2,tc=lag+(Hl-Hc)/vh;
  const H=t=>t<lag?H0-vh*t*t/(2*lag):t<tc?Hl-vh*(t-lag):Hi+(Hc-Hi)*Math.exp(-vh*(t-tc)/(Hc-Hi));
  const times=[];for(let t=0;t<=dur*60+1e-6;t+=t<600?30:60)times.push(t);
  const rows=times.map(t=>[fx(t/60,1),t===0?H0:Math.round(H(t)+0.8*nrm())]);
  const lin=times.filter(t=>t>lag&&t<tc).map(t=>t);
  const check=`<table><tbody><tr><td>Hindered settling velocity (model)</td><td>${fx(vh,3)} mm/s</td></tr><tr><td>Critical height, time</td><td>${fx(Hc,0)} mm at ${fx(tc/60,1)} min</td></tr><tr><td>Final sludge height</td><td>${fx(Hi,0)} mm</td></tr><tr><td>Solids flux c·u</td><td>${fx(C0*vh*3.6,1)} kg m⁻² h⁻¹</td></tr></tbody></table><p class="note">${lin.length<3?'Few points in the constant-rate zone: use shorter intervals or lower concentration.':''}</p>`;
  return{kind:'zone',label:`CaCO₃ ${C0} g/L`,given:[`Flocculated CaCO₃ slurry, c₀ = ${C0} g/L, 1 L cylinder, initial height H₀ = 350 mm, water 25 °C`,`Interface height read by eye from the cylinder scale (±1 mm)`],
   cols:['t (min)','Interface height (mm)'],rows,check,anim:{type,H,dur:dur*60,H0}};
 }
 const {d50,sg}=psdClasses();const h=0.2;
 const sched=[0.5,1,2,3,5,8,12,20,30,45,60,90,120,180].filter(t=>t<=dur);
 const frac=t=>lncdf(dStokes(h/(t*60)),d50,sg);
 const rows=sched.map(t=>{const m=C0*10*frac(t)*(1+0.02*nrm())+0.15*nrm();return[fx(t,1),fx(Math.max(0,m),1),fx(Math.max(0,m)/10,3)]});
 const check=`<table><thead><tr><th>t (min)</th><th>d<sub>St</sub> (µm)</th><th>% finer (model)</th></tr></thead><tbody>${sched.map(t=>`<tr><td>${t}</td><td>${fx(dStokes(h/(t*60))*1e6,1)}</td><td>${fx(100*frac(t),1)}</td></tr>`).join('')}</tbody></table><p class="note">d<sub>St</sub> = √(18μh/(gΔρt)), h = 0.200 m, μ = ${sig(MU25,3)} Pa·s, ρ<sub>p</sub> = 2650 kg/m³. Model d₅₀ for this group = ${fx(d50*1e6,1)} µm.</p>`;
 return{kind:'sel',label:`Silica ${C0} g/L`,given:[`Silica flour (ρ = 2650 kg/m³) dilute suspension, c₀ = ${C0} g/L, cylinder height 350 mm, water 25 °C (ρ = ${fx(RHO25,1)} kg/m³, μ = ${sig(MU25,3)} Pa·s)`,`10 mL pipette samples withdrawn 200 mm below the surface, dried and weighed`],
  cols:['t (min)','Dry solids in 10 mL (mg)','Concentration (g/L)'],rows,check,anim:{type,frac,dur:dur*60,d50,sg}};
}
function simTracer(Q,baf,M,dt,mult){
 const r=rtd(Q,baf),bg=275*gp('bg',0.05),k=1850*gp('cal',0.03);const rows=[];
 const T=mult*r.tau;
 for(let t=0;t<=T+1e-9;t+=dt/60){const c=M/Q*r.E(t);const kap=bg+k*c;rows.push([fx(t,1),Math.round(kap*(1+0.006*nrm())+2*nrm())])}
 // check from raw data
 const ts=rows.map(w=>+w[0]),cs=rows.map(w=>Math.max(0,(w[1]-bg)/k));
 let A0=0,A1=0,A2=0;const cum=[0];for(let i=1;i<ts.length;i++){const h=ts[i]-ts[i-1];A0+=h*(cs[i]+cs[i-1])/2;A1+=h*(ts[i]*cs[i]+ts[i-1]*cs[i-1])/2;A2+=h*(ts[i]**2*cs[i]+ts[i-1]**2*cs[i-1])/2;cum.push(A0)}
 const tm=A1/A0,var_=A2/A0-tm*tm,at=f=>{for(let i=1;i<cum.length;i++)if(cum[i]>=f*A0){const p=(f*A0-cum[i-1])/(cum[i]-cum[i-1]);return ts[i-1]+p*(ts[i]-ts[i-1])}return NaN};
 const ti=ts[cs.findIndex(c=>c>0.02*Math.max(...cs))],tp=ts[cs.indexOf(Math.max(...cs))];
 const t10=at(.1),t50=at(.5),t90=at(.9);
 const check=`<table><tbody>${[['Theoretical τ = V/Q',fx(r.tau,2)+' min'],['Mean residence time t̄',fx(tm,2)+' min'],['t̄/τ (1 − dead fraction)',fx(tm/r.tau,3)],['First appearance tᵢ/τ',fx(ti/r.tau,3)],['Peak tₚ/τ',fx(tp/r.tau,3)],['t₁₀, t₅₀, t₉₀',`${fx(t10,1)}, ${fx(t50,1)}, ${fx(t90,1)} min`],['Morrill index t₉₀/t₁₀',fx(t90/t10,2)],['Tanks in series N = t̄²/σ²',fx(tm*tm/var_,2)],['Tracer recovered',fx(A0*Q,2)+' g of '+M+' g']].map(w=>`<tr><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('')}</tbody></table><p class="note">Background ${fx(bg,0)} µS/cm and calibration ${fx(k,0)} µS/cm per g/L for this group. Model: short circuit ${fx(r.fs*100,0)}%, dead volume ${fx(r.fd*100,0)}%. Recovery below 100% means the record was cut off before the tail ended.</p>`;
 return{label:`Q ${Q} L/min, ${baf?'baffle':'no baffle'}`,given:[`Tank 800 × 200 mm, water depth 250 mm (V = 40 L). Q = ${Q} L/min, inlet baffle ${baf?'fitted':'removed'}. Water 25 °C`,`NaCl pulse of ${M} g injected at the inlet at t = 0. Outlet conductivity probe. Calibration: κ = κ₀ + ${fx(k,0)} µS cm⁻¹ per g/L NaCl; read κ₀ from the first readings`],
  cols:['t (min)','Conductivity (µS/cm)'],rows,check,anim:{r,Q,baf,M,bg,k,dur:T},meta:{Q,baf,tau:r.tau}};
}
function simEff(Q,baf,C,Vs){
 const r=rtd(Q,baf),P=psdClasses();const n=900,tmax=7*r.tau,dt=tmax/n;const Ev=[];let se=0;
 for(let i=1;i<=n;i++){const e=r.E(i*dt);Ev.push(e);se+=e*dt}
 let eta=0,haz=0;const v0=Q/60000/A_TANK;
 for(const c of P.cls){const vs=vsStokes(c.d);let s=0;for(let i=0;i<n;i++)s+=Ev[i]*Math.min(1,vs*(i+1)*dt*60/TK.H)*dt;eta+=c.w*s/se;haz+=c.w*Math.min(1,vs/v0)}
 const scour=baf?0:0.01*Math.max(0,Q-2.5);eta=clamp(eta-scour,0,1);
 const Cin=C,Cout=C*(1-eta);const rows=[];
 for(const [nm,cc] of [['Inlet',Cin],['Outlet',Cout]])for(let k=1;k<=3;k++){const m0=0.0950+0.0015*nrm();const sol=cc*Vs/1000*(1+0.03*nrm());const m1=m0+sol+0.0002*nrm();rows.push([nm,k,Vs,fx(m0,4),fx(m1,4)])}
 const ci=rows.slice(0,3).reduce((a,w)=>a+(w[4]-w[3]),0)/3/(Vs/1000),co=rows.slice(3).reduce((a,w)=>a+(w[4]-w[3]),0)/3/(Vs/1000);
 const check=`<table><tbody>${[['Mean inlet solids',fx(ci,3)+' g/L'],['Mean outlet solids',fx(co,3)+' g/L'],['Measured efficiency (Cᵢₙ − Cₒᵤₜ)/Cᵢₙ',fx(100*(ci-co)/ci,1)+' %'],['Overflow rate v₀ = Q/A',fx(v0*1000,3)+' mm/s'],['Cut size, Stokes d at v₀',fx(dStokes(v0)*1e6,1)+' µm'],['Ideal (Hazen) efficiency',fx(100*haz,1)+' %'],['Model efficiency with this tank’s RTD',fx(100*eta,1)+' %']].map(w=>`<tr><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('')}</tbody></table>`;
 const finer=[5,10,15,20,30,40,60,80].map(d=>`${d} µm: ${fx(100*lncdf(d*1e-6,P.d50,P.sg),0)}%`).join(', ');
 return{label:`Q ${Q} L/min, ${baf?'baffle':'no baffle'}`,given:[`Tank 800 × 200 mm, depth 250 mm (V = 40 L, A = 0.16 m²). Q = ${Q} L/min, inlet baffle ${baf?'fitted':'removed'}. Feed: silica flour (ρ = 2650 kg/m³) at a nominal ${C} g/L, water 25 °C`,`Feed size distribution, cumulative mass % finer: ${finer}`,`Samples taken at steady state (after 3tₕ), filtered through pre-weighed glass-fibre papers and dried at 105 °C`],
  cols:['Point','Replicate','Volume (mL)','Paper (g)','Paper + solids (g)'],rows,check,anim:{r,Q,baf,eta,dur:3*r.tau},meta:{Q,baf,eta:(ci-co)/ci}};
}

/* --- drawing --- */
const svgSed=$('#sedSvg');
function drawSed(exp,a,p){
 if(exp==='batch')return drawCyl(a,p);
 const x0=70,x1=590,yT=72,yB=234,baf=a?a.baf:$('#st_baf').checked,Q=a?a.Q:+$('#st_q').value,tau=TK.V/Q;
 const t=a?p*a.dur:0;let s='';
 s+=`<rect x="${x0}" y="${yT}" width="${x1-x0}" height="${yB-yT}" fill="var(--water)" fill-opacity=".16"/>`;
 if(exp==='tracer'&&a&&p>0){const r=a.r;for(let i=0;i<40;i++){const x=i/40,w=0.07*tau+0.4*x*r.mm/Math.sqrt(r.N);let op=Math.exp(-(((t-r.t0*x-x*(r.mm-r.t0))/w)**2))/(1+1.5*x)*0.9;s+=`<rect x="${x0+x*(x1-x0)}" y="${yT+(baf?0:22)}" width="${(x1-x0)/40+0.5}" height="${yB-yT-(baf?0:22)}" fill="var(--dye)" fill-opacity="${clamp(op,0,.85).toFixed(3)}"/>`;
  if(!baf){const op2=Math.exp(-(((t-x*r.ms)/(0.05*tau+0.3*x*r.ms))**2))*r.fs*4;s+=`<rect x="${x0+x*(x1-x0)}" y="${yT}" width="${(x1-x0)/40+0.5}" height="22" fill="var(--dye)" fill-opacity="${clamp(op2+op*0.6,0,.9).toFixed(3)}"/>`}}}
 if(exp==='eff'){const eta=a?a.eta:0.7,v0=Q/60000/A_TANK;const sl=a?6+8*p*eta:6;
  s+=`<rect x="${x0}" y="${yB-sl}" width="${x1-x0}" height="${sl}" fill="var(--sed)" fill-opacity=".85"/>`;
  const R=mb(7);for(let i=0;i<46;i++){const ph=R(),vs=vsStokes(Math.exp(Math.log(SIL.d50)+Math.log(SIL.sg)*1.6*(R()*2-1)));const y0=baf?yT+20+R()*(yB-yT-30):yT+4+R()*30;const age=((t/tau)*1.4+ph)%1;const sp=baf?1:(R()<0.3?1.8:1);const fr=clamp(age*sp,0,1);
   const x=x0+fr*(x1-x0),y=Math.min(yB-sl-2,y0+fr*(yB-yT)*vs/v0);if(fr<1)s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="var(--sed)"/>`}}
 s+=`<path d="M${x0} ${yT-14}V${yB}H${x1}V${yT-6}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
 s+=`<rect x="8" y="${yT+4}" width="${x0-6}" height="12" fill="var(--ink)" opacity=".75"/><text x="8" y="${yT-6}">Inlet</text>`;
 if(baf)s+=`<rect x="104" y="${yT-12}" width="5" height="92" fill="var(--ink)"/><text x="114" y="${yT+108}">Inlet baffle</text>`;
 else s+=`<path d="M${x0+4} ${yT+10}C200 ${yT+12} 420 ${yT+6} ${x1-10} ${yT+4}" fill="none" stroke="var(--water)" stroke-width="2" stroke-dasharray="5 5"/><text x="200" y="${yT+40}">Inlet jet short-circuits along the surface</text>`;
 s+=`<rect x="${x1}" y="${yT-6}" width="44" height="12" fill="var(--ink)" opacity=".75"/><text x="${x1+46}" y="${yT+30}" text-anchor="end">Outlet</text>`;
 if(exp==='tracer'){const r=a&&a.r,c=a?a.M/Q*r.E(t):0,kap=a?a.bg+a.k*c:275;s+=`<line x1="${x1+22}" y1="24" x2="${x1+22}" y2="${yT}" stroke="var(--ink)" stroke-width="3"/><text x="${x1+40}" y="18" text-anchor="end" class="ro">${fx(kap,0)} µS/cm</text><text x="${x1-6}" y="48" text-anchor="end">Conductivity probe</text>`}
 if(exp==='eff')s+=`<text x="${x1-8}" y="${yB-16}" text-anchor="end">Sludge zone</text>`;
 s+=`<text x="${x0}" y="270" class="ro">t = ${fx(t,1)} min</text><text x="${x1}" y="270" text-anchor="end">Q = ${fx(Q,2)} L/min · tₕ = ${fx(tau,1)} min</text>`;
 svgSed.setAttribute('viewBox','0 0 640 290');svgSed.innerHTML=s;
}
function drawCyl(a,p){
 const type=a?a.type:$('#sb_type').value,HS=type==='rz'?509:350,yT=25,yB=270,k=(yB-yT)/HS,x0=type==='rz'?290:270,x1=type==='rz'?350:370;let s='';
 const t=a?p*a.dur:0;
 s+=`<rect x="${x0}" y="${yT}" width="${x1-x0}" height="${yB-yT}" fill="var(--water)" fill-opacity=".14"/>`;
 if(type==='rz'){const H=a?a.top(t):509,B=a?a.bot(t):0,Hy=yB-H*k,By=yB-B*k;
  s+=`<rect x="${x0}" y="${Hy}" width="${x1-x0}" height="${yB-Hy}" fill="var(--sed)" fill-opacity=".45"/><rect x="${x0}" y="${By}" width="${x1-x0}" height="${yB-By}" fill="var(--sed)"/>`;
  s+=`<line x1="${x1}" x2="${x1+30}" y1="${Hy}" y2="${Hy}" stroke="var(--ink)"/><text x="${x1+34}" y="${Hy+4}">Top interface, ${fx(H,0)} mm</text>`;
  if(B>3&&H-B>25)s+=`<text x="${x1+34}" y="${By+4}">Sediment, ${fx(B,0)} mm</text>`;else if(B>3)s+=`<text x="${x1+34}" y="${By+20}">Settled bed</text>`}
 else if(type==='zone'){const H=a?a.H(t):350,Hy=yB-H*k,Hi=a?a.H(1e6):120;
  s+=`<rect x="${x0}" y="${Hy}" width="${x1-x0}" height="${yB-Hy}" fill="var(--sed)" fill-opacity=".8"/>`;
  const cz=Math.min(H,Hi*1.15+ (a?20*(1-p):0));s+=`<rect x="${x0}" y="${yB-cz*k}" width="${x1-x0}" height="${cz*k}" fill="var(--sed)"/>`;
  s+=`<line x1="${x1}" x2="${x1+30}" y1="${Hy}" y2="${Hy}" stroke="var(--ink)"/><text x="${x1+34}" y="${Hy+4}">Sludge line, ${fx(H,0)} mm</text>`;
  if(H<330)s+=`<text x="${x1+34}" y="${yT+(Hy-yT)/2}">Clear supernatant</text>`;
  s+=`<text x="${x1+34}" y="${yB-4}">Compression zone</text>`}
 else{const st=28;for(let i=0;i<st;i++){const z=(i+0.5)/st*0.35;const f=t<=0?1:lncdf(dStokes(z/t),a?a.d50:SIL.d50,a?a.sg:SIL.sg);s+=`<rect x="${x0}" y="${yT+i*(yB-yT)/st}" width="${x1-x0}" height="${(yB-yT)/st+0.5}" fill="var(--sed)" fill-opacity="${(0.08+0.6*f).toFixed(3)}"/>`}
  const sl=a?Math.min(14,14*p):0;s+=`<rect x="${x0}" y="${yB-sl}" width="${x1-x0}" height="${sl}" fill="var(--sed)"/>`;
  const yp=yT+200*k;s+=`<line x1="${x1-18}" x2="${x1-18}" y1="4" y2="${yp}" stroke="var(--ink)" stroke-width="3"/><text x="${x1+14}" y="${yp+4}">Pipette tip, 200 mm below surface</text><text x="${x1+14}" y="${yT+30}">Gradual clearing,</text><text x="${x1+14}" y="${yT+48}">no sharp interface</text>`}
 s+=`<path d="M${x0} ${yT-10}V${yB}H${x1}V${yT-10}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
 for(let h=0;h<=HS;h+=50)s+=`<line x1="${x0-10}" x2="${x0}" y1="${yB-h*k}" y2="${yB-h*k}" stroke="var(--ink)"/><text x="${x0-14}" y="${yB-h*k+4}" text-anchor="end">${h}</text>`;
 s+=`<text x="${x0-14}" y="12" text-anchor="end">mm</text><text x="20" y="282" class="ro">t = ${type==='rz'?fx(t,0)+' s':fx(t/60,1)+' min'}</text>`;
 svgSed.setAttribute('viewBox','0 0 640 290');svgSed.innerHTML=s;
}

/* --- panels --- */
function mkSedPanel(key,fn){const el=document.createElement('div');el.className='out';$('#sedOut').append(el);const P=panel(el,key,fn);P.el=el;return P}
sedPanels.batch=mkSedPanel('batch',(R,sel)=>{const r=R[sel],kd=x=>x.kind||(x.cols.length===3?'sel':'zone');
 if(r&&kd(r)==='rz')return{series:R.filter(x=>kd(x)==='rz').map(x=>({name:x.label,pts:x.rows.map(w=>[+w[0],+w[1]])})),opts:{xl:'Time (s)',yl:'Top interface height (mm)'}};
 if(r&&kd(r)==='sel')return{series:R.filter(x=>kd(x)==='sel').map(x=>({name:x.label,pts:x.rows.map(w=>[+w[0],+w[2]])})),opts:{xl:'Time (min, log scale)',yl:'Concentration at 200 mm (g/L)',logx:true}};
 return{series:R.filter(x=>kd(x)==='zone').map(x=>({name:x.label,pts:x.rows.map(w=>[+w[0],+w[1]])})),opts:{xl:'Time (min)',yl:'Interface height (mm)'}}});
sedPanels.tracer=mkSedPanel('tracer',R=>({series:R.map(x=>({name:x.label,pts:x.rows.map(w=>[+w[0]/x.meta.tau,+w[1]]),dots:false})),opts:{xl:'t/tₕ (dimensionless time)',yl:'Outlet conductivity (µS/cm)'}}));
sedPanels.eff=mkSedPanel('eff',R=>({series:[{name:'With baffle',pts:R.filter(x=>x.meta.baf).map(x=>[x.meta.Q,100*x.meta.eta]).sort((a,b)=>a[0]-b[0])},{name:'No baffle',pts:R.filter(x=>!x.meta.baf).map(x=>[x.meta.Q,100*x.meta.eta]).sort((a,b)=>a[0]-b[0])}],opts:{xl:'Flow rate (L/min)',yl:'Settling efficiency (%)',xr:[0.75,4.25],yr:[0,100]}}));
$('#sedReport').innerHTML=`<ul>
<li><b>A.</b> Plot interface height against time for at least three slurry concentrations. Get the initial settling rate from the straight part and plot solids flux c·u against c. Contrast this with the silica run: describe what you saw, and use the pipette data to find % finer against Stokes diameter. For the uniform glass beads, run five or more volume fractions from 2 to 30 %, find the interface velocity u from each straight line, and plot log u against log ε to get the Richardson–Zaki n and u<sub>t</sub>; compare u<sub>t</sub> with the terminal velocity of one bead. Explain sludge-line against selective settling (outcome 2.2).</li>
<li><b>B.</b> Convert conductivity to concentration, then to E(t) and F(t). Report t̄, t̄/t<sub>h</sub>, tᵢ/t<sub>h</sub>, tₚ/t<sub>h</sub>, t₁₀, t₅₀, t₉₀, the Morrill index and the dead-volume fraction, with and without the baffle at the same flow. Say what each tells you about short-circuiting and mixing (outcome 2.3).</li>
<li><b>C.</b> Work out the suspended solids at the inlet and outlet from the paper masses, then the settling efficiency with and without the baffle at two or more flows. Compare with the ideal (Hazen) efficiency from the overflow rate and the feed size distribution, and link the gap to your tracer results (outcome 2.4).</li></ul>`;

$('#sedForm').addEventListener('submit',e=>{e.preventDefault();
 let r;const Q=+$('#st_q').value,baf=$('#st_baf').checked;
 if(sedExp==='batch')r=simBatch($('#sb_type').value,+$('#sb_c').value,+$('#sb_dur').value);
 else if(sedExp==='tracer')r=simTracer(Q,baf,+$('#st_m').value,+$('#st_dt').value,+$('#st_dur').value);
 else r=simEff(Q,baf,+$('#se_c').value,+$('#se_v').value);
 const ex=sedExp,btn=$('#sedRun');btn.disabled=true;const a=r.anim;delete r.anim;
 animate(ex==='eff'?4000:6000,p=>drawSed(ex,a,p),()=>{btn.disabled=false;sedPanels[ex].add(r)},$('#sedSkip'));
});

/* =========================================================
   LAB 2 FILTRATION
   ========================================================= */
let filMode='normal';
const KAO={d50:1.2e-6,sg:2.4};
function simFilt(o){
 const normal=o.mode==='normal',mu=muW(o.T),A=normal?17.3e-4:50e-4,Vf=normal?0.5e-3:2.0e-3,Vmin=normal?0.02e-3:0.3e-3,recyc=!normal&&o.c===0;
 const Rm0={0.1:5.5e10,0.22:2.2e10,0.45:9e9,1.2:3e9}[o.pore]*gp('rm'+o.pore,0.12);
 const alpha=4e12*gp('alpha',0.15)*o.p**0.45,dP=o.p*1e5;
 const pass0=lncdf(0.6*o.pore*1e-6,KAO.d50*gp('kd',0.1),KAO.sg);
 const km=2.5e-5*(o.u/0.5)**0.8*(muW(25)/mu)**0.6*gp('km',0.1),cg=220;
 let t=0,Vp=0,Rc=0,Rp=0,Ms=0,Md=0,next=0;const rows=[],hist=[],dtO=o.dt,tEnd=o.dur*60;let lastV=0,stopNote='';
 const turb=c=>Math.max(0,c*1000*(1+0.03*nrm())+0.05*Math.abs(nrm()));
 while(true){
  const cb=normal?o.c:recyc?0:Math.max(0,(o.c*Vf-Ms-Md)/(Vf-Vp));
  const R=Rm0+Rp+Rc,J=dP/(mu*R),pass=pass0*Math.exp(-Rc/2.5e11);
  if(t>=next-1e-9){
   const g_=(recyc?0:Vp*1e6*0.997)+0.1*nrm();
   const row=[fx(t/60,normal&&dtO<60?2:1),fx(Math.max(0,g_),1),fx(o.p+0.015*nrm(),2),fx(turb(cb*pass),1)];
   if(!normal){row.splice(2,0,fx(J*A*60e6*(1+0.015*nrm()),1));row.push(fx(turb(cb),0))}
   rows.push(row);hist.push({t,J,Vp,Rc,cb});next+=dtO;
  }
  if(t>=tEnd-1e-9){stopNote='Time limit reached.';break}
  if(!recyc&&Vf-Vp<=Vmin){stopNote=normal?'Cell drained to hold-up volume.':'Feed tank down to minimum hold-up.';break}
  const jl=normal?0:km*Math.log(cg/Math.max(cb,1e-3));
  let dR=normal?alpha*cb*(1-pass)*J:(J>jl?alpha*cb*(1-pass)*(J-jl):-Rc/900);
  const dRp=3e12*cb*pass*J*(o.pore>=1?1:0.2);
  let dt=clamp(0.03*R/Math.max(Math.abs(dR)+dRp,1),0.005,1);
  if(!recyc)dt=Math.min(dt,Math.max(0.002,(Vf-Vp-Vmin)/(J*A)+1e-4));
  dt=Math.min(dt,next-t,tEnd-t);if(dt<=1e-6)dt=1e-3;
  const dV=J*A*dt;
  if(!recyc){Vp+=dV;Ms+=cb*pass*dV}
  if(dR>0)Md+=dR*dt/alpha*A;else Md=Math.max(0,Md+dR*dt/alpha*A);
  Rc=Math.max(0,Rc+dR*dt);Rp+=dRp*dt;t+=dt;
 }
 if(!rows.length||+rows[rows.length-1][0]*60<t-1){const g_=(recyc?0:Vp*1e6*0.997)+0.1*nrm(),cb=normal?o.c:(o.c*Vf-Ms-Md)/(Vf-Vp),pass=pass0*Math.exp(-Rc/2.5e11);const row=[fx(t/60,2),fx(g_,1),fx(o.p+0.015*nrm(),2),fx(turb(cb*pass),1)];if(!normal){row.splice(2,0,fx(dP/(mu*(Rm0+Rp+Rc))*A*60e6,1));row.push(fx(turb(cb),0))}rows.push(row);hist.push({t,J:dP/(mu*(Rm0+Rp+Rc)),Vp,Rc,cb})}
 const Vr=Vf-Vp,rec=recyc?0:Vp/Vf,CF=recyc?1:Vf/Vr;
 const cols=normal?['t (min)','Permeate mass (g)','TMP (bar)','Permeate turbidity (NTU)']:['t (min)','Permeate mass (g)','Permeate flow (mL/min)','TMP (bar)','Permeate turbidity (NTU)','Retentate turbidity (NTU)'];
 const last=hist[hist.length-1],lmh=j=>j*3.6e6;
 let fit='';
 if(normal&&o.c>0){const pts=hist.filter(h=>h.Vp>2e-6&&h.t>0);if(pts.length>3){const f=linfit(pts.map(h=>h.Vp),pts.map(h=>h.t/h.Vp));const aEst=f.b*2*A*A*dP/(mu*o.c),RmEst=f.a*A*dP/mu;fit=`<tr><td>t/V against V: slope, intercept</td><td>${sig(f.b,3)} s/m⁶, ${sig(f.a,3)} s/m³</td></tr><tr><td>α from slope (c = ${o.c} kg/m³)</td><td>${sig(aEst,3)} m/kg (model ${sig(alpha,3)})</td></tr><tr><td>R<sub>m</sub> from intercept</td><td>${sig(RmEst,3)} m⁻¹ (model ${sig(Rm0,3)})</td></tr>`}}
 const check=`<table><tbody><tr><td>Membrane resistance R<sub>m</sub> (model)</td><td>${sig(Rm0,3)} m⁻¹</td></tr><tr><td>Clean water flux at this TMP</td><td>${fx(lmh(dP/(mu*Rm0)),0)} L m⁻² h⁻¹</td></tr><tr><td>Final flux</td><td>${fx(lmh(last.J),1)} L m⁻² h⁻¹</td></tr>${!normal?`<tr><td>Limiting flux at final c<sub>b</sub></td><td>${fx(lmh(km*Math.log(cg/Math.max(last.cb,1e-3))),0)} L m⁻² h⁻¹</td></tr>`:''}<tr><td>Recovery V<sub>p</sub>/V<sub>f</sub></td><td>${fx(100*rec,1)} %</td></tr><tr><td>Concentration factor V<sub>f</sub>/V<sub>r</sub></td><td>${fx(CF,2)}</td></tr>${fit}</tbody></table><p class="note">${stopNote} Water viscosity at ${o.T} °C: ${sig(mu,3)} Pa·s.</p>`;
 return{label:`${normal?'Dead-end':'Crossflow'} ${o.pore} µm, ${o.p} bar, ${o.c} g/L${normal?'':', '+o.u+' m/s'}`,
  given:[`${normal?'Normal-flow (dead-end) cell, 47 mm disc, effective area 17.3 cm², feed 500 mL':'Crossflow flat-sheet module, area 50 cm², feed tank 2.0 L, retentate recycled to tank'}${recyc?', clean water with permeate returned to the tank':''}`,`Membrane ${o.pore} µm, TMP ${o.p} bar, kaolin feed ${o.c} g/L (feed turbidity ${fx(o.c*1000,0)} NTU, about 1 NTU per mg/L), ${o.T} °C${normal?'':', crossflow velocity '+o.u+' m/s'}`,`${stopNote} Final permeate volume ${fx(Vp*1e6,0)} mL, retentate ${fx(recyc?Vf*1e6:Vr*1e6,0)} mL`],
  cols,rows,check,anim:{hist,normal,A,Vf,o,alpha},meta:{normal,A,hist:hist.map(h=>[h.t/60,lmh(h.J)])}};
}
const svgFil=$('#filSvg');
function drawFil(a,p){
 const normal=a?a.normal:filMode==='normal',o=a?a.o:{p:+$('#ff_p').value,pore:$('#ff_pore').value,c:+$('#ff_c').value};
 let h=a?a.hist[Math.min(a.hist.length-1,Math.floor(p*(a.hist.length-1)))]:{t:0,Vp:0,Rc:0,J:0,cb:o.c};
 let s='';const vol=h.Vp*1e6,Vf=normal?500:2000;
 if(normal){
  const lvl=150*(1-vol/Vf);const cake=Math.min(16,a?(h.Rc/a.alpha/1700)*1e3*0.6*16+(h.Rc>0?1.5:0):0);
  s+=`<rect x="230" y="${206-lvl}" width="160" height="${lvl}" fill="var(--sed)" fill-opacity="${(0.12+0.08*Math.min(5,o.c)).toFixed(2)}"/>`;
  if(cake>0)s+=`<rect x="230" y="${206-cake}" width="160" height="${cake}" fill="var(--sed)"/>`;
  s+=`<path d="M230 40V206H390V40" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="222" y="30" width="176" height="12" fill="var(--ink)" opacity=".8"/>`;
  s+=`<line x1="226" x2="394" y1="208" y2="208" stroke="var(--blue)" stroke-width="4" stroke-dasharray="3 3"/><path d="M290 212H330L318 228H302Z" fill="var(--ink)" opacity=".8"/><line x1="310" x2="310" y1="228" y2="250" stroke="var(--water)" stroke-width="3"/>`;
  s+=`<line x1="310" x2="310" y1="30" y2="12" stroke="var(--ink)" stroke-width="3"/><line x1="310" x2="470" y1="12" y2="12" stroke="var(--ink)" stroke-width="3"/><circle cx="470" cy="40" r="24" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><line x1="470" x2="${470+18*Math.cos(Math.PI*(0.75+o.p/2*1.5))}" y1="40" y2="${40+18*Math.sin(Math.PI*(0.75+o.p/2*1.5))}" stroke="var(--dye)" stroke-width="3"/>`;
  s+=`<text x="500" y="36" class="ro">${fx(+o.p,2)} bar</text><text x="500" y="56">TMP gauge</text><text x="404" y="120">Kaolin feed</text><text x="404" y="200">Filter cake</text><text x="404" y="222">Membrane ${o.pore} µm</text>`;
  const bh=Math.min(34,34*vol/Vf);s+=`<path d="M270 250V288H350V250" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="271" y="${288-bh}" width="78" height="${bh}" fill="var(--water)" fill-opacity=".4"/><rect x="250" y="288" width="120" height="8" fill="var(--ink)"/>`;
  s+=`<text x="380" y="270" class="ro">${fx(vol*0.997,1)} g</text><text x="380" y="290">Permeate on balance</text>`;
 }else{
  const lvl=100*(1-vol/Vf);
  s+=`<rect x="31" y="${206-lvl}" width="98" height="${lvl}" fill="var(--sed)" fill-opacity="${(0.12+0.08*Math.min(5,h.cb)).toFixed(2)}"/><path d="M30 96V206H130V96" fill="none" stroke="var(--ink)" stroke-width="3"/><text x="136" y="200">Feed tank</text>`;
  s+=`<path d="M80 206V250H160" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="180" cy="250" r="20" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><path d="M172 240L192 250L172 260Z" fill="var(--ink)"/><text x="160" y="290">Pump</text>`;
  s+=`<path d="M200 250H215V150H240" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="240" y="128" width="230" height="44" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
  s+=`<rect x="242" y="130" width="226" height="20" fill="var(--sed)" fill-opacity="${(0.12+0.08*Math.min(5,h.cb)).toFixed(2)}"/>`;
  const ck=Math.min(5,h.Rc/4e11*2);if(ck>0.2)s+=`<rect x="242" y="${150-ck}" width="226" height="${ck}" fill="var(--sed)"/>`;
  s+=`<line x1="240" x2="470" y1="151" y2="151" stroke="var(--blue)" stroke-width="3" stroke-dasharray="3 3"/><rect x="242" y="153" width="226" height="17" fill="var(--water)" fill-opacity=".25"/>`;
  for(let i=0;i<5;i++)s+=`<path d="M${270+i*40} 140h18l-5 -4M${288+i*40} 140l-5 4" stroke="var(--ink)" fill="none" stroke-width="1.5"/>`;
  s+=`<path d="M470 140H540V60H80V96" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M532 92L548 108M548 92L532 108" stroke="var(--ink)" stroke-width="3"/><text x="552" y="104">Retentate valve</text><text x="250" y="52">Retentate returns to tank</text>`;
  for(const [x,l] of [[240,'P in'],[470,'P out']])s+=`<line x1="${x}" x2="${x}" y1="128" y2="104" stroke="var(--ink)" stroke-width="2"/><circle cx="${x}" cy="94" r="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="${x+16}" y="92">${l}</text>`;
  s+=`<text x="300" y="122" class="ro">TMP ${fx(+o.p,2)} bar</text><text x="480" y="168">Membrane ${o.pore} µm</text>`;
  s+=`<path d="M355 172V240" fill="none" stroke="var(--water)" stroke-width="3"/>`;
  const bh=Math.min(34,34*vol/Vf);s+=`<path d="M315 248V286H395V248" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="316" y="${286-bh}" width="78" height="${bh}" fill="var(--water)" fill-opacity=".4"/><rect x="300" y="286" width="110" height="8" fill="var(--ink)"/>`;
  s+=`<text x="420" y="262" class="ro">${fx(vol*0.997,1)} g</text><text x="420" y="282">Permeate on balance</text>`;
 }
 s+=`<text x="20" y="24" class="ro">t = ${fx((h.t||0)/60,1)} min</text><text x="20" y="44">J = ${fx(h.J*3.6e6,0)} L m⁻² h⁻¹</text>`;
 svgFil.innerHTML=s;
}
function filUI(){for(const b of document.querySelectorAll('#filMode button'))b.setAttribute('aria-pressed',b.dataset.m===filMode);for(const el of document.querySelectorAll('#filForm [data-for]'))el.hidden=el.dataset.for!==filMode;
 $('#filHint').textContent=filMode==='normal'?'Run clean water first to get the membrane resistance, then the kaolin feed. Use short logging intervals for clean water.':'Retentate goes back to the feed tank, so the feed concentrates as permeate is drawn off.';drawFil(null,0)}
$('#filMode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){filMode=b.dataset.m;filUI()}});
for(const id of ['#ff_p','#ff_pore','#ff_c'])$(id).addEventListener('input',()=>drawFil(null,0));
bindOut('#ff_p','#ff_po',v=>(+v).toFixed(1));bindOut('#ff_u','#ff_uo',v=>(+v).toFixed(1));bindOut('#ff_dur','#ff_duro');
const filP=panel($('#filOut'),'filt',R=>({series:R.map(x=>({name:x.label,pts:x.meta.hist,dots:false})),opts:{xl:'Time (min)',yl:'Permeate flux (L m⁻² h⁻¹, true value)',logy:R.some(x=>x.meta.hist.some(h=>h[1]>3000))}}));
$('#filForm').addEventListener('submit',e=>{e.preventDefault();
 const r=simFilt({mode:filMode,pore:+$('#ff_pore').value,p:+$('#ff_p').value,c:+$('#ff_c').value,T:+$('#ff_t').value,u:+$('#ff_u').value,dur:+$('#ff_dur').value,dt:+$('#ff_dt').value});
 const a=r.anim;delete r.anim;const btn=$('#filRun');btn.disabled=true;
 animate(5000,p=>drawFil(a,p),()=>{btn.disabled=false;filP.add(r)},$('#filSkip'))});

/* =========================================================
   LAB 3 PARTICLE SIZE
   ========================================================= */
const FL={water:{n:'Water',rho:997,mu20:1.002e-3,b:0.024,tint:.08},g50:{n:'50% glycerol',rho:1126,mu20:6.0e-3,b:0.035,tint:.18},g85:{n:'85% glycerol',rho:1221,mu20:0.109,b:0.06,tint:.3}};
const PT={
 gs2:{n:'Glass sphere, 2 mm',rho:2500,sh:'sphere',d:[2]},gs3:{n:'Glass sphere, 3 mm',rho:2500,sh:'sphere',d:[3]},gs5:{n:'Glass sphere, 5 mm',rho:2500,sh:'sphere',d:[5]},
 st16:{n:'Steel ball, 1.588 mm (1/16 in)',rho:7850,sh:'sphere',d:[1.588]},st32:{n:'Steel ball, 3.175 mm (1/8 in)',rho:7850,sh:'sphere',d:[3.175]},
 ny6:{n:'Nylon sphere, 6.35 mm',rho:1140,sh:'sphere',d:[6.35]},
 gcyl:{n:'Glass rod piece, 3 mm dia × 3 mm',rho:2500,sh:'cyl',d:[3,3]},alc:{n:'Aluminium cube, 3 mm',rho:2700,sh:'cube',d:[3]},
 disc:{n:'Acrylic disc, 6 mm dia × 1.5 mm',rho:1190,sh:'cyl',d:[6,1.5]},sand:{n:'Sand grains, sieved 1.0 to 1.4 mm',rho:2650,sh:'sand',d:[1.2]}};
$('#fp_p').innerHTML=Object.entries(PT).map(([k,v])=>`<option value="${k}"${k==='gs3'?' selected':''}>${v.n}</option>`).join('');
const fluid=(k,T)=>{const f=FL[k];return{rho:f.rho-0.6*(T-20),mu:f.mu20*Math.exp(-f.b*(T-20))*gp('mu'+k,0.03)}};
function geom(sh,d){d=d.map(x=>x/1000);
 if(sh==='sphere'){const V=Math.PI*d[0]**3/6;return{V,As:Math.PI*d[0]**2}}
 if(sh==='cyl'){const V=Math.PI*d[0]**2/4*d[1];return{V,As:Math.PI*d[0]*d[1]+Math.PI*d[0]**2/2}}
 if(sh==='cube'){return{V:d[0]**3,As:6*d[0]**2}}
 const V=Math.PI*d[0]**3/6;return{V,As:Math.PI*d[0]**2/0.75}}
function CDhl(Re,psi){const A=Math.exp(2.3288-6.4581*psi+2.4486*psi*psi),B=0.0964+0.5565*psi,C=Math.exp(4.905-13.8944*psi+18.4222*psi**2-10.2599*psi**3),D=Math.exp(1.4681+12.2584*psi-20.7322*psi**2+15.8855*psi**3);return 24/Re*(1+A*Re**B)+C/(1+D/Re)}
function ut(dv,psi,rp,f){const dr=rp-f.rho;if(dr<=0)return NaN;let u=g*dr*dv*dv/(18*f.mu);for(let i=0;i<200;i++){const Re=Math.max(1e-8,f.rho*u*dv/f.mu);const un=Math.sqrt(4*g*dv*dr/(3*f.rho*CDhl(Re,psi)));u=0.5*(u+un)}return u}
function wall(dv,u,f){const l=dv/0.1,Re=f.rho*u*dv/f.mu,fs=((1-l)/(1-0.475*l))**4,fh=1-l**1.5,w=clamp(Math.log10(Re/0.2)/Math.log10(5000),0,1);return fs+(fh-fs)*w}
function simPar(pk,fk,T,n){
 const P=PT[pk],f=fluid(fk,T);const rows=[],drops=[];
 for(let i=1;i<=n;i++){
  let d=P.sh==='sand'?[1.0+0.4*Math.random()]:P.d.map(x=>x*(1+0.006*nrm()));
  const G=geom(P.sh,d),dv=Math.cbrt(6*G.V/Math.PI),psi=Math.PI*dv*dv/G.As,m=P.rho*G.V*(1+0.003*nrm());
  let u=ut(dv,psi,P.rho,f);let tt;
  if(Number.isFinite(u)){u*=wall(dv,u,f)*(P.sh==='sphere'?1:1+0.03*nrm());tt=0.6/u+0.08*nrm()}
  drops.push({u,tt,dv,psi});
  const dimS=P.sh==='sphere'?fx(d[0],3):P.sh==='cube'?fx(d[0],2)+' side':P.sh==='cyl'?fx(d[0],2)+' × '+fx(d[1],2):'irregular';
  rows.push([i,fx(m*1e6,1),dimS,Number.isFinite(tt)?fx(Math.max(0.2,tt),2):'rises']);
 }
 const ok=drops.filter(x=>Number.isFinite(x.tt));
 let check='<p class="note">The particle is less dense than the liquid and floats up. Choose a denser particle or a lighter liquid.</p>',meta=null;
 if(ok.length){const tm=rows.reduce((a,w)=>a+(+w[3]||0),0)/ok.length,u=0.6/tm,mm=rows.reduce((a,w)=>a+(+w[1]),0)/n/1e6,dv=Math.cbrt(6*mm/(Math.PI*P.rho));
  const Re=f.rho*u*dv/f.mu,CD=4*g*dv*(P.rho-f.rho)/(3*f.rho*u*u),CDs=CDhl(Re,1),dSt=Math.sqrt(18*f.mu*u/(g*(P.rho-f.rho)));
  let lo=1e-5,hi=0.05;for(let i=0;i<60;i++){const mid=Math.sqrt(lo*hi);ut(mid,1,P.rho,f)<u?lo=mid:hi=mid}
  const psi=ok.reduce((a,x)=>a+x.psi,0)/ok.length;
  check=`<table><tbody>${[['Mean fall time',fx(tm,2)+' s'],['Terminal velocity uₜ',sig(u,3)+' m/s'],['d<sub>v</sub> from mean mass',fx(dv*1000,3)+' mm'],['Re',sig(Re,3)],['C<sub>D</sub> measured',sig(CD,3)],['C<sub>D</sub> standard sphere at this Re',sig(CDs,3)],['Stokes diameter',fx(dSt*1000,3)+' mm'+(Re>0.3?' (Re too high, not valid)':'')],['Free-falling diameter',fx(Math.sqrt(lo*hi)*1000,3)+' mm'],['Sphericity ψ (true)',fx(psi,3)],['Regime',Re<0.3?'Stokes (laminar)':Re<1000?'Intermediate':'Newton']].map(w=>`<tr><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('')}</tbody></table>`;
  meta={Re,CD,name:P.n}}
 return{label:`${P.n.split(',')[0]}${P.sh==='sphere'?' '+P.d[0]+' mm':''} in ${FL[fk].n}`,given:[`${P.n}, density ${P.rho} kg/m³. Liquid: ${FL[fk].n} at ${T} °C, ρ = ${fx(f.rho,0)} kg/m³, μ = ${sig(f.mu,3)} Pa·s (from supplied tables)`,`Column 100 mm ID; time between marks 200 mm and 800 mm below the surface (600 mm). Mass on analytical balance; size by caliper`],
  cols:['Drop','Mass (mg)','Caliper size (mm)','Time over 600 mm (s)'],rows,check,meta,anim:{drops,fk,P}};
}
const svgPar=$('#parSvg');
function drawPar(a,p){
 const fk=a?a.fk:$('#fp_f').value,P=a?a.P:PT[$('#fp_p').value];const yS=30,y2=yS+64,y8=yS+256,yB=yS+320;let s='';
 s+=`<rect x="290" y="${yS}" width="60" height="320" fill="var(--sed)" fill-opacity="${FL[fk].tint}"/><rect x="290" y="${yS}" width="60" height="320" fill="var(--water)" fill-opacity=".1"/>`;
 s+=`<path d="M290 8V${yB}H350V8" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
 for(const [y,l] of [[y2,'Start mark, 200 mm'],[y8,'Stop mark, 800 mm']])s+=`<line x1="282" x2="358" y1="${y}" y2="${y}" stroke="var(--dye)" stroke-width="2"/><text x="364" y="${y+4}">${l}</text>`;
 s+=`<text x="282" y="${yS+150}" text-anchor="end">${FL[fk].n}</text>`;
 let tShow=0,yP=yS-14;
 if(a&&a.drops.length){const k=Math.min(a.drops.length-1,Math.floor(p*a.drops.length*0.9999)),q=(p*a.drops.length)-k,dr=a.drops[k];
  if(Number.isFinite(dr.tt)){yP=yS-14+q*(yB-yS);const fr=(yP-y2)/(y8-y2);tShow=clamp(fr,0,1)*dr.tt}
  else{yP=yS+(1-q)*200}
  s+=`<text x="420" y="${yS+40}">Drop ${k+1} of ${a.drops.length}</text>`}
 const sz=6;s+=P.sh==='cube'?`<rect x="${320-sz}" y="${yP-sz}" width="${2*sz}" height="${2*sz}" fill="var(--ink)"/>`:P.sh==='cyl'&&P.d[1]<P.d[0]?`<rect x="${320-sz*1.4}" y="${yP-3}" width="${sz*2.8}" height="6" rx="2" fill="var(--ink)"/>`:P.sh==='cyl'?`<rect x="${320-sz}" y="${yP-sz}" width="${2*sz}" height="${2*sz}" rx="3" fill="var(--ink)"/>`:P.sh==='sand'?`<path d="M${314} ${yP-4}L${322} ${yP-7}L${327} ${yP+1}L${320} ${yP+6}L${312} ${yP+3}Z" fill="var(--sed)" stroke="var(--ink)"/>`:`<circle cx="320" cy="${yP}" r="${sz}" fill="var(--ink)"/>`;
 s+=`<rect x="420" y="${yS+110}" width="140" height="56" rx="10" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="490" y="${yS+146}" text-anchor="middle" class="ro" style="font-size:24px">${fx(tShow,2)} s</text><text x="420" y="${yS+186}">Stopwatch</text>`;
 svgPar.innerHTML=s;
}
for(const id of ['#fp_p','#fp_f'])$(id).addEventListener('input',()=>drawPar(null,0));
const CDstd=[];for(let e=-2;e<=5;e+=0.05){const Re=10**e;CDstd.push([Re,CDhl(Re,1)])}
const parP=panel($('#parOut'),'par',(R,sel)=>{const r=R[sel];
 if(!SHOW_CHECK){return{series:R.filter(x=>x.meta).map(x=>({name:x.label,pts:x.rows.filter(w=>+w[3]).map(w=>[+w[0],0.6/+w[3]]),dots:true})),opts:{xl:'Drop number',yl:'Velocity 0.6 m / time (m/s)'}}}
 return{series:[{name:'Standard sphere drag curve',pts:CDstd,dots:false,c:'var(--mut)',w:1.5},...R.filter(x=>x.meta).map(x=>({name:x.label,pts:[[x.meta.Re,x.meta.CD]],line:false}))],opts:{xl:'Particle Reynolds number Reₚ',yl:'Drag coefficient C_D',logx:true,logy:true}}});
$('#parForm').addEventListener('submit',e=>{e.preventDefault();
 const r=simPar($('#fp_p').value,$('#fp_f').value,+$('#fp_t').value,+$('#fp_n').value);const a=r.anim;delete r.anim;const btn=$('#parRun');btn.disabled=true;
 const ms=a.drops.reduce((s,d)=>s+(Number.isFinite(d.tt)?Math.min(2500,Math.max(700,d.tt*1000*1.33)):1200),0);
 animate(Math.min(ms,9000),p=>drawPar(a,p),()=>{btn.disabled=false;parP.add(r)},$('#parSkip'))});

/* =========================================================
   QUIZZES
   ========================================================= */
/* Quizzes: quiz.js and the shared engine in che2003.js. */

/* ---------- routing ---------- */
const ROUTES=['quizzes','sedimentation','notes'];
function route(){const h=location.hash.slice(1),r=ROUTES.includes(h)?h:'sedimentation';
 for(const id of ROUTES)$('#s-'+id).classList.toggle('on',id===r);
 for(const a of document.querySelectorAll('#nav a'))a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+r);
 for(const [svg,p] of plots)plot(svg,p[0],p[1]);}
addEventListener('hashchange',route);

/* ---------- first view: a demo run so the page opens mid-use ---------- */
if(!(store.runs.tracer||[]).length){const r1=simTracer(2,false,10,60,3),r2=simTracer(2,true,10,60,3);delete r1.anim;delete r2.anim;r1.demo=r2.demo=true;(store.runs.tracer=[r1,r2]);}
sedUI();filUI();drawPar(null,0);
for(const k in sedPanels)sedPanels[k].render();filP.render();parP.render();
sedUI();route();
}
