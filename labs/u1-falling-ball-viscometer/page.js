{
const $=s=>document.querySelector(s);
const KEY='che2003-u1b-v1';
let st={id:'',sim:[],visc:[],rheo:[],quiz:{pre:{},post:{}},graded:{}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)st=Object.assign(st,s)}catch(e){}
window.claude?.hot?.snapshot?.(()=>st);

/* ---------- random numbers, seeded by student id ---------- */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R,RX;
const gauss=()=>{const u=R()||1e-9,v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function seed(){const id=st.id||'guest';R=mul(hash(id+'|noise|'+(st.visc.length+st.rheo.length)));RX=mul(hash(id+'|unknown'));
 const a=RX(),b=RX(),c=RX(),d=RX();X={ty:+(a*8).toFixed(1),K:+(2+b*6).toFixed(2),n:+(0.35+c*0.5).toFixed(2),Ea:12e3};
 ballDev=BALLS.map(()=>((RX()-0.5)*0.008))}

/* ---------- fluid property models ---------- */
function muGW(Cm,T){const mw=1.790*Math.exp((-1230-T)*T/(36100+360*T)),mg=12100*Math.exp((-1233+T)*T/(9900+70*T));
 const a=0.705-0.0017*T,b=(4.9+0.036*T)*a**2.5,al=1-Cm+a*b*Cm*(1-Cm)/(a*Cm+b*(1-Cm));return mw**al*mg**(1-al)/1000}
function rhoGW(Cm,T){const rg=1273-0.612*T,rw=1000*(1-Math.abs((T-4)/622)**1.7);return 1/(Cm/rg+(1-Cm)/rw)}
const fmt=(x,s=4)=>{if(!isFinite(x))return '–';if(x===0)return '0';const a=Math.abs(x);return(a<1e-3||a>=1e6)?x.toExponential(s-1):String(+x.toPrecision(s))};

/* ---------- generic SVG plot ---------- */
function ticks(a,b,log){if(log){const t=[];for(let e=Math.floor(Math.log10(a));e<=Math.ceil(Math.log10(b));e++){t.push(10**e)}let f=t.filter(v=>v>=a*0.999&&v<=b*1.001);if(f.length<3)f=t.flatMap(v=>[v,2*v,5*v]).filter(v=>v>=a*0.999&&v<=b*1.001);return f}
 const sp=(b-a)/5,m=10**Math.floor(Math.log10(sp)),f=sp/m,s=(f<1.5?1:f<3.5?2:f<7.5?5:10)*m,t=[];for(let v=Math.ceil(a/s)*s;v<=b+s*1e-6;v+=s)t.push(+v.toPrecision(10));return t}
function plot(svg,o){const W=svg.clientWidth;if(!W)return;const H=svg.clientHeight||300;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const m={l:62,r:16,t:14,b:44},f=v=>o.xlog?Math.log10(v):v,g=v=>o.ylog?Math.log10(v):v;
 let [x0,x1]=o.x,[y0,y1]=o.y;const sx=v=>m.l+(f(v)-f(x0))/(f(x1)-f(x0)||1)*(W-m.l-m.r),sy=v=>H-m.b-(g(v)-g(y0))/(g(y1)-g(y0)||1)*(H-m.t-m.b);
 let h='';const tx=ticks(x0,x1,o.xlog),ty=ticks(y0,y1,o.ylog);
 tx.forEach(v=>h+=`<line x1="${sx(v)}" x2="${sx(v)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--line)" stroke-width="1"/><text x="${sx(v)}" y="${H-m.b+16}" text-anchor="middle">${fmt(v,3)}</text>`);
 ty.forEach(v=>h+=`<line x1="${m.l}" x2="${W-m.r}" y1="${sy(v)}" y2="${sy(v)}" stroke="var(--line)" stroke-width="1"/><text x="${m.l-6}" y="${sy(v)+4}" text-anchor="end">${fmt(v,3)}</text>`);
 h+=`<text x="${(m.l+W-m.r)/2}" y="${H-6}" text-anchor="middle">${o.xl}</text><text transform="translate(14 ${(m.t+H-m.b)/2}) rotate(-90)" text-anchor="middle">${o.yl}</text>`;
 if(o.decor)h+=o.decor(sx,sy,W,H,m);
 for(const s of o.series){const p=s.p.filter(([x,y])=>isFinite(x)&&isFinite(y)&&(!o.xlog||x>0)&&(!o.ylog||y>0));
  if(s.line&&p.length>1)h+=`<polyline fill="none" stroke="${s.c}" stroke-width="${s.w||2}" ${s.dash?'stroke-dasharray="6 5"':''} opacity="${s.op||1}" points="${p.map(([x,y])=>sx(x).toFixed(1)+','+sy(y).toFixed(1)).join(' ')}"/>`;
  if(s.dot)p.forEach(([x,y])=>h+=`<circle cx="${sx(x)}" cy="${sy(y)}" r="5" fill="${s.c}" stroke="var(--card)" stroke-width="2"><title>${fmt(x)} , ${fmt(y)}</title></circle>`)}
 svg.innerHTML=h}

/* ---------- tables, copy, csv ---------- */
const COLS={
 sim:[['t','Time t (s)'],['fl','Fluid'],['h','Gap B (mm)'],['U','U (m/s)'],['G','−dp/dx (Pa/m)'],['yh','Probe y/B'],['u','Probe u (m/s)'],['tb','τ bottom wall (Pa)'],['tt','τ top wall (Pa)'],['q','Flow q per width (m²/s)']],
 visc:[['i','Drop'],['w','Glycerol (mass %)'],['Ts','Bath set (°C)'],['T','Thermometer (°C)'],['rho','Fluid density (kg/m³)'],['ball','Ball'],['d','d nominal (mm)'],['rs','Ball density (kg/m³)'],['D','Bore D (mm)'],['L','Marks apart (mm)'],['t','Time A to B (s)'],['how','Timing']],
 rheo:[['i','Reading'],['s','Sample'],['Ts','Set (°C)'],['T','Sample (°C)'],['rpm','Speed (rpm)'],['tq','Torque (mN·m)'],['fl','Flag']]};
function table(k){const c=COLS[k],rows=st[k];$('#'+k[0]+'-tab').innerHTML=`<thead><tr>${c.map(x=>`<th>${x[1]}</th>`).join('')}</tr></thead><tbody>`+
 (rows.length?rows.map(r=>`<tr>${c.map(x=>`<td>${esc(r[x[0]])}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${c.length}" class="note" style="text-align:left">No readings yet.</td></tr>`)+'</tbody>'}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function csv(k){const c=COLS[k],q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 return [`# CHE2003 Unit 1 virtual lab, ${({sim:'Lab 1 Simulation',visc:'Lab 2 Viscometry',rheo:'Lab 3 Rheology'})[k]}`,`# Student ID: ${st.id||'guest'}`,c.map(x=>q(x[1])).join(','),...st[k].map(r=>c.map(x=>q(r[x[0]])).join(','))].join('\n')}
window.CHE_DATA=()=>(st['visc']||[]).length?[{title:'Data',csv:csv('visc').split('\n').filter(x=>!x.startsWith('#')).join('\n')}]:[];
function showOvl(t){$('#ovl-t').value=t;$('#ovl').classList.add('on');$('#ovl-t').select()}
$('#ovl-x').onclick=()=>$('#ovl').classList.remove('on');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.copy){const t=csv(b.dataset.copy);navigator.clipboard?.writeText(t).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy data',1500)},()=>showOvl(t))??showOvl(t)}
 if(b.dataset.dl){const t=csv(b.dataset.dl),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=`CHE2003-U1-${b.dataset.dl}-${st.id||'guest'}.csv`;document.body.append(a);a.click();a.remove()}
 if(b.dataset.clr){const k=b.dataset.clr;if(b.dataset.arm){st[k]=[];save();table(k);if(k==='rheo')drawR();b.textContent='Clear table';delete b.dataset.arm}else{b.dataset.arm=1;b.textContent='Press again to clear';setTimeout(()=>{if(b.dataset.arm){delete b.dataset.arm;b.textContent='Clear table'}},3000)}}});

/* ================= LAB 1: SIMULATION ================= */
const F1={glyc:{nm:'Glycerol, 20 °C (Newtonian)',K:1.412,n:1,r:1261},water:{nm:'Water, 20 °C (Newtonian)',K:0.001002,n:1,r:998},
 cmc:{nm:'1% CMC solution (shear-thinning)',K:0.55,n:0.62,r:1005},corn:{nm:'45% cornstarch (shear-thickening)',K:0.35,n:1.45,r:1180},custom:{nm:'Custom power-law fluid'}};
$('#s-fl').innerHTML=Object.entries(F1).map(([k,v])=>`<option value="${k}">${v.nm}</option>`).join('');
const N=41,sim={u:new Float64Array(N),t:0,run:false,ghost:[],gi:0,steady:false,p:null};
const GT=[0.02,0.05,0.1,0.2,0.4];
const simP=()=>({h:Math.max(1,+$('#s-h').value)/1000,U:Math.max(0,+$('#s-U').value),G:Math.max(0,+$('#s-G').value),K:Math.max(1e-5,+$('#s-K').value),n:Math.min(2,Math.max(0.2,+$('#s-n').value)),r:Math.max(500,+$('#s-r').value)});
const eta=(g,p,gm)=>p.n===1?p.K:p.K*Math.max(Math.abs(g),gm)**(p.n-1);
const gcOf=p=>Math.max(p.U/p.h,(p.G*p.h/2/p.K)**(1/p.n),1e-6);
const tcOf=p=>p.r*p.h*p.h/eta(gcOf(p),p,0);
const uPmax=p=>p.G>0?p.n/(p.n+1)*(p.G/p.K)**(1/p.n)*(p.h/2)**(1+1/p.n):0;
function simReset(){sim.p=simP();sim.u=new Float64Array(N);sim.u[N-1]=sim.p.U;sim.t=0;sim.ghost=[];sim.gi=0;sim.steady=false;drawS();readS()}
function simAdvance(T){const p=sim.p,dy=p.h/(N-1),gm=0.02*gcOf(p),u=sim.u,tau=new Float64Array(N-1);let t=0,k=0;
 while(t<T&&k<6000){let em=1e-12;for(let j=0;j<N-1;j++){const g=(u[j+1]-u[j])/dy,e=eta(g,p,gm);tau[j]=e*g;if(e>em)em=e}
  const dt=Math.min(T-t,0.4*p.r*dy*dy/em);for(let j=1;j<N-1;j++)u[j]+=dt/p.r*((tau[j]-tau[j-1])/dy+p.G);t+=dt;k++}
 sim.t+=t}
function wall(){const p=sim.p,u=sim.u,dy=p.h/(N-1),gm=0.02*gcOf(p);const gb=(-3*u[0]+4*u[1]-u[2])/(2*dy),gt=(3*u[N-1]-4*u[N-2]+u[N-3])/(2*dy);
 let q=0;for(let j=0;j<N-1;j++)q+=(u[j]+u[j+1])/2*dy;return{tb:eta(gb,p,gm)*gb,tt:eta(gt,p,gm)*gt,q}}
function probe(){const yh=+$('#s-y').value,x=yh*(N-1),j=Math.min(N-2,Math.floor(x)),f=x-j;return sim.u[j]*(1-f)+sim.u[j+1]*f}
function readS(){const p=sim.p,w=wall(),tc=tcOf(p);
 $('#s-read').innerHTML=[['Time t',fmt(sim.t,3)+' s'],['t / t<sub>c</sub>',fmt(sim.t/tc,3)],['Probe u',fmt(probe(),4)+' m/s'],['Top wall τ',fmt(w.tt,4)+' Pa'],['Bottom wall τ',fmt(w.tb,4)+' Pa'],['Flow q',fmt(w.q,4)+' m²/s']]
  .map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')+`<p class="note" style="grid-column:1/-1;margin:0">t<sub>c</sub> = ρB²/μ<sub>a</sub> = ${fmt(tc,3)} s is the momentum diffusion time. ${sim.steady?'<b>Steady state reached.</b>':''}</p>`}
function drawS(){const p=sim.p,h=p.h*1000,ys=[...Array(N)].map((_,j)=>j/(N-1)*h),xm=Math.max(p.U+uPmax(p),1e-9)*1000*1.1;
 const ser=sim.ghost.map(g=>({p:[...g].map((u,j)=>[u*1000,ys[j]]),c:'var(--data)',line:1,w:1.5,op:0.35}));
 if(p.G===0)ser.push({p:[[0,0],[p.U*1000,h]],c:'var(--ink)',line:1,dash:1,w:1.5});
 else if(p.U===0){const b=p.h/2,a=p.n/(p.n+1)*(p.G/p.K)**(1/p.n);ser.push({p:ys.map(y=>{const s=Math.abs(y/1000-b);return[a*(b**(1+1/p.n)-s**(1+1/p.n))*1000,y]}),c:'var(--ink)',line:1,dash:1,w:1.5})}
 ser.push({p:[...sim.u].map((u,j)=>[u*1000,ys[j]]),c:'var(--data)',line:1,w:3});
 const yp=+$('#s-y').value*h;
 plot($('#s-plot'),{x:[0,xm],y:[0,h],xl:'Velocity u (mm/s)',yl:'Position y (mm)',series:ser,
  decor:(sx,sy,W,H,m)=>`<rect x="${m.l}" y="${sy(h)-10}" width="${W-m.l-m.r}" height="10" fill="var(--acc)"/><rect x="${m.l}" y="${sy(0)}" width="${W-m.l-m.r}" height="10" fill="var(--mute)"/>
   <text x="${W-m.r-4}" y="${sy(h)+16}" text-anchor="end">${p.U>0?'Top plate moves at U →':'Top plate fixed'}</text><text x="${W-m.r-4}" y="${sy(0)-6}" text-anchor="end">Bottom plate fixed</text>
   <line x1="${m.l}" x2="${W-m.r}" y1="${sy(yp)}" y2="${sy(yp)}" stroke="var(--acc)" stroke-dasharray="2 4"/><text x="${m.l+4}" y="${sy(yp)-5}">probe</text>`})}
function loop(){if(!sim.run)return;const p=sim.p,tc=tcOf(p),before=Float64Array.from(sim.u);
 simAdvance(tc/240*+$('#s-sp').value);
 while(sim.gi<GT.length&&sim.t>=GT[sim.gi]*tc){sim.ghost.push(Float64Array.from(sim.u));sim.gi++}
 let d=0,mx=1e-12;for(let j=0;j<N;j++){d=Math.max(d,Math.abs(sim.u[j]-before[j]));mx=Math.max(mx,Math.abs(sim.u[j]))}
 if(d/mx<2e-6*+$('#s-sp').value||sim.t>6*tc){sim.steady=d/mx<1e-4;sim.run=false;$('#s-run').textContent='Start'}
 drawS();readS();if(sim.run)requestAnimationFrame(loop)}
function setFluid(){const f=F1[$('#s-fl').value];if(f.K){$('#s-K').value=f.K;$('#s-n').value=f.n;$('#s-r').value=f.r}}
$('#s-fl').onchange=()=>{setFluid();simReset()};
['#s-K','#s-n','#s-r','#s-h','#s-U','#s-G'].forEach(s=>$(s).addEventListener('change',()=>{if(s!=='#s-h'&&s!=='#s-U'&&s!=='#s-G')$('#s-fl').value='custom';const r=sim.run;simReset();if(r)start()}));
$('#s-y').oninput=()=>{$('#s-yo').textContent=(+$('#s-y').value).toFixed(2);drawS();readS()};
function start(){if(sim.steady)simReset();sim.run=true;$('#s-run').textContent='Pause';requestAnimationFrame(loop)}
$('#s-run').onclick=()=>{if(sim.run){sim.run=false;$('#s-run').textContent='Start'}else start()};
$('#s-reset').onclick=()=>{sim.run=false;$('#s-run').textContent='Start';simReset()};
$('#s-rec').onclick=()=>{const p=sim.p,w=wall();st.sim.push({t:fmt(sim.t,4),fl:$('#s-fl').selectedOptions[0].text.split(' (')[0]+(($('#s-fl').value==='custom')?` K=${p.K} n=${p.n}`:''),h:p.h*1000,U:p.U,G:p.G,yh:$('#s-y').value,u:fmt(probe(),5),tb:fmt(w.tb,5),tt:fmt(w.tt,5),q:fmt(w.q,5)});save();table('sim')};
const roS=new ResizeObserver(()=>drawS());roS.observe($('#s-plot'));

/* ================= LAB 2: FALLING BALL ================= */
const BALLS=[{n:'Steel, 1/16 in',d:1.588,r:7850},{n:'Steel, 3/32 in',d:2.381,r:7850},{n:'Steel, 1/8 in',d:3.175,r:7850},{n:'Steel, 3/16 in',d:4.763,r:7850},
 {n:'Glass, 3 mm',d:3.0,r:2500},{n:'Glass, 5 mm',d:5.0,r:2500},{n:'PTFE, 1/8 in',d:3.175,r:2200},{n:'Nylon, 1/8 in',d:3.175,r:1140},
 {n:'Glass, 10 mm',d:10.0,r:2500},{n:'Steel, 14 mm',d:14.0,r:7850}];
const TUBES=[{n:'40 mm tube',D:0.040,L:0.200},{n:'250 mL cylinder',D:0.037,L:0.150},{n:'1 L cylinder',D:0.065,L:0.200}];
let ballDev=[],X;
$('#v-b').innerHTML=BALLS.map((b,i)=>`<option value="${i}">${b.n} (d = ${b.d} mm)</option>`).join('');
$('#v-w').innerHTML=[0,50,60,70,80,85,90,95,100].map(w=>`<option value="${w}" ${w===85?'selected':''}>${w}%</option>`).join('');
let D=0.040,LM=0.200;
const setTube=()=>{const t=TUBES[+$('#v-D').value]||TUBES[0];D=t.D;LM=t.L};
/* true wall effect (Haberman and Sayre), which matches the Faxén series at small d/D and departs from it above about 0.1 */
const wallHS=l=>(1-2.105*l+2.0865*l**3-1.7068*l**5+0.72603*l**6)/(1-0.75857*l**5);
function vterm(d,rs,rf,mu){if(rs<=rf)return{v:0};let v=d*d*9.81*(rs-rf)/(18*mu),Re=0;
 for(let i=0;i<200;i++){Re=Math.max(rf*v*d/mu,1e-9);const Cd=Re<1000?24/Re*(1+0.15*Re**0.687):0.44,vn=Math.sqrt(4*9.81*d*(rs-rf)/(3*Cd*rf));v=0.7*v+0.3*vn}
 const l=d/D;return{v:v*wallHS(l),Re:rf*v*wallHS(l)*d/mu}}
const tint=w=>`color-mix(in srgb, #9fd0ee ${100-w}%, #f0d48a)`;
function tube(y,w){setTube();const top=40,pxmm=1.2,A=top+70*pxmm,B=A+LM*1000*pxmm,hw=D*1000;
 $('#v-tube').innerHTML=`<rect x="${110-hw}" y="20" width="${2*hw}" height="${440}" rx="6" fill="var(--glass)" stroke="var(--mute)" stroke-width="2"/>
 <rect x="${113-hw}" y="${top}" width="${2*hw-6}" height="${417-top}" rx="3" fill="${tint(w)}" opacity=".75"/>
 <line x1="60" x2="160" y1="${A}" y2="${A}" stroke="var(--ink)" stroke-width="2"/><text x="166" y="${A+4}" style="font-weight:700;fill:var(--ink)">A</text>
 <line x1="60" x2="160" y1="${B}" y2="${B}" stroke="var(--ink)" stroke-width="2"/><text x="166" y="${B+4}" style="font-weight:700;fill:var(--ink)">B</text>
 <text x="166" y="${(A+B)/2}" >${LM*1000} mm</text><line x1="64" x2="64" y1="${A}" y2="${B}" stroke="var(--mute)" stroke-dasharray="3 3"/>
 <text x="110" y="14" text-anchor="middle">${D*1000} mm bore</text>
 ${y==null?'':`<circle cx="110" cy="${top+y*pxmm}" r="${Math.max(3,BALLS[+$('#v-b').value].d*1.0)}" fill="var(--acc)" stroke="var(--ink)" stroke-width="1.5"/>`}`;
 return{top,A,B,pxmm}}
let drop=null;
function vShow(){const w=+$('#v-w').value,T=+$('#v-Ts').value;tube(null,w)}
$('#v-drop').onclick=()=>{if(drop)return;const w=+$('#v-w').value,Ts=Math.min(45,Math.max(15,+$('#v-Ts').value)),bi=+$('#v-b').value,b=BALLS[bi];
 setTube();const T=Ts+gauss()*0.15,Cm=w/100,mu=muGW(Cm,T),rf=rhoGW(Cm,T),d=b.d/1000*(1+ballDev[bi]),{v,Re}=vterm(d,b.r,rf,mu),beta=d/D;
 $('#v-T').textContent=(Math.round(T*10)/10).toFixed(1)+' °C';$('#v-rho').textContent=Math.round(rf+gauss()*1.5)+' kg/m³';
 const rhoRead=$('#v-rho').textContent.split(' ')[0],Tread=$('#v-T').textContent.split(' ')[0];
 if(v<=0){$('#v-msg').className='msg bad';$('#v-msg').textContent='The ball floats: it is less dense than this fluid. Choose a denser ball.';return}
 const tTrue=LM/v,total=(LM+0.09)/v,sp=Math.max(1,total/30),man=$('#v-man').checked&&sp===1;
 $('#v-sp').textContent=sp>1?`Animation runs ${fmt(sp,2)} times faster than real time${$('#v-man').checked?', so it is timed automatically':''}.`:'';
 $('#v-msg').className='msg';$('#v-msg').textContent=man?'Press Lap as the ball crosses A, then again at B.':'Ball released.';
 $('#v-lap').disabled=!man;$('#v-drop').disabled=true;
 drop={t0:performance.now(),v,sp,man,laps:[],w,Ts,b,rhoRead,Tread,tTrue,Re,beta,D,LM};
 const step=now=>{const ts=(now-drop.t0)/1000*drop.sp,y=-0.0+ts*v*1000;const g=tube(y,w);const yA=70,yB=70+LM*1000;
  let shown=0;if(man){if(drop.laps.length===1)shown=(now-drop.laps[0])/1000;else if(drop.laps.length===2)shown=(drop.laps[1]-drop.laps[0])/1000}
  else shown=Math.min(Math.max(0,(y-yA)/1000/v),tTrue);
  $('#v-watch').textContent=shown.toFixed(2);
  if(y<yB+30&&!(man&&drop.laps.length===2&&y>yB+10))requestAnimationFrame(step);else finish()};
 requestAnimationFrame(step)};
$('#v-lap').onclick=()=>{if(drop&&drop.laps.length<2){drop.laps.push(performance.now());if(drop.laps.length===2)$('#v-lap').disabled=true}};
function finish(){const d=drop;drop=null;$('#v-drop').disabled=false;$('#v-lap').disabled=true;let t,how;
 if(d.man){if(d.laps.length<2){$('#v-msg').className='msg bad';$('#v-msg').textContent='Timing missed, no reading recorded. Drop again.';return}t=(d.laps[1]-d.laps[0])/1000;how='manual'}
 else{t=d.tTrue+gauss()*0.08;how='auto'}
 $('#v-watch').textContent=t.toFixed(2);
 st.visc.push({i:st.visc.length+1,w:d.w,Ts:d.Ts,T:d.Tread,rho:d.rhoRead,ball:d.b.n,d:d.b.d,rs:d.b.r,D:d.D*1000,L:d.LM*1000,t:t.toFixed(2),how});save();table('visc');
 const warn=[];if(d.beta>0.1)warn.push(`d/D = ${d.beta.toFixed(2)}: above about 0.1 the Faxén correction is no longer accurate${d.beta>0.3?', and here it fails badly':''}`);
 if(d.Re>0.3)warn.push(`the particle Reynolds number is about ${d.Re<10?d.Re.toFixed(1):Math.round(d.Re)}, above the Stokes limit of about 0.3, so Stokes' law does not hold`);
 if(warn.length){$('#v-msg').className='msg bad';$('#v-msg').textContent='Recorded, but '+warn.join('; and ')+'. Choose a smaller or lighter ball, or a wider container.';return}
 $('#v-msg').className='msg';$('#v-msg').textContent=t<3?'Recorded. Under 3 s, timing error is large: try a smaller or less dense ball.':t>120?'Recorded. Very slow: a denser or larger ball saves time.':'Recorded.'}
$('#v-chkb').onclick=()=>{const m=+$('#v-chk').value,ref=muGW(+$('#v-w').value/100,+$('#v-Ts').value),e=(m-ref)/ref*100,o=$('#v-chkm');
 if(!(m>0)){o.className='msg bad';o.textContent='Enter a positive number in Pa·s.';return}
 if(Math.abs(e)<=4){o.className='msg good';o.textContent=`Within ${Math.abs(e).toFixed(1)}% of the reference value. Good work.`}
 else if(e>0&&e<45){o.className='msg bad';o.textContent=`${e.toFixed(0)}% too high. Did you apply the wall correction?`}
 else{o.className='msg bad';o.textContent=`${e>0?'+':''}${e.toFixed(0)}% from the reference. Check units (mm to m), the density difference and the Reynolds number.`}};
['#v-w','#v-Ts','#v-b','#v-D'].forEach(s=>$(s).addEventListener('change',vShow));

/* ================= LAB 3: RHEOMETER ================= */
const Ri=0.0125,Ro=0.01356,LB=0.0375,TMAX=50;
const RPMS=[0.3,0.5,1,2,3,5,10,20,30,50,100,200];
$('#r-rpm').innerHTML=RPMS.map(r=>`<option ${r===10?'selected':''}>${r}</option>`).join('');
const S3={gly:{n:'Glycerol, 99%',c:'#f0d48a'},cmc:{n:'1% CMC solution',K:0.55,nn:0.62,ty:0,Ea:18e3,c:'#dfe9ec'},xan:{n:'0.5% xanthan gum',K:1.9,nn:0.28,ty:0,Ea:10e3,c:'#ece2c4'},
 ket:{n:'Tomato ketchup',K:6.5,nn:0.38,ty:14,Ea:15e3,c:'#b3261e'},corn:{n:'45% cornstarch in water',K:0.35,nn:1.45,ty:0,Ea:5e3,c:'#f2eee2'},X:{n:'Unknown X',c:'#b9cbb0'}};
$('#r-s').innerHTML=Object.entries(S3).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
function par(k,T){if(k==='gly')return{ty:0,K:muGW(0.99,T),n:1};const s=k==='X'?{K:X.K,nn:X.n,ty:X.ty,Ea:X.Ea}:S3[k];
 return{ty:s.ty,n:s.nn,K:s.K*Math.exp(s.Ea/8.314*(1/(T+273.15)-1/298.15))}}
const gd=(tau,p)=>tau<=p.ty?0:((tau-p.ty)/p.K)**(1/p.n);
function omegaOf(T,p){const n=120,h=(Ro-Ri)/n;let s=0;for(let i=0;i<=n;i++){const r=Ri+i*h,f=gd(T/(2*Math.PI*r*r*LB),p)/r;s+=f*(i===0||i===n?1:i%2?4:2)}return s*h/3}
function torqueFor(Om,p){let lo=0,hi=1e-6;while(omegaOf(hi,p)<Om&&hi<10)hi*=2;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(omegaOf(m,p)<Om)lo=m;else hi=m}return(lo+hi)/2}
let live={tq:0,T:25};
function measure(){const k=$('#r-s').value,Ts=Math.min(45,Math.max(15,+$('#r-T').value)),rpm=+$('#r-rpm').value,T=Ts+gauss()*0.1;
 const tq=torqueFor(rpm*2*Math.PI/60,par(k,T))*1000*(1+gauss()*0.005)+gauss()*0.01;return{k,Ts,rpm,T,tq}}
function rPic(m){const k=$('#r-s').value,rpm=+$('#r-rpm').value,over=m&&m.tq>TMAX,dur=Math.max(0.12,24/(2*Math.PI*12.5)*60/rpm);
 const disp=!m?'—':over?'OVER':m.tq.toFixed(2);
 $('#r-pic').innerHTML=`<rect x="120" y="10" width="280" height="120" rx="10" fill="#2a2d31"/><rect x="138" y="26" width="244" height="72" rx="4" fill="#0e1012"/>
 <text x="150" y="52" style="fill:#9aa0a6;font-size:12px">Torque, mN·m</text><text x="370" y="84" text-anchor="end" style="fill:${over?'#ff8a80':'#ff4f00'};font:700 34px Geist,system-ui,sans-serif">${disp}</text>
 <text x="150" y="118" style="fill:#c8cbd0;font-size:13px">${rpm} rpm</text><text x="370" y="118" text-anchor="end" style="fill:#c8cbd0;font-size:13px">${m?m.T.toFixed(1):'–'} °C</text>
 <rect x="252" y="130" width="16" height="60" fill="#8a8f96"/>
 <defs><clipPath id="bob"><rect x="216" y="190" width="88" height="120" rx="4"/></clipPath></defs>
 <rect x="190" y="170" width="140" height="190" rx="6" fill="var(--glass)" stroke="var(--mute)" stroke-width="2"/>
 <rect x="194" y="180" width="132" height="176" rx="3" fill="${S3[k].c}" opacity=".85"/>
 <rect x="216" y="190" width="88" height="120" rx="4" fill="#b8bcc2" stroke="#6b7076"/>
 <g clip-path="url(#bob)"><g class="spin" style="animation-duration:${dur}s">${[...Array(10)].map((_,i)=>`<rect x="${216+i*24}" y="190" width="10" height="120" fill="#9aa0a6"/>`).join('')}</g></g>
 <text x="340" y="250">bob, Rᵢ = 12.50 mm</text><text x="340" y="345">cup, R₀ = 13.56 mm</text><text x="180" y="250" text-anchor="end">sample</text>
 <line x1="335" y1="246" x2="306" y2="246" stroke="var(--mute)"/><line x1="335" y1="341" x2="330" y2="341" stroke="var(--mute)"/>`}
let liveTimer=null;
function liveOn(on){clearInterval(liveTimer);if(on){const tick=()=>{live=measure();rPic(live)};tick();liveTimer=setInterval(tick,700)}}
function rec(m){const over=m.tq>TMAX,low=m.tq<0.25;st.rheo.push({i:st.rheo.length+1,s:S3[m.k].n,Ts:m.Ts,T:m.T.toFixed(1),rpm:m.rpm,tq:over?'OVER':m.tq.toFixed(2),fl:over?'over range':low?'below range':''})}
$('#r-rec').onclick=()=>{const m=measure();rPic(m);rec(m);save();table('rheo');drawR();$('#r-msg').className='msg';$('#r-msg').textContent=m.tq>TMAX?'Over range: lower the speed.':m.tq<0.25?'Below the reliable range: raise the speed.':'Recorded.'};
$('#r-sw').onclick=async()=>{const b=$('#r-sw'),old=$('#r-rpm').value;b.disabled=true;$('#r-rec').disabled=true;clearInterval(liveTimer);
 for(const r of RPMS){$('#r-rpm').value=r;const m=measure();rPic(m);rec(m);table('rheo');drawR();await new Promise(z=>setTimeout(z,250))}
 save();$('#r-rpm').value=old;b.disabled=false;$('#r-rec').disabled=false;$('#r-msg').className='msg';$('#r-msg').textContent='Sweep recorded, 0.3 to 200 rpm.';if(view==='rheo')liveOn(true)};
function drawR(){const name=S3[$('#r-s').value].n,T=+$('#r-T').value,pts=st.rheo.filter(r=>r.s===name&&+r.Ts===T&&r.tq!=='OVER').map(r=>[+r.rpm,+r.tq]).filter(p=>p[1]>0);
 $('#r-pn').textContent=`${name} at ${T} °C, ${pts.length} reading${pts.length===1?'':'s'}. Log scales.`;
 const ys=pts.map(p=>p[1]);plot($('#r-plot'),{x:[0.3,200],y:[ys.length?Math.min(...ys)*0.7:0.01,ys.length?Math.max(...ys)*1.3:50],xlog:1,ylog:1,xl:'Speed (rpm)',yl:'Torque (mN·m)',series:[{p:pts.sort((a,b)=>a[0]-b[0]),c:'var(--data)',dot:1}]})}
['#r-s','#r-T','#r-rpm'].forEach(s=>$(s).addEventListener('change',()=>{drawR();if(view==='rheo')liveOn(true)}));
const roR=new ResizeObserver(()=>drawR());roR.observe($('#r-plot'));
$('#x-b').onclick=()=>{const ty=+$('#x-ty').value||0,K=+$('#x-K').value,n=+$('#x-n').value,o=$('#x-m');
 if(!(K>0&&n>0)){o.className='msg bad';o.textContent='Enter K and n (τy may be 0).';return}
 const okT=Math.abs(ty-X.ty)<=Math.max(1.5,0.2*X.ty),okK=Math.abs(K-X.K)/X.K<=0.2,okN=Math.abs(n-X.n)<=0.06;
 o.className='msg '+(okT&&okK&&okN?'good':'bad');
 o.textContent=okT&&okK&&okN?'All three parameters are within tolerance. Well done.':`Yield stress ${okT?'ok':'off'}, K ${okK?'ok':'off'}, n ${okN?'ok':'off'}. Check your shear-rate conversion and fitting range.`};

/* Quizzes: quiz.js and the shared engine in che2003.js. */
function quiz(){}

/* ================= ROUTING + BOOT ================= */
let view='visc';
const VIEWS=['prelab','visc','postlab'];
function route(){const h=location.hash.slice(1);view=VIEWS.includes(h)?h:'visc';
 VIEWS.forEach(v=>$('#v-'+v).classList.toggle('on',v===view));
 document.querySelectorAll('#nav a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+view));
 if(view!=='sim'&&sim.run){sim.run=false;$('#s-run').textContent='Start'}
 liveOn(view==='rheo')}
window.addEventListener('hashchange',route);
$('#sid').value=st.id;
$('#sid').addEventListener('change',()=>{st.id=$('#sid').value.trim().slice(0,40);save();seed();quiz('pre');quiz('post')});
function boot(d){if(d&&d.sim)st=Object.assign(st,d);seed();setFluid();simReset();['sim','visc','rheo'].forEach(table);vShow();rPic(null);drawR();quiz('pre');quiz('post');route();
 if(view==='sim'&&!st.sim.length)start()}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
